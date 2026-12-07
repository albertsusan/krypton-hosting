const crypto = require('crypto');
const { redis, send, getBody, safeEqual, passwordHash } = require('../lib/store');
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  const password = process.env.ADMIN_PASSWORD || '';
  const username = process.env.ADMIN_USER || 'admin';
  if (password.length < 14) return send(res, 503, { error: 'Set ADMIN_PASSWORD (at least 14 characters) in Vercel Environment Variables.' });
  try {
    const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
    const attemptsKey = `krypton:login-attempts:${ip}`;
    const attempts = Number(await redis('INCR', attemptsKey));
    if (attempts === 1) await redis('EXPIRE', attemptsKey, 900);
    if (attempts > 8) return send(res, 429, { error: 'Too many login attempts. Try again in 15 minutes.' });
    const body = getBody(req);
    if (body.username !== username || !safeEqual(passwordHash(body.password || ''), passwordHash(password)))
      return send(res, 401, { error: 'Invalid username or password.' });
    await redis('DEL', attemptsKey);
    const id = crypto.randomBytes(32).toString('hex');
    await redis('SET', `krypton:session:${id}`, '1', 'EX', 28800);
    return send(res, 200, { ok: true }, { 'Set-Cookie': `kh_admin=${id}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800` });
  } catch (error) {
    return send(res, error.statusCode || 500, { error: error.message || 'Login service failed' });
  }
};
