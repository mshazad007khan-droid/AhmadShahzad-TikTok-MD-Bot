// DM handler module (stub / session-ready)
// TikTok ka official DM bot API nahi hai. Agar TIKTOK_BOT_SESSION_ID set ho to
// yahan bot account se DM reply bhejne ka unofficial session lag sakta hai.
// Session na ho to command ka jawab site/live overlay/log me aata hai, DM me nahi.
// Password kabhi mat mango, kabhi store mat karo.
const commands = require('./commands');
async function handleDM({ username, text }) {
  const reply = await commands.handle({ username, text, source: 'dm' });
  const hasSession = !!process.env.TIKTOK_BOT_SESSION_ID;
  return { reply, delivered: hasSession ? 'session-ready' : 'no-session', note: hasSession ? '' : 'DM session set nahi, jawab sirf panel/overlay me dikhega.' };
}
module.exports = { handleDM };
