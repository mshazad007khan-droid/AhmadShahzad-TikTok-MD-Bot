const fs = require('fs');
const path = require('path');
const FILE = path.join(__dirname, '..', 'data', 'users.json');
let users = {};
try { users = JSON.parse(fs.readFileSync(FILE, 'utf8')) || {}; } catch {}
function save() {
  try { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(users, null, 2)); } catch (e) { console.error('[STORE]', e.message); }
}
function clean(u) { return String(u || '').trim().replace(/^@/, '').replace(/[^a-zA-Z0-9._]/g, '').slice(0, 40); }
function get(u) { return users[clean(u).toLowerCase()] || null; }
function upsert(u, patch) {
  const username = clean(u); const key = username.toLowerCase();
  users[key] = { username, connectedAt: new Date().toISOString(), status: 'connected', live: false, anticall: false, bgmusic: true, rsCount: 0, commands: 0, ...(users[key] || {}), ...patch, username };
  save(); return users[key];
}
function remove(u) { delete users[clean(u).toLowerCase()]; save(); }
function all() { return Object.values(users).sort((a, b) => String(b.connectedAt).localeCompare(String(a.connectedAt))); }
module.exports = { clean, get, upsert, remove, all };
