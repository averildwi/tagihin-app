# Tagihin — Frontend

Frontend **React 19 + TypeScript + Vite** untuk backend Tagihin (`../tagihin-backend-main`).
Tampilan sengaja dibuat sederhana dan fokus ke fungsi yang sudah tersambung ke API backend.

## Fitur yang sudah berjalan

- Landing page untuk pengunjung: hero, fitur, alur kerja dengan mockup ponsel, dan tombol **Coba Demo** yang langsung login memakai akun demo
- Login & logout (`POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout-all`)
  - Akun dibuat oleh pengelola workspace; tidak ada pendaftaran mandiri (backend tidak menyediakan
    endpoint register).
  - Ganti kata sandi lewat tombol **Ubah Kata Sandi** di sidebar (`POST /api/auth/change-password`):
    sesi di perangkat lain dikeluarkan dan token perangkat ini diperbarui otomatis.
- Ringkasan keuangan & jumlah data (`GET /api/income-summaries/current`)
- Antrean tindakan **Perlu Ditindaklanjuti** di Ringkasan (`GET /api/action-queues/current/items`):
  menampilkan usulan AI yang menunggu persetujuan, pembayaran yang perlu ditinjau/direkonsiliasi,
  dan milestone siap ditagih; tombol **Tinjau** membuka tab **Usulan AI**, sedangkan **Buka Proyek**
  membuka menu Proyek.
- Klien: lihat daftar & tambah klien (`GET/POST /api/clients`)
- Proyek & milestone: buat proyek dengan satu atau beberapa milestone (`POST /api/clients/:clientId/projects`), lihat daftar & detail proyek (`GET /api/projects`, `GET /api/projects/:projectId`), konfirmasi progres milestone (`POST /api/milestones/:milestoneId/confirm-progress`), dan terbitkan invoice dari milestone yang siap ditagih (`POST /api/milestones/:milestoneId/issue-invoice`).
  Milestone bisa bertipe **tanggal tetap** (siap ditagih setelah tanggalnya tiba) atau **konfirmasi progres** (siap setelah dikonfirmasi). Jika jatuh tempo disepakati diisi, invoice memakai tanggal tersebut; jika kosong, pengguna memilih jatuh tempo saat menagih. Kartu **Siap ditagih** dan **Belum siap** di Ringkasan membuka menu Proyek.
- Invoice: lihat daftar & buat invoice (`GET/POST /api/invoices`)
- Bagikan link invoice publik lewat tombol **Link Invoice** di daftar invoice
  (`GET /api/invoices/:id` untuk mengambil `shareUrl`)
- Catat transfer untuk invoice berstatus belum dibayar (`POST /api/invoices/:id/record-transfer`)
- Catat janji bayar (`POST /api/invoices/:id/payment-promises`)
- Daftar pembayaran (`GET /api/payments`)
- Menu **Asisten AI** di sidebar:
  - **Tanya AI** — chatbot interaktif untuk bertanya tentang data workspace (`POST /api/agent-checks/chat`)
  - **Usulan AI** — jalankan cek AI (`POST /api/agent-checks`), lihat usulan (`GET /api/proposals`), setujui usulan (`POST /api/proposals/:id/approve`), lewati (`POST /api/proposals/:id/skip`), dan ubah tanggal jatuh tempo usulan invoice (`POST /api/proposals/:id/revise`)
  - **Riwayat usulan** — tombol **Lihat riwayat** di tiap kartu usulan menampilkan jejak audit
    (`GET /api/audit-events?proposalId=...`): pembuatan, perubahan, persetujuan, pengiriman email
    (berhasil/gagal), dan pembatalan.
- Halaman **Invoice Publik** di `/invoices/:token` (tanpa login): menampilkan data invoice dari
  `GET /api/public-invoices/:token` dan pembayaran QRIS mode tes lewat
  `POST /api/public-invoices/:token/prepare-qr`. Kode QR dirender menjadi gambar di browser
  (paket `qrcode`). Jika status invoice `PAYMENT_REVIEW`, halaman menampilkan pesan
  "Pembayaran terdeteksi, sedang ditinjau" tanpa tombol QRIS. Link tidak valid menampilkan
  halaman "Link tidak dapat dibuka".

