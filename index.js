// AhmadShahzad TikTok MD Bot v4
// Website = sirf PAIR. Commands website par nahi chalte — TikTok inbox me
// bot account ko DM karne se chalte hain (lib/dm.js). Admin = /admin panel.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const store = require('./lib/store');
const commands = require('./lib/commands');
const registry = require('./lib/registry');
const live = require('./lib/live');
const dm = require('./lib/dm');
const campaign = require('./lib/campaign');
const PORT = process.env.PORT || 3000;
const OWNER = store.clean(process.env.OWNER_TIKTOK_USERNAME || '');
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const BUILD = 'tiktok-md-v4';
function send(res, code, body, type = 'application/json') {
  const data = type === 'application/json' ? JSON.stringify(body) : body;
  res.writeHead(code, { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store' });
  res.end(data);
}
function body(req) {
  return new Promise((resolve) => { let d = ''; req.on('data', (c) => { d += c; if (d.length > 1e6) req.destroy(); }); req.on('end', () => { try { resolve(JSON.parse(d || '{}')); } catch { resolve({}); } }); });
}
function isAdmin(req, url) {
  if (!ADMIN_TOKEN) return false;
  return req.headers['x-admin-token'] === ADMIN_TOKEN || url.searchParams.get('token') === ADMIN_TOKEN;
}
function baseUrl(req) {
  if (process.env.BASE_URL) return process.env.BASE_URL.replace(/\/$/, '');
  const proto = req.headers['x-forwarded-proto'] || 'http';
  return `${proto}://${req.headers.host || 'localhost:' + PORT}`;
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/') return send(res, 200, fs.readFileSync(path.join(__dirname, 'public/index.html'), 'utf8'), 'text/html');
    if (url.pathname === '/admin') return send(res, 200, fs.readFileSync(path.join(__dirname, 'public/admin.html'), 'utf8'), 'text/html');
    if (url.pathname === '/api/health') return send(res, 200, {
      ok: true, bot: process.env.BOT_NAME || 'AhmadShahzad TikTok MD Bot', build: BUILD,
      commands: registry.TOTAL, aliases: registry.ALIAS_TOTAL,
      pairedUsers: store.all().length, live: live.status().active.length,
      dm: { botUsername: dm.BOT_USERNAME || null, bridgeConfigured: dm.status().bridgeConfigured, mode: dm.status().mode },
      owner: OWNER || null,
    });
    if (url.pathname === '/api/config') return send(res, 200, {
      owner: OWNER, botUsername: dm.BOT_USERNAME, build: BUILD,
      bot: process.env.BOT_NAME || 'AhmadShahzad TikTok MD Bot',
      total: registry.TOTAL, aliases: registry.ALIAS_TOTAL,
    });
    // --- PAIR: website ka sirf yehi kaam hai ---
    if ((url.pathname === '/api/pair' || url.pathname === '/api/connect') && req.method === 'POST') {
      const b = await body(req); const username = store.clean(b.username);
      if (!username) return send(res, 400, { ok: false, message: 'Apna TikTok username likho.' });
      if (OWNER && !b.followed) return send(res, 403, { ok: false, message: `Pehle owner @${OWNER} ko follow karo, phir tick karke pair karo.` });
      const user = store.upsert(username, { status: 'paired', pairedAt: new Date().toISOString(), followConfirmed: !!b.followed });
      live.connect(username).catch(() => {});
      const botLink = dm.BOT_USERNAME ? `https://www.tiktok.com/@${dm.BOT_USERNAME}` : null;
      return send(res, 200, {
        ok: true, user: { username: user.username, status: user.status }, botUsername: dm.BOT_USERNAME || null, botLink,
        message: dm.BOT_USERNAME
          ? `✅ @${username} pair ho gaya! Ab TikTok kholo, bot account @${dm.BOT_USERNAME} ko inbox me .menu likh kar bhejo — saari commands wahi chalengi.`
          : `✅ @${username} pair ho gaya! Bot account ka username abhi set nahi (TIKTOK_BOT_USERNAME), owner se poochho kis ID ko DM karna hai.`,
      });
    }
    // Commands website par band — inbox me chalte hain
    if (url.pathname === '/api/command') return send(res, 410, { ok: false, message: 'Commands website par nahi chalte. TikTok inbox me bot account ko .menu likh kar bhejo.' });
    // DM bridge webhook (bridge service yahan incoming DM bhejti hai)
    if (url.pathname === '/api/dm/incoming' && req.method === 'POST') {
      const secret = process.env.DM_WEBHOOK_SECRET || '';
      if (secret && req.headers['x-dm-secret'] !== secret) return send(res, 401, { ok: false, error: 'secret galat' });
      const b = await body(req);
      return send(res, 200, await dm.handleIncoming(b));
    }
    // Campaign click tracking -> asal TikTok link par bhej do
    if (url.pathname.startsWith('/go/')) {
      const c = campaign.click(url.pathname.slice(4), url.searchParams.get('u'));
      if (!c) return send(res, 404, { ok: false, error: 'Link nahi mila' });
      res.writeHead(302, { location: c.dest }); return res.end();
    }
    // --- ADMIN ---
    if (url.pathname === '/api/admin/overview' && req.method === 'GET') {
      if (!isAdmin(req, url)) return send(res, 401, { ok: false, error: 'Admin token galat hai. Railway me ADMIN_TOKEN set karo.' });
      return send(res, 200, {
        ok: true, build: BUILD, owner: OWNER, botUsername: dm.BOT_USERNAME,
        users: store.all(), live: live.status(), dm: dm.status(), campaigns: campaign.campaigns(),
        stats: { commands: registry.TOTAL, aliases: registry.ALIAS_TOTAL, families: registry.FAMILY_COUNTS, skippedWhatsappOnly: registry.SKIPPED_TOTAL },
        variables: {
          OWNER_TIKTOK_USERNAME: !!OWNER, TIKTOK_BOT_USERNAME: !!dm.BOT_USERNAME,
          ADMIN_TOKEN: !!ADMIN_TOKEN, TIKTOK_DM_BRIDGE_URL: !!process.env.TIKTOK_DM_BRIDGE_URL,
          TIKTOK_DM_BRIDGE_TOKEN: !!process.env.TIKTOK_DM_BRIDGE_TOKEN,
          DM_WEBHOOK_SECRET: !!process.env.DM_WEBHOOK_SECRET,
          AI_API_URL: !!process.env.AI_API_URL, DL_API_URL: !!process.env.DL_API_URL,
        },
      });
    }
    if (url.pathname === '/api/admin/campaign' && req.method === 'POST') {
      if (!isAdmin(req, url)) return send(res, 401, { ok: false, error: 'Admin token galat hai.' });
      const b = await body(req);
      if (b.kind === 'follow' && !store.clean(b.target)) return send(res, 400, { ok: false, error: 'Follow wali ID ka username likho.' });
      if (b.kind === 'video' && !/^https:\/\/(www\.)?tiktok\.com\//.test(String(b.url || ''))) return send(res, 400, { ok: false, error: 'Sahi TikTok video link likho.' });
      if (!['follow', 'video'].includes(b.kind)) return send(res, 400, { ok: false, error: 'kind follow ya video ho.' });
      const c = await campaign.create({ kind: b.kind, target: b.target, url: b.url, title: b.title, baseUrl: baseUrl(req) });
      return send(res, 200, { ok: true, campaign: c, note: 'Paired users ko DM gaya/queue hua. Unke account se automatic follow/like/view nahi hota — link click gin liya jayega. Bot account ka apna follow/like botAction me hai.' });
    }
    if (url.pathname.startsWith('/api/admin/users/') && req.method === 'DELETE') {
      if (!isAdmin(req, url)) return send(res, 401, { ok: false, error: 'Admin token galat hai.' });
      store.remove(decodeURIComponent(url.pathname.split('/').pop()));
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { ok: false, error: 'Page nahi mila' });
  } catch (e) { console.error(e); return send(res, 500, { ok: false, error: 'Server error' }); }
});
server.listen(PORT, () => {
  console.log(`[TikTok MD v4] http://localhost:${PORT} owner=@${OWNER || 'not-set'} bot=@${dm.BOT_USERNAME || 'not-set'}`);
  dm.start();
});
