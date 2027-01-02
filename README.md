# Tagihin App

Frontend Next.js (App Router) + BFF untuk Tagihin. Browser hanya berbicara ke
Next.js; token backend disimpan di cookie `httpOnly` `tagihin_session` dan
diteruskan server-side ke NestJS. UI berbahasa Indonesia (`lang="id"`),
light-only, target sentuh 44 px, dan menghormati `prefers-reduced-motion`.

## Kebutuhan

- Node.js 24 (dikembangkan dengan Node 24.20) dan npm.
- Backend NestJS terpisah di repo `../tagihin-backend` (tidak diubah oleh
  frontend ini) untuk mode dengan backend sungguhan.
- Playwright hanya dipakai oleh skrip verifikasi 07 di `design/evidence/07/**`
  (tidak termasuk dependensi aplikasi; lihat `E1` di
  `docs/FE_IMPLEMENTATION_PLAN.md`).

## Setup lokal

```bash
npm install
cp .env.example .env.local   # lalu isi nilainya (lihat di bawah)
npm run dev                  # http://localhost:3001
```

Environment (server-only):

- `NEST_API_URL` — base URL backend tanpa atau dengan akhiran `/api`, misalnya
  `http://localhost:3000` untuk lokal atau `https://tagihin-api.averil.tech`
  untuk hosted.
- `APP_ORIGIN` — origin publik frontend untuk validasi same-origin dan tautan
  kanonik, misalnya `http://localhost:3001` (lokal) atau
  `https://tagihin.averil.tech` (produksi, tanpa path/query/fragment).

Contoh `.env.local` lokal:

```dotenv
NEST_API_URL="http://localhost:3000"
APP_ORIGIN="http://localhost:3001"
```

### Menjalankan backend lokal

1. Di repo backend (`../tagihin-backend`): siapkan database & `.env` sesuai
   README backend, lalu jalankan `npm run db:seed` (sekali) dan
   `npm run start:dev`. Backend mendengarkan di `http://localhost:3000`
   (Swagger dev: `http://localhost:3000/docs`).
2. Jalankan frontend dengan `NEST_API_URL="http://localhost:3000"` dan
   `APP_ORIGIN="http://localhost:3001"`.
3. Masuk lewat `/login` memakai akun seed backend (contoh seed demo:
   `averildwiy@gmail.com` / `averil123`). Tidak ada sign-up, OTP,
   forgot/reset, Google login, atau refresh flow.

## Demo dan verifikasi (07)

- **Data demo:** semua angka, antrean, proposal, dan invoice berasal dari API.
  Tidak ada chart, metrik palsu, atau data lorem.
- **Fixture sintetis 07:** `design/evidence/07/PG-WS-1/fixture.mjs` meniru
  kontrak NestJS di `:3998` untuk suite verifikasi dan **tidak dikirim ke
  produksi** (tidak ada endpoint simulasi publik di aplikasi).
- **Bukti 07:** setiap PG punya folder `design/evidence/07/<PG>/` berisi
  `verify.mjs`, `report.json`, tangkapan layar 360×640, 768×1024, 1024×768,
  1280×800, dan `REPORT.md` (H/N/C/T/K + states). Ringkasan final ada di
  `design/evidence/07/final/` (replay 7 UF + matriks 13 PG × 4 viewport).

Pola menjalankan satu suite verifikasi (setelah build):

```bash
# terminal 1: fixture sintetis
node design/evidence/07/PG-WS-1/fixture.mjs

# terminal 2: build final di :3002
npm run build
NEST_API_URL=http://127.0.0.1:3998 APP_ORIGIN=http://127.0.0.1:3002 npx next start -p 3002

# terminal 3: suite PG / final pass
node design/evidence/07/PG-WS-1/verify.mjs
node design/evidence/07/final/verify.mjs
```

