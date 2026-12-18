// AhmadShahzad TikTok MD Bot — DM Bridge v1
// Ye alag service hai jahan BOT ACCOUNT TikTok web par QR se login hota hai
// (Playwright/Chromium, persistent session SESSION_DIR me). Main bot is se
// baat karta hai:
//   GET  /messages?since=<cursor> -> {messages:[{id,from,text}],cursor}
//   POST /send   {to,text}        -> {ok}
//   POST /follow {username}       -> {ok}  (sirf bot account se)
//   POST /like   {url}            -> {ok}  (sirf bot account se)
//   GET  /status                  -> login/poll/queue ki asal halat
//   GET  /login                   -> QR screenshot page (BRIDGE_TOKEN lazmi)
//   GET  /qr.png                  -> TikTok QR login page ka screenshot
//   POST /login/google            -> TikTok login par "Continue with Google" kholo
//   GET  /screen.png              -> browser ki live screen (login ke liye)
//   POST /input {type:click|text|key,...} -> screen par click/type (token lazmi)
// Gmail password sirf user khud /login page par likhta hai — chat/repo/log me
// kabhi nahi jata, bridge use store bhi nahi karta (sirf browser me type hota hai).
//   GET  /health                  -> {ok,build} (koi secret nahi)
// Sab API par Authorization: Bearer BRIDGE_TOKEN lazmi hai.
// TikTok ka official DM bot API nahi — ye unofficial web automation hai,
// selectors badal sakte hain, bot account par ban risk hai. Asal ID mat lagao.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 8080);
const TOKEN = process.env.BRIDGE_TOKEN || '';
const BOT_USERNAME = String(process.env.TIKTOK_BOT_USERNAME || '').replace(/^@/, '').trim();
const SESSION_DIR = process.env.SESSION_DIR || '/data';
const POLL_SECONDS = Math.max(8, Number(process.env.BRIDGE_POLL_SECONDS || 15));
const MOCK = process.env.BRIDGE_MOCK === '1';
const BUILD = 'tiktok-dm-bridge-v1';

fs.mkdirSync(SESSION_DIR, { recursive: true });
const STATE_FILE = path.join(SESSION_DIR, 'bridge-state.json');
let state = { seq: 0, queue: [], seen: {}, sent: [] };
try { state = { ...state, ...JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) }; } catch {}
function save() {
  try { fs.writeFileSync(STATE_FILE, JSON.stringify({ seq: state.seq, queue: state.queue.slice(-500), seen: state.seen, sent: state.sent.slice(-100) })); } catch {}
}
function enqueue(from, text, convId) {
  const cleanFrom = String(from || '').replace(/^@/, '').trim();
  const cleanText = String(text || '').trim();
  if (!cleanFrom || !cleanText) return null;
  if (BOT_USERNAME && cleanFrom.toLowerCase() === BOT_USERNAME.toLowerCase()) return null;
  const hash = crypto.createHash('sha1').update((convId || cleanFrom) + '|' + cleanText).digest('hex').slice(0, 16);
  if (state.seen[hash]) return null;
  state.seen[hash] = Date.now();
  const keys = Object.keys(state.seen);
  if (keys.length > 3000) for (const k of keys.slice(0, 1000)) delete state.seen[k];
  const msg = { id: hash, seq: ++state.seq, from: cleanFrom, text: cleanText, at: new Date().toISOString() };
  state.queue.push(msg);
  if (state.queue.length > 500) state.queue = state.queue.slice(-500);
  save();
  return msg;
}

