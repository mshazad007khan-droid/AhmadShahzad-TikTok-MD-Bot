// TikTok LIVE connector (unofficial, read-only events)
// Username se live comments/gifts/follows parhe jate hain, password nahi chahiye.
// Live chat me bot ka message bhejna session ke baghair mumkin nahi; jawab
// overlay/log/panel me aata hai. Ye TikTok ka official API nahi, kabhi ruk sakta hai.
const store = require('./store');
const commands = require('./commands');
const conns = new Map();
const events = [];
function log(ev) { events.unshift({ at: new Date().toISOString(), ...ev }); if (events.length > 200) events.pop(); console.log('[LIVE]', ev.type, ev.username || '', ev.text || ''); }
async function connect(username) {
  const u = store.clean(username);
  if (!u) throw new Error('username khali hai');
  if (conns.has(u.toLowerCase())) return { ok: true, already: true };
  let mod;
  try { mod = await import('tiktok-live-connector'); }
  catch { log({ type: 'connector-missing', username: u, text: 'tiktok-live-connector install nahi' }); return { ok: false, error: 'LIVE connector install nahi (npm install karo)' }; }
  const Cls = mod.TikTokLiveConnection || mod.WebcastPushConnection || mod.default;
  if (!Cls) return { ok: false, error: 'LIVE connector class nahi mili' };
  const conn = new Cls(u, { processInitialData: false, enableExtendedGiftInfo: true });
  conns.set(u.toLowerCase(), conn);
  const onChat = async (d) => {
    const text = d.comment || d.text || ''; const from = (d.user && (d.user.uniqueId || d.user.nickname)) || d.uniqueId || '';
    log({ type: 'chat', username: u, from, text });
    if (String(text).trim().startsWith('.')) {
      const reply = await commands.handle({ username: from || u, text, source: 'live' });
      log({ type: 'reply', username: u, from, text: String(reply).slice(0, 300) });
    }
  };
  try {
    if (conn.on) {
      conn.on('chat', onChat);
      conn.on('gift', (d) => log({ type: 'gift', username: u, from: d.uniqueId || '', text: (d.giftName || 'gift') + ' x' + (d.repeatCount || 1) }));
      conn.on('follow', (d) => log({ type: 'follow', username: u, from: d.uniqueId || '', text: 'follow kiya, shukriya!' }));
      conn.on('share', (d) => log({ type: 'share', username: u, from: d.uniqueId || '', text: 'share kiya' }));
      conn.on('disconnected', () => { store.upsert(u, { live: false }); conns.delete(u.toLowerCase()); });
    }
    await conn.connect();
    store.upsert(u, { live: true, status: 'live-connected' });
    log({ type: 'connected', username: u, text: 'LIVE connect ho gaya' });
    return { ok: true };
  } catch (e) {
    conns.delete(u.toLowerCase()); store.upsert(u, { live: false, status: 'connected-waiting-live' });
    log({ type: 'waiting', username: u, text: 'User abhi LIVE nahi: ' + e.message });
    return { ok: false, waiting: true, error: 'User abhi LIVE nahi hai, connect save ho gaya hai.' };
  }
}
function status() { return { active: [...conns.keys()], events: events.slice(0, 50) }; }
module.exports = { connect, status, events };