Suite yang tersedia: `PG-WS-1`, `PG-AUTH-1`, `PG-WS-6`, `PG-WS-8`,
`PG-PUB-1`, `PG-WS-2`, `PG-WS-3`, `PG-WS-4`, `PG-WS-5`, `PG-WS-7`,
`PG-WS-9`, `PG-WS-10`, `PG-WS-11`, `enter-motion`, dan `final`. Skrip ini
memakai Playwright dari tools lokal; E1 (`@playwright/test` sebagai dev
dependency) belum dipasang.

## Routes

- `/login` — login freelancer
- `/` — dashboard (ringkasan nominal, antrean tindakan, proposal menunggu, cek agent)
- `/clients`, `/projects`, `/projects/[projectId]` — data billing dan aksi milestone
- `/invoices`, `/invoices/manage/[invoiceId]` — invoice privat, share link, transfer manual, janji pembayaran
- `/invoices/[token]` — invoice publik credential-scoped dan QRIS uji coba
- `/proposals`, `/proposals/[proposalId]` — daftar, review, revisi, approve/skip, riwayat
- `/payments`, `/audit`
- `/settings/security` — akun, ganti kata sandi, sesi (logout perangkat & semua perangkat)

## BFF endpoints

- `POST /api/auth/login` — login ke NestJS lalu set cookie `tagihin_session`
- `POST /api/auth/logout` — hapus cookie sesi lokal (tanpa memanggil NestJS)
- `POST /api/auth/logout-all` — logout-all NestJS lalu hapus cookie
- `POST /api/auth/change-password` — ganti kata sandi dan ganti cookie dengan sesi baru
- `POST /api/auth/session-expired` — bersihkan cookie saat backend menyatakan sesi kedaluwarsa
- `/api/proxy/[...path]` — proxy same-origin untuk route aplikasi; mutasi
  mewajibkan Origin/same-origin metadata valid dan tidak pernah mengekspos
  Bearer token ke browser

## Struktur penting

- `src/app/` — route App Router; `(workspace)` memakai shell kit (sidebar
  256/48 px, header sticky 56 px, breadcrumb); `(public)` tanpa chrome workspace.
- `src/components/tagihin/` — komponen DS v1.0.0 + adaptasi direction B
  (`ButtonApp`, `InputApp`, `SelectApp`, `AlertApp`, `CardApp`, `BadgeApp`,
  `AvatarApp`, `DialogApp`, `AppShellApp`/`SidebarApp`/`HeaderApp`/`BreadcrumbApp`,
  `ListPagination`, `StatusBadge`, `Skeleton`, dll).
- `src/lib/api/` + `src/lib/server/` — lapisan kontrak API dan helper server.
- `docs/` — `DESIGN.md`, `UX.md`, `FE_BRIEF.md`, `FE_CONTRACT.md`,
  `FE_DECISIONS.md`, `FE_IMPLEMENTATION_PLAN.md`, `FE_NOTES.md`, `STATUS.md`,
  `FE_AUDIT.md`; salinan kit di `docs/prompts/frontend/`.
- `design/evidence/07/` — bukti verifikasi per PG + `final/`.

## Checks

```bash
npm run lint          # eslint (0 error; 1 warning lama di docs/prompts)
npx tsc --noEmit      # typecheck
npm run test          # vitest (unit + static locks)
npm run build         # next build (kandidat final)
```

## Deployment

- Build standar Next.js: `npm run build && npm run start` (dev lokal memakai
  port 3001 via `npm run dev`).
- Wajib menyetel `NEST_API_URL` dan `APP_ORIGIN` untuk environment produksi.
  Origin frontend harus sama dengan `FRONTEND_URL` dan `PUBLIC_APP_URL` di
  backend agar `shareUrl` dan validasi same-origin cocok.
- Reverse proxy publik harus mengarahkan `/invoices/[token]` ke frontend ini
  dan meneruskan header klien dengan benar; di backend atur trusted ingress /
  `TRUST_PROXY_HOPS` sesuai topologi.
- Callback Xendit tetap langsung ke backend, bukan ke BFF.
- Verifikasi akun Xendit test (QR/callback) sebelum rilis publik; aplikasi
  hanya menampilkan QRIS uji coba dan tidak pernah mengklaim pembayaran lunas
  tanpa payment tercatat.