## Prasyarat

1. Backend berjalan di `http://localhost:3000` (atau atur target proxy lewat env).
2. Database PostgreSQL backend sudah dimigrasi dan di-seed (`demo@example.test` / `sample-password`).
3. Node.js 22.12+ dan npm.

## Menjalankan frontend

```bash
npm install
npm run dev
```

Buka URL yang muncul di terminal (default `http://localhost:5173`; jika port terpakai Vite memilih port berikutnya, misalnya `http://localhost:5174`).

Login memakai akun demo dari seed backend:

- Email: `demo@example.test`
- Kata sandi: `sample-password`

## Landing page

Saat belum login, pengunjung melihat landing page Tagihin (Bahasa Indonesia):

- **Masuk** membuka halaman login; tautan **← Kembali ke beranda** mengembalikannya ke landing page.
- **Coba Demo** / **Coba Demo Gratis** langsung login dengan akun demo di atas lalu membuka dashboard.
  Jika backend tidak aktif, pesan kesalahan tampil di dekat tombol.
- Setelah logout atau sesi berakhir, pengunjung dikembalikan ke landing page (atau halaman login jika sesi berakhir).
- Bagian **Alur Kerja** menampilkan ponsel mockup yang berganti layar mengikuti kartu langkah yang sedang dilihat;
  di layar kecil, contoh tampilan tiap langkah ditampilkan langsung di dalam kartunya.

## Script lain

```bash
npm run build      # type-check + build production ke folder dist/
npm run preview    # menjalankan hasil build
npm run typecheck  # cek TypeScript saja
```

## Konfigurasi backend

Secara default frontend memanggil `/api` dan Vite mem-proxy-nya ke `http://localhost:3000`.
Bisa diubah lewat environment variable:

```env
# target proxy saat development (dipakai vite.config.ts)
VITE_API_PROXY_TARGET=http://localhost:3000

# base URL API jika frontend memanggil backend langsung (opsional)
VITE_API_BASE_URL=/api
```

### Menu AI

Menu **Asisten AI** di sidebar (dengan badge jumlah usulan yang menunggu persetujuan)
membuka panel samping **Asisten AI** dengan dua tab:

**Tanya AI (chatbot)**

- Pengguna bisa bertanya bebas dalam Bahasa Indonesia, misalnya "Tagihan mana yang belum dibayar?"
  atau "Berapa total yang sudah dibayar?". Ada juga tombol pertanyaan cepat saat chat masih kosong.
- Sebelum menjawab, backend membaca data workspace lewat tool yang sama dengan Cek AI
  (invoice, pembayaran, janji bayar, milestone), lalu AI merangkum jawabannya.
  Di bawah jawaban ditampilkan sumber data yang dibaca, misalnya "Data dibaca: Baca konteks invoice (3 data)".
- Chat bersifat baca-saja: AI tidak bisa membuat/mengubah data atau mengirim email.
  Untuk tindakan, pengguna diarahkan ke tab **Usulan AI** dan menyetujui usulan.
- Kirim dengan tombol **Kirim** atau `Enter` (`Shift+Enter` untuk baris baru).
  Riwayat chat hanya disimpan di memori browser selama halaman terbuka dan bisa dihapus dengan **Bersihkan chat**.
- Setiap jawaban dikirim bersama maksimal 10 pesan riwayat terakhir ke `POST /api/agent-checks/chat`.

**Usulan AI**

1. Klik **Jalankan Cek AI** untuk meminta backend menganalisis data billing dan membuat usulan.
   Daftar hanya menampilkan usulan yang bisa ditindaklanjuti (terbitkan invoice, kirim pengingat,
   selesaikan pembayaran) lewat `GET /api/proposals?actionable=true`. Catatan informasi dari AI
   seperti `WAIT`/`NEEDS_CONTEXT` tidak ditampilkan, dan jumlahnya dilaporkan terpisah sebagai
   ``advisoryCount`` pada hasil cek AI.
