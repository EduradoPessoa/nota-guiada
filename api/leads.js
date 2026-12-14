'use strict';
const crypto = require('crypto');

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const COLS = ['atualizadoEm', 'nome', 'email', 'empresa', 'perfil', 'origem'];
const cell = (v) => {
  let s = String(v == null ? '' : v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // evita fórmula ao abrir no Excel
  return '"' + s.replace(/"/g, '""') + '"';
};

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ ok: false }); }

  const token = process.env.ADMIN_TOKEN || '';
  const given = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (token.length < 24 || !crypto.timingSafeEqual(sha(given), sha(token))) {
    return res.status(401).json({ ok: false, message: 'Não autorizado.' });
  }

  try {
    const { list, get } = await import('@vercel/blob');
    const items = [];
    let cursor;
    do {
      const page = await list({ prefix: 'leads/', cursor, limit: 500 });
      items.push(...page.blobs);
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor && items.length < 5000);

    const rows = [];
    for (let i = 0; i < items.length; i += 10) {
      const chunk = await Promise.all(items.slice(i, i + 10).map(async (b) => {
        try {
          const r = await get(b.pathname, { access: 'private' });
          if (!r || r.statusCode !== 200) return null;
          return await new Response(r.stream).json();
        } catch (e) { return null; }
      }));
      chunk.forEach((x) => { if (x) rows.push(x); });
    }
    rows.sort((a, b) => String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));

    if (req.query && req.query.format === 'csv') {
      const csv = [COLS.join(',')].concat(rows.map((r) => COLS.map((c) => cell(r[c])).join(','))).join('\r\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="leads-nota-guiada.csv"');
      return res.status(200).send('﻿' + csv);
    }
    return res.status(200).json({ ok: true, total: rows.length, leads: rows });
  } catch (e) {
    console.error('leads_list_error', e && e.message);
    return res.status(500).json({ ok: false, message: 'Erro ao listar.' });
  }
};
