const crypto = require('crypto');
const DEFAULT_DATA = require('./default-data.json');
const REDIS_URL = (process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || '';

async function redis(command, ...args) {
  if (!REDIS_URL || !REDIS_TOKEN) {
    const error = new Error('Database is not configured. Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel Environment Variables.');
    error.statusCode = 503;
    throw error;
  }
  const path = [command, ...args].map(value => encodeURIComponent(String(value))).join('/');
  const response = await fetch(`${REDIS_URL}/${path}`, {
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
    cache: 'no-store'
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.error) throw new Error(result.error || `Redis request failed (${response.status})`);
  return result.result;
}

async function getData() {
  let value = await redis('GET', 'krypton:site-data');
  if (!value) {
    await redis('SET', 'krypton:site-data', JSON.stringify(DEFAULT_DATA), 'NX');
    value = await redis('GET', 'krypton:site-data');
  }
  return value ? (typeof value === 'string' ? JSON.parse(value) : value) : JSON.parse(JSON.stringify(DEFAULT_DATA));
}
async function saveData(data) {
  data.updatedAt = new Date().toISOString();
  await redis('SET', 'krypton:site-data', JSON.stringify(data));
  return data;
}
function parseCookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map(x => x.trim()).filter(Boolean).map(x => {
    const i = x.indexOf('='); return [x.slice(0, i), decodeURIComponent(x.slice(i + 1))];
  }));
}
async function isAdmin(req) {
  const id = parseCookies(req).kh_admin;
  if (!id || !/^[a-f0-9]{64}$/.test(id)) return false;
  return !!(await redis('GET', `krypton:session:${id}`));
}
function send(res, status, body, headers = {}) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
  return res.status(status).json(body);
}
function getBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (_) { return {}; } }
  return {};
}
function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function passwordHash(password) {
  return crypto.scryptSync(String(password), process.env.ADMIN_SALT || 'krypton-hosting-admin-salt-change-me', 64).toString('hex');
}
function mergeCollections(destination, source) {
  const allowed = ['budget', 'premium', 'intel', 'amd', 'minecraft', 'website', 'discord'];
  for (const [key, value] of Object.entries(source || {})) {
    if (!allowed.includes(key)) continue;
    if (!Array.isArray(value) || value.length > 100) throw new Error('Invalid collection');
    destination[key] = value.map(item => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('Invalid item');
      const clean = {};
      for (const [field, fieldValue] of Object.entries(item)) {
        if (/^[a-zA-Z][a-zA-Z0-9_]{0,30}$/.test(field)) clean[field] = String(fieldValue ?? '').slice(0, 500);
      }
      return clean;
    });
  }
}
module.exports = { redis, getData, saveData, parseCookies, isAdmin, send, getBody, safeEqual, passwordHash, mergeCollections };