// ---------- browser (Playwright, lazy) ----------
let context = null, page = null, browserError = '', loggedIn = null, lastPoll = null, lastError = '', lastAction = '';
let chain = Promise.resolve();
function serialize(fn) { const run = chain.then(fn, fn); chain = run.catch(() => {}); return run; }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ensurePage() {
  if (MOCK) throw new Error('mock mode');
  if (page && !page.isClosed()) return page;
  let chromium;
  try { ({ chromium } = require('playwright')); }
  catch (e) { browserError = 'playwright install nahi: ' + e.message; throw new Error(browserError); }
  const profileDir = path.join(SESSION_DIR, 'profile');
  fs.mkdirSync(profileDir, { recursive: true });
  context = await chromium.launchPersistentContext(profileDir, {
    headless: true,
    viewport: { width: 1280, height: 900 },
    locale: 'en-US',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  page = context.pages()[0] || await context.newPage();
  browserError = '';
  return page;
}
async function goto(url, wait = 3500) {
  const p = await ensurePage();
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
  await sleep(wait);
  return p;
}
async function detectLogin(p) {
  const url = p.url();
  if (/\/login/.test(url)) { loggedIn = false; return false; }
  const hasInbox = await p.locator('[data-e2e="dm-new-conversation-item"], [data-e2e="dm-new-input-editor"], [data-e2e="top-dm-icon"], [data-e2e="nav-messages"]').first().count().catch(() => 0);
  if (hasInbox) { loggedIn = true; return true; }
  const loginBtn = await p.getByRole('button', { name: /^log in$/i }).first().count().catch(() => 0);
  loggedIn = loginBtn ? false : loggedIn;
  return loggedIn === true;
}
async function openQr() {
  return serialize(async () => {
    const p = await goto('https://www.tiktok.com/login/qrcode', 5000);
    lastAction = 'qr-open ' + new Date().toISOString();
    return p;
  });
}
async function openGoogle() {
  return serialize(async () => {
    const p = await goto('https://www.tiktok.com/login', 4500);
    const btn = p.getByRole('button', { name: /continue with google/i }).first()
      .or(p.getByText(/continue with google/i).first());
    await btn.click({ timeout: 12000 }).catch(() => {});
    await sleep(3500);
    lastAction = 'google-login-open ' + new Date().toISOString();
    return p;
  });
}
async function screenScreenshot() {
  const p = await ensurePage();
  return p.screenshot({ type: 'png' });
}
async function remoteInput(b) {
  if (MOCK) return { ok: true, mock: true };
  return serialize(async () => {
    const p = await ensurePage();
    if (b.type === 'click') {
      const x = Math.max(0, Math.min(1280, Number(b.x) || 0));
      const y = Math.max(0, Math.min(900, Number(b.y) || 0));
      await p.mouse.click(x, y);
    } else if (b.type === 'text') {
      await p.keyboard.insertText(String(b.text || '').slice(0, 300)); // log/store nahi
    } else if (b.type === 'key') {
      const allowed = ['Enter', 'Tab', 'Backspace', 'Escape', 'ArrowDown', 'ArrowUp'];
      if (!allowed.includes(b.key)) throw new Error('key allowed nahi');
      await p.keyboard.press(b.key);
    } else throw new Error('input type galat');
    await sleep(1200);
    return { ok: true, url: p.url().replace(/\?.*$/, '') };
  });
}
async function qrScreenshot() {
  const p = await ensurePage();
  if (!/\/login/.test(p.url())) await goto('https://www.tiktok.com/login/qrcode', 5000);
  else await sleep(1500);
  return p.screenshot({ type: 'png' });
}

// Inbox poll: conversations parho, nayi preview wali chat khol kar aakhri
// incoming message queue me dalo. Selectors (2026 web DM drawer):
// rows div[data-e2e="dm-new-conversation-item"] (data-conv-id),
// nickname [data-e2e="dm-new-conversation-nickname"],
// bubbles [data-e2e="dm-new-chat-item"], composer [data-e2e="dm-new-input-editor"].
async function pollInbox() {
  if (MOCK) { lastPoll = new Date().toISOString(); return { ok: true, mock: true, queued: 0 }; }
  return serialize(async () => {
    const p = await goto('https://www.tiktok.com/messages', 4000);
    lastPoll = new Date().toISOString();
    if (!(await detectLogin(p))) { lastError = 'bot account login nahi — /login page se QR scan karo'; return { ok: false, error: lastError }; }
    lastError = '';
    const rows = await p.evaluate(() => {
      const out = [];
      document.querySelectorAll('[data-e2e="dm-new-conversation-item"]').forEach((el, i) => {
        if (i >= 15) return;
        const nick = el.querySelector('[data-e2e="dm-new-conversation-nickname"]');
        const link = el.querySelector('a[href*="/@"]');
        const href = link ? link.getAttribute('href') : '';
        const m = href && href.match(/\/@([\w.]+)/);
        out.push({
          convId: el.getAttribute('data-conv-id') || '',
          nickname: nick ? nick.textContent.trim() : '',
          username: m ? m[1] : '',
          preview: (el.textContent || '').trim().slice(0, 200),
          index: i,
        });
      });
      return out;
    }).catch(() => []);
    let queued = 0;
    for (const row of rows) {
      const previewHash = crypto.createHash('sha1').update(row.convId + '|' + row.preview).digest('hex').slice(0, 16);
      if (state.seen['row:' + previewHash]) continue;
      // chat kholo aur aakhri incoming bubble parho
      try {
        await p.locator('[data-e2e="dm-new-conversation-item"]').nth(row.index).click({ timeout: 5000 });
        await sleep(2200);
        const chat = await p.evaluate(() => {
          const bubbles = [...document.querySelectorAll('[data-e2e="dm-new-chat-item"]')];
          const items = bubbles.map((b) => {
            const wrap = b.closest('div');
            const own = !b.querySelector('[class*="avatar" i], img') &&
              (getComputedStyle(b).alignItems === 'flex-end' || (wrap && getComputedStyle(wrap).alignItems === 'flex-end'));
            return { text: (b.textContent || '').trim(), own: !!own };
          }).filter((x) => x.text);
          const headerLink = document.querySelector('a[href*="/@"]');
          const m = headerLink && (headerLink.getAttribute('href') || '').match(/\/@([\w.]+)/);
          return { items: items.slice(-6), username: m ? m[1] : '' };
        }).catch(() => ({ items: [], username: '' }));
        const incoming = [...chat.items].reverse().find((x) => !x.own);
        state.seen['row:' + previewHash] = Date.now(); save();
        if (incoming) {
          const from = row.username || chat.username || row.nickname;
          if (enqueue(from, incoming.text, row.convId)) queued++;
        }
      } catch (e) { lastError = 'chat parhne me masla: ' + e.message.slice(0, 160); }
    }
    return { ok: true, conversations: rows.length, queued };
  });
}

async function typeAndSend(p, text) {
  const editor = p.locator('[data-e2e="dm-new-input-editor"], [contenteditable="true"][role="textbox"], div.public-DraftEditor-content').first();
  await editor.waitFor({ timeout: 12000 });
  await editor.click();
  for (const chunk of String(text).match(/[\s\S]{1,900}/g) || []) {
    await p.keyboard.insertText(chunk.replace(/\n/g, ' '));
    await sleep(400);
    await p.keyboard.press('Enter');
    await sleep(900);
  }
}
async function sendDM(to, text) {
  const username = String(to || '').replace(/^@/, '').trim();
  if (!username || !String(text || '').trim()) throw new Error('to/text khali');
  if (MOCK) { state.sent.push({ to: username, text: String(text).slice(0, 200), at: new Date().toISOString(), mock: true }); save(); return { ok: true, mock: true }; }
  return serialize(async () => {
    const p = await goto('https://www.tiktok.com/@' + encodeURIComponent(username), 4000);
    if (!(await detectLogin(p))) throw new Error('bot account login nahi — pehle /login se QR scan karo');
    const msgBtn = p.getByRole('button', { name: /^message$/i }).first()
      .or(p.locator('[data-e2e="message-button"], a[href*="/messages"]').first());
    await msgBtn.click({ timeout: 10000 });
    await sleep(3000);
    await typeAndSend(p, text);
    lastAction = 'send @' + username + ' ' + new Date().toISOString();
    state.sent.push({ to: username, at: new Date().toISOString() }); save();
    return { ok: true };
  });
}
async function followUser(username) {
  const u = String(username || '').replace(/^@/, '').trim();
  if (!u) throw new Error('username khali');
  if (MOCK) return { ok: true, mock: true, by: 'bot-account-only' };
  return serialize(async () => {
    const p = await goto('https://www.tiktok.com/@' + encodeURIComponent(u), 4000);
    if (!(await detectLogin(p))) throw new Error('bot account login nahi');
    const following = await p.getByRole('button', { name: /^(following|friends)$/i }).first().count().catch(() => 0);
    if (following) return { ok: true, already: true, by: 'bot-account-only' };
    await p.getByRole('button', { name: /^follow$/i }).first()
      .or(p.locator('[data-e2e="follow-button"]').first()).click({ timeout: 10000 });
    await sleep(2000);
    lastAction = 'follow @' + u + ' ' + new Date().toISOString();
    return { ok: true, by: 'bot-account-only' };
  });
}
async function likeVideo(url) {
  if (!/^https:\/\/(www\.)?tiktok\.com\//.test(String(url || ''))) throw new Error('sirf tiktok.com video link');
  if (MOCK) return { ok: true, mock: true, by: 'bot-account-only' };
  return serialize(async () => {
    const p = await goto(url, 5000);
    if (!(await detectLogin(p))) throw new Error('bot account login nahi');
    const like = p.locator('[data-e2e="browse-like-icon"], [data-e2e="like-icon"], [data-e2e="video-like-icon"]').first();
    await like.waitFor({ timeout: 12000 });
    const pressed = await like.getAttribute('aria-pressed').catch(() => null);
    if (pressed !== 'true') await like.click({ timeout: 8000 });
    await sleep(1500);
    lastAction = 'like ' + new Date().toISOString();
    return { ok: true, by: 'bot-account-only' };
  });
}

// ---------- HTTP ----------
function authed(req, url) {
  if (!TOKEN) return false;
  const h = req.headers.authorization || '';
  const q = url.searchParams.get('token') || '';
  return h === 'Bearer ' + TOKEN || q === TOKEN;
}
function json(res, code, obj) { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); }
function body(req) {
  return new Promise((resolve) => {
    let d = ''; req.on('data', (c) => { d += c; if (d.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(d || '{}')); } catch { resolve({}); } });
  });
}
function status() {
  return {
    ok: true, build: BUILD, botUsername: BOT_USERNAME || null, mock: MOCK,
    loggedIn, browserReady: !!page && !page.isClosed(), browserError: browserError || null,
    lastPoll, lastError: lastError || null, lastAction: lastAction || null,
    queueLength: state.queue.length, seq: state.seq, sessionDir: SESSION_DIR,
    note: loggedIn === true ? 'Bot account login hai, inbox poll chal raha hai.'
      : 'Bot account login confirm nahi — /login page khol kar QR bot ID se scan karo.',
  };
}
const LOGIN_PAGE = `<!doctype html><html lang="ur"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AhmadShahzad TikTok DM Bridge — Login</title>
<style>body{font-family:system-ui;background:#0b0f14;color:#fff;text-align:center;padding:20px}img{max-width:min(96vw,900px);width:100%;border-radius:14px;border:3px solid #25f4ee;cursor:pointer}button{background:#fe2c55;color:#fff;border:0;padding:11px 20px;border-radius:999px;font-size:15px;cursor:pointer;margin:4px}button.alt{background:#1d2733;border:1px solid #25f4ee}input{padding:11px;border-radius:10px;border:1px solid #333;background:#141a22;color:#fff;width:min(92vw,420px);margin:4px}.warn{color:#ffd166;max-width:760px;margin:10px auto}</style></head>
<body><h2>👑 AhmadShahzad TikTok DM Bridge</h2>
<p>Bridge token likho. Phir <b>Gmail se login</b> ya <b>QR scan</b> — jo asaan lage. Bot wali ID hi lagana, asal ID nahi.</p>
<p><input id="t" type="password" placeholder="BRIDGE_TOKEN"></p>
<p><button onclick="startGoogle()">📧 Gmail se Login (Continue with Google)</button>
<button class="alt" onclick="startQr()">📷 QR Scan se Login</button></p>
<p class="warn">Gmail wala tareeqa: neeche screen aayegi, us par click karke apna Gmail select/likho. Neeche wale box me email ya password likh kar "Type Karo" dabao — ye sirf tumhari apni bridge service par jata hai, chat me kabhi mat bhejna.</p>
<p id="s"></p>
<img id="scr" alt="Login screen yahan aayegi" onclick="imgClick(event)">
<p><input id="txt" placeholder="Email / password yahan likho (screen par type hoga)">
<button onclick="sendText()">Type Karo</button>
<button class="alt" onclick="sendKey('Enter')">Enter ⏎</button>
<button class="alt" onclick="sendKey('Tab')">Tab</button>
<button class="alt" onclick="sendKey('Backspace')">⌫</button>
<button class="alt" onclick="refresh()">🔄 Screen Refresh</button></p>
<script>
let mode='';
function tok(){return document.getElementById('t').value.trim();}
async function api(path,opts){const t=tok();if(!t){alert('pehle bridge token likho');throw 0;}
sessionStorage.setItem('bt',t);
const r=await fetch(path,{...(opts||{}),headers:{authorization:'Bearer '+t,'content-type':'application/json'}});
return r.json().catch(()=>({}));}
async function startGoogle(){mode='google';document.getElementById('s').textContent='⏳ Google login khul raha hai...';
await api('/login/google',{method:'POST',body:'{}'});await refresh();}
async function startQr(){mode='qr';document.getElementById('s').textContent='⏳ QR aa raha hai... bot ID se scan karo';
await api('/login/start',{method:'POST',body:'{}'});await refresh();}
async function refresh(){const t=tok();if(!t)return;
try{const j=await api('/status');
document.getElementById('s').textContent=j.loggedIn===true?'✅ Bot account login ho gaya! Ab main bot inbox commands chalaye ga.':(mode==='qr'?'📷 QR scan karo: TikTok app → Profile → ☰ → My QR code → Scan':'⏳ Login nahi hua — screen par click karke Gmail login mukammal karo');}catch(e){}
document.getElementById('scr').src=(mode==='qr'?'/qr.png':'/screen.png')+'?token='+encodeURIComponent(t)+'&t='+Date.now();}
async function imgClick(e){const img=e.target,r=img.getBoundingClientRect();
const x=Math.round((e.clientX-r.left)/r.width*1280),y=Math.round((e.clientY-r.top)/r.height*900);
await api('/input',{method:'POST',body:JSON.stringify({type:'click',x,y})});await refresh();}
async function sendText(){const el=document.getElementById('txt');if(!el.value)return;
await api('/input',{method:'POST',body:JSON.stringify({type:'text',text:el.value})});el.value='';await refresh();}
async function sendKey(k){await api('/input',{method:'POST',body:JSON.stringify({type:'key',key:k})});await refresh();}
setInterval(()=>{if(mode)refresh();},15000);
const old=sessionStorage.getItem('bt');if(old)document.getElementById('t').value=old;
</script></body></html>`;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/health') return json(res, 200, { ok: true, build: BUILD });
    if (url.pathname === '/login' && req.method === 'GET') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(LOGIN_PAGE); }
    if (!TOKEN) return json(res, 503, { ok: false, error: 'BRIDGE_TOKEN set nahi — Railway variables me lagao' });
    if (!authed(req, url)) return json(res, 401, { ok: false, error: 'token galat' });
    if (url.pathname === '/status') return json(res, 200, status());
    if (url.pathname === '/qr.png') {
      if (MOCK) return json(res, 200, { ok: true, mock: true, note: 'mock mode me QR nahi' });
      const png = await serialize(qrScreenshot);
      res.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'no-store' });
      return res.end(png);
    }
    if (url.pathname === '/login/start' && req.method === 'POST') { if (!MOCK) await openQr(); return json(res, 200, { ok: true, mock: MOCK }); }
    if (url.pathname === '/login/google' && req.method === 'POST') { if (!MOCK) await openGoogle(); return json(res, 200, { ok: true, mock: MOCK }); }
    if (url.pathname === '/screen.png') {
      if (MOCK) return json(res, 200, { ok: true, mock: true, note: 'mock mode me screen nahi' });
      const png = await serialize(screenScreenshot);
      res.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'no-store' });
      return res.end(png);
    }
    if (url.pathname === '/input' && req.method === 'POST') return json(res, 200, await remoteInput(await body(req)));
    if (url.pathname === '/messages' && req.method === 'GET') {
      const since = Number(url.searchParams.get('since') || 0) || 0;
      const messages = state.queue.filter((m) => m.seq > since).map(({ id, from, text }) => ({ id, from, text }));
      return json(res, 200, { ok: true, messages, cursor: String(state.seq) });
    }
    if (url.pathname === '/poll' && req.method === 'POST') return json(res, 200, await pollInbox());
    if (url.pathname === '/mock/incoming' && req.method === 'POST') {
      if (!MOCK) return json(res, 403, { ok: false, error: 'sirf mock mode' });
      const b = await body(req);
      const m = enqueue(b.from, b.text, b.convId);
      return json(res, 200, { ok: !!m, message: m });
    }
    if (req.method === 'POST' && ['/send', '/follow', '/like'].includes(url.pathname)) {
      const b = await body(req);
      const out = url.pathname === '/send' ? await sendDM(b.to, b.text)
        : url.pathname === '/follow' ? await followUser(b.username)
        : await likeVideo(b.url);
      return json(res, 200, out);
    }
    return json(res, 404, { ok: false, error: 'route nahi' });
  } catch (e) {
    lastError = e.message;
    return json(res, 500, { ok: false, error: e.message });
  }
});
server.listen(PORT, () => {
  console.log(`[BRIDGE] ${BUILD} port ${PORT} mock=${MOCK} bot=@${BOT_USERNAME || '?'} session=${SESSION_DIR}`);
  if (!TOKEN) console.log('[BRIDGE] WARNING: BRIDGE_TOKEN set nahi, API band rahegi');
  if (!MOCK) {
    pollInbox().catch((e) => { lastError = e.message; });
    setInterval(() => pollInbox().catch((e) => { lastError = e.message; }), POLL_SECONDS * 1000).unref();
  }
});
