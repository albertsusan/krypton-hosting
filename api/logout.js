const { redis, send, parseCookies } = require('../lib/store');
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const id = parseCookies(req).kh_admin;
    if (id && /^[a-f0-9]{64}$/.test(id)) await redis('DEL', `krypton:session:${id}`);
    return send(res, 200, { ok: true }, { 'Set-Cookie': 'kh_admin=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0' });
  } catch (_) { return send(res, 500, { error: 'Logout failed' }); }
};
