# Frontend Brief — Tagihin

**Status:** Acuan dan ruang lingkup pilot P0 dikonfirmasi. Pemilik mengonfirmasi PRD sudah **READY** dan boleh dipakai bersama `API_SPEC.md`; label **Draft for approval** di berkas backend belum diperbarui. `SPEC_AUDIT.md` menyatakan **READY for P0 implementation planning** pada level dokumen; kesiapan runtime dan demo masih harus dibuktikan.

## Platform

- Platform: `next` — web, Next.js App Router.
- Platform file: `C:/Workspace/prompt-kit-frontend/platforms/next.md` (bagian 2 untuk UX).

## Inputs

- Repo terpisah; frontend root `.` dengan App Router di `src/app/`. Backend read-only.
- Backend: [PROJECT_BRIEF.md](../../tagihin-backend/docs/PROJECT_BRIEF.md), [PRD.md](../../tagihin-backend/docs/PRD.md), [API_SPEC.md](../../tagihin-backend/docs/API_SPEC.md), dan [SPEC_AUDIT.md](../../tagihin-backend/docs/SPEC_AUDIT.md).
- Backend commit untuk brief awal: `2e92a720634ade0977892821c0bd2e01162076bf`. Addendum kontrak Review Proposal diverifikasi di `325c75c469aa626e9a6343f77f2c7e72234bf903`.
- Backend skills: `../tagihin-backend/.opencode/skills/` dari root frontend; acu `nest-auth-and-security`, `nest-response-and-errors`, dan `nest-validation-and-config` sesuai tahap.
- Swagger dev: `http://localhost:3000/docs` berdasarkan port dan konfigurasi backend; belum diuji berjalan.
- Backend terdeploy: `https://tagihin-api.averil.tech` (nilai `NEST_API_URL` tanpa `/api` bila environment ini memang ditargetkan); `GET /docs` mengembalikan HTTP 200. Origin frontend, jalur ingress tepercaya, dan kesiapan alur terautentikasi tetap diverifikasi terpisah.

## Product surface

- Pengguna: freelancer digital Indonesia yang mengurus penagihan sendiri; klien membuka tautan invoice tanpa akun. Web mobile-first sesuai kit; **prioritas perangkat demo** disetujui: laptop untuk workspace freelancer dan ponsel untuk klien, dengan keduanya tetap responsif.
- Role: satu role aplikasi, `FREELANCER`, dengan satu workspace milik sendiri dan akun demo yang sudah disiapkan. Tidak ada role per resource atau pemilih workspace. Klien adalah pengunjung dengan token dokumen, bukan role akun. Agent mengusulkan, freelancer yang menyetujui; Xendit hanya memberi bukti melalui callback.
- Layar tanpa login: `/login` dan invoice publik `/invoices/[token]`. Rute publik mengikuti `shareUrl` yang dihasilkan backend; berbeda dari detail privat `/invoices/manage/[invoiceId]` yang sudah jadi target tautan dashboard.
- Bahasa UI: Indonesia (`lang="id"`; beberapa label kode saat ini masih campuran). Pesan API berbahasa Inggris dipetakan ke copy UI, termasuk pesan login yang netral.
- Format: `id-ID`, WIB (`Asia/Jakarta`), Rupiah bulat. Nilai IDR dari API berupa string digit (jangan dikonversi ke `Number` untuk ditampilkan); tanggal bisnis berupa `YYYY-MM-DD`, terpisah dari timestamp.

### Tiga layar inti P0 — disetujui

