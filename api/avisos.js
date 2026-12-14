'use strict';
const { crypto, clean, cleanML, isAdmin, readAll } = require('../lib/blob.js');
const TIPOS = ['info', 'importante', 'novidade'];
module.exports = async function handler(req, res) {
  res.setHeader('X-Robots-Tag', 'noindex');
  try {
    if (req.method === 'GET') {
      res.setHeader('Cache-Control', req.headers.authorization ? 'no-store' : 'public, s-maxage=30, stale-while-revalidate=120');
      const rows = await readAll('avisos/', 20);
      return res.status(200).json({ ok: true, avisos: rows.map((o) => ({ id: o.id, titulo: o.titulo, texto: o.texto, tipo: o.tipo, criadoEm: o.criadoEm })) });
    }
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST' && req.method !== 'DELETE') {
      res.setHeader('Allow', 'GET, POST, DELETE');
      return res.status(405).json({ ok: false, message: 'Método não permitido.' });
    }
    if (!isAdmin(req)) return res.status(401).json({ ok: false, message: 'Não autorizado.' });
    const { put, list, del } = await import('@vercel/blob');
    if (req.method === 'POST') {
      let b = req.body;
      if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
      if (!b || typeof b !== 'object') return res.status(400).json({ ok: false, message: 'Dados inválidos.' });
      const titulo = clean(b.titulo, 80);
      const texto = cleanML(b.texto, 600);
      const tipo = TIPOS.indexOf(b.tipo) > -1 ? b.tipo : 'info';
      if (titulo.length < 3 || texto.length < 3) return res.status(400).json({ ok: false, message: 'Preencha título e texto.' });
      const id = Date.now() + '-' + crypto.randomBytes(4).toString('hex');
      await put('avisos/' + id + '.json', JSON.stringify({ id, titulo, texto, tipo, criadoEm: new Date().toISOString() }), {
        access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json'
      });
      return res.status(200).json({ ok: true, id });
    }
    const id = String((req.query && req.query.id) || '');
    if (!/^\d{13}-[a-f0-9]{8}$/.test(id)) return res.status(400).json({ ok: false, message: 'Aviso inválido.' });
    const p = await list({ prefix: 'avisos/' + id });
    if (p.blobs.length) await del(p.blobs.map((x) => x.url));
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('avisos_error', e && e.message);
    return res.status(500).json({ ok: false, message: 'Erro no servidor.' });
  }
};
