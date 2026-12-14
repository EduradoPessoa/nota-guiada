# Nota Guiada

Auxiliar gratuito (com cadastro) para preencher a **NFS-e Nacional** já com as regras da **Reforma Tributária** (IBS e CBS). A pessoa informa o valor e o serviço, e o site calcula os tributos e as retenções e mostra o que digitar em cada etapa do Emissor Nacional.

Produção: https://nota-guiada.vercel.app

> Ferramenta de apoio ao preenchimento. Não substitui a conferência do contador nem a legislação vigente.

## O que faz

- Guia as 4 etapas do Emissor Nacional: Pessoas, Serviço, Valores e Emitir.
- Cobre **Lucro Presumido** e **Simples Nacional** (inclusive o modo híbrido, com IBS/CBS por fora).
- Calcula IBS e CBS, retenções federais e valor líquido, conforme o ano da nota.
- Catálogo de serviços com busca por nome ou código (CTN/NBS) e etiqueta de **tributação integral** ou **redução**.
- Tema claro/escuro, canal de feedback e avisos escritos pelo administrador.
- Anúncio do Auditor Fiscal no final das páginas `/` e `/app`.

### Regras de cálculo usadas

| Período | IBS | CBS | Observações |
| --- | --- | --- | --- |
| 2026 (teste) | 0,1% | 0,9% | Apenas informativo, compensado com PIS/Cofins |
| 2027 em diante | 0,05% UF + 0,05% município | 10,4% efetiva (referência 10,5%) | Sem PIS/Cofins; IBS/CBS "por fora"; retenção no presumido: CSLL 1% e IRRF 1,5% |

Redução de 30% para profissões regulamentadas (cClassTrib 200052, CST 200). Tributação integral: cClassTrib 000001, CST 000. Confira sempre as alíquotas e classificações na norma vigente antes de emitir.

## Páginas

| Rota | Função |
| --- | --- |
| `/` | Landing page e cadastro de leads |
| `/app` | Auxiliar de preenchimento (acesso após o cadastro) |
| `/privacidade` | Política de privacidade |
| `/admin` | Painel do administrador: leads, avisos e feedback recebido |

O acesso ao `/app` é uma trava no navegador (localStorage `ng_ok`), pensada para captar leads. Não é uma barreira de segurança.

## API

Funções Node.js da Vercel em `api/`.

| Endpoint | Método | Acesso | Função |
| --- | --- | --- | --- |
| `/api/lead` | POST | Público | Registra o cadastro |
| `/api/leads` | GET | Admin | Lista os leads (JSON ou `?format=csv`) |
| `/api/avisos` | GET | Público | Lista os avisos publicados |
| `/api/avisos` | POST, DELETE | Admin | Publica ou exclui um aviso |
| `/api/feedback` | POST | Público | Recebe feedback |
| `/api/feedback` | GET | Admin | Lista os feedbacks |

"Admin" significa cabeçalho `Authorization: Bearer <ADMIN_TOKEN>`. Os dados ficam em um **Vercel Blob privado**, em JSON, com os prefixos `leads/`, `avisos/` e `feedback/`.

## Estrutura

```
.
├── index.html            Landing page
├── app/index.html        Auxiliar de preenchimento
├── admin/index.html      Painel do administrador
├── privacidade/          Política de privacidade
├── assets/
│   ├── app.js            Catálogo de serviços e cálculos
│   ├── app.css, site.css, extra.css
│   ├── signup.js         Formulário de cadastro
│   ├── extra.js          Tema, feedback, avisos e anúncio
│   └── admin.js          Lógica do painel
├── api/                  Funções serverless (lead, leads, avisos, feedback)
├── lib/blob.js           Utilitários: autenticação admin e leitura do Blob
├── og.png                Imagem de compartilhamento (1200x630)
├── favicon.svg, robots.txt, sitemap.xml
├── package.json
└── vercel.json           Cabeçalhos de segurança e cache
```

## Rodando e publicando

Sem etapa de build: é site estático com funções em `api/`.

Variáveis de ambiente (Vercel > Settings > Environment Variables):

| Variável | Uso |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Acesso ao Vercel Blob privado (gerado ao conectar o store) |
| `ADMIN_TOKEN` | Token do `/admin`, mínimo de 24 caracteres. Marque como sensível |

Para testar localmente com a Vercel CLI:

```bash
npm i -g vercel
vercel link
vercel env pull
vercel dev
```

Para publicar, conecte o repositório ao projeto na Vercel (Settings > Git) e faça push na `main`. Também funciona com `vercel --prod`.

## Segurança

- CSP estrita: `script-src 'self'` e `style-src 'self'`. **Não use scripts nem estilos inline**; tudo fica em `assets/`.
- Cabeçalhos HSTS, `X-Content-Type-Options` e demais, definidos em `vercel.json`.
- Token do admin comparado em tempo constante (SHA-256 com `timingSafeEqual`).
- Formulários com honeypot e tempo mínimo de preenchimento. O feedback exige `Origin` igual ao host e `Content-Type: application/json`.
- Texto de usuário e de avisos é renderizado com `textContent`, nunca como HTML.
- Não há limite por IP. Em produção, vale configurar uma regra de rate limit no Firewall da Vercel.
- Nunca versione `.env*` nem tokens. O `.gitignore` já ignora esses arquivos.

## Cache

Arquivos de `/assets/*` usam `Cache-Control: public, max-age=0, must-revalidate`, para que alterações apareçam sem depender de limpar o cache do navegador.

## Pendências conhecidas

- A página de privacidade não carrega o tema nem o feedback.
- Após publicar o `og.png`, limpar o cache do LinkedIn pelo Post Inspector.

## Projetos relacionados

- **Auditor Fiscal** (https://www.auditorfiscal.app.br): confere NF-e e NFS-e no IBS e na CBS e gera um laudo com a fonte de cada apontamento.
