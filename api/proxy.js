const { Readable } = require('stream');
const { verify } = require('./_lib');

module.exports.config = { api: { bodyParser: false }, maxDuration: 60 };

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks);
}

module.exports = async (req, res) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!verify(token))
    return res.status(401).json({ error: { message: 'Invalid or expired token' } });

  const upstream = (process.env.UPSTREAM_URL || '').replace(/\/$/, '');
  if (!upstream) return res.status(500).json({ error: { message: 'UPSTREAM_URL not set' } });

  const q = new URLSearchParams(req.query);
  const path = q.get('p') || '';
  q.delete('p');
  const url = upstream + '/' + path + (q.toString() ? '?' + q : '');

  const headers = { 'content-type': req.headers['content-type'] || 'application/json' };
  if (req.headers.accept) headers.accept = req.headers.accept;
  if (process.env.UPSTREAM_KEY) headers.authorization = 'Bearer ' + process.env.UPSTREAM_KEY;

  const hasBody = !['GET', 'HEAD'].includes(req.method);
  try {
    const r = await fetch(url, {
      method: req.method,
      headers,
      body: hasBody ? await readBody(req) : undefined
    });
    res.status(r.status);
    const ct = r.headers.get('content-type');
    if (ct) res.setHeader('content-type', ct);
    if (!r.body) return res.end();
    Readable.fromWeb(r.body).pipe(res);
  } catch (e) {
    res.status(502).json({ error: { message: 'Upstream error: ' + e.message } });
  }
};
