const crypto = require('crypto');
const SECRET = () => process.env.TOKEN_SECRET || '';
const b64 = (b) => Buffer.from(b).toString('base64url');

function sig(body) {
  return crypto.createHmac('sha256', SECRET()).update(body).digest('base64url').slice(0, 32);
}

function sign(payload) {
  const body = b64(JSON.stringify(payload));
  return 'snw_' + body + '.' + sig(body);
}

function verify(token) {
  if (!SECRET() || !token || !token.startsWith('snw_')) return null;
  const [body, s] = token.slice(4).split('.');
  if (!body || !s) return null;
  const a = Buffer.from(s), b = Buffer.from(sig(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  let p;
  try { p = JSON.parse(Buffer.from(body, 'base64url').toString()); } catch (e) { return null; }
  if (p.exp && Date.now() > p.exp) return null;
  const revoked = (process.env.REVOKED_IDS || '').split(',').map(s => s.trim());
  if (revoked.includes(p.id)) return null;
  return p;
}

module.exports = { sign, verify };
