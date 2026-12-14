'use strict';
const crypto = require('crypto');

const PERFIS = ['autonomo-ti', 'empresa-ti', 'prestador', 'contador', 'outro'];
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, message: 'Método não permitido.' });
  }

  // Aceita só requisições vindas do próprio site.
  let originHost = '';
  try { originHost = new URL(req.headers.origin || '').host; } catch (e) { /* vazio */ }
  if (!originHost || originHost !== req.headers.host) {
    return res.status(403).json({ ok: false, message: 'Origem não permitida.' });
  }
  if (!/^application\/json/i.test(req.headers['content-type'] || '')) {
    return res.status(415).json({ ok: false, message: 'Formato inválido.' });
  }

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== 'object' || Array.isArray(b)) {
    return res.status(400).json({ ok: false, message: 'Dados inválidos.' });
  }
  if (JSON.stringify(b).length > 3000) {
    return res.status(413).json({ ok: false, message: 'Dados grandes demais.' });
  }

  // Robôs: campo-isca preenchido ou envio rápido demais. Responde ok sem guardar.
  if (b.site || typeof b.t !== 'number' || b.t < 1500) {
    return res.status(200).json({ ok: true });
  }

  const nome = clean(b.nome, 100);
  const email = clean(b.email, 254).toLowerCase();
  const empresa = clean(b.empresa, 100);
  const perfil = clean(b.perfil, 30);
  const origem = clean(b.origem, 40);
  if (nome.length < 2) return res.status(400).json({ ok: false, message: 'Informe seu nome.' });
  if (!EMAIL.test(email)) return res.status(400).json({ ok: false, message: 'Confira o e-mail digitado.' });
  if (PERFIS.indexOf(perfil) === -1) return res.status(400).json({ ok: false, message: 'Escolha o seu perfil.' });
  if (b.consent !== true) return res.status(400).json({ ok: false, message: 'É preciso concordar para continuar.' });

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(500).json({ ok: false, message: 'Cadastro indisponível no momento.' });
  }

  try {
    const { put } = await import('@vercel/blob');
    const id = crypto.createHash('sha256').update(email).digest('hex');
    const now = new Date().toISOString();
    await put('leads/' + id + '.json', JSON.stringify({ nome, email, empresa, perfil, origem, consentimento: true, atualizadoEm: now }), {
      access: 'private',
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: 'application/json'
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('lead_store_error', e && e.message);
    return res.status(500).json({ ok: false, message: 'Não foi possível salvar agora. Tente de novo em instantes.' });
  }
};