| Layar | Rute web | Fitur dan fokus |
|---|---|---|
| Dashboard freelancer | `/` (sudah ada) | `F-SUM-1`, `F-AGENT-1`: lima kategori nominal yang tidak saling tumpang tindih, antrean tindakan dengan tautan ke record milik sendiri, cek agent dan jejak tool call yang sudah disanitasi. |
| Review proposal | `/proposals/[proposalId]` (sudah ditautkan dari dashboard) | `F-AGENT-2/3/4`: alasan dan bukti, versi yang ditinjau, revisi yang diizinkan, lewati/setujui, serta riwayat/hasil. Approval penerbitan mencakup invoice dan email versi yang ditinjau; pembayaran terdeteksi baru tercatat setelah approval settlement. |
| Invoice publik | `/invoices/[token]` (sesuai tautan backend) | `F-INV-2`, `F-PAY-1`: detail publik terbatas, QRIS sandbox jika tersedia dan invoice `OPEN`. Saat `PAYMENT_REVIEW`, tampilkan “Pembayaran terdeteksi, sedang ditinjau” tanpa opsi atau aksi bayar. Invoice `PAID` juga tanpa opsi bayar. |

Layar P0 lainnya tetap masuk peta, flow, dan backlog; spesifikasi halaman dan wireframe lengkap hanya untuk tiga layar yang disetujui. Pertahankan jalur manual untuk menerbitkan invoice dan mencatat transfer saat agent gagal.

## Decisions to settle / baseline yang sudah ada

- Refresh token, OTP, self-registration, reset password via OTP, dan Google login: tidak ada. Sesi demo default 7 hari; sesi kedaluwarsa atau dicabut meminta login ulang. Ganti kata sandi dan keluar dari semua perangkat didukung API.
- API types: TypeScript handwritten (`src/lib/types.ts`); tidak terlihat generator OpenAPI di frontend. Tidak ada global client store; profil/workspace dibaca server dan state interaksi lokal.
- Realtime/WebSocket dan upload: tidak ada pada scope backend. Push: tidak ada kontrak P0. Tidak ada dependency chart, map, editor, atau date picker berat pada baseline; pilihan dependency baru, bila dibutuhkan, ditunda ke prompt 04.

## Design direction — prompt 03

- Baseline yang terlihat: wordmark teks Tagihin, tema terang, palet dasar di `src/app/globals.css`, Geist/Geist Mono dimuat di root layout (CSS juga memuat deklarasi Arial). Tidak ditemukan design doc atau paket aset brand khusus; `public/` berisi aset starter.
- Arah disetujui: **Meja Kerja Agent dengan tampilan Soft Minimalism**. Mockup Dashboard di Google Stitch (desktop dan mobile) adalah acuan visual utama: permukaan putih, kanvas abu-abu sangat muda, tombol utama nyaris hitam, dan warna semantik untuk status. Inter + IBM Plex Mono, tema terang. Token terbaru ada di [DESIGN.md](DESIGN.md); pemetaan frame per halaman ada di [FE_IMPLEMENTATION_PLAN.md](FE_IMPLEMENTATION_PLAN.md).

## External skills for implementation (optional)

Belum ada yang dipilih atau dipasang.

## Deploy / constraints

- Web. Contoh konfigurasi dev frontend: `APP_ORIGIN=http://localhost:3001`, `NEST_API_URL=http://localhost:3000` (tanpa `/api`; ditambahkan BFF). Host dan origin deployment belum dikonfirmasi. Selaraskan `APP_ORIGIN` dan `PUBLIC_APP_URL` backend dengan origin web yang benar agar tautan invoice menuju frontend; isi `FRONTEND_URL` sesuai konfigurasi environment. `PUBLIC_APP_URL` di contoh backend masih menunjuk port 3000.
- Tech League 2026 — Software Development; tenggat **6 Januari 2027, 23.59 WIB**. Data sintetis, pembayaran berlabel sandbox, inbox dummy Resend dan kuota LLM. Jika callback tidak tersedia, gunakan simulasi lokal terisolasi berlabel; tidak ada endpoint simulasi publik.

## Out of scope (pilot P0 / frontend v1)

- Tunda P1: penawaran publik, perencanaan biaya proyek, dan cek agent terjadwal.
- Di luar v1: tim/admin/multi-workspace, hapus data, pembayaran parsial, recurring invoice, kalender pemasukan, persetujuan hasil kerja secara publik, change order, impor CSV bank, onboarding QRIS produksi, dompet/custody, akuntansi penuh, dan pembayaran biaya melalui Tagihin.

