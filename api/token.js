const crypto = require('crypto');
const { sign } = require('./_lib');

module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { password, label, days } = req.body || {};
  if (!process.env.ADMIN_PASSWORD || !process.env.TOKEN_SECRET)
    return res.status(500).json({ error: 'Server is not configured (env vars)' });
  if (password !== process.env.ADMIN_PASSWORD)
    return res.status(403).json({ error: 'Wrong password' });

  const d = Math.max(0, Math.min(3650, parseInt(days, 10) || 0));
  const payload = {
    id: crypto.randomBytes(4).toString('hex'),
    label: String(label || '').slice(0, 40),
    iat: Date.now(),
    exp: d ? Date.now() + d * 86400000 : 0
  };
  res.json({ token: sign(payload), id: payload.id, expires: payload.exp || null });
};