2. Tinjau tiap kartu usulan (tipe, alasan, fakta/data terkait, jatuh tempo, draf email).
   Alasan dari AI ditulis dalam Bahasa Indonesia, sedangkan nominal, tanggal, dan status
   pada bagian **Data terkait** diformat agar mudah dibaca.
   Usulan `Terbitkan invoice` yang belum punya jatuh tempo perlu diisi tanggalnya dulu sebelum bisa disetujui.
3. Klik **Setujui** lalu konfirmasi **Ya, setujui**, atau **Lewati**. Tidak ada invoice atau email
   yang dijalankan tanpa persetujuan. Setelah aksi, data dashboard otomatis di-refresh.

Agar cek AI dan pengiriman email berfungsi, backend (`../tagihin-backend-main`) harus memiliki
konfigurasi LLM yang valid di `.env`:

```env
LLM_API_KEY=...   # API key provider LLM (backend memakai TokenRouter)
LLM_MODEL=...     # nama model yang tersedia di provider
```

Selain itu, persetujuan usulan yang mengirim email (invoice/pengingat) membutuhkan
`RESEND_API_KEY` dan `MAIL_FROM` yang valid. Jika LLM belum valid, panel AI akan menampilkan
pesan bahwa layanan AI tidak tersedia. Jika pengiriman email gagal, usulan berstatus
**Gagal dikirim** (tindakan lain seperti pembuatan invoice tetap tercatat) dan pesan error
ditampilkan di panel. Setelah mengubah `.env`, restart backend.

## Struktur project

```
src/
├─ api.ts                    # fetch wrapper + tipe data + semua request ke backend
├─ format.ts                 # format rupiah, tanggal, label status, helper WIB
├─ App.tsx                   # pengecekan sesi login + routing sederhana (landing/login/dashboard/invoices/:token)
├─ index.css                 # styling layout sidebar, kartu, tabel, dan panel AI
├─ landing.css               # styling khusus landing page (semua class berawalan lp-)
├─ main.tsx
└─ components/
   ├─ LandingPage.tsx        # landing page pengunjung + tombol Masuk & Coba Demo
   ├─ LoginPage.tsx
   ├─ Dashboard.tsx          # sidebar, topbar, navigasi menu, ambil & refresh semua data
   ├─ AiAssistant.tsx        # panel samping Asisten AI (tab Tanya AI & Usulan AI)
   ├─ AgentChat.tsx          # tampilan chatbot Tanya AI
   ├─ OverviewTab.tsx
   ├─ ClientsTab.tsx
   ├─ ProjectsTab.tsx        # buat proyek & milestone, konfirmasi progres, tagih milestone
   ├─ InvoicesTab.tsx        # buat invoice, catat transfer, janji bayar, bagikan link publik
   ├─ PaymentsTab.tsx
   ├─ PublicInvoicePage.tsx  # halaman invoice publik /invoices/:token + QRIS mode tes
   └─ ChangePasswordPanel.tsx # dialog ubah kata sandi
```

## Catatan invoice publik

- Backend mengisi `shareUrl` dengan `PUBLIC_APP_URL` + `/invoices/:token`. Bila `PUBLIC_APP_URL`
  di backend mengarah ke host API (misalnya `http://localhost:3000`), frontend tetap menulis ulang
  link menjadi `<origin frontend>/invoices/:token` agar halaman publik bisa dibuka.
- Pembuatan QRIS membutuhkan kredensial uji Xendit di backend. Bila gagal, halaman menampilkan
  pesan bahwa pembayaran QRIS sedang tidak tersedia dan status invoice bisa dimuat ulang.
- Token link bersifat rahasia; siapa pun yang memegang link dapat melihat data invoice tersebut.
