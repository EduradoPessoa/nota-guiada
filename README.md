# Nota Guiada

Auxiliar gratuito para preencher a NFS-e nacional com IBS e CBS (Lucro Presumido e Simples).

- Site estático: `index.html`, `app/`, `admin/`, `privacidade/`, `assets/`
- Funções Node (Vercel): `api/lead.js`, `api/leads.js`, `api/avisos.js`, `api/feedback.js`, `lib/blob.js`
- Armazenamento: Vercel Blob privado (`BLOB_READ_WRITE_TOKEN`)
- Variável de ambiente: `ADMIN_TOKEN` (mínimo 24 caracteres) para `/admin`
- CSP estrita: sem scripts nem estilos inline
