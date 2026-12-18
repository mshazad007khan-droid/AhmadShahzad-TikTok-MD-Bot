// AhmadShahzad TikTok MD Bot v4 — admin follow/video campaigns
// Sach: paired users ke account se automatic follow/like/view NAHI ho sakta,
// unka login/session hamare paas nahi hota. Campaign har paired user ko bot
// account se DM bhejta hai (follow/like ka link ke saath) aur link clicks gin
// leta hai. Bot account khud follow/like kare to woh alag se record hota hai.
'use strict';
const store = require('./store');
const dm = require('./dm');
function campaigns() { return store.getSetting('campaigns', []); }
function save(list) { store.setSetting('campaigns', list.slice(0, 50)); }
async function create({ kind, target, url, title, baseUrl }) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const dest = kind === 'follow' ? `https://www.tiktok.com/@${store.clean(target)}` : String(url || '');
  const c = {
    id, kind, target: kind === 'follow' ? store.clean(target) : null,
    url: kind === 'video' ? dest : null, title: title || '', dest,
    createdAt: new Date().toISOString(), sent: 0, queued: 0, failed: 0, clicks: 0, clickers: [],
    botAction: null,
  };
  // Bot account khud follow/like (sirf bot account, paired users nahi)
  c.botAction = kind === 'follow' ? await dm.botFollow(c.target) : await dm.botLike(dest);
  const users = store.all();
  for (const u of users) {
    const track = `${baseUrl}/go/${id}?u=${encodeURIComponent(u.username)}`;
    const text = kind === 'follow'
      ? `👑 AhmadShahzad MD Bot\nDost, is ID ko follow kar do: @${c.target}\n👉 ${track}\nFollow karke screenshot owner ko bhej dena. Shukriya! ❤️`
      : `👑 AhmadShahzad MD Bot\nNayi video aa gayi hai${title ? ': ' + title : ''}!\n👉 ${track}\nVideo dekh kar LIKE zaroor karna. Shukriya! ❤️`;
    const r = await dm.sendDM(u.username, text);
    if (r.ok) c.sent++; else if (r.queued) c.queued++; else c.failed++;
  }
  const list = campaigns(); list.unshift(c); save(list);
  return { ...c, totalUsers: users.length };
}
function click(id, username) {
  const list = campaigns();
  const c = list.find((x) => x.id === id);
  if (!c) return null;
  c.clicks++;
  const u = store.clean(username || '');
  if (u && !c.clickers.includes(u)) c.clickers.push(u);
  save(list);
  return c;
}
module.exports = { campaigns, create, click };
