// AhmadShahzad TikTok MD Bot v4 — command dispatch
// Registry ke 798 canonical commands + aliases lib/handlers.js se chalte hain.
// v2 ke 27 commands ka behaviour preserve hai; jo TikTok-extra hain
// (vcmen, voicechange, followers, gift, welcome, antispam, ufpp, rs,
// anticall, searchcmd) woh registry count se alag hain.
'use strict';
const store = require('./store');
const registry = require('./registry');
const handlers = require('./handlers');
const BOT = handlers.BOT;
const TRACKS = handlers.TRACKS;
const EXTRAS = ['vcmen', 'voicechange', 'followers', 'gift', 'welcome', 'antispam', 'ufpp', 'rs', 'anticall', 'searchcmd'];
const FAMILY_LABEL = {
  'fun-games': '🎲 Fun & Games', 'text-tools': '🧮 Text Tools', 'logo-photo': '🖼️ Logo/Photo/Video Edit',
  islamic: '☪️ Islamic', info: 'ℹ️ Info', voice: '🎙️ Voice/Audio', settings: '⚙️ Settings/Owner',
  'media-search': '🔎 Media Search', downloaders: '⬇️ Downloaders', 'category-videos': '🎬 Category Videos',
  ai: '🤖 AI', 'profile-live': '👤 Profile/LIVE', bgmusic: '🎶 BGMusic',
};
function menuText() {
  const lines = Object.keys(FAMILY_LABEL).map((f) => `┃ ${FAMILY_LABEL[f]}: ${registry.FAMILY_COUNTS[f] || 0}  (.cmdlist ${f})`);
  const notice = store.getSetting('notice', '');
  return `╭━━❮ ${BOT()} ❯━━⬣\n┃ Commands: ${registry.TOTAL} (aliases ${registry.ALIAS_TOTAL})\n${lines.join('\n')}\n┃\n┃ .cmdlist <category|page> — commands ki list\n┃ .help <command> — kisi command ki tafseel\n┃ .searchcmd <lafz> — command dhoondo\n┃ TikTok extra: ${EXTRAS.map((e) => '.' + e).join(' ')}\n┃ .bgmusic list/on/off/<track> | .vcgirl .vcmen${notice ? '\n┃ 📢 ' + notice : ''}\n╰━━ AhmadShahzad ━━⬣`;
}
const MENU = menuText();
function cmdlistText(arg) {
  const parts = String(arg || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!parts.length) return menuText() + '\nMisal: .cmdlist fun-games  ya  .cmdlist 2';
  const pageSize = 60;
  let list; let title; let page = 1;
  if (/^\d+$/.test(parts[0])) {
    list = registry.COMMANDS; title = `Saari commands (${registry.TOTAL})`; page = Number(parts[0]);
  } else {
    const fam = Object.keys(FAMILY_LABEL).find((f) => f === parts[0] || f.startsWith(parts[0]) || FAMILY_LABEL[f].toLowerCase().includes(parts[0]));
    if (fam) { list = registry.COMMANDS.filter((c) => c.family === fam); title = `${FAMILY_LABEL[fam]} (${list.length})`; page = Number(parts[1]) || 1; }
    else {
      list = registry.COMMANDS.filter((c) => c.category === parts[0]);
      if (!list.length) return `Category nahi mili: ${parts[0]}\nCategories: ${Object.keys(FAMILY_LABEL).join(', ')}`;
      title = `${parts[0]} (${list.length})`; page = Number(parts[1]) || 1;
    }
  }
  const pages = Math.max(1, Math.ceil(list.length / pageSize));
  page = Math.min(Math.max(page, 1), pages);
  const slice = list.slice((page - 1) * pageSize, page * pageSize);
  return `╭━━❮ ${title} — page ${page}/${pages} ❯━━⬣\n` +
    slice.map((c) => `┃ .${c.name} — ${c.desc}`).join('\n') +
    (page < pages ? `\n┃ Agla page: .cmdlist ${parts[0]} ${page + 1}` : '') +
    `\n╰━━ AhmadShahzad ━━⬣`;
}
function helpText(name) {
  const clean = String(name || '').toLowerCase().replace(/^\./, '');
  if (!clean) return menuText();
  if (EXTRAS.includes(clean)) return `📌 .${clean} — TikTok extra command (v2)\nMenu: .menu`;
  const cmd = registry.resolve(clean);
  if (!cmd) return `Command nahi mili: .${clean}\nDhoondo: .searchcmd ${clean}`;
  return `📌 .${cmd.name}\n${cmd.desc}\nCategory: ${FAMILY_LABEL[cmd.family] || cmd.family} (${cmd.category})\nAliases: ${cmd.aliases.length ? cmd.aliases.map((a) => '.' + a).join(' ') : 'koi nahi'}\nUse: .${cmd.name}${cmd.needsMedia ? ' <media ka direct link>' : ' <text/naam>'}`;
}
function searchCmd(q) {
  if (!q) return 'Use: .searchcmd <lafz>  jaise .searchcmd song';
  const needle = q.toLowerCase();
  const hits = registry.COMMANDS.filter((c) => c.name.includes(needle) || c.aliases.some((a) => a.includes(needle)) || c.desc.toLowerCase().includes(needle)).slice(0, 20);
  if (!hits.length) return `"${q}" se koi command nahi mili. .menu dekho.`;
  return `🔎 "${q}" — ${hits.length} commands:\n` + hits.map((c) => `.${c.name} — ${c.desc}`).join('\n');
}
async function handle({ username, text, source = 'site' }) {
  const raw = String(text || '').trim();
  const [cmdRaw, ...rest] = raw.split(/\s+/);
  const typed = (cmdRaw || '').toLowerCase().replace(/^\./, '');
  const q = rest.join(' ').trim();
  const user = username ? store.upsert(username, {}) : null;
  if (user) store.upsert(username, { commands: (user.commands || 0) + 1, lastCommand: raw, lastSource: source });
  const ctx = {
    username: username ? store.clean(username) : '', user, source,
    set: (patch) => { if (user) store.upsert(username, patch); },
  };
  const owner = store.clean(process.env.OWNER_TIKTOK_USERNAME || '');
  const isOwner = owner && ctx.username.toLowerCase() === owner.toLowerCase();
  if (!isOwner && ctx.username && store.getSetting('bannedUsers', []).includes(ctx.username.toLowerCase())) {
    return '🚫 Tum bot se ban ho. Owner se rabta karo.';
  }
  if (!isOwner && (store.getSetting('paused', false) || store.getSetting('maintenance', false)) && typed !== 'menu') {
    return '🛠️ AhmadShahzad bot abhi maintenance/pause par hai, thodi dair baad try karo.';
  }
  // --- v2 behaviour preserve (typed naam par) ---
  switch (typed) {
    case 'menu': case 'cmenu': return q ? cmdlistText(q) : menuText();
    case 'cmdlist': case 'chelp': return cmdlistText(q);
    case 'help': return helpText(q);
    case 'searchcmd': return searchCmd(q);
    case 'bgmusic': {
      const arg = q.toLowerCase();
      if (arg === 'list' || !arg) return `🎶 AhmadShahzad BGMusic tracks:\n${TRACKS.map((t, i) => `${i + 1}. ${t}`).join('\n')}\nUse: .bgmusic vip / on / off`;
      if (arg === 'off') { ctx.set({ bgmusic: false }); return '🔇 BGMusic OFF'; }
      if (arg === 'on') { ctx.set({ bgmusic: true }); return `🎶 BGMusic ON — track: ${user?.bgmusicTrack || 'vip'}`; }
      if (TRACKS.includes(arg)) { ctx.set({ bgmusic: true, bgmusicTrack: arg }); return `🎶 BGMusic track set: ${arg} (site/live overlay)`; }
      return 'Track nahi mila. .bgmusic list likho.';
    }
    case 'vcmen': ctx.set({ voice: 'men', voiceText: q }); return `👨 Men voice ON${q ? '\n' + q : ''}\nSite par voice button se sun sakte ho.`;
    case 'voicechange': {
      const mode = q.toLowerCase();
      if (!['girl', 'men', 'off'].includes(mode)) return 'Use: .voicechange girl / men / off';
      ctx.set({ voice: mode }); return `🎙️ Voice change: ${mode.toUpperCase()}`;
    }
    case 'followers': {
      const u = store.clean(q || username); if (!u) return 'Username likho, jaise .followers ahmadshahzad';
      const p = await handlers.profile(u); const base = typeof p === 'string' ? p : p.text;
      return `${base}\nFollowers count TikTok public API reliably nahi deta, profile par check karo.`;
    }
    case 'live': {
      const u = store.clean(q || username); const rec = u ? store.get(u) : null;
      return rec?.live ? `🔴 @${u} LIVE hai, AhmadShahzad bot juda hua hai.` : `⚪ @${u || 'user'} abhi LIVE nahi / bot waiting hai. Connect site se connect karo.`;
    }
    case 'gift': {
      const n = user ? (user.giftCount || 0) + 1 : 1; ctx.set({ giftCount: n });
      return `🎁 Gift ke liye shukriya! AhmadShahzad bot counter: ${n}`;
    }
    case 'welcome': {
      const on = q.toLowerCase() !== 'off'; ctx.set({ welcome: on });
      return on ? '👋 Welcome ON — LIVE me naya banda aaye to welcome hoga.' : 'Welcome OFF';
    }
    case 'antispam': {
      const on = q.toLowerCase() !== 'off'; ctx.set({ antispam: on });
      return on ? '🛡️ AntiSpam ON — link/repeat spam guard active.' : 'AntiSpam OFF';
    }
    case 'ufpp': {
      const p = await handlers.profile(q || username);
      if (typeof p === 'string' || !p.image) return 'DP photo nahi mili. Username check karo.';
      return `🖼️ Full DP @${store.clean(q || username)}\n${p.image}`;
    }
    case 'rs': {
      const n = user ? (user.rsCount || 0) + 1 : 1; ctx.set({ rsCount: n });
      return `❤️🔥✨ Reaction burst! Total: ${n}`;
    }
    case 'anticall': {
      const on = q.toLowerCase() !== 'off'; ctx.set({ anticall: on });
      return on ? '🛡️ AntiCall/Anti-Spam guard ON' : 'AntiCall guard OFF';
    }
    case 'ig': return q && handlers.isUrl(q) ? handlers.download(q, 'Instagram') : q ? `📸 Instagram: ${q}\nhttps://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(q)}` : 'Instagram link bhejo, jaise .ig https://www.instagram.com/reel/xyz';
    default: break;
  }
  // --- registry dispatch (798 canonical + aliases) ---
  const cmd = registry.resolve(typed);
  if (cmd) {
    const reply = await handlers.dispatch(cmd, q, ctx);
    if (reply != null) return reply;
    return menuText();
  }
  return raw.startsWith('.') ? 'Ye command nahi mili. .menu likho ya .searchcmd <lafz> se dhoondo.' : menuText();
}
module.exports = {
  handle, MENU, TRACKS, EXTRAS, FAMILY_LABEL, menuText, cmdlistText, helpText, searchCmd,
  COMMANDS: registry.COMMANDS.map((c) => c.name),
  TOTAL: registry.TOTAL,
};
