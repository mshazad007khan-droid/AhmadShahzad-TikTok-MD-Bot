// AhmadShahzad TikTok MD Bot v3 — family handlers
// Har registry command yahan dispatch hota hai. Fake success nahi:
// media/download jahan TikTok chat me file nahi ja sakti, wahan asal
// search/preview/download link ya saaf instruction milti hai.
'use strict';
const crypto = require('crypto');
const os = require('os');
const store = require('./store');
const registry = require('./registry');
const BOT = () => process.env.BOT_NAME || 'AhmadShahzad TikTok MD Bot';
const TRACKS = ['vip', 'romantic', 'sad', 'naat', 'cartoon', 'lofi'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const enc = encodeURIComponent;
const nums = (q) => (String(q).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const isUrl = (s) => { try { return ['http:', 'https:'].includes(new URL(String(s).trim()).protocol); } catch { return false; } };
const firstUrl = (q) => (String(q).match(/https?:\/\/\S+/) || [''])[0];
function hashPct(s) { let h = 0; for (const ch of String(s).toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 101; }
function bar(p) { const n = Math.round(p / 10); return '█'.repeat(n) + '░'.repeat(10 - n) + ' ' + p + '%'; }
async function fetchJson(url, ms = 8000) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal, headers: { 'user-agent': 'Mozilla/5.0 AhmadShahzad-TikTok-MD' } }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
async function aiChat(q, system) {
  if (!q) return 'Sawal likho, jaise .chat Pakistan ka capital kya hai?';
  const prompt = system ? system + '\n\n' + q : q;
  const urls = [];
  if (process.env.AI_API_URL) urls.push(process.env.AI_API_URL.replace('{q}', enc(prompt)));
  urls.push('https://api.siputzx.my.id/api/ai/metaai?content=' + enc(prompt));
  for (const url of urls) {
    try { const j = await fetchJson(url, 15000); const t = j.data || j.result || j.response || j.message; if (t && String(t).length > 1) return String(t).slice(0, 1200); } catch {}
  }
  try {
    const r = await fetch('https://text.pollinations.ai/' + enc(prompt.slice(0, 500)) + '?model=openai', { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 AhmadShahzad-TikTok-MD' } });
    const t = (await r.text()).trim();
    if (r.ok && t.length > 1 && !/Free limit|SERVICE_UNAVAILABLE|success.:false/.test(t)) return t.slice(0, 1200);
  } catch {}
  return 'AI abhi jawab nahi de raha, thodi dair baad try karo. Sawal: ' + q.slice(0, 120);
}
function platform(url) {
  const h = new URL(url).hostname.replace(/^www\./, '');
  if (h.includes('tiktok')) return 'TikTok'; if (h.includes('youtube') || h === 'youtu.be') return 'YouTube';
  if (h.includes('facebook') || h === 'fb.watch') return 'Facebook'; if (h.includes('instagram')) return 'Instagram';
  if (h.includes('pinterest') || h === 'pin.it') return 'Pinterest';
  if (h.includes('drive.google')) return 'Google Drive'; if (h.includes('mediafire')) return 'MediaFire';
  if (h.includes('terabox') || h.includes('1024tera')) return 'Terabox'; if (h.includes('github')) return 'GitHub';
  return h;
}
async function download(q, expected) {
  const url = firstUrl(q);
  if (!url) return 'Public link bhejo, jaise .dl https://www.tiktok.com/@user/video/123\nPrivate/DRM/Netflix download nahi hota.';
  const p = platform(url);
  if (expected && p !== expected) return `Ye ${p} link hai, ${expected} link bhejo ya .dl use karo.`;
  if (process.env.DL_API_URL) {
    try {
      const j = await fetchJson(process.env.DL_API_URL.replace('{url}', enc(url)), 20000);
      const link = j.download || j.url || j.result || (j.data && j.data.url);
      if (link) return `⬇️ AhmadShahzad DL — ${p}\n${link}`;
    } catch {}
  }
  let title = '';
  try {
    const oe = p === 'TikTok' ? 'https://www.tiktok.com/oembed?url=' : p === 'YouTube' ? 'https://www.youtube.com/oembed?format=json&url=' : '';
    if (oe) { const j = await fetchJson(oe + enc(url)); title = j.title || j.author_name || ''; }
  } catch {}
  return `⬇️ AhmadShahzad DL — ${p}${title ? '\n' + title : ''}\nLink: ${url}\nDirect file ke liye Railway me DL_API_URL set karo. Sirf public link, private/DRM nahi.`;
}
const ytSearch = (q) => 'https://www.youtube.com/results?search_query=' + enc(q);
const gSearch = (q) => 'https://www.google.com/search?q=' + enc(q);
const ttSearch = (q) => 'https://www.tiktok.com/search?q=' + enc(q);
async function profile(username) {
  const u = store.clean(username);
  if (!u) return 'Username likho, jaise .profile ahmadshahzad';
  try {
    const j = await fetchJson('https://www.tiktok.com/oembed?url=' + enc('https://www.tiktok.com/@' + u));
    return { text: `👤 @${u}\nNaam: ${j.author_name || u}\nLink: https://www.tiktok.com/@${u}`, image: j.thumbnail_url || '' };
  } catch { return `👤 @${u}\nLink: https://www.tiktok.com/@${u}\n(Profile detail TikTok ne abhi nahi di)`; }
}
function usage(cmd, example) { return `Use: .${cmd.name} ${example}\n${cmd.desc}`; }
function needText(cmd, q, example) { return q ? null : usage(cmd, example || '<text>'); }

/* ---------------- content banks ---------------- */
const JOKES = ['Teacher: Homework kyun nahi kiya? Student: Sir, light gayi thi. Teacher: To mombatti? Student: Maachis nahi thi. Teacher: Kyun? Student: Pooja ghar me thi. Teacher: Uthaya kyun nahi? Student: Nahaya nahi tha. Teacher: Kyun? Student: Paani nahi tha. Teacher: Kyun? Student: Motor nahi chal rahi thi. Teacher: Kyun? Student: Sir, bola na light gayi thi! 😂',
  'Doctor: Aap ko araam ki sakht zaroorat hai, neend ki goli de raha hun. Mareez: Kab khaun? Doctor: Ye aap ke liye nahi, aap ki biwi ke liye hai 😂',
  'Ek aadmi bank gaya aur bola: Mera balance check karo. Cashier: Balance to theek hai, aap khud girne wale ho 😂',
  'Pappu: Ammi, aaj school me sab ne mujhe gangster kaha. Ammi: Kyun? Pappu: Kyunke main har baat par kehta hun "samjha kya" 😎',
  'Biwi: Suno, padosan ka shohar roz phool lata hai. Shohar: To main kya karun, padosan ko phool dun? 😂'];
const FACTS = ['Octopus ke teen dil hote hain. 🐙', 'Shehad kabhi kharab nahi hota — hazaron saal purana shehad bhi khane ke qabil mila hai. 🍯',
  'Bananas halki si radioactivity rakhte hain kyunke un me potassium hota hai. 🍌', 'Samandar ki gehrai me aisi machliyan hain jo apni roshni khud banati hain. 🐟',
  'Insani dimagh jaagte hue chhoti si bulb jitni bijli banata hai. 🧠', 'Eiffel Tower garmiyon me lohe ke phailne se takreeban 15 cm lamba ho jata hai. 🗼'];
const QUOTES = ['"Sabr ka phal meetha hota hai."', '"Mehnat kabhi zaya nahi jati, waqt lagta hai."', '"Jo gir kar sambhal jaye, wahi asal jeet-ta hai."',
  '"Ilm woh daulat hai jo baantne se barhti hai."', '"Aaj ka chhota qadam kal ki bari manzil hai." — AhmadShahzad'];
const SHAYARI = ['Dil ki baat labon par aayi hai, teri yaad phir muskurayi hai 💔', 'Mohabbat me haar jeet nahi hoti, bas dil ki baat dil se hoti hai ❤️',
  'Chand ko dekha to teri yaad aayi, raat bhar neend na aayi 🌙', 'Waqt ne sikha diya sabr karna, warna dil to har baat par rota tha 🥀'];
const ADVICE = ['Aaj ek kaam mukammal karo, kal do ho jayenge.', 'Phone side par rakho, 10 minute khamoshi me socho.', 'Paani piyo, gehri saans lo, phir faisla karo.',
  'Jo baat kal par taal rahe ho, us ka pehla qadam abhi uthao.', 'Logon ki baaton se zyada apne maqsad par dhyaan do.'];
const DUAS = ['🤲 Ya Allah, hamare dilon ko sukoon, rizq me barkat aur zindagi me asani ata farma. Ameen.',
  '🤲 Ya Allah, walidain ki maghfirat farma aur un par apni rehmat nazil farma. Ameen.',
  '🤲 Ya Allah, bimaron ko shifa, pareshanon ko sukoon aur qarz-daron ko adaigi ki taufeeq de. Ameen.',
  '🤲 Allahumma inni as-aluka ilman nafi-an, wa rizqan tayyiban, wa amalan mutaqabbalan. (Ibn Majah)'];
const HADITH = ['📖 "Tum me se behtareen woh hai jo Quran seekhe aur sikhaye." (Bukhari)',
  '📖 "Safai iman ka hissa hai." (Muslim)', '📖 "Jo Allah aur aakhirat par iman rakhta hai, woh achi baat kahe ya khamosh rahe." (Bukhari/Muslim)',
  '📖 "Aamaal ka daromadar niyyaton par hai." (Bukhari)'];
const AYAT = ['📖 "Beshak mushkil ke saath asani hai." (Quran 94:6)', '📖 "Allah kisi jaan par us ki taqat se zyada bojh nahi dalta." (Quran 2:286)',
  '📖 "Mujhe yaad karo, main tumhe yaad karunga." (Quran 2:152)', '📖 "Sabr aur namaz se madad lo, beshak Allah sabr karne walon ke saath hai." (Quran 2:153)'];
const RIDDLES = [['Woh kya hai jo chalta hai magar paon nahi?', 'Waqt ⏰'], ['Woh kya hai jo bharta jata hai magar bharta nahi?', 'Dimagh / ilm 🧠'],
  ['Aisi konsi cheez hai jo todne se pehle istemal nahi hoti?', 'Anda 🥚'], ['Woh kya hai jis ke daant hain magar kaat-ta nahi?', 'Kanghi 🪮']];
const QUIZ = [['Pakistan ka darul-hukumat kya hai?', 'Islamabad'], ['Duniya ka sab se lamba darya konsa hai?', 'Nile (Darya-e-Neel)'],
  ['Pani ka chemical formula kya hai?', 'H2O'], ['Quran ki sab se lambi surah konsi hai?', 'Surah Al-Baqarah'],
  ['Cricket me ek over me kitni balls hoti hain?', '6']];
const ISLAM_QUIZ = [['Islam ke kitne arkaan hain?', '5'], ['Pehli wahi kis ghaar me nazil hui?', 'Ghaar-e-Hira'],
  ['Quran me kul kitni surah hain?', '114'], ['Ramadan ke rozay kis mahine me hote hain?', 'Ramadan (9wan Hijri mahina)']];

/* ---------------- text tools ---------------- */
function calcEval(expr) {
  const s = String(expr).replace(/\s+/g, '').replace(/\^/g, '**');
  if (!/^[0-9+\-*/%.()]+$/.test(s) || /\*\*\*/.test(s)) throw new Error('bad');
  let i = 0;
  const peek = () => s[i];
  function parseExpr() { let v = parseTerm(); while (peek() === '+' || peek() === '-') { const op = s[i++]; const r = parseTerm(); v = op === '+' ? v + r : v - r; } return v; }
  function parseTerm() { let v = parsePow(); while (peek() === '*' && s[i + 1] !== '*' || peek() === '/' || peek() === '%') { const op = s[i++]; const r = parsePow(); v = op === '*' ? v * r : op === '/' ? v / r : v % r; } return v; }
  function parsePow() { let v = parseUnary(); if (s.startsWith('**', i)) { i += 2; v = Math.pow(v, parsePow()); } return v; }
  function parseUnary() { if (peek() === '-') { i++; return -parseUnary(); } if (peek() === '+') { i++; return parseUnary(); } return parseAtom(); }
  function parseAtom() {
    if (peek() === '(') { i++; const v = parseExpr(); if (s[i++] !== ')') throw new Error('bad'); return v; }
    const m = s.slice(i).match(/^\d+(?:\.\d+)?/); if (!m) throw new Error('bad'); i += m[0].length; return Number(m[0]);
  }
  const v = parseExpr(); if (i !== s.length || !Number.isFinite(v)) throw new Error('bad'); return v;
}
const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
function toRoman(n) { const t = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let o = ''; for (const [v, r] of t) while (n >= v) { o += r; n -= v; } return o; }
function fromRoman(s) { const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }; let o = 0; for (let i = 0; i < s.length; i++) o += v[s[i]] < (v[s[i + 1]] || 0) ? -v[s[i]] : v[s[i]]; return o; }
function numWords(n) {
  const ones = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  if (n < 0) return 'minus ' + numWords(-n); if (n < 20) return ones[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? '-' + ones[n % 10] : '');
  if (n < 1000) return ones[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numWords(n % 100) : '');
  if (n < 1e6) return numWords(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + numWords(n % 1000) : '');
  if (n < 1e9) return numWords(Math.floor(n / 1e6)) + ' million' + (n % 1e6 ? ' ' + numWords(n % 1e6) : '');
  return String(n);
}
function fancyStyles(name) {
  const maps = [
    ['𝐁𝐨𝐥𝐝', 0x1D400, 0x1D41A], ['𝗦𝗮𝗻𝘀', 0x1D5D4, 0x1D5EE], ['𝘚𝘢𝘯𝘴 𝘐𝘵𝘢𝘭𝘪𝘤', 0x1D608, 0x1D622],
    ['𝒮𝒸𝓇𝒾𝓅𝓉', 0x1D49C, 0x1D4B6], ['𝔉𝔯𝔞𝔨𝔱𝔲𝔯', 0x1D504, 0x1D51E], ['𝙼𝚘𝚗𝚘', 0x1D670, 0x1D68A],
  ];
  const conv = (s, up, low) => [...s].map((ch) => /[A-Z]/.test(ch) ? String.fromCodePoint(up + ch.charCodeAt(0) - 65) : /[a-z]/.test(ch) ? String.fromCodePoint(low + ch.charCodeAt(0) - 97) : ch).join('');
  const bubble = [...name.toLowerCase()].map((ch) => /[a-z]/.test(ch) ? String.fromCodePoint(0x24D0 + ch.charCodeAt(0) - 97) : ch).join('');
  const small = name.toLowerCase().replace(/[a-z]/g, (ch) => 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'[ch.charCodeAt(0) - 97]);
  return [...maps.map(([label, up, low]) => `${label}: ${conv(name, up, low)}`),
    `Bubble: ${bubble}`, `SmallCaps: ${small}`, `VIP: ꧁༺ ${name} ༻꧂`, `King: 👑 ${name} 👑`, `Star: ★彡 ${name} 彡★`,
    `Fire: 🔥 ${name} 🔥`, `AhmadShahzad style: ⚡ ${name} ⚡`].join('\n');
}
async function translateText(text, to, from) {
  const j = await fetchJson(`https://api.mymemory.translated.net/get?q=${enc(text.slice(0, 450))}&langpair=${from || 'autodetect'}|${to}`, 12000);
  const t = j && j.responseData && j.responseData.translatedText;
  if (!t) throw new Error('no translation'); return t;
}
async function textTools(cmd, q, ctx) {
  const n = cmd.name; const ns = nums(q);
  const need = (ex) => needText(cmd, q, ex);
  switch (n) {
    case 'calc': case 'eval2': { if (!q) return usage(cmd, '2+3*4'); try { return `🧮 ${q} = ${calcEval(q)}`; } catch { return 'Hisab samajh nahi aaya. Misal: .calc (2+3)*4^2'; } }
    case 'average': case 'avgcalc': { if (!ns.length) return usage(cmd, '10 20 30'); const s = ns.reduce((a, b) => a + b, 0); const sorted = [...ns].sort((a, b) => a - b); const med = sorted[Math.floor(sorted.length / 2)]; return `📊 Numbers: ${ns.join(', ')}\nSum: ${s}\nAverage: ${(s / ns.length).toFixed(2)}\nMedian: ${med}\nMin: ${Math.min(...ns)} Max: ${Math.max(...ns)}`; }
    case 'bmi': case 'bmiindex': { if (ns.length < 2) return usage(cmd, '70 175  (kg cm)'); const bmi = ns[0] / Math.pow(ns[1] / 100, 2); const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal ✅' : bmi < 30 ? 'Overweight' : 'Obese'; return `⚖️ BMI: ${bmi.toFixed(1)} — ${cat}`; }
    case 'percent': { if (ns.length < 2) return usage(cmd, '20 500  (20% of 500)'); return `🧮 ${ns[0]}% of ${ns[1]} = ${(ns[0] * ns[1] / 100).toFixed(2)}`; }
    case 'discount': case 'discountcalc': { if (ns.length < 2) return usage(cmd, '1000 20  (price %off)'); const off = ns[0] * ns[1] / 100; return `🏷️ Price ${ns[0]} par ${ns[1]}% off = ${off.toFixed(2)} bachat\nFinal: ${(ns[0] - off).toFixed(2)}`; }
    case 'emi': { if (ns.length < 3) return usage(cmd, '100000 12 24  (loan, salana %, mahine)'); const r = ns[1] / 1200; const emi = ns[0] * r * Math.pow(1 + r, ns[2]) / (Math.pow(1 + r, ns[2]) - 1); return `🏦 EMI: ${emi.toFixed(2)}/mahina\nTotal: ${(emi * ns[2]).toFixed(2)} (sood ${(emi * ns[2] - ns[0]).toFixed(2)})`; }
    case 'splitbill': { if (ns.length < 2) return usage(cmd, '3000 4  (bill log)'); return `🧾 Har banda: ${(ns[0] / ns[1]).toFixed(2)}`; }
    case 'billsplitpro': case 'tip': { if (ns.length < 2) return usage(cmd, '3000 10 4  (bill tip% log)'); const total = ns[0] * (1 + ns[1] / 100); const people = ns[2] || 1; return `🧾 Bill ${ns[0]} + tip ${ns[1]}% = ${total.toFixed(2)}\nHar banda (${people}): ${(total / people).toFixed(2)}`; }
    case 'factorial': { const v = Math.floor(ns[0]); if (!(v >= 0 && v <= 170)) return usage(cmd, '5  (0-170)'); let f = 1n; for (let i = 2n; i <= BigInt(v); i++) f *= i; return `${v}! = ${f}`; }
    case 'fibonacci': case 'fibseq': { const c = Math.min(Math.max(Math.floor(ns[0]) || 10, 1), 50); const seq = [0, 1]; while (seq.length < c) seq.push(seq[seq.length - 1] + seq[seq.length - 2]); return '🔢 ' + seq.slice(0, c).join(', '); }
    case 'gcd': case 'gcdlcm': case 'lcm': { if (ns.length < 2) return usage(cmd, '12 18'); const g = (a, b) => b ? g(b, a % b) : a; const gcd = g(Math.abs(ns[0]), Math.abs(ns[1])); return `GCD/HCF: ${gcd}\nLCM: ${Math.abs(ns[0] * ns[1]) / gcd}`; }
    case 'isprime': case 'primechk': { const v = Math.floor(ns[0]); if (!(v >= 0)) return usage(cmd, '17'); let prime = v > 1; for (let i = 2; i * i <= v; i++) if (v % i === 0) { prime = false; break; } return `${v} ${prime ? 'prime number hai ✅' : 'prime nahi hai ❌'}`; }
    case 'power': { if (ns.length < 2) return usage(cmd, '2 10'); return `${ns[0]}^${ns[1]} = ${Math.pow(ns[0], ns[1])}`; }
    case 'sqrt': { if (!(ns[0] >= 0)) return usage(cmd, '144'); return `√${ns[0]} = ${Math.sqrt(ns[0])}`; }
    case 'leapyear': { const y = Math.floor(ns[0]) || new Date().getFullYear(); return `${y} ${((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? 'leap year hai ✅' : 'leap year nahi'}`; }
    case 'tempconv': { if (!ns.length) return usage(cmd, '37 c  ya  98.6 f'); const v = ns[0]; return /f/i.test(q) && !/c/i.test(q.replace(/f/i, '')) ? `${v}°F = ${((v - 32) * 5 / 9).toFixed(2)}°C = ${((v - 32) * 5 / 9 + 273.15).toFixed(2)}K` : `${v}°C = ${(v * 9 / 5 + 32).toFixed(2)}°F = ${(v + 273.15).toFixed(2)}K`; }
    case 'lengthconv': { if (!ns.length) return usage(cmd, '5 km  (km/m/cm/inch/ft/mile)'); const v = ns[0]; return `${v} km = ${v * 1000} m = ${(v * 0.621371).toFixed(3)} mile\n${v} m = ${(v * 3.28084).toFixed(2)} ft = ${(v * 39.3701).toFixed(2)} inch\n${v} inch = ${(v * 2.54).toFixed(2)} cm`; }
    case 'weightconv': { if (!ns.length) return usage(cmd, '70 kg'); const v = ns[0]; return `${v} kg = ${(v * 2.20462).toFixed(2)} lb = ${v * 1000} g\n${v} lb = ${(v * 0.453592).toFixed(2)} kg`; }
    case 'speedconv': { if (!ns.length) return usage(cmd, '100 kmh'); const v = ns[0]; return `${v} km/h = ${(v / 3.6).toFixed(2)} m/s = ${(v * 0.621371).toFixed(2)} mph`; }
    case 'sizeconv': { if (!ns.length) return usage(cmd, '1024 mb'); const v = ns[0]; return `${v} MB = ${(v / 1024).toFixed(3)} GB = ${v * 1024} KB\n${v} GB = ${v * 1024} MB`; }
    case 'baseconv': { const m = q.match(/(\S+)\s+(\d+)\s+(\d+)/); if (!m) return usage(cmd, 'ff 16 10  (value fromBase toBase)'); const v = parseInt(m[1], Number(m[2])); if (Number.isNaN(v)) return 'Value/base ghalat hai.'; return `${m[1]} (base ${m[2]}) = ${v.toString(Number(m[3])).toUpperCase()} (base ${m[3]})`; }
    case 'b64': case 'base64': case 'tobase64': { if (need('<text>')) return need('<text>'); return '🔐 Base64:\n' + Buffer.from(q, 'utf8').toString('base64'); }
    case 'frombase64': { if (need('<base64>')) return need('<base64>'); try { return '🔓 ' + Buffer.from(q.trim(), 'base64').toString('utf8'); } catch { return 'Base64 ghalat hai.'; } }
    case 'binary': case 'tobin': case 'tobinary': case 'texttobinary': { if (need('<text>')) return need('<text>'); return [...Buffer.from(q, 'utf8')].map((b) => b.toString(2).padStart(8, '0')).join(' '); }
    case 'binarytotext': case 'frombin': case 'frombinary': { if (need('<01000001>')) return need('<01000001>'); const bytes = q.trim().split(/\s+/).map((b) => parseInt(b, 2)); if (bytes.some(Number.isNaN)) return 'Binary ghalat hai.'; return '🔓 ' + Buffer.from(bytes).toString('utf8'); }
    case 'tohex': case 'texttohex': { if (need('<text>')) return need('<text>'); return Buffer.from(q, 'utf8').toString('hex'); }
    case 'fromhex': case 'hextotext': { if (need('<hex>')) return need('<hex>'); return '🔓 ' + Buffer.from(q.replace(/\s+/g, ''), 'hex').toString('utf8'); }
    case 'tomorse': case 'morsecode': { if (need('<text>')) return need('<text>'); if (/^[.\-\s/]+$/.test(q)) return q.split('/').map((w) => w.trim().split(/\s+/).map((c) => MORSE_REV[c] || '?').join('')).join(' '); return [...q.toLowerCase()].map((ch) => ch === ' ' ? '/' : MORSE[ch] || '').filter(Boolean).join(' '); }
    case 'frommorse': case 'unmorse': { if (need('<... --- ...>')) return need('<... --- ...>'); return q.split('/').map((w) => w.trim().split(/\s+/).map((c) => MORSE_REV[c] || '?').join('')).join(' '); }
    case 'caesar': { const m = q.match(/^(-?\d+)\s+(.+)$/s); if (!m) return usage(cmd, '3 hello  (shift text)'); const sh = ((Number(m[1]) % 26) + 26) % 26; return m[2].replace(/[a-z]/gi, (ch) => { const base = ch <= 'Z' ? 65 : 97; return String.fromCharCode((ch.charCodeAt(0) - base + sh) % 26 + base); }); }
    case 'rot13': { if (need('<text>')) return need('<text>'); return q.replace(/[a-z]/gi, (ch) => { const base = ch <= 'Z' ? 65 : 97; return String.fromCharCode((ch.charCodeAt(0) - base + 13) % 26 + base); }); }
    case 'hash': case 'hashtext': { if (need('<text>')) return need('<text>'); return ['md5', 'sha1', 'sha256'].map((a) => `${a.toUpperCase()}: ${crypto.createHash(a).update(q).digest('hex')}`).join('\n'); }
    case 'vipencrypt': case 'vipdecrypt': {
      const [pass, ...rest] = q.split('|'); const text = (rest.join('|') || '').trim();
      if (!pass || !text) return usage(cmd, 'password|text');
      const key = crypto.createHash('sha256').update(pass.trim()).digest();
      if (n === 'vipencrypt') { const buf = Buffer.from(text, 'utf8'); return '🔐 ' + Buffer.from(buf.map((b, i) => b ^ key[i % key.length])).toString('base64'); }
      try { const buf = Buffer.from(text, 'base64'); return '🔓 ' + Buffer.from(buf.map((b, i) => b ^ key[i % key.length])).toString('utf8'); } catch { return 'Encrypted text ghalat hai.'; }
    }
    case 'genpass': case 'passmaker': case 'password2': case 'vippass': { const len = Math.min(Math.max(Math.floor(ns[0]) || 16, 6), 64); const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*'; return '🔑 ' + Array.from(crypto.randomBytes(len)).map((b) => chars[b % chars.length]).join(''); }
    case 'uuid': case 'uuidgen': return '🆔 ' + Array.from({ length: Math.min(Math.floor(ns[0]) || 1, 5) }, () => crypto.randomUUID()).join('\n');
    case 'qrcode': { if (need('<text ya link>')) return need('<text ya link>'); return `⬛ QR code:\nhttps://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${enc(q)}`; }
    case 'shorturl': case 'short2': { const url = firstUrl(q); if (!url) return usage(cmd, 'https://example.com'); try { const r = await fetch('https://is.gd/create.php?format=simple&url=' + enc(url)); const t = (await r.text()).trim(); if (t.startsWith('http')) return '🔗 Short link: ' + t; throw new Error(); } catch { return 'Shortener abhi jawab nahi de raha. Asal link: ' + url; } }
    case 'urlencode': return need('<text>') || enc(q);
    case 'urldecode': try { return decodeURIComponent(q); } catch { return 'Encoded text ghalat hai.'; }
    case 'jsonformat': case 'jsonpretty': { if (need('<json>')) return need('<json>'); try { return JSON.stringify(JSON.parse(q), null, 2).slice(0, 1500); } catch (e) { return 'JSON ghalat hai: ' + e.message; } }
    case 'obfuscate': { if (need('<js code>')) return need('<js code>'); return '🛡️ Obfuscated (base64 wrap):\neval(atob("' + Buffer.from(q, 'utf8').toString('base64') + '"))\nNote: asal protection ke liye server-side obfuscator use karo.'; }
    case 'tempmail': { const name = (q.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'ahmad' + rnd(1000, 9999)); return `📧 Temp email: ${name}@1secmail.com\nInbox: https://www.1secmail.com/mailbox/?login=${name}&domain=1secmail.com\nNote: ye public temp inbox hai, private cheez mat mangwao.`; }
    case 'translate': { const m = q.match(/^(\w{2,10})\s+(.+)$/s); if (!m) return usage(cmd, 'ur hello how are you'); const langs = { urdu: 'ur', english: 'en', arabic: 'ar', hindi: 'hi', punjabi: 'pa', pashto: 'ps', sindhi: 'sd' }; const to = langs[m[1].toLowerCase()] || m[1].toLowerCase(); try { return '🌐 ' + await translateText(m[2], to); } catch { return 'Translate API abhi jawab nahi de raha.\n' + gSearch('translate ' + m[2]); } }
    case 'urdu': { if (need('<text>')) return need('<text>'); try { return '🌐 ' + await translateText(q, /[\u0600-\u06FF]/.test(q) ? 'en' : 'ur'); } catch { return aiChat(q, 'Is text ka Urdu tarjuma karo, sirf tarjuma likho:'); } }
    case 'roman': case 'romannum': { if (/^[ivxlcdm]+$/i.test(q.trim())) return `${q.toUpperCase()} = ${fromRoman(q.trim().toUpperCase())}`; const v = Math.floor(ns[0]); if (!(v >= 1 && v <= 3999)) return usage(cmd, '2026  ya  MMXXVI'); return `${v} = ${toRoman(v)}`; }
    case 'unroman': { if (!/^[ivxlcdm]+$/i.test(q.trim())) return usage(cmd, 'MMXXVI'); return `${q.toUpperCase()} = ${fromRoman(q.trim().toUpperCase())}`; }
    case 'num2words': case 'numwords': { if (!ns.length) return usage(cmd, '1234'); return numWords(Math.floor(ns[0])); }
    case 'myage': { const d = new Date(q); if (Number.isNaN(d)) return usage(cmd, '2000-01-15'); const now = new Date(); let y = now.getFullYear() - d.getFullYear(); if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) y--; const days = Math.floor((now - d) / 864e5); return `🎂 Umar: ${y} saal (${days} din)`; }
    case 'dayofweek': { const d = q ? new Date(q) : new Date(); if (Number.isNaN(d)) return usage(cmd, '2026-12-17'); return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
    case 'daysbetween': { const ds = q.match(/\d{4}-\d{2}-\d{2}/g) || []; if (ds.length < 2) return usage(cmd, '2026-01-01 2026-12-31'); return `📅 ${Math.abs(Math.round((new Date(ds[1]) - new Date(ds[0])) / 864e5))} din ka farq hai.`; }
    case 'daysleft': { const d = new Date(q); if (Number.isNaN(d)) return usage(cmd, '2027-01-01'); const diff = Math.ceil((d - Date.now()) / 864e5); return diff >= 0 ? `📅 ${diff} din baqi hain.` : `📅 Woh tareekh ${-diff} din pehle guzar gayi.`; }
    case 'timestamp': case 'unixtime': { if (ns.length && q.trim().length >= 9) return new Date(ns[0] * (String(Math.floor(ns[0])).length > 11 ? 1 : 1000)).toISOString(); const now = Date.now(); return `🕐 Abhi: ${new Date(now).toLocaleString('en-GB', { timeZone: 'Asia/Karachi' })} PKT\nUnix: ${Math.floor(now / 1000)}`; }
    case 'hijridate': case 'hijri2': return '🌙 Hijri: ' + new Intl.DateTimeFormat('en-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    case 'timer': { const sec = Math.floor(ns[0]); if (!(sec > 0)) return usage(cmd, '60  (seconds)'); return `⏲️ Timer note kar liya: ${sec} second. Khatam: ${new Date(Date.now() + sec * 1000).toLocaleTimeString('en-GB', { timeZone: 'Asia/Karachi' })} PKT\n(LIVE chat me bot khud message nahi bhej sakta, site par ye waqt dekh lo.)`; }
    case 'colorinfo': case 'hex2rgb': { const m = q.match(/#?([0-9a-f]{6})/i); if (!m) return usage(cmd, '#fe2c55'); const v = parseInt(m[1], 16); return `🎨 #${m[1].toUpperCase()}\nRGB: ${(v >> 16) & 255}, ${(v >> 8) & 255}, ${v & 255}`; }
    case 'colorpick': case 'randcolor': case 'color': { const hex = '#' + crypto.randomBytes(3).toString('hex').toUpperCase(); const v = parseInt(hex.slice(1), 16); return `🎨 Random color: ${hex}\nRGB: ${(v >> 16) & 255}, ${(v >> 8) & 255}, ${v & 255}`; }
    case 'chooseone': case 'choose': case 'randpick': case 'random': { const opts = q.split(/[|,]/).map((s) => s.trim()).filter(Boolean); if (opts.length < 2) return usage(cmd, 'chai | coffee | juice'); return '🎲 Mera faisla: ' + pick(opts); }
    case 'numrand': case 'rnum': case 'randomnumber': { const a = Math.floor(ns[0]) || 1; const b = Math.floor(ns[1]) || 100; return `🎲 Random number (${Math.min(a, b)}-${Math.max(a, b)}): ${rnd(Math.min(a, b), Math.max(a, b))}`; }
    case 'repeat': { const m = q.match(/^(\d+)\s+(.+)$/s); if (!m) return usage(cmd, '3 AhmadShahzad'); return Array(Math.min(Number(m[1]), 50)).fill(m[2]).join('\n').slice(0, 1500); }
    case 'fancyname': case 'nickgen': { if (need('<naam>')) return need('<naam>'); return '✨ ' + q + ' ke styles:\n' + fancyStyles(q.slice(0, 30)); }
    case 'vipbubble': return need('<text>') || [...q.toLowerCase()].map((ch) => /[a-z]/.test(ch) ? String.fromCodePoint(0x24D0 + ch.charCodeAt(0) - 97) : ch).join('');
    case 'smallcaps': return need('<text>') || q.toLowerCase().replace(/[a-z]/g, (ch) => 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'[ch.charCodeAt(0) - 97]);
    case 'vipsymbols': return '✨ VIP symbols (copy karo):\n꧁ ꧂ ༺ ༻ ★ ☆ ⚡ 👑 🔥 💎 ☠️ ♛ ♜ ✿ ❀ ➳ ╰☆╮ ━━━ ⬣ ⬢ ◥◤';
    case 'vipzalgo': return need('<text>') || [...q].map((ch) => ch + pick(['\u0301', '\u0308', '\u0334', '\u0313'])).join('');
    case 'lorem': case 'loremtext': { const words = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua'.split(' '); const c = Math.min(Math.floor(ns[0]) || 30, 200); return Array.from({ length: c }, (_, i) => words[i % words.length]).join(' ') + '.'; }
    case 'readmore': return need('<lamba text>') || (q.slice(0, 60) + '\n' + '\u200e'.repeat(200) + '\n' + q.slice(60));
    default: break;
  }
  // generic transforms by name
  if (!q) return usage(cmd, '<text>');
  const t = q;
  if (/uppercase|shout/.test(n)) return t.toUpperCase() + (n === 'shout' ? ' 📢' : '');
  if (/lowercase/.test(n)) return t.toLowerCase();
  if (/capitalize|titlecase/.test(n)) return t.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  if (/camelcase/.test(n)) return t.toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, c) => c.toUpperCase()).replace(/^./, (c) => c.toLowerCase());
  if (/snakecase/.test(n)) return t.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  if (/kebabcase|slugify/.test(n)) return t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (/reverse|flipstr/.test(n) && /word/.test(n)) return t.split(/\s+/).reverse().join(' ');
  if (/reverse|flip/.test(n)) { const flip = { a:'ɐ',b:'q',c:'ɔ',d:'p',e:'ǝ',f:'ɟ',g:'ƃ',h:'ɥ',i:'ᴉ',j:'ɾ',k:'ʞ',l:'l',m:'ɯ',n:'u',o:'o',p:'d',q:'b',r:'ɹ',s:'s',t:'ʇ',u:'n',v:'ʌ',w:'ʍ',x:'x',y:'ʎ',z:'z' }; return n === 'flipname' ? [...t.toLowerCase()].reverse().map((c) => flip[c] || c).join('') : [...t].reverse().join(''); }
  if (/reversecase/.test(n)) return [...t].map((c) => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('');
  if (/mock/.test(n)) return [...t].map((c, i) => i % 2 ? c.toUpperCase() : c.toLowerCase()).join('');
  if (/clap/.test(n)) return t.split(/\s+/).join(' 👏 ') + ' 👏';
  if (/nospaces/.test(n)) return t.replace(/\s+/g, '');
  if (/leet/.test(n)) return t.replace(/[aeiost]/gi, (c) => ({ a: '4', e: '3', i: '1', o: '0', s: '5', t: '7' }[c.toLowerCase()]));
  if (/owoify/.test(n)) return t.replace(/[rl]/gi, 'w') + ' OwO';
  if (/emojify/.test(n)) return [...t.toUpperCase()].map((c) => /[A-Z]/.test(c) ? String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65) : c).join(' ');
  if (/emojiart/.test(n)) return `✨🔥 ${t} 🔥✨\n⭐ ${t} ⭐`;
  if (/acronym/.test(n)) return t.split(/\s+/).map((w) => (w[0] || '').toUpperCase()).join('');
  if (/charcode/.test(n)) return [...t].map((c) => `${c}=${c.codePointAt(0)}`).join(' ');
  if (/countchar|chars|length|wordcount|words|textstats/.test(n)) return `📝 Characters: ${[...t].length}\nWords: ${t.trim() ? t.trim().split(/\s+/).length : 0}\nLines: ${t.split('\n').length}`;
  if (/vowel/.test(n)) { const v = (t.match(/[aeiou]/gi) || []).length; const c = (t.match(/[bcdfghjklmnpqrstvwxyz]/gi) || []).length; const d = (t.match(/\d/g) || []).length; return `Vowels: ${v}\nConsonants: ${c}\nDigits: ${d}`; }
  if (/palin/.test(n)) { const clean = t.toLowerCase().replace(/[^a-z0-9]/g, ''); return clean === [...clean].reverse().join('') ? `✅ "${t}" palindrome hai.` : `❌ "${t}" palindrome nahi hai.`; }
  if (/sort/.test(n)) return (/line/.test(n) ? t.split('\n') : t.split(/[\s,]+/)).filter(Boolean).sort((a, b) => a.localeCompare(b)).join(/line/.test(n) ? '\n' : ' ');
  if (/shuffle/.test(n)) { const parts = /list/.test(n) ? t.split(/[,\n]/).map((s) => s.trim()).filter(Boolean) : t.split(/\s+/); for (let i = parts.length - 1; i > 0; i--) { const j = rnd(0, i); [parts[i], parts[j]] = [parts[j], parts[i]]; } return parts.join(/list/.test(n) ? ', ' : ' '); }
  if (/unique/.test(n)) { const parts = /line/.test(n) ? t.split('\n') : t.split(/\s+/); return [...new Set(parts)].join(/line/.test(n) ? '\n' : ' '); }
  return aiChat(t, `Command ".${n}" (${cmd.desc}) ke hisab se is text par kaam karo aur sirf result do:`);
}

/* ---------------- fun & games ---------------- */
const EMOTIONS = { angry: '😡💢', bite: '😬🦷', blush: '😳🌸', bonk: '🔨😵', bored: '🥱💤', confused: '😕❓', cringe: '😬🙈', cry: '😭💧', cuddle: '🤗💕', dance: '💃🕺', facepalm: '🤦', handhold: '🤝💕', happy: '😄✨', heart: '❤️💖', highfive: '🙌✨', hot: '🥵🔥', hug: '🤗❤️', kiss: '😘💋', laugh: '😂🤣', lurk: '👀🌑', nod: '🙂👍', nom: '😋🍔', nope: '🙅❌', pat: '🫳😊', poke: '👉😆', pout: '😤🥺', punch: '👊💥', sad: '😢💔', shoot: '🔫💥 (mazak)', shrug: '🤷', shy: '🙈🌸', slap: '✋💥', sleep: '😴💤', smile: '😊🌸', smug: '😏✨', stare: '👀👁️', think: '🤔💭', thumbsup: '👍✨', tickle: '🤭🪶', wave: '👋😊', wink: '😉✨', yawn: '🥱💤', yeet: '🚀💨' };
function twoNames(q, ctx) {
  const parts = q.split(/\s+(?:aur|and|vs|&|\+)\s+|\s*[,|]\s*/i).map((s) => s.replace(/^@/, '').trim()).filter(Boolean);
  if (parts.length >= 2) return [parts[0], parts[1]];
  const words = q.replace(/^@/, '').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return [words[0], words.slice(1).join(' ')];
  return [ctx.username || 'AhmadShahzad', words[0] || 'Dost'];
}
async function funGames(cmd, q, ctx) {
  const n = cmd.name; const ns = nums(q); const me = ctx.username ? '@' + ctx.username : 'Dost';
  const target = q.replace(/^@/, '').trim() || 'dost';
  if (EMOTIONS[n] || /emoji$/.test(n)) {
    const base = n.replace(/emoji$/, '');
    const e = EMOTIONS[base] || EMOTIONS[n] || '✨';
    return `${e.repeat(3)}\n${me} ne .${n} bheja${q ? ' ' + target + ' ko' : ''}!\nGIF: https://tenor.com/search/${enc(base + ' anime')}-gifs`;
  }
  switch (n) {
    case '8ball': case 'ball8': case 'eightball': return q ? `🎱 Sawal: ${q}\nJawab: ${pick(['Bilkul haan ✅', 'Nahi, abhi nahi ❌', 'Shayad, sabr karo 🤔', 'Pakka haan 🔥', 'Mushkil hai, dobara socho', 'Qismat tumhare saath hai ✨'])}` : usage(cmd, 'kya main kamyab honga?');
    case 'yesno': return pick(['✅ Haan!', '❌ Nahi!', '🤔 Shayad...']);
    case 'coinflip': case 'coinflip2': case 'tosscoin': return '🪙 Sikka uchala... ' + pick(['HEAD 👑', 'TAIL 🦅']);
    case 'dice': { const sides = Math.min(Math.max(Math.floor(ns[0]) || 6, 2), 1000); return `🎲 Dice (1-${sides}): ${rnd(1, sides)}`; }
    case 'rolldice': { const m = q.match(/(\d+)d(\d+)/i); const count = m ? Math.min(Number(m[1]), 20) : 2; const sides = m ? Math.min(Number(m[2]), 1000) : 6; const rolls = Array.from({ length: count }, () => rnd(1, sides)); return `🎲 ${rolls.join(' + ')} = ${rolls.reduce((a, b) => a + b, 0)}`; }
    case 'rollit': { const count = Math.min(Math.max(Math.floor(ns[0]) || 1, 1), 20); const rolls = Array.from({ length: count }, () => rnd(1, 6)); return `🎲 ${rolls.join(', ')}${count > 1 ? ' = ' + rolls.reduce((a, b) => a + b, 0) : ''}`; }
    case 'slot': case 'vipslot': { const s = ['🍒', '🍋', '🔔', '⭐', '💎', '7️⃣']; const r = [pick(s), pick(s), pick(s)]; return `🎰 | ${r.join(' | ')} |\n${r[0] === r[1] && r[1] === r[2] ? '🎉 JACKPOT! AhmadShahzad VIP jeet!' : r[0] === r[1] || r[1] === r[2] ? '✨ Qareeb thay! Dobara try karo.' : '😅 Is baar nahi, phir try karo.'}`; }
    case 'rps': case 'rockpaper': { const mine = pick(['rock', 'paper', 'scissors']); const emoji = { rock: '🪨', paper: '📄', scissors: '✂️' }; const yours = (q.toLowerCase().match(/rock|paper|scissors|pathar|kaghaz|qainchi/) || [])[0]; const map = { pathar: 'rock', kaghaz: 'paper', qainchi: 'scissors' }; const y = map[yours] || yours; if (!y) return usage(cmd, 'rock / paper / scissors'); const win = (y === 'rock' && mine === 'scissors') || (y === 'paper' && mine === 'rock') || (y === 'scissors' && mine === 'paper'); return `${emoji[y]} Tum: ${y} vs Bot: ${mine} ${emoji[mine]}\n${y === mine ? '🤝 Barabar!' : win ? '🎉 Tum jeet gaye!' : '😎 Bot jeet gaya! AhmadShahzad bot strong hai.'}`; }
    case 'guess': case 'guessnum': {
      const state = ctx.user && ctx.user.guessGame;
      if (ns.length && state) {
        if (Math.floor(ns[0]) === state.target) { ctx.set({ guessGame: null }); return `🎉 Sahi jawab! Number ${state.target} tha. ${state.tries + 1} koshish me jeet gaye!`; }
        ctx.set({ guessGame: { target: state.target, tries: state.tries + 1 } });
        return ns[0] < state.target ? '⬆️ Bara number socho.' : '⬇️ Chhota number socho.';
      }
      ctx.set({ guessGame: { target: rnd(1, 100), tries: 0 } });
      return '🎯 Maine 1-100 me ek number soch liya. Jawab: .guess <number>';
    }
    case 'ttt': {
      let game = (ctx.user && ctx.user.ttt) || null;
      const cell = Math.floor(ns[0]);
      const draw = (b) => [0, 3, 6].map((r) => b.slice(r, r + 3).map((c) => c || '⬜').join('')).join('\n');
      const winner = (b) => { const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]; for (const l of lines) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return b[l[0]]; return b.every(Boolean) ? 'draw' : null; };
      if (!game || !(cell >= 1 && cell <= 9)) { game = { board: Array(9).fill('') }; ctx.set({ ttt: game }); return `❌⭕ Tic-Tac-Toe shuru! Tum ❌, bot ⭕.\n${draw(game.board)}\nChaal: .ttt 1-9 (1=upar-left, 5=beech, 9=neeche-right)`; }
      if (game.board[cell - 1]) return 'Woh khana bhara hai, doosra number do.\n' + draw(game.board);
      game.board[cell - 1] = '❌';
      let w = winner(game.board);
      if (!w) { const empty = game.board.map((c, i) => c ? -1 : i).filter((i) => i >= 0); game.board[pick(empty)] = '⭕'; w = winner(game.board); }
      ctx.set({ ttt: w ? null : game });
      return `${draw(game.board)}\n${w === '❌' ? '🎉 Tum jeet gaye!' : w === '⭕' ? '😎 Bot jeet gaya!' : w === 'draw' ? '🤝 Barabar!' : 'Tumhari chaal: .ttt 1-9'}`;
    }
    case 'scramble': { const words = ['ahmadshahzad', 'tiktok', 'pakistan', 'cricket', 'mohabbat', 'computer', 'zindagi', 'kamyabi']; const word = pick(words); const mixed = [...word].sort(() => Math.random() - 0.5).join(''); ctx.set({ scrambleWord: word }); return `🔤 Bikhre harf: ${mixed.toUpperCase()}\nJawab check: .scramble <lafz>`; }
    case 'wordchain': { const last = (ctx.user && ctx.user.wordChain) || ''; const word = q.trim().toLowerCase().split(/\s+/)[0]; if (!word) { ctx.set({ wordChain: 'ahmadshahzad' }); return '🔗 Word chain shuru: AHMADSHAHZAD\nAb D se shuru hone wala lafz: .wordchain dost'; } if (last && word[0] !== last[last.length - 1]) return `❌ Lafz "${last[last.length - 1].toUpperCase()}" se shuru hona chahiye tha.`; ctx.set({ wordChain: word }); return `✅ ${word.toUpperCase()} — ab "${word[word.length - 1].toUpperCase()}" se lafz lao!`; }
    case 'quiz': case 'brainriddle': case 'riddle': case 'pahelipk': {
      const bank = n === 'quiz' ? QUIZ : RIDDLES;
      if (q && ctx.user && ctx.user.quizAnswer) { const ok = q.toLowerCase().includes(String(ctx.user.quizAnswer).toLowerCase().split(' ')[0]); ctx.set({ quizAnswer: null }); return ok ? '🎉 Sahi jawab!' : '❌ Ghalat. Sahi jawab tha: ' + ctx.user.quizAnswer; }
      const [question, answer] = pick(bank); ctx.set({ quizAnswer: answer });
      return `🧠 ${question}\nJawab: .${n} <jawab>`;
    }
    case 'giveaway': {
      const g = store.getSetting('giveaway', { entries: [] });
      if (/winner|result|khatam/i.test(q)) { if (!g.entries.length) return 'Giveaway me koi shamil nahi hua.'; const w = pick(g.entries); store.setSetting('giveaway', { entries: [] }); return `🎉 Giveaway winner: @${w}! Mubarak ho — AhmadShahzad bot`; }
      if (/join/i.test(q) || q === '') { const u = ctx.username || 'guest'; if (!g.entries.includes(u)) { g.entries.push(u); store.setSetting('giveaway', g); } return `🎁 @${u} giveaway me shamil! Kul entries: ${g.entries.length}\nWinner: .giveaway winner`; }
      return 'Use: .giveaway join / .giveaway winner';
    }
    case 'luckydraw': { const users = store.all().map((u) => u.username); return users.length ? `🎉 Lucky draw winner: @${pick(users)}` : 'Abhi koi user connect nahi, pehle site se connect karo.'; }
    case 'duel': case 'vipduel': { const [a, b] = twoNames(q, ctx); const da = rnd(1, 6); const db = rnd(1, 6); return `⚔️ ${a} 🎲${da} vs ${b} 🎲${db}\n${da === db ? '🤝 Barabar!' : '🏆 Jeeta: ' + (da > db ? a : b)}`; }
    case 'lovecalc': case 'lovemeter': case 'friendmeter': case 'ship': case 'vipship': { const [a, b] = twoNames(q, ctx); const p = hashPct(a + '+' + b); return `💖 ${a} + ${b}\n${bar(p)}\n${p > 80 ? 'Perfect jodi! 🔥' : p > 50 ? 'Achi bonding hai ✨' : p > 25 ? 'Thodi mehnat chahiye 😅' : 'Sirf dosti hi theek hai 😂'} (mazak meter)`; }
    case 'crush': return `💘 ${me} ka secret crush card: ${pick(['Koi qareebi dost', 'LIVE me roz aane wala', 'Chup chaap pasand karne wala'])} — naam dil me rakho 😉 (mazak)`;
    case 'iqrate': case 'vipiq': case 'stupidcheck': { const p = hashPct(target + n); return `🧠 ${target} ka ${n === 'stupidcheck' ? 'bewakoofi' : 'IQ'} meter:\n${bar(p)}\n(mazak hai, dil par mat lo 😂)`; }
    case 'gaymeter': case 'howgay': { const p = hashPct(target + 'meter'); return `🌈 ${target} fun meter:\n${bar(p)}\n(sirf mazak 😂)`; }
    case 'rate': case 'rateme': case 'ratethis': { const p = hashPct(target + 'rate'); return `⭐ ${target}: ${(p / 10).toFixed(1)}/10\n${bar(p)}`; }
    case 'luckrate': case 'vipfortune': case 'fortune': case 'luckmsg': { const p = hashPct(me + new Date().toDateString()); return `🔮 Aaj ki qismat ${me}:\n${bar(p)}\n${pick(['Aaj acha din hai, kaam shuru karo ✨', 'Sabr rakho, shaam tak khabar achi hogi 🌙', 'Kisi purane dost se rabta karo 📱', 'Paise ke mamle me ehtiyaat rakho 💰'])}`; }
    case 'lucky': case 'luckyno': return `🍀 Lucky number: ${rnd(1, 99)}\n🎨 Lucky color: ${pick(['Laal', 'Neela', 'Hara', 'Sunehra', 'Gulabi', 'Kaala'])}`;
    case 'age': return `🎂 ${target} ki umar ka andaza: ${rnd(16, 45)} saal (mazak guess 😂)`;
    case 'battery': return `🔋 ${me} ke phone ki battery: ${rnd(1, 100)}%\n${pick(['Charge kar lo bhai! 😅', 'Battery full hai, LIVE lamba chalega 🔥'])} (mazak)`;
    case 'joke': case 'joke2': case 'funnyjoke': case 'jokeurdu': case 'dadjoke': case 'punjabi': return '😂 ' + pick(JOKES);
    case 'chucknorris': return '💪 ' + pick(['Chuck Norris ne ek baar calendar ko ghoora, tab se woh din gin raha hai.', 'Chuck Norris ka alarm clock us se pehle uth jata hai.']);
    case 'fact': case 'funfact': return '💡 ' + pick(FACTS);
    case 'catfact': return '🐱 Billiyan din me takreeban 12-16 ghante soti hain.';
    case 'dogfact': return '🐶 Kutte ki soonghne ki hiss insaan se hazaron guna tez hoti hai.';
    case 'advice': return '💬 ' + pick(ADVICE);
    case 'affirmation': case 'comfort': case 'motivate': case 'inspire': case 'mood': case 'mymood': return '🌸 ' + pick(['Tum kar sakte ho, bas ek qadam aur. 💪', 'Aaj mushkil hai, kal asaan hoga. Sabr rakho. 🌙', 'Tumhari mehnat rang layegi, AhmadShahzad bot tumhare saath hai. ✨', 'Gehri saans lo, muskurayo, aage barho. 😊']);
    case 'compliment': case 'compliment2': case 'praise': return `💐 ${target}, tumhari muskurahat LIVE ki roshni hai! ✨`;
    case 'insult': case 'roast': case 'softroast': case 'lightroast': return `🔥 ${target}, tum itne slow ho ke WiFi bhi tum se pehle connect ho jata hai 😂 (mazak)`;
    case 'quote': case 'quote2': case 'kquote': return '📜 ' + pick(QUOTES);
    case 'shayari2': case 'shayaripk': case 'ksad': case 'kshayari': return '🥀 ' + pick(SHAYARI);
    case 'lovelines': case 'pickup': case 'rizz': return '😏 ' + pick(['Tum Google ho kya? Kyunke tum me woh sab hai jo main dhoond raha tha.', 'Tumhari muskurahat dekh kar LIVE ka gift button khud dab gaya 🎁']);
    case 'love': return `💖 ${me} ki taraf se ${target} ke liye dher saara pyaar aur duaen! AhmadShahzad bot`;
    case 'dare': case 'dare2': case 'darepro': case 'dareq': return '🔥 Dare: ' + pick(['Agli 1 minute tak har baat me "AhmadShahzad" bolo.', 'Apni sab se purani photo status par lagao.', 'Bina hanse 30 second camera ko dekho.', 'Kisi dost ko bina wajah "shukriya" bhejo.']);
    case 'truth': case 'truth2': case 'truthpro': case 'truthq': return '🤫 Truth: ' + pick(['Tumhari sab se bari kamzori kya hai?', 'Aakhri baar kab jhoot bola tha?', 'Phone me sab se zyada waqt kis app par lagta hai?']);
    case 'neverhave': return '🙊 Never have I ever: ' + pick(['...bina nahaye LIVE aaya hun.', '...galat bande ko message bheja hai.', '...raat bhar jaag kar drama dekha hai.']);
    case 'rather': case 'wouldyou': case 'wouldyourather': case 'wyrgame': return '🤔 Would you rather: ' + pick(['Hamesha chai piyo ya hamesha coffee?', 'Bina phone ek hafta ya bina dost ek hafta?', 'Subah jaldi uthna ya raat der tak jaagna?']);
    case 'excuse': return '😅 Bahana: ' + pick(['Traffic me phans gaya tha bhai.', 'Phone ki battery khatam ho gayi thi.', 'Ammi ne kaam de diya tha, mana kaise karta?']);
    case 'goodmorning': return `🌅 Subah bakhair ${target}! Allah aaj ka din barkat wala kare. — AhmadShahzad`;
    case 'goodnight': return `🌙 Shab bakhair ${target}! Allah hafiz, meethi neend aaye. — AhmadShahzad`;
    case 'abcd': return '🔤 A B C D E F G\nH I J K L M N O P\nQ R S T U V\nW X Y Z 🎵';
    case 'count123': return '🔢 1 2 3 4 5 6 7 8 9 10 🎉';
    case 'randomword': return '📖 Random lafz: ' + pick(['sabr', 'umeed', 'mehnat', 'mohabbat', 'kamyabi', 'sukoon', 'izzat', 'dosti']);
    case 'rletter': return '🔤 Random harf: ' + pick('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
    case 'nickname': return `🏷️ ${target} ka naya nickname: ${pick(['Sher', 'Boss', 'Legend', 'VIP', 'Star', 'Don'])} ${target} 😎`;
    case 'moon': { const synodic = 29.53058867; const known = new Date('2000-01-06T18:14:00Z').getTime(); const age = ((Date.now() - known) / 864e5) % synodic; const phase = age < 1.8 ? '🌑 Naya chand' : age < 7.4 ? '🌓 Pehla chauthai' : age < 14.8 ? '🌕 Poora chand qareeb' : age < 22.1 ? '🌗 Aakhri chauthai' : '🌘 Ghat-ta chand'; return `${phase} (chand ki umar ${age.toFixed(1)} din)`; }
    case 'zodiacpro': case 'zodiacsign': {
      const m = q.match(/(\d{1,2})[-/](\d{1,2})/); if (!m) return usage(cmd, '15-08  (DD-MM)');
      const d = Number(m[1]); const mo = Number(m[2]);
      const signs = [['Capricorn ♑', 19], ['Aquarius ♒', 18], ['Pisces ♓', 20], ['Aries ♈', 19], ['Taurus ♉', 20], ['Gemini ♊', 20], ['Cancer ♋', 22], ['Leo ♌', 22], ['Virgo ♍', 22], ['Libra ♎', 22], ['Scorpio ♏', 21], ['Sagittarius ♐', 21]];
      const sign = d <= signs[mo - 1][1] ? signs[mo - 1][0] : signs[mo % 12][0];
      return `♈ Zodiac: ${sign} (mazak/astrology, asal ilm Allah ke paas hai)`;
    }
    case 'meme': return `😂 Meme mood: ${pick(['Jab WiFi chale to sab dost, jab band ho to sab ghayab 📶', 'Exam kal hai aur neend aaj hi sab se meethi hai 😴'])}\nMemes: https://www.google.com/search?tbm=isch&q=${enc(q || 'funny meme')}`;
    case 'husbando': case 'waifu': return `🖼️ ${n}: https://www.google.com/search?tbm=isch&q=${enc(n + ' anime ' + q)}`;
    case 'emotion': { const name = q.toLowerCase().trim(); if (!name) return 'Emotion likho: ' + Object.keys(EMOTIONS).slice(0, 20).join(', '); return `${EMOTIONS[name] || '✨'} ${name}\nGIF: https://tenor.com/search/${enc(name + ' anime')}-gifs`; }
    case 'feelings': return '💭 Emotion commands:\n' + Object.keys(EMOTIONS).map((e) => '.' + e).join(' ');
    case 'prank': return '🎭 Prank commands: .hack .virus .bomb .ghost .police .track .simblock .vipfbi .vipwifihack .vipdelete\n(Sab mazak hain, asal me kuch nahi hota.)';
    case 'ahmadjagar': case 'lovebhai': return '😎🔥 AHMAD SHAHZAD gang mode ON!\nHaters side par, bhai log saath khare hain. 💪\n— AhmadShahzad TikTok MD Bot';
    case 'nikal': return '😂\n███████╗\nAHMAD SHAHZAD kehta hai: NIKAL! 🚪💨 (mazak)';
    case 'slogan': case 'theme': return `✨ ${n === 'theme' ? 'Theme idea' : 'Slogan'}: "${pick(['AhmadShahzad MD — Naam hi kaafi hai 🔥', 'Bot mera, style mera 😎', 'LIVE aao, gift lao, maza pao 🎁'])}"`;
    case 'traveltip': return '✈️ ' + pick(['Safar se pehle documents ki photo phone me rakho.', 'Paani ki bottle hamesha saath rakho.', 'Hotel ka address offline save kar lo.']);
    case 'kill': case 'shoot': return `💥 ${me} ne ${target} ko fun shot mara! (sirf mazak, koi asal nuqsan nahi 😂)`;
    case 'trustrate': { const p = hashPct(target + 'trust'); return `🤝 ${target} par bharosa:\n${bar(p)} (mazak meter)`; }
    case 'hack': case 'virus': case 'bomb': case 'ghost': case 'police': case 'track': case 'simblock': case 'vipfbi': case 'vipwifihack': case 'vipdelete': {
      const scenes = { hack: '💻 Hacking shuru...\n[████░░░░] 50%\n[████████] 100%', virus: '🦠 VIRUS DETECTED!\nPhone scan ho raha hai...', bomb: '💣 Countdown: 3... 2... 1... 💥', ghost: '👻 Andhera... aawaz aayi... BOO!', police: '🚨 POLICE NOTICE: Aap ka LIVE bohot mazay ka hai!', track: '📍 Location trace ho rahi hai... mil gayi: dil ke qareeb ❤️', simblock: '📵 SIM block hone wali hai...', vipfbi: '🕵️ FBI trace: signal mil gaya...', vipwifihack: '📶 WiFi password dhoonda ja raha hai...', vipdelete: '🗑️ Saari chats delete ho rahi hain...' };
      return `${scenes[n]}\n😂 PRANK hai bhai! Asal me kuch nahi hua. — AhmadShahzad bot`;
    }
    default:
      if (/joke/.test(n)) return '😂 ' + pick(JOKES);
      if (/fact/.test(n)) return '💡 ' + pick(FACTS);
      if (/quote|shayari|sad/.test(n)) return '🥀 ' + pick(SHAYARI);
      return `🎲 .${n} — ${cmd.desc}\n${pick(JOKES)}\n${q ? 'Tum ne likha: ' + q : 'Naam likh kar try karo: .' + n + ' dost'}`;
  }
}

/* ---------------- islamic ---------------- */
const GUIDES = {
  hajj: '🕋 Hajj ki basic maloomat:\n• 8 Zil-Hajj: Mina me qayaam\n• 9 Zil-Hajj: Arafat ka wuquf (Hajj ka rukn-e-azam)\n• 10 Zil-Hajj: Rami, qurbani, halq, tawaf-e-ziyarat\n• 11-13: Mina me rami\nTafseel ke liye mufti/alim se rehnumai lo.',
  umrah: '🕋 Umrah ke arkaan:\n• Ihram bandhna\n• Kaaba ka tawaf (7 chakkar)\n• Safa-Marwah ki saee (7 chakkar)\n• Halq ya qasr (baal katwana)',
  eid: '🌙 Eid ke adab:\n• Ghusl, ache kapre, khushbu\n• Eid namaz se pehle sadqa-e-fitr (Eid-ul-Fitr)\n• Rasta badal kar jana\n• Mubarakbad: Taqabbalallahu minna wa minkum',
  fasting: '🌙 Roze ki rehnumai:\n• Sehri me barkat hai, der se khao\n• Iftar jaldi karo, khajoor/paani se\n• Gheebat aur jhoot se bacho, warna roza sirf bhooka rehna hai',
  jummah: '🕌 Jummah ke adab:\n• Ghusl, saaf kapre, khushbu\n• Surah Kahf parho\n• Jaldi masjid jao, khutba khamoshi se suno\n• Durood ki kasrat karo',
  wudu: '💧 Wuzu ke steps:\n1. Bismillah, haath dho (3x)\n2. Kulli + naak me paani (3x)\n3. Chehra dho (3x)\n4. Baazu kohniyon tak (3x)\n5. Sar ka masah + kaan\n6. Paon takhnon tak (3x)',
  zakat: '💰 Zakat: nisab (7.5 tola sona / us ki qeemat) se zyada maal par saal guzarne par 2.5%.\nHisab: .zakat <raqam>',
  ramadan: '🌙 Ramadan ki tayyari:\n• Namaz ki pabandi, Quran ki tilawat roz\n• Sehri/iftar me israf na karo\n• Sadqa aur khidmat barhao\n• Aakhri ashray me Laylatul Qadr talash karo',
  salah: '🕌 Namaz ki rehnumai:\n• Waqt par 5 namazein farz hain\n• Wuzu aur qibla rukh lazmi\n• Jamat ke saath 27 guna sawab\nAuqaat: .namaz <sheher>',
  quran: '📖 Quran seekhne ke tips:\n• Roz thora magar pabandi se parho\n• Tajweed ustaad se seekho\n• Tarjuma saath parho taake samajh aaye\n• Ek ayat par amal, phir agli',
  charity: '🤲 Sadqah ke ideas:\n• Kisi bhooke ko khana\n• Paani ka intezam\n• Yateem ki madad\n• Muskurahat bhi sadqah hai (Hadith)',
  manners: '🌸 Islamic akhlaq:\n• Sach bolo, wada nibhao\n• Walidain ka adab\n• Padosi ka khayal\n• Narmi se baat karo',
};
async function namazTimes(city) {
  const c = city || 'Lahore';
  try {
    const j = await fetchJson(`https://api.aladhan.com/v1/timingsByCity?city=${enc(c)}&country=&method=1`, 12000);
    const t = j.data.timings;
    return `🕌 Namaz auqaat — ${c}\nFajr: ${t.Fajr}\nSunrise: ${t.Sunrise}\nDhuhr: ${t.Dhuhr}\nAsr: ${t.Asr}\nMaghrib: ${t.Maghrib}\nIsha: ${t.Isha}\n(${j.data.date.readable} / ${j.data.date.hijri.date} Hijri)`;
  } catch { return `🕌 ${c} ke namaz auqaat abhi API se nahi mile.\n${gSearch(c + ' namaz timings today')}`; }
}
async function islamic(cmd, q, ctx) {
  const n = cmd.name; const ns = nums(q);
  switch (n) {
    case 'dua': case 'kdua': case 'parentsdua': case 'iftardua': case 'safardua': return pick(DUAS) + (n === 'kdua' ? '\n🤲 Ya Allah, Kashmir ke mazloomon ki madad farma. Ameen.' : '');
    case 'duacat': return `🤲 Dua categories: sehat, rizq, walidain, safar, maghfirat\n${pick(DUAS)}`;
    case 'duahelp': return '🤲 Dua ke adab:\n• Allah ki hamd aur durood se shuru karo\n• Yaqeen ke saath, haath utha kar mango\n• Apne liye aur doosron ke liye bhi mango\n• Qubooliyat me jaldi na machao';
    case 'hadith2': return pick(HADITH);
    case 'ayat2': return pick(AYAT);
    case 'durood': return '🌹 Allahumma salli ala Muhammadin wa ala aali Muhammad, kama sallaita ala Ibraheema wa ala aali Ibraheem, innaka hameedum majeed.';
    case 'istighfar': return '🤲 Astaghfirullahal azeem allazi la ilaha illa huwal hayyul qayyum wa atubu ilaih.\nRoz 100 martaba parhne ki aadat banao.';
    case 'kalima': return '☪️ 6 Kalimas:\n1. Tayyiba: La ilaha illallah Muhammadur Rasulullah\n2. Shahadat: Ashhadu an la ilaha illallah wa ashhadu anna Muhammadan abduhu wa rasuluh\n3. Tamjeed: Subhanallahi walhamdulillahi wa la ilaha illallahu wallahu akbar\n4. Tauheed: La ilaha illallah wahdahu la shareeka lah...\n5. Astaghfar: Astaghfirullah rabbi min kulli zambin...\n6. Radd-e-Kufr: Allahumma inni a-oozu bika an ushrika bika shai-an wa ana a-lam...';
    case 'allahname': {
      try { const j = await fetchJson('https://api.aladhan.com/v1/asmaAlHusna', 12000); const names = j.data.slice(0, 99).map((x, i) => `${i + 1}. ${x.transliteration} — ${x.en.meaning}`); return '☪️ Allah ke 99 naam:\n' + names.join('\n').slice(0, 1800); }
      catch { return '☪️ Allah ke 99 naam:\n' + gSearch('Allah ke 99 naam Asma ul Husna list'); }
    }
    case 'namaz': case 'namaz2': case 'allnamaz': case 'knamaz': return namazTimes(q || (n === 'knamaz' ? 'Srinagar' : 'Lahore'));
    case 'hijri2': return '🌙 Hijri tareekh: ' + new Intl.DateTimeFormat('en-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    case 'islamicmonths': return '🌙 Hijri mahine:\n1 Muharram, 2 Safar, 3 Rabi-ul-Awwal, 4 Rabi-us-Sani, 5 Jumada-ul-Awwal, 6 Jumada-us-Sani, 7 Rajab, 8 Shaban, 9 Ramadan, 10 Shawwal, 11 Zil-Qaad, 12 Zil-Hajj';
    case 'zakat': { if (!ns.length) return usage(cmd, '1000000  (kul maal)'); return `💰 Maal: ${ns[0]}\nZakat (2.5%): ${(ns[0] * 0.025).toFixed(2)}\n(Nisab aur saal ki shart alim se confirm karo.)`; }
    case 'islamicquiz': case 'islamquiz': {
      if (q && ctx.user && ctx.user.quizAnswer) { const ok = q.toLowerCase().includes(String(ctx.user.quizAnswer).toLowerCase().split(' ')[0]); const ans = ctx.user.quizAnswer; ctx.set({ quizAnswer: null }); return ok ? '🎉 Sahi jawab!' : '❌ Ghalat. Sahi jawab: ' + ans; }
      const [question, answer] = pick(ISLAM_QUIZ); ctx.set({ quizAnswer: answer });
      return `☪️ Islamic quiz: ${question}\nJawab: .${n} <jawab>`;
    }
    case 'zikr': case 'zikrstart': {
      const count = n === 'zikrstart' ? 0 : ((ctx.user && ctx.user.zikr) || 0) + (Math.floor(ns[0]) || 1);
      ctx.set({ zikr: count });
      return `📿 Zikr counter: ${count}\nSubhanAllah, Alhamdulillah, Allahu Akbar\n(.zikr likhne se +1, .zikrstart se reset)`;
    }
    case 'surah': {
      const num = Math.floor(ns[0]);
      if (!(num >= 1 && num <= 114)) return usage(cmd, '36  (1-114)');
      try { const j = await fetchJson('https://api.alquran.cloud/v1/surah/' + num, 12000); const d = j.data; return `📖 Surah ${d.number}: ${d.englishName} (${d.name})\nMatlab: ${d.englishNameTranslation}\nAyat: ${d.numberOfAyahs}\nNazil: ${d.revelationType}`; }
      catch { return `📖 Surah ${num}:\n${gSearch('Quran surah ' + num + ' info')}`; }
    }
    case 'quransearch': {
      if (!q) return usage(cmd, 'sabr');
      try { const j = await fetchJson(`https://api.alquran.cloud/v1/search/${enc(q)}/all/en`, 12000); const m = (j.data.matches || []).slice(0, 3); if (m.length) return '📖 Quran search "' + q + '":\n' + m.map((x) => `• ${x.surah.englishName} ${x.numberInSurah}: ${x.text.slice(0, 160)}`).join('\n'); throw new Error(); }
      catch { return `📖 Quran me "${q}" search:\nhttps://quran.com/search?q=${enc(q)}`; }
    }
    case 'ramadancount': {
      const now = new Date();
      const hijriMonth = Number(new Intl.DateTimeFormat('en-u-ca-islamic', { month: 'numeric' }).format(now));
      return hijriMonth === 9 ? '🌙 Ramadan chal raha hai! Mubarak ho.' : `🌙 Abhi Hijri mahina ${hijriMonth} hai, Ramadan 9wan mahina hai — takreeban ${(9 - hijriMonth + 12) % 12} mahine baqi.\nPakki tareekh chand par hai.`;
    }
    case 'pillarsislam': return '☪️ Islam ke 5 arkaan:\n1. Kalima Shahadat\n2. Namaz\n3. Zakat\n4. Roza (Ramadan)\n5. Hajj (istitaat ho to)';
    case 'pillarsiman': return '☪️ Iman ke 6 arkaan:\n1. Allah par\n2. Farishton par\n3. Kitabon par\n4. Rasoolon par\n5. Aakhirat ke din par\n6. Taqdeer par (achi buri Allah ki taraf se)';
    case 'islamicvid': case 'islamicvideo': case 'naatvideo': case 'prophetvideo': case 'islamiccartoon': {
      const term = q || { islamicvid: 'islamic bayan', islamicvideo: 'islamic lecture', naatvideo: 'naat sharif', prophetvideo: 'prophet stories cartoon', islamiccartoon: 'islamic cartoon kids' }[n];
      return `🕌 ${cmd.desc}: ${term}\nYouTube: ${ytSearch(term)}\nTikTok: ${ttSearch(term)}`;
    }
    case 'namemeaning': { if (!q) return usage(cmd, 'Ahmad'); return aiChat(q, 'Is Islamic naam ka matlab Roman Urdu me 2-3 lines me batao:'); }
    default: break;
  }
  for (const [key, text] of Object.entries(GUIDES)) if (n.includes(key)) return text;
  if (/guide|adab|manners|character|cleanliness|patience|shukr|truth|sadaqah|charity|repent|halal|family|vocab|event|learning/.test(n)) {
    return `☪️ ${cmd.desc}\n${pick(['Niyat saaf rakho, amal chhota ho magar pabandi se ho.', 'Allah ki raza sab se pehle, logon ki khushi baad me.', 'Ilm seekho aur us par amal karo — yahi asal kamyabi hai.'])}\nTafseel: ${gSearch(cmd.desc + ' islamic guide')}`;
  }
  return `☪️ ${cmd.desc}\n${pick(DUAS)}\nMazeed: ${gSearch(cmd.desc)}`;
}

/* ---------------- info ---------------- */
async function info(cmd, q, ctx) {
  const n = cmd.name;
  try {
    switch (n) {
      case 'weather': case 'kweather': {
        const city = q || (n === 'kweather' ? 'Srinagar' : 'Lahore');
        const j = await fetchJson('https://wttr.in/' + enc(city) + '?format=j1', 12000);
        const c = j.current_condition[0];
        return `🌤️ Mausam — ${city}\n${c.weatherDesc[0].value}, ${c.temp_C}°C (mehsoos ${c.FeelsLikeC}°C)\nNami: ${c.humidity}% | Hawa: ${c.windspeedKmph} km/h`;
      }
      case 'weatherweek': {
        const city = q || 'Lahore';
        const j = await fetchJson('https://wttr.in/' + enc(city) + '?format=j1', 12000);
        return `🌤️ ${city} forecast:\n` + j.weather.slice(0, 7).map((d) => `${d.date}: ${d.mintempC}-${d.maxtempC}°C ${d.hourly[4].weatherDesc[0].value}`).join('\n');
      }
      case 'crypto': {
        const coin = (q || 'bitcoin').toLowerCase().replace(/\s+/g, '-');
        const j = await fetchJson(`https://api.coingecko.com/api/v3/simple/price?ids=${enc(coin)}&vs_currencies=usd,pkr&include_24hr_change=true`, 12000);
        const d = j[coin]; if (!d) throw new Error('coin nahi mila');
        return `🪙 ${coin}\nUSD: $${d.usd}\nPKR: Rs ${Math.round(d.pkr).toLocaleString()}\n24h change: ${(d.usd_24h_change || 0).toFixed(2)}%`;
      }
      case 'currency': {
        const m = q.match(/([\d.]+)\s*([a-z]{3})\s+(?:to\s+)?([a-z]{3})/i);
        if (!m) return usage(cmd, '100 usd pkr');
        const j = await fetchJson(`https://api.frankfurter.app/latest?amount=${m[1]}&from=${m[2].toUpperCase()}&to=${m[3].toUpperCase()}`, 12000);
        const rate = j.rates[m[3].toUpperCase()]; if (!rate) throw new Error('currency nahi mili');
        return `💱 ${m[1]} ${m[2].toUpperCase()} = ${rate.toLocaleString()} ${m[3].toUpperCase()}`;
      }
      case 'wiki': {
        if (!q) return usage(cmd, 'Pakistan');
        const j = await fetchJson('https://en.wikipedia.org/api/rest_v1/page/summary/' + enc(q.replace(/\s+/g, '_')), 12000);
        return `📚 ${j.title}\n${(j.extract || '').slice(0, 700)}\n${j.content_urls?.desktop?.page || ''}`;
      }
      case 'define': {
        if (!q) return usage(cmd, 'serendipity');
        const j = await fetchJson('https://api.dictionaryapi.dev/api/v2/entries/en/' + enc(q.split(/\s+/)[0]), 12000);
        const meaning = j[0].meanings[0];
        return `📖 ${j[0].word} (${meaning.partOfSpeech})\n${meaning.definitions[0].definition}`;
      }
      case 'capital': case 'countryinfo': case 'population': case 'languages': case 'flag': {
        const country = q || 'Pakistan';
        const j = await fetchJson('https://restcountries.com/v3.1/name/' + enc(country) + '?fields=name,capital,population,languages,flags,region,currencies', 12000);
        const c = j[0];
        return `🌍 ${c.name.common}\nDarul-hukumat: ${(c.capital || []).join(', ')}\nAabadi: ${c.population.toLocaleString()}\nRegion: ${c.region}\nZubanein: ${Object.values(c.languages || {}).join(', ')}\nJhanda: ${c.flags?.png || ''}`;
      }
      case 'github': {
        const user = (q || '').replace(/^@/, ''); if (!user) return usage(cmd, 'torvalds');
        const j = await fetchJson('https://api.github.com/users/' + enc(user), 12000);
        return `🐙 GitHub @${j.login}\nNaam: ${j.name || '-'}\nFollowers: ${j.followers} | Repos: ${j.public_repos}\n${j.html_url}`;
      }
      case 'npm': {
        if (!q) return usage(cmd, 'express');
        const j = await fetchJson('https://registry.npmjs.org/' + enc(q.split(/\s+/)[0]) + '/latest', 12000);
        return `📦 npm: ${j.name}@${j.version}\n${j.description || ''}\nInstall: npm install ${j.name}`;
      }
      case 'pokemon': {
        const name = (q || 'pikachu').toLowerCase();
        const j = await fetchJson('https://pokeapi.co/api/v2/pokemon/' + enc(name), 12000);
        return `⚡ ${j.name.toUpperCase()}\nType: ${j.types.map((t) => t.type.name).join(', ')}\nHeight: ${j.height / 10}m Weight: ${j.weight / 10}kg\n${j.sprites?.front_default || ''}`;
      }
      case 'ip2': case 'iplookup': {
        const ip = q.trim(); if (!ip) return usage(cmd, '8.8.8.8');
        const j = await fetchJson('http://ip-api.com/json/' + enc(ip), 12000);
        if (j.status !== 'success') throw new Error('IP nahi mila');
        return `🌐 IP: ${j.query}\nMulk: ${j.country} | Sheher: ${j.city}\nISP: ${j.isp}`;
      }
      case 'apicheck': {
        const url = firstUrl(q); if (!url) return usage(cmd, 'https://example.com');
        const start = Date.now();
        try { const r = await fetch(url, { signal: AbortSignal.timeout(10000) }); return `🩺 ${url}\nStatus: ${r.status} ${r.ok ? '✅' : '⚠️'}\nTime: ${Date.now() - start}ms`; }
        catch (e) { return `🩺 ${url}\n❌ Jawab nahi aaya (${Date.now() - start}ms): ${e.message}`; }
      }
      case 'date': case 'dayinfo': {
        const now = new Date();
        return `📅 ${now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Karachi' })}\n🕐 ${now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Karachi' })} PKT\n🌙 Hijri: ${new Intl.DateTimeFormat('en-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(now)}`;
      }
      case 'timein': case 'timezone': case 'worldtime': {
        const zones = { karachi: 'Asia/Karachi', lahore: 'Asia/Karachi', dubai: 'Asia/Dubai', london: 'Europe/London', 'new york': 'America/New_York', tokyo: 'Asia/Tokyo', riyadh: 'Asia/Riyadh', delhi: 'Asia/Kolkata', sydney: 'Australia/Sydney', paris: 'Europe/Paris' };
        if (n === 'worldtime' || !q) return '🕐 Duniya ke waqt:\n' + Object.entries(zones).slice(0, 8).map(([city, tz]) => `${city}: ${new Date().toLocaleTimeString('en-GB', { timeZone: tz })}`).join('\n');
        const tz = zones[q.toLowerCase()] || q;
        return `🕐 ${q}: ${new Date().toLocaleString('en-GB', { timeZone: tz })}`;
      }
      case 'sunriseset': {
        const city = q || 'Lahore';
        const j = await fetchJson(`https://api.aladhan.com/v1/timingsByCity?city=${enc(city)}&country=&method=1`, 12000);
        return `🌅 ${city}\nSunrise: ${j.data.timings.Sunrise}\nMaghrib/Sunset: ${j.data.timings.Maghrib}`;
      }
      case 'uptime': case 'server': {
        const s = Math.floor(process.uptime());
        return `⏱️ ${BOT()} uptime: ${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m ${s % 60}s\nRAM: ${Math.round(process.memoryUsage().rss / 1048576)}MB | Node ${process.version}`;
      }
      case 'nettest': {
        const start = Date.now();
        try { await fetchJson('https://api.aladhan.com/v1/methods', 8000); return `🌐 Internet: ✅ (${Date.now() - start}ms)\nDownload system: DL_API_URL ${process.env.DL_API_URL ? 'set hai ✅' : 'set nahi — direct file nahi aayegi, search/info link milega'}`; }
        catch { return '🌐 Internet test fail — server se bahar rabta nahi ho raha.'; }
      }
      case 'truecaller': {
        const digits = q.replace(/\D/g, '');
        if (digits.length < 7) return usage(cmd, '+923001234567');
        const country = digits.startsWith('92') ? 'Pakistan 🇵🇰' : digits.startsWith('91') ? 'India 🇮🇳' : digits.startsWith('971') ? 'UAE 🇦🇪' : digits.startsWith('966') ? 'Saudi Arabia 🇸🇦' : 'Unknown';
        return `📱 Number: +${digits}\nMulk: ${country}\nNaam/owner ki private info bot nahi deta (privacy). Spam check: ${gSearch('+' + digits + ' spam')}`;
      }
      case 'movieinfo': case 'movies': {
        if (!q) return usage(cmd, 'jawan');
        return `🎬 Movie: ${q}\nInfo/rating: ${gSearch(q + ' movie imdb rating')}\nTrailer: ${ytSearch(q + ' official trailer')}`;
      }
      case 'steam': {
        if (!q) return usage(cmd, 'gta v');
        const j = await fetchJson('https://store.steampowered.com/api/storesearch/?term=' + enc(q) + '&l=en&cc=US', 12000);
        const item = (j.items || [])[0]; if (!item) throw new Error('game nahi mila');
        return `🎮 Steam: ${item.name}\nPrice: ${item.price ? '$' + (item.price.final / 100).toFixed(2) : 'Free/unknown'}\nhttps://store.steampowered.com/app/${item.id}`;
      }
      case 'mcserver': {
        const host = q.trim() || 'play.hypixel.net';
        const j = await fetchJson('https://api.mcsrvstat.us/3/' + enc(host), 12000);
        return j.online ? `⛏️ Minecraft ${host}: ONLINE ✅\nPlayers: ${j.players.online}/${j.players.max}` : `⛏️ Minecraft ${host}: offline ya jawab nahi.`;
      }
      default: break;
    }
    if (n.startsWith('anime')) {
      const term = q || 'naruto';
      const endpoints = { animetop: 'https://api.jikan.moe/v4/top/anime?limit=5', animeairing: 'https://api.jikan.moe/v4/seasons/now?limit=5', animeupcoming: 'https://api.jikan.moe/v4/seasons/upcoming?limit=5', animeseason: 'https://api.jikan.moe/v4/seasons/now?limit=5', animegenres: null, animequote: null };
      if (n === 'animegenres') return '🎌 Anime genres: Action, Adventure, Comedy, Drama, Fantasy, Horror, Mystery, Romance, Sci-Fi, Slice of Life, Sports, Supernatural';
      if (n === 'animequote') return '🎌 ' + pick(['"Jo haar maan le, woh wahin ruk jata hai."', '"Apne khwab par yaqeen rakho, raasta khud bane ga."']);
      if (n === 'animefacts') return '🎌 ' + pick(FACTS);
      const url = endpoints[n] || `https://api.jikan.moe/v4/anime?q=${enc(term)}&limit=3`;
      const j = await fetchJson(url, 15000);
      const list = (j.data || []).slice(0, 5);
      if (!list.length) throw new Error('anime nahi mila');
      return '🎌 Anime:\n' + list.map((a) => `• ${a.title} ⭐${a.score || '-'} (${a.year || a.aired?.prop?.from?.year || ''})\n  ${a.url}`).join('\n');
    }
    if (/kfacts|kfood|kkahwa|knoonchai|kplaces/.test(n)) {
      const bank = {
        kfacts: '🏔️ Kashmir ko "zameen par jannat" kaha jata hai. Dal Lake, Gulmarg aur Pahalgam mashhoor hain.',
        kfood: '🍽️ Kashmiri khane: Rogan Josh, Yakhni, Dum Aloo, Gustaba, Kahwa chai.',
        kkahwa: '🍵 Kahwa: paani me elaichi, dalchini, kesar ubalo, sabz chai patti daalo, badam kat kar upar se. Shehad se meetha karo.',
        knoonchai: '🫖 Noon Chai (gulabi chai): chai patti + soda + doodh + namak, ubalne par gulabi rang aata hai.',
        kplaces: '🏔️ Kashmir ki jaghen: Dal Lake, Gulmarg, Sonamarg, Pahalgam, Betaab Valley.',
      };
      return bank[n] + (q ? '\n' + gSearch(q + ' kashmir') : '');
    }
  } catch (e) {
    return `ℹ️ .${n} — ${cmd.desc}\n${q ? 'Search: ' + gSearch(q + ' ' + cmd.desc) + '\n' : ''}(Live API abhi jawab nahi de raha, upar wala link check karo.)`;
  }
  // search-link info commands (ff, mlbb, airport, livescore...)
  const term = q || cmd.desc;
  if (n === 'livescore') return `🏏 Live cricket score:\n${gSearch('live cricket score today')}\nhttps://www.espncricinfo.com/live-cricket-score`;
  return `ℹ️ ${cmd.desc}${q ? ': ' + q : ''}\n${gSearch(term)}\nYouTube: ${ytSearch(term)}`;
}

/* ---------------- downloaders / category / media ---------------- */
async function downloaders(cmd, q, ctx) {
  const n = cmd.name; const url = firstUrl(q);
  switch (n) {
    case 'song': return q ? (url ? download(q) : `🎵 ${q}\n${ytSearch(q + ' song')}\nAudio download ke liye gaane ka YouTube link .dl se bhejo.`) : 'Gaane ka naam likho, jaise .song atif aslam aadat';
    case 'video': case 'videosong': return q ? (url ? download(q) : `🎬 ${q}\n${ytSearch(q + (n === 'videosong' ? ' video song' : ''))}`) : 'Video ka naam likho';
    case 'movie': case 'moviebox': return q ? `🎬 Movie: ${q}\nTrailer: ${ytSearch(q + ' movie trailer')}\nInfo: ${gSearch(q + ' movie')}\nNetflix/DRM wali paid movie download nahi hoti.` : usage(cmd, 'jawan');
    case 'drama': return q ? `📺 Drama: ${q}\n${ytSearch(q + ' drama episode 1')}\n${gSearch(q + ' drama')}` : usage(cmd, 'terebin');
    case 'apk': return q ? `📱 APK search: ${q}\nAptoide: https://en.aptoide.com/search?query=${enc(q)}\nPlay Store: https://play.google.com/store/search?q=${enc(q)}&c=apps\n(Sirf bharosay wali jagah se install karo.)` : usage(cmd, 'whatsapp');
    case 'botscript': return '👑 Bot script owner-only hai, public download nahi milta. Apna bot chahiye to owner se rabta karo: .owner';
    case 'gitclone': {
      const m = q.match(/github\.com\/([\w.-]+)\/([\w.-]+)/);
      if (!m) return usage(cmd, 'https://github.com/user/repo');
      const repo = m[2].replace(/\.git$/, '');
      return `🐙 ${m[1]}/${repo} ZIP download:\nhttps://codeload.github.com/${m[1]}/${repo}/zip/refs/heads/main\n(Agar main branch na ho to GitHub page par Code > Download ZIP.)`;
    }
    case 'gdrive': {
      const m = q.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([\w-]+)/);
      if (!m) return usage(cmd, 'https://drive.google.com/file/d/FILE_ID/view');
      return `📁 Google Drive direct download:\nhttps://drive.google.com/uc?export=download&id=${m[1]}\n(File public honi chahiye.)`;
    }
    case 'image2url': case 'url': case 'url1': case 'url2': case 'url3': case 'url4': case 'url5':
      return url ? `🔗 Tumhara media link:\n${url}\nIs link ko kahin bhi share kar sakte ho.` : `🖼️ Photo/video ka direct link bhejo, jaise .${n} https://example.com/photo.jpg\nTikTok chat se file upload bot tak nahi aati, is liye link lazmi hai.`;
    case 'pinphoto': case 'pinvideo': case 'pinterest':
      return url ? download(q, 'Pinterest') : q ? `📌 Pinterest ${n === 'pinvideo' ? 'video' : 'photo'}: ${q}\nhttps://www.pinterest.com/search/pins/?q=${enc(q)}` : usage(cmd, 'pin link ya naam');
    case 'capcut': return url ? download(q) : `🎬 CapCut templates:\n${gSearch('capcut template ' + (q || 'viral'))}\nTemplate ka link bhejo to download info milegi.`;
    case 'ttmp3': return url ? download(q, 'TikTok') : q ? `🎵 TikTok audio: ${q}\n${ttSearch(q + ' sound')}` : usage(cmd, 'tiktok video link');
    case 'terabox': case 'mediafire': return url ? download(q) : usage(cmd, 'public ' + n + ' link');
    case 'ig3': case 'igdl': case 'igdl2': case 'igdl4': return url ? download(q, 'Instagram') : q ? `📸 Instagram: ${q}\nhttps://www.instagram.com/explore/search/keyword/?q=${enc(q)}` : usage(cmd, 'instagram link');
    case 'fb': return url ? download(q, 'Facebook') : q ? `📘 Facebook video: ${q}\nhttps://www.facebook.com/search/videos/?q=${enc(q)}` : usage(cmd, 'facebook link');
    case 'tiktok': return url ? download(q, 'TikTok') : q ? `🎵 TikTok: ${q}\n${ttSearch(q)}` : usage(cmd, 'tiktok link');
    case 'yt': return url ? download(q, 'YouTube') : q ? `▶️ YouTube: ${q}\n${ytSearch(q)}` : usage(cmd, 'youtube link ya naam');
    case 'dl': return download(q);
    default: return url ? download(q) : q ? `⬇️ ${cmd.desc}: ${q}\n${ytSearch(q)}\n${gSearch(q)}` : usage(cmd, 'public link ya naam');
  }
}
function categoryVideos(cmd, q) {
  const n = cmd.name;
  if (n === 'socialvideos') return '🎬 Social video commands:\nTikTok: .ttfunny .ttsad .ttromance .ttattitude .ttislamic\nFacebook: .fbfunny .fbsad .fbromance .fbattitude .fbislamic\nInstagram: .igfunny .igsad .igromance .igattitude .igislamic\nAur: .cartoon .couple .romance .sadvideo .ksong .kvideo';
  const words = { cartoon: 'cartoon episode urdu', couple: 'couple status video', romance: 'romantic status video', sadvideo: 'sad status video', ksong: 'kashmiri song', kvideo: 'kashmir video', kvideosong: 'kashmiri video song' };
  let term = words[n];
  if (!term) { const m = n.match(/^(tt|fb|ig)(attitude|funny|islamic|romance|sad)$/); term = m ? m[2] + ' status video' : n; }
  const search = (q ? q + ' ' : '') + term;
  const fresh = '\n(Har baar fresh search — naam likho to wahi video milega.)';
  if (n.startsWith('tt') || n === 'kvideo') return `🎵 TikTok ${term}: ${q || 'fresh'}\n${ttSearch(search)}${fresh}`;
  if (n.startsWith('fb')) return `📘 Facebook ${term}: ${q || 'fresh'}\nhttps://www.facebook.com/search/videos/?q=${enc(search)}\nYouTube: ${ytSearch(search)}${fresh}`;
  if (n.startsWith('ig')) return `📸 Instagram ${term}: ${q || 'fresh'}\nhttps://www.instagram.com/explore/search/keyword/?q=${enc(search)}\nYouTube: ${ytSearch(search)}${fresh}`;
  return `🎬 ${term}: ${q || 'fresh'}\nYouTube: ${ytSearch(search)}\nTikTok: ${ttSearch(search)}${fresh}`;
}
async function mediaSearch(cmd, q) {
  const n = cmd.name;
  const waifuPics = { animecuddle: 'cuddle', animedance: 'dance', animehandhold: 'handhold', animehappy: 'happy', animehighfive: 'highfive', animehug: 'hug', animekiss: 'kiss', animepat: 'pat', animesmile: 'smile', animewave: 'wave', animewink: 'wink', neko: 'neko', waifu: 'waifu', randomanime: 'waifu' };
  try {
    if (n === 'cat') { const j = await fetchJson('https://api.thecatapi.com/v1/images/search'); return '🐱 Billi:\n' + j[0].url; }
    if (n === 'dog') { const j = await fetchJson('https://dog.ceo/api/breeds/image/random'); return '🐶 Kutta:\n' + j.message; }
    if (n === 'fox') { const j = await fetchJson('https://randomfox.ca/floof/'); return '🦊 Lomri:\n' + j.image; }
    if (n === 'panda') { const j = await fetchJson('https://some-random-api.com/animal/panda'); return `🐼 Panda:\n${j.image}\n${j.fact || ''}`; }
    if (waifuPics[n]) { const j = await fetchJson('https://api.waifu.pics/sfw/' + waifuPics[n]); return `🎌 ${cmd.desc}:\n${j.url}`; }
    if (n === 'animegif') { const j = await fetchJson('https://api.waifu.pics/sfw/' + pick(['hug', 'pat', 'kiss', 'dance', 'wave', 'smile'])); return '🎌 Anime GIF:\n' + j.url; }
  } catch { /* fallback below */ }
  switch (n) {
    case 'img': return q ? `🖼️ ${q}\nhttps://www.google.com/search?tbm=isch&q=${enc(q)}` : 'Naam likho, jaise .img maryam nawaz';
    case 'wallpapers': return `🖼️ Wallpaper: ${q || 'HD'}\nhttps://www.google.com/search?tbm=isch&q=${enc((q || 'hd') + ' wallpaper 4k')}\nUnsplash: https://unsplash.com/s/photos/${enc(q || 'wallpaper')}`;
    case 'randompic': return '🖼️ Random wallpaper:\nhttps://picsum.photos/1080/1920?random=' + rnd(1, 99999);
    case 'kphoto': return `🏔️ Kashmir photo:\nhttps://www.google.com/search?tbm=isch&q=${enc('kashmir valley ' + q)}`;
    case 'lyrics': return q ? `🎤 Lyrics: ${q}\n${gSearch(q + ' lyrics')}\nGenius: https://genius.com/search?q=${enc(q)}` : usage(cmd, 'atif aslam aadat');
    case 'ssweb': case 'webshot': { const url = firstUrl(q) || (q ? 'https://' + q.replace(/\s+/g, '') : ''); if (!url) return usage(cmd, 'https://example.com'); return `📸 Website screenshot:\nhttps://image.thum.io/get/width/1080/${url}`; }
    case 'yts': return q ? `▶️ YouTube search: ${q}\n${ytSearch(q)}` : usage(cmd, 'gaane ka naam');
    case 'ytthumb': { const m = q.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{6,})/); if (!m) return usage(cmd, 'youtube video link'); return `🖼️ Thumbnail:\nhttps://img.youtube.com/vi/${m[1]}/maxresdefault.jpg`; }
    case 'animehelp': return '🎌 Anime commands:\n' + registry.COMMANDS.filter((c) => c.category === 'anime').map((c) => '.' + c.name).join(' ');
    case 'anime': case 'animepicture': case 'animetag': case 'animewall':
      return `🎌 ${cmd.desc}: ${q || 'anime'}\nhttps://www.google.com/search?tbm=isch&q=${enc((q || 'anime') + (n === 'animewall' ? ' anime wallpaper' : ' anime'))}`;
    default: return `🖼️ ${cmd.desc}${q ? ': ' + q : ''}\nhttps://www.google.com/search?tbm=isch&q=${enc(q || n)}`;
  }
}

/* ---------------- logo / photo / video effects ---------------- */
function logoPhoto(cmd, q) {
  const n = cmd.name; const url = firstUrl(q);
  if (n === 'vmenu') return '🎬 Video/audio converter menu:\n.mp3 .mp4 .gif .720 .1080 .vtrim .vspeed .vmute .vflip .vrotate .vtomp3 .vthumb\nPhoto: .blur .grayscale .sepia .sharpen .hd .rotate90\nUse: command + media ka direct link';
  if (n === '3dlogo' || /logo/.test(n)) {
    const text = q && !url ? q : 'AhmadShahzad';
    return `🎨 3D Logo preview: ${text}\nhttps://dummyimage.com/1024x512/0b0b14/fe2c55.png&text=${enc(text)}\nAI logo: https://image.pollinations.ai/prompt/${enc('3d logo text ' + text + ' neon gaming style')}\nLogo maker: ${gSearch('3d logo maker online ' + text)}`;
  }
  if (n === 'fakechat') {
    return `💬 Fake chat preview (sirf mazak/design ke liye):\nhttps://dummyimage.com/720x1280/0b141a/ffffff.png&text=${enc(q || 'AhmadShahzad: Salam!')}\nAsli screenshot keh kar kisi ko dhoka mat do.`;
  }
  const isVideo = /^v/.test(n) || ['mp4', 'gif', 'fast', 'slow', 'trim', 'frame', 'compress', 'rotate', '1080', '720', '540', '480', '380', '360', '240', '144'].includes(n) || cmd.category === 'videoedit';
  if (url && !isVideo) {
    // wsrv.nl image proxy se asal effect preview link
    const params = {
      blur: 'blur=8', blurphoto: 'blur=8', grayscale: 'filt=greyscale', desaturate: 'sat=-60', saturate: 'sat=60',
      brighten: 'mod=1.3', brightness: 'mod=1.3', darken: 'mod=0.7', contrast: 'con=30', sharpen: 'sharp=3',
      flip: 'flip=h', flipy: 'flip=v', mirrorphoto: 'flip=h', rotate90: 'ro=90', rotate180: 'ro=180', rotate270: 'ro=270',
      rotateimg: 'ro=' + ((nums(q)[0] || 90)), bigimg: 'w=1600', hd: 'w=1920&sharp=2', resizesmall: 'w=400',
      squareimg: 'w=1080&h=1080&fit=cover', wideimg: 'w=1920&h=1080&fit=cover', pixelate: 'w=64&h=64&fit=cover',
      negative: 'neg=1', sepia: 'filt=sepia', vintage: 'filt=sepia&mod=0.95', noir: 'filt=greyscale&con=40',
      warm: 'hue=15&sat=20', cool: 'hue=-15&sat=10', golden: 'hue=20&sat=30&mod=1.1', glow: 'blur=2&mod=1.15',
      fadecolor: 'sat=-30&mod=1.05', enhance: 'sharp=2&sat=20&con=15', denoise: 'blur=1&sharp=1',
    };
    const p = params[n] || 'sharp=1';
    return `🖼️ .${n} effect preview tayyar:\nhttps://wsrv.nl/?url=${enc(url.replace(/^https?:\/\//, ''))}&${p}\n(Link kholo, effect wali photo milegi. Asal file chahiye to wahan se save kar lo.)`;
  }
  if (url && isVideo) {
    const ffmpeg = {
      vmute: 'ffmpeg -i input.mp4 -c:v copy -an output.mp4', vflip: 'ffmpeg -i input.mp4 -vf vflip output.mp4',
      vmirror: 'ffmpeg -i input.mp4 -vf hflip output.mp4', vrotate: 'ffmpeg -i input.mp4 -vf transpose=1 output.mp4',
      vgray: 'ffmpeg -i input.mp4 -vf hue=s=0 output.mp4', vblur: 'ffmpeg -i input.mp4 -vf boxblur=10 output.mp4',
      gif: 'ffmpeg -i input.mp4 -vf fps=12,scale=480:-1 output.gif', vtogif: 'ffmpeg -i input.mp4 -vf fps=12,scale=480:-1 output.gif',
      vtomp3: 'ffmpeg -i input.mp4 -vn -b:a 192k output.mp3', mp4: 'ffmpeg -i input -c:v libx264 -c:a aac output.mp4',
      vtrim: 'ffmpeg -ss 5 -to 20 -i input.mp4 -c copy output.mp4', trim: 'ffmpeg -ss 5 -to 15 -i input.mp4 -c copy output.mp4',
      vspeed: 'ffmpeg -i input.mp4 -filter:v setpts=0.67*PTS output.mp4', vfast: 'ffmpeg -i input.mp4 -filter:v setpts=0.5*PTS output.mp4',
      fast: 'ffmpeg -i input.mp4 -filter:v setpts=0.5*PTS output.mp4', slow: 'ffmpeg -i input.mp4 -filter:v setpts=2*PTS output.mp4',
      vslowmo: 'ffmpeg -i input.mp4 -filter:v setpts=2*PTS output.mp4', vipslowmo: 'ffmpeg -i input.mp4 -filter:v setpts=2*PTS output.mp4',
      vreverse: 'ffmpeg -i input.mp4 -vf reverse -af areverse output.mp4', vipreverse: 'ffmpeg -i input.mp4 -vf reverse -af areverse output.mp4',
      vsquare: 'ffmpeg -i input.mp4 -vf crop=ih:ih output.mp4', vstory: 'ffmpeg -i input.mp4 -vf crop=ih*9/16:ih,scale=1080:1920 output.mp4',
      vcompress: 'ffmpeg -i input.mp4 -vcodec libx264 -crf 28 output.mp4', compress: 'ffmpeg -i input.mp4 -vcodec libx264 -crf 28 output.mp4',
      vthumb: 'ffmpeg -ss 3 -i input.mp4 -frames:v 1 thumb.jpg', frame: 'ffmpeg -ss 5 -i input.mp4 -frames:v 1 frame.jpg',
      vloop: 'ffmpeg -stream_loop 2 -i input.mp4 -c copy output.mp4', vboomerang: 'ffmpeg -i input.mp4 -filter_complex "[0]reverse[r];[0][r]concat" output.mp4',
    };
    const quality = /^\d+$/.test(n) ? `ffmpeg -i input.mp4 -vf scale=-2:${n} -c:a copy output.mp4` : null;
    const cmdLine = ffmpeg[n] || quality || `ffmpeg -i input.mp4 -vf "eq=brightness=0.05:saturation=1.2" output.mp4  # .${n} style`;
    if (process.env.DL_API_URL) return download(q);
    return `🎬 .${n} — ${cmd.desc}\nVideo link mila: ${url}\nTikTok chat me bot file edit karke wapas nahi bhej sakta. Ye ffmpeg command se khud bana lo:\n${cmdLine}\nYa Railway me DL_API_URL set karo to bot direct file dega. Fake "ho gaya" nahi bolunga.`;
  }
  if (q && !url) {
    return `🎨 .${n} — ${cmd.desc}\n"${q}" ke liye preview/search:\nhttps://www.google.com/search?tbm=isch&q=${enc(q + ' ' + n + ' effect')}\nApni photo par effect chahiye to photo ka direct link bhejo: .${n} https://.../photo.jpg`;
  }
  return `🖼️ .${n} — ${cmd.desc}\nUse: .${n} <photo/video ka direct link>\nTikTok chat se file bot tak nahi aati, link bhejo to ${isVideo ? 'edit ka tareeqa/download' : 'effect preview link'} milega.`;
}

/* ---------------- voice / bgmusic ---------------- */
function voice(cmd, q, ctx) {
  const n = cmd.name; const url = firstUrl(q);
  if (n === 'vcmenu') return '🎙️ Voice change commands:\n.vcgirl .vcmen .vcboy .vcwoman .vcchild .vcdeep .vcecho .vcrobot .vccartoon .vipvcalien .vipvcdemon .vipvcradio\nBand karo: .vcoff\nSite par voice button se sun sakte ho.';
  if (n === 'vcoff') { ctx.set({ voice: 'off' }); return '🔇 Voice change OFF'; }
  if (n === 'voices') return '🎙️ TTS voices: Urdu (ur), English (en), Arabic (ar), Hindi (hi)\nUse: .tts <text> — site par voice button se suno.';
  if (n === 'tts') {
    if (!q) return usage(cmd, 'Assalam o alaikum');
    const lang = /[\u0600-\u06FF]/.test(q) ? 'ur' : 'en';
    ctx.set({ voiceText: q });
    return `🔊 TTS tayyar: "${q.slice(0, 120)}"\nSunno: https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${lang}&q=${enc(q.slice(0, 180))}\nSite par voice button se bhi sun sakte ho.`;
  }
  if (n.startsWith('vc') || n.startsWith('vipvc') || ['ahmad', 'jarvis'].includes(n)) {
    const mode = n.replace(/^vip/, '');
    ctx.set({ voice: mode, voiceText: q || ctx.user?.voiceText || '' });
    return `🎙️ Voice mode ON: ${mode.toUpperCase()}${q ? '\n"' + q + '"' : ''}\nSite par voice button dabao, is mode me sunai dega. Band: .vcoff`;
  }
  if (n === 'audioinfo') return url ? `🎧 Audio link mila: ${url}\nLambai/size TikTok chat se check nahi hota — link khol kar dekho, ya DL_API_URL set karo.` : usage(cmd, 'audio ka direct link');
  if (n === 'vocalremover') return url ? `🎙️ Vocal remover ke liye ye tools use karo:\nhttps://vocalremover.org/\nTumhara link: ${url}` : usage(cmd, 'gaane ka link');
  // audio effects / conversions
  const ffmpeg = {
    bass: 'ffmpeg -i input.mp3 -af bass=g=10 output.mp3', vipbassboost: 'ffmpeg -i input.mp3 -af bass=g=12 output.mp3',
    chipmunk: 'ffmpeg -i input.mp3 -af asetrate=44100*1.5,aresample=44100 output.mp3',
    deep: 'ffmpeg -i input.mp3 -af asetrate=44100*0.7,aresample=44100 output.mp3',
    echo: 'ffmpeg -i input.mp3 -af aecho=0.8:0.9:1000:0.3 output.mp3',
    nightcore: 'ffmpeg -i input.mp3 -af asetrate=44100*1.25,aresample=44100,atempo=1.1 output.mp3',
    vipnightcore: 'ffmpeg -i input.mp3 -af asetrate=44100*1.3,aresample=44100 output.mp3',
    slowaudio: 'ffmpeg -i input.mp3 -af atempo=0.8 output.mp3', fastaudio: 'ffmpeg -i input.mp3 -af atempo=1.5 output.mp3',
    reverseaudio: 'ffmpeg -i input.mp3 -af areverse output.mp3', loudaudio: 'ffmpeg -i input.mp3 -af volume=2 output.mp3',
    quietaudio: 'ffmpeg -i input.mp3 -af volume=0.5 output.mp3', normalizeaudio: 'ffmpeg -i input.mp3 -af loudnorm output.mp3',
    mp3: 'ffmpeg -i input -vn -b:a 128k output.mp3', mp3hq: 'ffmpeg -i input -vn -b:a 320k output.mp3',
    m4a: 'ffmpeg -i input -vn -c:a aac output.m4a', opus: 'ffmpeg -i input -vn -c:a libopus output.opus',
    wav: 'ffmpeg -i input -vn output.wav', vn: 'ffmpeg -i input -vn -c:a libopus output.ogg',
    unptt: 'ffmpeg -i voicenote.ogg -b:a 128k output.mp3', trimaudio: 'ffmpeg -ss 10 -to 40 -i input.mp3 output.mp3',
    loopaudio: 'ffmpeg -stream_loop 2 -i input.mp3 -c copy output.mp3', robot: 'ffmpeg -i input.mp3 -af afftfilt=real=\'hypot(re,im)*sin(0)\':imag=\'hypot(re,im)*cos(0)\':win_size=512:overlap=0.75 output.mp3',
    telephone: 'ffmpeg -i input.mp3 -af highpass=f=300,lowpass=f=3400 output.mp3',
    vibrato: 'ffmpeg -i input.mp3 -af vibrato=f=6:d=0.5 output.mp3', vip8d: 'ffmpeg -i input.mp3 -af apulsator=hz=0.125 output.mp3',
    denoiseaudio: 'ffmpeg -i input.mp3 -af afftdn output.mp3', fadeaudio: 'ffmpeg -i input.mp3 -af afade=t=in:d=2,afade=t=out:st=28:d=2 output.mp3',
  };
  if (url) {
    if (process.env.DL_API_URL) return download(q);
    return `🎧 .${n} — ${cmd.desc}\nAudio link mila: ${url}\nTikTok chat me bot file badal kar wapas nahi bhej sakta. ffmpeg se bana lo:\n${ffmpeg[n] || 'ffmpeg -i input.mp3 output.mp3'}\nYa apni awaaz ke liye voice mode on karo: .vcgirl / .vcmen, site par suno.`;
  }
  if (q) { ctx.set({ voice: n, voiceText: q }); return `🎙️ .${n} mode set. Text: "${q.slice(0, 120)}"\nSite par voice button se is effect me suno. Audio file par effect chahiye to file ka direct link bhejo.`; }
  return `🎧 .${n} — ${cmd.desc}\nUse: .${n} <text> (site voice) ya .${n} <audio link>`;
}
function bgmusic(cmd, q, ctx) {
  const n = cmd.name;
  if (n === 'kbgmusic' && /off/i.test(q)) { ctx.set({ bgmusic: false }); return '🔇 Kashmir BGMusic OFF'; }
  if (n === 'kbgmusic' && (!q || /list/i.test(q))) return '🎶 Kashmir BGMusic: .kbgmusic1 .kbgmusic2 .kbgmusic3 .kbgmusic4\nBand: .kbgmusic off';
  const track = n === 'bgmusicvoice' ? (TRACKS.includes(q.toLowerCase()) ? q.toLowerCase() : (ctx.user?.bgmusicTrack || 'vip')) : n;
  ctx.set({ bgmusic: true, bgmusicTrack: track });
  return `🎶 BGMusic ON — track: ${track}\nSite/live overlay par music button se chalega. Band: .bgmusic off`;
}

/* ---------------- AI ---------------- */
async function ai(cmd, q, ctx) {
  const n = cmd.name; const url = firstUrl(q);
  switch (n) {
    case 'aimenu': return '🤖 AI commands:\n' + registry.COMMANDS.filter((c) => c.family === 'ai').map((c) => `.${c.name} — ${c.desc}`).join('\n');
    case 'aiimg': return q ? `🎨 AI photo tayyar ho rahi hai (link kholo):\nhttps://image.pollinations.ai/prompt/${enc(q)}\nPrompt: ${q}` : usage(cmd, 'ek sher paharon me, sunset');
    case 'aivideo': return q ? `🎬 AI video abhi limited hai, fake nahi banaunga.\nIdea note kar liya: ${q}\nVideo search: ${ytSearch(q)}\nPhoto version: .aiimg ${q}` : usage(cmd, 'baarish me sheher');
    case 'img2prompt': case 'vision': case 'photoedit':
      return url ? `🖼️ Photo link mila: ${url}\nVision API set nahi hai, is liye photo dekh kar jawab ka jhoot nahi bolunga.\nAI prompt template: "Is photo ki tafseel, rang, mood aur style batao"\nPhoto edit search: ${gSearch('ai photo editor online')}` : usage(cmd, 'photo ka direct link + sawal');
    case 'summarize': {
      if (!q || q.length < 80) return usage(cmd, '<lamba text paste karo>');
      const sentences = q.split(/(?<=[.!؟])\s+/).filter((s) => s.length > 15);
      if (sentences.length <= 2) return '📝 Khulasa: ' + q.slice(0, 300);
      const freq = {}; q.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).forEach((w) => { if (w.length > 3) freq[w] = (freq[w] || 0) + 1; });
      const scored = sentences.map((s, i) => [s.toLowerCase().split(/\s+/).reduce((a, w) => a + (freq[w] || 0), 0), i, s]).sort((a, b) => b[0] - a[0]).slice(0, 3).sort((a, b) => a[1] - b[1]);
      return '📝 Khulasa:\n' + scored.map((x) => '• ' + x[2].trim()).join('\n');
    }
    case 'aitranslate': { const m = q.match(/^(\w+)\s+(.+)$/s); if (!m) return usage(cmd, 'urdu hello how are you'); const langs = { urdu: 'ur', english: 'en', arabic: 'ar', hindi: 'hi' }; try { return '🌐 ' + await translateText(m[2], langs[m[1].toLowerCase()] || m[1].toLowerCase()); } catch { return aiChat(m[2], `Is ka ${m[1]} me tarjuma karo, sirf tarjuma:`); } }
    case 'aiurdu': return q ? aiChat(q, 'Jawab Roman Urdu me do, asaan lafzon me:') : usage(cmd, 'sawal likho');
    case 'aicode': return q ? aiChat(q, 'Code likho, saath me chhoti si wazahat Roman Urdu me:') : usage(cmd, 'python me calculator banao');
    case 'aicodefix': return q ? aiChat(q, 'Is code ka bug dhoondo, theek karke do aur wajah batao:') : usage(cmd, '<code paste karo>');
    case 'aiwebsite': return q ? aiChat(q, 'Ek mukammal single-file HTML website ka code do is topic par:') : usage(cmd, 'chai ki dukaan ki website');
    case 'explain': return q ? aiChat(q, 'Is cheez ko bilkul asaan lafzon me samjhao jaise 10 saal ke bachay ko:') : usage(cmd, 'black hole kya hai');
    case 'research': return q ? aiChat(q, 'Is topic par mukhtasar research report do: headings, ahem nukaat, natija. Roman Urdu/English mix:') : usage(cmd, 'solar energy pakistan');
    case 'blackbox': case 'chatgpt': case 'gemini': case 'ai': return aiChat(q);
    default: return q ? aiChat(q, `Command ".${n}" (${cmd.desc}) ke hisab se jawab do:`) : usage(cmd, 'sawal likho');
  }
}

/* ---------------- settings / profile-live ---------------- */
function isOwner(ctx) {
  const owner = store.clean(process.env.OWNER_TIKTOK_USERNAME || '');
  return !owner || (ctx.username && ctx.username.toLowerCase() === owner.toLowerCase());
}
function settings(cmd, q, ctx) {
  const n = cmd.name; const on = !/off|band|0/i.test(q);
  const ownerOnly = ['addvip', 'delvip', 'banlist', 'botnotice', 'botpause', 'botresume', 'maintenance', 'userban', 'userunban', 'unban', 'viplist', 'logs', 'eval2'];
  if (ownerOnly.includes(n) && !isOwner(ctx)) return '👑 Ye sirf owner ke liye hai.';
  const list = (key) => store.getSetting(key, []);
  switch (n) {
    case 'addvip': case 'delvip': {
      const target = store.clean(q.split(/\s+/)[0]); if (!target) return usage(cmd, '@username');
      let vip = list('vipUsers');
      vip = n === 'addvip' ? [...new Set([...vip, target.toLowerCase()])] : vip.filter((u) => u !== target.toLowerCase());
      store.setSetting('vipUsers', vip);
      return n === 'addvip' ? `💎 @${target} VIP ban gaya!` : `💎 @${target} VIP se hata diya.`;
    }
    case 'vipcheck': { const target = store.clean(q) || ctx.username || ''; return list('vipUsers').includes(target.toLowerCase()) ? `💎 @${target} VIP hai!` : `@${target} VIP nahi hai. Owner se .addvip karwao.`; }
    case 'viplist': { const vip = list('vipUsers'); return vip.length ? '💎 VIP users:\n' + vip.map((u) => '@' + u).join('\n') : 'Abhi koi VIP nahi.'; }
    case 'vipmenu': return '💎 VIP commands:\n' + registry.COMMANDS.filter((c) => c.name.startsWith('vip')).map((c) => '.' + c.name).join(' ') + '\nVIP check: .vipcheck';
    case 'userban': case 'userunban': case 'unban': {
      const target = store.clean(q.split(/\s+/)[0]); if (!target) return usage(cmd, '@username');
      let banned = list('bannedUsers');
      banned = n === 'userban' ? [...new Set([...banned, target.toLowerCase()])] : banned.filter((u) => u !== target.toLowerCase());
      store.setSetting('bannedUsers', banned);
      return n === 'userban' ? `🚫 @${target} ban ho gaya, ab commands nahi chalengi.` : `✅ @${target} unban ho gaya.`;
    }
    case 'banlist': { const b = list('bannedUsers'); return b.length ? '🚫 Banned:\n' + b.map((u) => '@' + u).join('\n') : 'Koi banned nahi.'; }
    case 'botpause': store.setSetting('paused', true); return '⏸️ Bot pause ho gaya. Resume: .botresume';
    case 'botresume': store.setSetting('paused', false); store.setSetting('maintenance', false); return '▶️ Bot resume ho gaya, AhmadShahzad bot hazir hai!';
    case 'maintenance': store.setSetting('maintenance', on); return on ? '🛠️ Maintenance mode ON' : 'Maintenance mode OFF';
    case 'botnotice': if (!q) return 'Notice: ' + (store.getSetting('notice', 'koi notice nahi')); store.setSetting('notice', q); return '📢 Notice set: ' + q;
    case 'botlanguage': {
      const lang = /arab/i.test(q) ? 'Arabic' : /eng/i.test(q) ? 'English' : 'Urdu';
      ctx.set({ language: lang }); return `🌐 Bot language: ${lang} (tumhare liye save ho gayi)`;
    }
    case 'botname': case 'ownername': case 'ownernumber': case 'botdescription': {
      if (!q) return usage(cmd, 'naya naam/text');
      ctx.set({ ['custom_' + n]: q });
      return `✅ Save ho gaya: ${q}\n(Bot ki asal pehchan AhmadShahzad TikTok MD Bot hi rahegi, ye tumhari profile card setting hai.)`;
    }
    case 'botpic': case 'setbotpic': case 'ownerpic': case 'setownerpic': {
      const url = firstUrl(q); if (!url) return usage(cmd, 'photo ka direct link');
      ctx.set({ ['custom_' + n]: url }); return '🖼️ Photo link save ho gaya: ' + url;
    }
    case 'resetbotpic': case 'resetownerpic': case 'resetbrand': ctx.set({ custom_botpic: '', custom_ownerpic: '', custom_botname: '', custom_botdescription: '' }); return '↩️ Default AhmadShahzad branding wapas aa gayi.';
    case 'customize': return '🎨 Customize:\n.botname <naam>\n.botdescription <text>\n.botpic <photo link>\n.ownername <naam>\nReset: .resetbrand';
    case 'mode': { const mode = (q.match(/public|private|live|dm/i) || ['public'])[0].toLowerCase(); ctx.set({ mode }); return `⚙️ Bot mode: ${mode}`; }
    case 'setprefix': return '⚙️ TikTok bot ka prefix "." hi rahega taake LIVE comments me pehchan asaan ho.';
    case 'autodl': ctx.set({ autodl: on }); return on ? '⬇️ AutoDL ON — LIVE me link aaye to download info milegi.' : 'AutoDL OFF';
    case 'remind': {
      const m = q.match(/(\d+)\s*(min|minute|sec|hour|ghanta)?\s*(.*)/i);
      if (!m) return usage(cmd, '10 min chai peeni hai');
      const mult = /hour|ghanta/i.test(m[2] || '') ? 3600 : /sec/i.test(m[2] || '') ? 1 : 60;
      const at = new Date(Date.now() + Number(m[1]) * mult * 1000);
      ctx.set({ reminder: { text: m[3] || 'Reminder', at: at.toISOString() } });
      return `⏰ Reminder save: "${m[3] || 'Reminder'}" — ${at.toLocaleTimeString('en-GB', { timeZone: 'Asia/Karachi' })} PKT\n(LIVE chat me bot khud message nahi bhej sakta, site/panel par dikhega.)`;
    }
    case 'botstats': case 'usagestats': case 'bothealth': {
      const users = store.all();
      return `📊 ${BOT()} stats\nCommands: ${registry.TOTAL} (aliases ${registry.ALIAS_TOTAL})\nUsers: ${users.length} | LIVE: ${users.filter((u) => u.live).length}\nKul commands chale: ${users.reduce((a, u) => a + (u.commands || 0), 0)}\nUptime: ${Math.floor(process.uptime() / 60)} min | RAM: ${Math.round(process.memoryUsage().rss / 1048576)}MB\nBuild: tiktok-md-v3`;
    }
    case 'cpuinfo': case 'memory': case 'serverinfo': return `🖥️ Server: ${os.platform()} ${os.arch()}\nCPU: ${os.cpus().length} cores (${os.cpus()[0]?.model || ''})\nRAM: ${Math.round(os.freemem() / 1048576)}MB free / ${Math.round(os.totalmem() / 1048576)}MB\nNode: ${process.version}`;
    case 'dltest': return `⬇️ DL test:\nDL_API_URL: ${process.env.DL_API_URL ? 'set hai ✅' : 'set nahi — search/info link mode'}\nAI_API_URL: ${process.env.AI_API_URL ? 'set hai ✅' : 'default free AI'}\nTest: .dl <public link>`;
    case 'logs': { const users = store.all().slice(0, 10); return '📜 Recent activity:\n' + (users.map((u) => `@${u.username}: ${u.lastCommand || '-'} (${u.lastSource || ''})`).join('\n') || 'Koi activity nahi'); }
    case 'pluginscan': return '🧩 Command families:\n' + Object.entries(registry.FAMILY_COUNTS).map(([f, c]) => `${f}: ${c}`).join('\n') + `\nKul: ${registry.TOTAL}`;
    case 'ownerhelp': case 'ownerhub': return `👑 Owner panel — ${BOT()}\n.botstats .botpause .botresume .maintenance on/off\n.addvip @user .delvip @user .viplist\n.userban @user .unban @user .banlist\n.botnotice <text> .logs .dltest\nAdmin site: /admin`;
    case 'eval2': return '🛡️ Code run owner ke server par khatarnak hai, bot nahi chalata. Hisab ke liye: .calc 2+2';
    default: ctx.set({ ['setting_' + n]: q || on }); return `⚙️ .${n} setting save ho gayi${q ? ': ' + q : ''}.`;
  }
}
async function profileLive(cmd, q, ctx) {
  const n = cmd.name;
  const up = Math.floor(process.uptime());
  switch (n) {
    case 'alive': return `✅ ${BOT()} zinda hai!\nUptime: ${Math.floor(up / 3600)}h ${Math.floor(up % 3600 / 60)}m\nCommands: ${registry.TOTAL} | Build: tiktok-md-v3`;
    case 'botinfo': return `🤖 ${BOT()}\nOwner: @${process.env.OWNER_TIKTOK_USERNAME || 'AhmadShahzad'}\nCommands: ${registry.TOTAL} (aliases ${registry.ALIAS_TOTAL})\nUsers: ${store.all().length}\nMenu: .menu`;
    case 'ping': case 'ping2': case 'pings': case 'botspeed': return `🏓 Pong! AhmadShahzad bot live hai.\nUptime: ${Math.floor(up / 60)} min | RAM: ${Math.round(process.memoryUsage().rss / 1048576)}MB`;
    case 'owner': return `👑 Owner: @${process.env.OWNER_TIKTOK_USERNAME || 'set nahi'}\nBot: ${BOT()}`;
    case 'profile': { const p = await profile(q || ctx.username); return typeof p === 'string' ? p : p.text + (p.image ? '\nDP: ' + p.image : ''); }
    default: return null; // menu/cmdlist/chelp/cmenu commands.js handle karta hai
  }
}

/* ---------------- dispatch ---------------- */
async function dispatch(cmd, q, ctx) {
  switch (cmd.family) {
    case 'fun-games': return cmd.name === 'bmiindex' ? textTools({ ...cmd, name: 'bmi' }, q, ctx) : ['gcd', 'sqrt', 'leapyear', 'tempconv'].includes(cmd.name) ? textTools(cmd, q, ctx) : funGames(cmd, q, ctx);
    case 'text-tools': return textTools(cmd, q, ctx);
    case 'logo-photo': return logoPhoto(cmd, q, ctx);
    case 'islamic': return islamic(cmd, q, ctx);
    case 'info': return info(cmd, q, ctx);
    case 'voice': return voice(cmd, q, ctx);
    case 'settings': return settings(cmd, q, ctx);
    case 'media-search': return mediaSearch(cmd, q, ctx);
    case 'downloaders': return downloaders(cmd, q, ctx);
    case 'category-videos': return categoryVideos(cmd, q, ctx);
    case 'ai': return ai(cmd, q, ctx);
    case 'profile-live': return profileLive(cmd, q, ctx);
    case 'bgmusic': return bgmusic(cmd, q, ctx);
    default: return aiChat(q || cmd.desc, `Command ".${cmd.name}" (${cmd.desc}) ke hisab se jawab do:`);
  }
}
module.exports = { dispatch, aiChat, download, profile, fetchJson, isUrl, firstUrl, TRACKS, BOT, ytSearch, gSearch, ttSearch };
