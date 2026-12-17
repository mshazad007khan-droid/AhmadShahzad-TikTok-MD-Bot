const http = require('http');
const fs = require('fs');
const path = require('path');
const store = require('./lib/store');
const commands = require('./lib/commands');
const registry = require('./lib/registry');
const live = require('./lib/live');
const dm = require('./lib/dm');
const PORT = process.env.PORT || 3000;
const OWNER = store.clean(process.env.OWNER_TIKTOK_USERNAME || '');
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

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
// Force-follow best-effort: TikTok public follow list reliably nahi deta,
// is liye user confirm + owner link lazmi hai, admin panel me status dikhta hai.
async function followCheck(username) {
  if (!OWNER) return { ok: true, note: 'owner set nahi' };
  return { ok: null, note: 'public check mumkin nahi, user confirm par bharosa' };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/' ) return send(res, 200, fs.readFileSync(path.join(__dirname, 'public/index.html'), 'utf8'), 'text/html');
    if (url.pathname === '/admin') return send(res, 200, fs.readFileSync(path.join(__dirname, 'public/admin.html'), 'utf8'), 'text/html');
    if (url.pathname === '/api/health') return send(res, 200, { ok: true, bot: process.env.BOT_NAME || 'AhmadShahzad TikTok MD Bot', build: 'tiktok-md-v3', commands: registry.TOTAL, aliases: registry.ALIAS_TOTAL, families: registry.FAMILY_COUNTS, skippedWhatsappOnly: registry.SKIPPED_TOTAL, skippedByReason: registry.SKIPPED_COUNTS, extras: commands.EXTRAS, users: store.all().length, live: live.status().active.length });
    if (url.pathname === '/api/config') return send(res, 200, { owner: OWNER, bot: process.env.BOT_NAME || 'AhmadShahzad TikTok MD Bot', build: 'tiktok-md-v3', total: registry.TOTAL, aliases: registry.ALIAS_TOTAL, families: registry.FAMILY_COUNTS, familyLabels: commands.FAMILY_LABEL, skippedWhatsappOnly: registry.SKIPPED_TOTAL, skippedByReason: registry.SKIPPED_COUNTS, extras: commands.EXTRAS, tracks: commands.TRACKS, commands: registry.COMMANDS.map((c) => [c.name, c.family, c.desc, c.aliases.join(',')]) });
    if (url.pathname === '/api/connect' && req.method === 'POST') {
      const b = await body(req); const username = store.clean(b.username);
      if (!username) return send(res, 400, { ok: false, message: 'Username likho.' });
      if (OWNER && !b.followed) return send(res, 403, { ok: false, message: `Pehle owner @${OWNER} ko follow karo, phir tick karke connect karo.` });
      const fc = await followCheck(username);
      const user = store.upsert(username, { status: 'connected-waiting-live', followConfirmed: !!b.followed, followCheck: fc.note });
      const lr = await live.connect(username);
      return send(res, 200, { ok: true, user, live: lr, message: lr.ok ? `✅ @${username} connect ho gaya, LIVE bhi jud gaya!` : `✅ @${username} connect save ho gaya. Jab LIVE aaoge bot jud jayega.` });
    }
    if (url.pathname === '/api/command' && req.method === 'POST') {
      const b = await body(req);
      const reply = await commands.handle({ username: b.username, text: b.text, source: 'site' });
      return send(res, 200, { ok: true, reply });
    }
    if (url.pathname === '/api/dm' && req.method === 'POST') {
      const b = await body(req);
      return send(res, 200, { ok: true, ...(await dm.handleDM(b)) });
    }
    if (url.pathname === '/api/admin/users' && req.method === 'GET') {
      if (!isAdmin(req, url)) return send(res, 401, { ok: false, error: 'Admin token galat hai. Railway me ADMIN_TOKEN set karo.' });
      return send(res, 200, { ok: true, users: store.all(), live: live.status(), stats: { build: 'tiktok-md-v3', commands: registry.TOTAL, aliases: registry.ALIAS_TOTAL, families: registry.FAMILY_COUNTS, skippedWhatsappOnly: registry.SKIPPED_TOTAL, skippedByReason: registry.SKIPPED_COUNTS, settings: store.allSettings() } });
    }
    if (url.pathname.startsWith('/api/admin/users/') && req.method === 'DELETE') {
      if (!isAdmin(req, url)) return send(res, 401, { ok: false, error: 'Admin token galat hai.' });
      store.remove(decodeURIComponent(url.pathname.split('/').pop()));
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { ok: false, error: 'Page nahi mila' });
  } catch (e) { console.error(e); return send(res, 500, { ok: false, error: 'Server error' }); }
});
server.listen(PORT, () => console.log(`[TikTok MD] http://localhost:${PORT} owner=@${OWNER || 'not-set'}`));
