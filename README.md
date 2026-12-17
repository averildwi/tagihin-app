# Tagihin App

Frontend Next.js (App Router) + BFF untuk Tagihin. Browser hanya berbicara ke
Next.js; token backend disimpan di cookie `httpOnly` `tagihin_session` dan
diteruskan server-side ke NestJS.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Environment:

- `NEST_API_URL` — base URL backend tanpa `/api`, misalnya `https://tagihin-api.averil.tech`
- `APP_ORIGIN` — origin publik frontend untuk validasi same-origin, misalnya `https://tagihin.averil.tech`

## Routes

- `/login` — login freelancer
- `/` — dashboard (income summary, action queue, pending proposals, agent check)
- `/clients`, `/projects`, `/projects/[projectId]` — billing data dan aksi milestone
- `/invoices`, `/invoices/manage/[invoiceId]` — invoice privat, share link, transfer manual, payment promise
- `/invoices/[token]` — invoice publik credential-scoped dan QRIS test mode
- `/proposals`, `/proposals/[proposalId]` — review, revisi, approve/skip, audit
- `/payments`, `/audit`

## BFF endpoints

- `POST /api/auth/login` — login ke NestJS lalu set cookie `tagihin_session`
- `POST /api/auth/logout` — logout-all NestJS lalu hapus cookie
- `/api/proxy/[...path]` — proxy same-origin untuk route aplikasi; mutasi
  mewajibkan Origin/same-origin metadata valid dan tidak pernah mengekspos Bearer token ke browser

## Checks

```bash
npm run lint
npm run test
npm run build
```

## Deployment

Build standar Next.js (`npm run build && npm run start`). Pastikan
`NEST_API_URL` dan `APP_ORIGIN` diisi untuk environment produksi. Reverse proxy
publik harus mengarahkan `/invoices/[token]` ke frontend ini dan memastikan
`PUBLIC_APP_URL` backend memakai origin frontend yang sama. Callback Xendit
tetap langsung ke backend, bukan ke BFF.
