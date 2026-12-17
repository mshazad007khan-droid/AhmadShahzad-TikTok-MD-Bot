const store = require('./store');
const BOT = process.env.BOT_NAME || 'AhmadShahzad TikTok MD Bot';
const MENU = `╭━━❮ ${BOT} ❯━━⬣
┃ .menu - command list
┃ .ping - bot zinda hai?
┃ .chat <sawal> - AI chat
┃ .img <naam> - photo search
┃ .song <naam> - gaana search
┃ .video <naam> - video search
┃ .profile <username> - TikTok profile
┃ .ufpp <username> - full DP photo
┃ .rs - reaction burst
┃ .bgmusic on/off - menu music
┃ .anticall on/off - anti-spam/anti-call DM guard
┃ .owner - owner info
╰━━━━━━━━━━━━━━━━━━⬣`;

async function fetchJson(url, ms = 8000) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal, headers: { 'user-agent': 'Mozilla/5.0' } }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
async function profile(username) {
  const u = store.clean(username);
  if (!u) return 'Username likho, jaise .profile ahmadshahzad';
  try {
    const j = await fetchJson('https://www.tiktok.com/oembed?url=' + encodeURIComponent('https://www.tiktok.com/@' + u));
    return { text: `👤 @${u}\nNaam: ${j.author_name || u}\nLink: https://www.tiktok.com/@${u}`, image: j.thumbnail_url || '' };
  } catch { return `👤 @${u}\nLink: https://www.tiktok.com/@${u}\n(Profile detail TikTok ne abhi nahi di)`; }
}
async function aiChat(q) {
  if (!q) return 'Sawal likho, jaise .chat Pakistan ka capital kya hai?';
  const urls = [];
  if (process.env.AI_API_URL) urls.push(process.env.AI_API_URL.replace('{q}', encodeURIComponent(q)));
  urls.push('https://api.siputzx.my.id/api/ai/metaai?content=' + encodeURIComponent(q));
  for (const url of urls) {
    try { const j = await fetchJson(url, 15000); const t = j.data || j.result || j.response || j.message; if (t && String(t).length > 1) return String(t).slice(0, 900); } catch {}
  }
  return 'AI abhi jawab nahi de raha, thodi dair baad try karo.';
}
async function handle({ username, text, source = 'site' }) {
  const raw = String(text || '').trim();
  const [cmdRaw, ...rest] = raw.split(/\s+/);
  const cmd = (cmdRaw || '').toLowerCase().replace(/^\./, '');
  const q = rest.join(' ').trim();
  const user = username ? store.upsert(username, {}) : null;
  if (user) store.upsert(username, { commands: (user.commands || 0) + 1, lastCommand: raw, lastSource: source });
  switch (cmd) {
    case 'menu': case 'help': case 'cmdlist': return MENU;
    case 'ping': return '🏓 Pong! Bot live hai.';
    case 'owner': return `👑 Owner: @${process.env.OWNER_TIKTOK_USERNAME || 'set nahi'}\nBot: ${BOT}`;
    case 'chat': case 'ai': return aiChat(q);
    case 'img': case 'image': return q ? `🖼️ ${q}\nhttps://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}` : 'Naam likho, jaise .img maryam nawaz';
    case 'song': return q ? `🎵 ${q}\nhttps://www.youtube.com/results?search_query=${encodeURIComponent(q + ' song')}` : 'Gaane ka naam likho, jaise .song atif aslam aadat';
    case 'video': return q ? `🎬 ${q}\nhttps://www.youtube.com/results?search_query=${encodeURIComponent(q)}` : 'Video ka naam likho';
    case 'profile': { const p = await profile(q || username); return typeof p === 'string' ? p : p.text + (p.image ? '\nDP: ' + p.image : ''); }
    case 'ufpp': { // TikTok par WhatsApp jaisa full DP set nahi hota; closest: full DP photo nikaal kar dena
      const p = await profile(q || username);
      if (typeof p === 'string' || !p.image) return 'DP photo nahi mili. Username check karo.';
      return `🖼️ Full DP @${store.clean(q || username)}\n${p.image}`; }
    case 'rs': { // WhatsApp sticker-reaction TikTok par nahi; closest: live reaction burst counter/overlay
      const n = user ? (user.rsCount || 0) + 1 : 1;
      if (user) store.upsert(username, { rsCount: n });
      return `❤️🔥✨ Reaction burst! Total: ${n}`; }
    case 'bgmusic': {
      const on = q.toLowerCase() !== 'off';
      if (user) store.upsert(username, { bgmusic: on });
      return on ? '🎶 BGMusic ON (site/live overlay par chalega)' : '🔇 BGMusic OFF'; }
    case 'anticall': { // TikTok call block API nahi; closest: anti-spam/anti-call DM guard setting
      const on = q.toLowerCase() !== 'off';
      if (user) store.upsert(username, { anticall: on });
      return on ? '🛡️ AntiCall/Anti-Spam guard ON' : 'AntiCall guard OFF'; }
    default: return raw.startsWith('.') ? 'Ye command nahi mili. .menu likho.' : MENU;
  }
}
module.exports = { handle, MENU };
