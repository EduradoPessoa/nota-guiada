'use strict';
const { crypto, clean, cleanML, isAdmin, readAll } = require('../lib/blob.js');
const TIPOS = ['sugestao', 'erro', 'duvida', 'elogio'];
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  try {
    if (req.method === 'GET') {
      if (!isAdmin(req)) return res.status(401).json({ ok: false, message: 'Não autorizado.' });
      const rows = await readAll('feedback/', 200);
      return res.status(200).json({ ok: true, total: rows.length, feedback: rows });
    }
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return res.status(405).json({ ok: false, message: 'Método não permitido.' });
    }
    let originHost = '';
    try { originHost = new URL(req.headers.origin || '').host; } catch (e) { /* vazio */ }
    if (!originHost || originHost !== req.headers.host) return res.status(403).json({ ok: false, message: 'Origem não permitida.' });
    if (!/^application\/json/i.test(req.headers['content-type'] || '')) return res.status(415).json({ ok: false, message: 'Formato inválido.' });
    let b = req.body;
    if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
    if (!b || typeof b !== 'object' || Array.isArray(b)) return res.status(400).json({ ok: false, message: 'Dados inválidos.' });
    if (JSON.stringify(b).length > 3000) return res.status(413).json({ ok: false, message: 'Mensagem grande demais.' });
    if (b.site || typeof b.t !== 'number' || b.t < 2000) return res.status(200).json({ ok: true });
    const tipo = clean(b.tipo, 20);
    const mensagem = cleanML(b.mensagem, 1000);
    const email = clean(b.email, 254).toLowerCase();
    const origem = clean(b.origem, 40);
    if (TIPOS.indexOf(tipo) === -1) return res.status(400).json({ ok: false, message: 'Escolha o tipo.' });
    if (mensagem.length < 5) return res.status(400).json({ ok: false, message: 'Escreva um pouco mais.' });
    if (email && !EMAIL.test(email)) return res.status(400).json({ ok: false, message: 'Confira o e-mail.' });
    if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(500).json({ ok: false, message: 'Indisponível no momento.' });
    const { put } = await import('@vercel/blob');
    const id = Date.now() + '-' + crypto.randomBytes(4).toString('hex');
    await put('feedback/' + id + '.json', JSON.stringify({ id, tipo, mensagem, email, origem, criadoEm: new Date().toISOString() }), {
      access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json'
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('feedback_error', e && e.message);
    return res.status(500).json({ ok: false, message: 'Não foi possível enviar agora.' });
  }
};