## Platform additions — Next.js

- Next.js `16.5.3` dari `package.json`. Struktur yang ada berbasis layer: `src/app/`, `src/components/`, `src/lib/`, `src/lib/server/`.
- Auth mode **`bff-cookie`**, mengikuti brief backend. Browser bicara ke Next.js; Next.js ke NestJS dengan Bearer pada request privat. Xendit memanggil NestJS langsung. Pertahankan nama `NEST_API_URL` (server-only, sesuai API spec dan kode). Tautan publik memakai token dokumen terpisah dari sesi; data autentikasi dan invoice publik tidak untuk cache bersama, dan credential tautan, token auth serta QR tidak untuk log/telemetri.
- Cookie baseline `tagihin_session`: `httpOnly`, `secure` di produksi, `sameSite=lax`, `path=/`. Stance CSRF dari API spec: request BFF yang mengubah state wajib melalui validasi same-origin; repo sudah punya guard, verifikasi terhadap origin deployment di tahap kontrak. BFF wajib menimpa `X-Forwarded-For` dengan IP yang didapat dari jalur tepercaya (bukan meneruskan header browser); ini belum terlihat di helper frontend. `TRUST_PROXY_HOPS=0` masih provisional dan membuat trafik di balik proxy berbagi bucket rate limit. Konfirmasi jalur tepercaya dan aturan ingress BFF serta callback langsung sebelum deployment; jangan menebak angka hop.
- UI base: komponen lokal di `src/components/ui.tsx`, Tailwind CSS 4.3.3, tanpa shadcn/ui. Dark mode: tidak ada di baseline; pilot memakai tema terang sebagai baseline desain.
- Server state: pertahankan pembacaan di Server Components, mutasi lewat route handler BFF, dan refresh setelah mutasi yang relevan. Tanpa TanStack Query. Form pilot: controlled inputs, validasi native/DTO sederhana, dan pemetaan error per field; tanpa RHF/Zod.
- Ikon: Lucide; invoice publik memakai encoder QR lokal yang ringan tanpa layanan eksternal. Tes pilot: Playwright smoke untuk login dan tiga alur inti. Lebar minimum: 360 px.
- Hosting, origin publik, serta ingress BFF dan callback dikonfirmasi sebelum deploy. Detail keputusan pilot ada di [FE_DECISIONS.md](FE_DECISIONS.md).

### Kode yang perlu diperhitungkan di UX

- `/login` dan workspace `/` sudah ada. Navigasi workspace sudah menunjuk `/clients`, `/projects`, `/invoices`, `/proposals`, `/payments`, dan `/audit`, tetapi halaman tujuannya belum ada pada snapshot frontend. Jadikan itu rute backlog dan pertahankan target detail yang sudah ditautkan (`/projects/[projectId]`, `/invoices/manage/[invoiceId]`, `/proposals/[proposalId]`). Rute invoice publik belum ada di frontend.
- Dashboard saat ini membaca summary, queue (`limit=50`) dan preview lima proposal `PENDING`; belum ada navigasi halaman/filter queue. UX mengikuti kontrak `page`/`limit`/`kind` dan `meta.totalPages`, dengan state daftar di URL. Hasil check agent sudah menampilkan ringkasan dan trace teramati dari API.
- Private layout membaca `/auth/me` dan `/workspaces/current`. Alur saat ini mengarahkan 401 ke `/login` tanpa `returnTo`, dan form login kembali ke `/`; UX perlu mencakup deep link, reload, dan kembali ke rute privat yang aman setelah login. Handler keluar saat ini mencoba `logout-all` dan menghapus cookie meski gagal; UX tidak boleh mengklaim semua sesi dicabut tanpa sukses backend. Ganti kata sandi belum tersedia di frontend.
