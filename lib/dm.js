// AhmadShahzad TikTok MD Bot v4 — DM command engine
// TikTok ka official DM bot API nahi hai. Commands TikTok inbox me tab chalte
// hain jab BOT ACCOUNT ka session ek unofficial DM bridge service par login ho
// (QR/cookies sirf wahan, is repo/site par kabhi password nahi manga jata).
// Bridge protocol (koi bhi session service ye endpoints de de):
//   GET  {BRIDGE}/messages?since=<cursor> -> {messages:[{id,from,text}],cursor}
//   POST {BRIDGE}/send   {to,text}        -> {ok}
//   POST {BRIDGE}/follow {username}       -> {ok}   (sirf bot account se)
//   POST {BRIDGE}/like   {url}            -> {ok}   (sirf bot account se)
// Ya bridge khud POST /api/dm/incoming (x-dm-secret header) par message bheje,
// jawab response me milega ya bridge se wapas bheja jayega.
// Paired users ke apne account se kuch nahi bheja ja sakta — unka login/session
// hamare paas hota hi nahi, aur manga bhi nahi jata.
'use strict';
const commands = require('./commands');
const store = require('./store');
const BRIDGE = (process.env.TIKTOK_DM_BRIDGE_URL || '').replace(/\/$/, '');
const BRIDGE_TOKEN = process.env.TIKTOK_DM_BRIDGE_TOKEN || '';
const BOT_USERNAME = store.clean(process.env.TIKTOK_BOT_USERNAME || '');
let cursor = '';
let lastPoll = null;
let lastError = '';
let handled = 0;
const seen = new Set();
const log = [];
function note(ev) { log.unshift({ at: new Date().toISOString(), ...ev }); if (log.length > 100) log.pop(); }
async function bridge(path, opts = {}) {
  const r = await fetch(BRIDGE + path, {
    ...opts,
    headers: { 'content-type': 'application/json', ...(BRIDGE_TOKEN ? { authorization: 'Bearer ' + BRIDGE_TOKEN } : {}), ...(opts.headers || {}) },
    signal: AbortSignal.timeout(20000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || ('bridge HTTP ' + r.status));
  return j;
}
function status() {
  return {
    botUsername: BOT_USERNAME || null,
    bridgeConfigured: !!BRIDGE,
    sessionConfigured: !!process.env.TIKTOK_BOT_SESSION_ID,
    mode: BRIDGE ? 'bridge-polling' : 'no-bridge',
    lastPoll, lastError: lastError || null, handled,
    note: BRIDGE
      ? 'DM engine bridge se juda hai: jo bhi bot account ko inbox me command bheje ga, jawab wahi mile ga.'
      : 'DM bridge set nahi: TIKTOK_DM_BRIDGE_URL lagao (bot account session wali service), warna inbox commands ka jawab nahi ja sakta.',
    log: log.slice(0, 30),
  };
}
async function sendDM(to, text) {
  const username = store.clean(to);
  if (!BRIDGE) { note({ type: 'queued-no-bridge', to: username, text: String(text).slice(0, 160) }); return { ok: false, queued: true, error: 'DM bridge set nahi' }; }
  try { await bridge('/send', { method: 'POST', body: JSON.stringify({ to: username, text }) }); note({ type: 'sent', to: username }); return { ok: true }; }
  catch (e) { note({ type: 'send-failed', to: username, error: e.message }); return { ok: false, error: e.message }; }
}
async function botFollow(username) {
  if (!BRIDGE) return { ok: false, error: 'DM bridge set nahi, bot account se follow nahi ho sakta' };
  try { await bridge('/follow', { method: 'POST', body: JSON.stringify({ username: store.clean(username) }) }); return { ok: true, by: 'bot-account-only' }; }
  catch (e) { return { ok: false, error: e.message }; }
}
async function botLike(url) {
  if (!BRIDGE) return { ok: false, error: 'DM bridge set nahi, bot account se like nahi ho sakta' };
  try { await bridge('/like', { method: 'POST', body: JSON.stringify({ url }) }); return { ok: true, by: 'bot-account-only' }; }
  catch (e) { return { ok: false, error: e.message }; }
}
async function handleIncoming({ from, text }) {
  const username = store.clean(from);
  const raw = String(text || '').trim();
  if (!username || !raw) return { ok: false, error: 'from/text khali' };
  const paired = !!store.get(username);
  let reply = await commands.handle({ username, text: raw, source: 'dm' });
  if (!paired) reply += `\n\n🔗 Tum abhi paired nahi ho. Pair site par apna username likh kar pair karo, phir yahi inbox me saari commands chalengi.`;
  handled++;
  note({ type: 'command', from: username, paired, text: raw.slice(0, 120) });
  const sent = await sendDM(username, reply);
  return { ok: true, paired, reply, delivered: sent.ok, queued: !!sent.queued, error: sent.error || null };
}
async function pollOnce() {
  if (!BRIDGE) return { ok: false, error: 'no bridge' };
  try {
    const j = await bridge('/messages?since=' + encodeURIComponent(cursor));
    lastPoll = new Date().toISOString(); lastError = '';
    if (j.cursor) cursor = String(j.cursor);
    for (const m of j.messages || []) {
      const id = String(m.id || (m.from + ':' + m.text));
      if (seen.has(id)) continue;
      seen.add(id); if (seen.size > 2000) seen.clear();
      if (BOT_USERNAME && store.clean(m.from).toLowerCase() === BOT_USERNAME.toLowerCase()) continue;
      await handleIncoming(m);
    }
    return { ok: true, count: (j.messages || []).length };
  } catch (e) { lastError = e.message; note({ type: 'poll-failed', error: e.message }); return { ok: false, error: e.message }; }
}
function start() {
  if (!BRIDGE) { console.log('[DM] bridge set nahi — inbox commands band, pair site + LIVE chalega'); return; }
  const secs = Math.max(5, Number(process.env.DM_POLL_SECONDS || 10));
  console.log(`[DM] bridge polling har ${secs}s, bot=@${BOT_USERNAME || '?'}`);
  pollOnce();
  setInterval(pollOnce, secs * 1000).unref();
}
module.exports = { status, sendDM, botFollow, botLike, handleIncoming, pollOnce, start, BOT_USERNAME };
