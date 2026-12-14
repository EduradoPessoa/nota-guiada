'use strict';
const crypto = require('crypto');
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const cleanML = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ').trim().slice(0, n);
function isAdmin(req) {
  const t = process.env.ADMIN_TOKEN || '';
  const g = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  return t.length >= 24 && crypto.timingSafeEqual(sha(g), sha(t));
}
async function readAll(prefix, limit) {
  const { list, get } = await import('@vercel/blob');
  const items = [];
  let cursor;
  do {
    const p = await list({ prefix, cursor, limit: 500 });
    items.push(...p.blobs);
    cursor = p.hasMore ? p.cursor : undefined;
  } while (cursor && items.length < 2000);
  items.sort((a, b) => b.pathname.localeCompare(a.pathname));
  const sel = items.slice(0, limit);
  const out = [];
  for (let i = 0; i < sel.length; i += 10) {
    const ch = await Promise.all(sel.slice(i, i + 10).map(async (b) => {
      try {
        const r = await get(b.pathname, { access: 'private' });
        if (!r || r.statusCode !== 200) return null;
        return await new Response(r.stream).json();
      } catch (e) { return null; }
    }));
    ch.forEach((x) => { if (x) out.push(x); });
  }
  return out;
}
module.exports = { crypto, clean, cleanML, isAdmin, readAll };
