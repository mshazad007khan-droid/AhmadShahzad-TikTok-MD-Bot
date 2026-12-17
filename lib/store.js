const fs = require('fs');
const path = require('path');
const FILE = path.join(__dirname, '..', 'data', 'users.json');
const SETTINGS_FILE = path.join(__dirname, '..', 'data', 'settings.json');
let settings = {};
try { settings = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) || {}; } catch {}
let users = {};
try { users = JSON.parse(fs.readFileSync(FILE, 'utf8')) || {}; } catch {}
function save() {
  try { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(users, null, 2)); } catch (e) { console.error('[STORE]', e.message); }
}
function clean(u) { return String(u || '').trim().replace(/^@/, '').replace(/[^a-zA-Z0-9._]/g, '').slice(0, 40); }
function get(u) { return users[clean(u).toLowerCase()] || null; }
function upsert(u, patch) {
  const username = clean(u); const key = username.toLowerCase();
  users[key] = { username, connectedAt: new Date().toISOString(), status: 'connected', live: false, anticall: false, antispam: true, welcome: true, bgmusic: true, bgmusicTrack: 'vip', voice: 'off', giftCount: 0, rsCount: 0, commands: 0, ...(users[key] || {}), ...patch, username };
  save(); return users[key];
}
function remove(u) { delete users[clean(u).toLowerCase()]; save(); }
function all() { return Object.values(users).sort((a, b) => String(b.connectedAt).localeCompare(String(a.connectedAt))); }
function saveSettings() {
  try { fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true }); fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2)); } catch (e) { console.error('[STORE]', e.message); }
}
function getSetting(key, fallback) { return key in settings ? settings[key] : fallback; }
function setSetting(key, value) { settings[key] = value; saveSettings(); return value; }
function allSettings() { return { ...settings }; }
module.exports = { clean, get, upsert, remove, all, getSetting, setSetting, allSettings };
