# Product Requirements Document (PRD) — Tagihin Frontend

## 1. Ringkasan Produk

Tagihin adalah aplikasi web billing dan penagihan untuk workspace bisnis kecil atau tim layanan. Frontend ini memberi pengguna satu tempat untuk mengelola klien, proyek, milestone, invoice, pembayaran, serta tindak lanjut penagihan dengan bantuan AI.

Frontend dibangun dengan React 19, TypeScript, dan Vite. Frontend bergantung pada backend Tagihin melalui REST API. Sistem ini tidak menyimpan data bisnis utama di browser; browser hanya menyimpan access token dan riwayat chat AI sementara selama halaman terbuka.

## 2. Tujuan Produk

1. Memusatkan status tagihan, pembayaran, dan progres proyek dalam satu dashboard.
2. Mengurangi pekerjaan manual dalam membuat invoice dan mengikuti jatuh tempo.
3. Membantu pengguna menentukan tindakan penagihan berikutnya melalui antrean tindakan dan AI.
4. Memberi klien halaman invoice publik tanpa login untuk melihat tagihan dan melakukan pembayaran QRIS mode tes.
5. Menjaga setiap tindakan berisiko, seperti mengirim email atau menyelesaikan pembayaran, tetap membutuhkan persetujuan pengguna.

## 3. Pengguna dan Persona

### 3.1 Pemilik/Operator Workspace

- Mengelola klien, proyek, milestone, invoice, dan pembayaran.
- Membutuhkan gambaran cepat tentang dana tercatat, tagihan belum dibayar, dan pekerjaan yang perlu ditindaklanjuti.
- Bisa menjalankan cek AI, meninjau usulan, menyetujui, mengubah jatuh tempo, atau melewati usulan.
- Bisa mengubah kata sandi dan keluar dari semua sesi.

### 3.2 Klien/Pelanggan

- Membuka link invoice publik tanpa login.
- Melihat issuer, nama klien, nominal, jatuh tempo, status, dan opsi pembayaran.
- Bisa menyalin rekening bank atau membuat QRIS mode tes apabila tersedia.
- Tidak dapat mengubah invoice atau mengakses dashboard workspace.

### 3.3 Sistem Backend/AI

- Menyediakan autentikasi, workspace, data bisnis, invoice publik, pembayaran, AI, proposal, dan audit.
- Menjalankan tindakan setelah persetujuan pengguna.
- Mengirim email invoice/pengingat bila konfigurasi email tersedia.

## 4. Ruang Lingkup

### 4.1 Dalam Ruang Lingkup Frontend

- Landing page dan login.
- Validasi sesi serta logout.
- Dashboard workspace.
- Ringkasan keuangan dan antrean tindakan.
- Manajemen klien.
- Manajemen proyek dan milestone.
- Konfirmasi progres milestone.
- Penerbitan invoice dari milestone.
- Pembuatan invoice manual.
- Pencatatan transfer.
- Pencatatan janji bayar.
- Daftar pembayaran.
- Berbagi link invoice publik.
- Asisten AI: Tanya AI dan Usulan AI.
- Riwayat audit proposal.
- Ubah kata sandi.
- Invoice publik tanpa login.
- Pembayaran QRIS mode tes.

### 4.2 Di Luar Ruang Lingkup Frontend Saat Ini

- Pendaftaran pengguna mandiri.
- Manajemen anggota workspace atau role/permission granular.
- Pengaturan workspace, brand, rekening, dan template email.
- Integrasi pembayaran produksi.
- Export laporan atau PDF.
- Notifikasi push/email untuk pengguna internal.
- Dashboard admin lintas workspace.
- Analitik produk atau telemetry.
- Penyimpanan riwayat chat AI permanen.
- Pengeditan atau penghapusan klien, proyek, invoice, dan pembayaran.

## 5. Konteks Sistem dan Dependensi

Frontend memanggil API melalui:

- `VITE_API_BASE_URL`, default `/api`.
- Proxy development `VITE_API_PROXY_TARGET`, default `http://localhost:3000`.

Frontend bergantung pada backend untuk:

- Autentikasi dan profil.
- Workspace saat ini.
- Data klien, proyek, milestone, invoice, pembayaran, dan ringkasan.
- Proposal AI dan audit event.
- Link invoice publik dan QRIS.
- Konfigurasi LLM serta email.

Jika backend tidak dapat dihubungi, frontend menampilkan pesan error dan opsi coba lagi pada alur yang relevan.

## 6. Prinsip Produk

1. **Data utama berasal dari backend.** Frontend tidak boleh dianggap sebagai sumber kebenaran.
2. **Persetujuan eksplisit untuk tindakan berisiko.** AI hanya menyarankan; pengguna menyetujui sebelum invoice dibuat, email dikirim, atau pembayaran diselesaikan.
3. **Status harus mudah dipahami.** Invoice, milestone, proposal, dan pembayaran memakai label yang dapat dibaca manusia.
4. **Tindakan berikutnya harus terlihat.** Ringkasan dan antrean tindakan mengarahkan pengguna ke pekerjaan yang paling penting.
5. **Error harus dapat ditindaklanjuti.** Pesan error menjelaskan kegagalan dan, bila memungkinkan, menawarkan retry atau alternatif.
6. **Link publik tetap aman.** Token invoice bersifat rahasia dan siapa pun yang memegang token dapat membuka invoice tersebut.

## 7. Color Palette Produk

Palette resmi proyek diambil dari CSS landing page, dashboard, chart, dan komponen UI. Referensi lengkap tersedia di [COLOR_PALETTE.md](./COLOR_PALETTE.md).

### 7.1 Palette Utama

- Navy / Trust: `#06145B`
- Primary Blue / Action: `#1237D8`
- Blue Secondary: `#2454F4`
- Bright Blue: `#2F6BFF`
- Ink: `#020617`
- Text: `#1E293B`
- Muted: `#475569`
- Soft Muted: `#64748B`
- Background: `#F8FBFF`
- Blue Tint: `#EEF4FF`
- White: `#FFFFFF`
- Border: `#E2E8F0`

### 7.2 Palette Status

- Success / Paid: `#047857` atau `#10B981`
- Success Background: `#D1FAE5`
- Warning: `#92400E`
- Warning Background: `#FEF3C7`
- Error / Danger: `#B42318`
- Error Background: `#FEF3F2`

### 7.3 Karakter Visual

Website menggunakan **navy + primary blue + bright blue + putih kebiruan**. Palette ini memberi kesan terpercaya, teknologis, profesional, bersih, dan billing-focused. Emerald hanya digunakan untuk status positif/lunas, amber untuk peringatan, dan merah untuk error.

### 7.4 Aturan Pemakaian

1. `#1237D8` digunakan untuk aksi utama dan identitas brand.
2. `#06145B` digunakan untuk trust, heading kuat, dan background premium.
3. `#2F6BFF` digunakan untuk focus/highlight.
4. Emerald hanya digunakan untuk paid, success, healthy, atau status positif.
5. Amber digunakan untuk warning atau perhatian.
6. Merah digunakan untuk error, gagal, atau tindakan berbahaya.
7. Jangan memakai terlalu banyak warna aksen dalam satu layar.
8. Background utama lebih disukai putih kebiruan daripada abu-abu netral.

## 8. Alur Utama

### 8.1 Pengunjung → Login/Demo

1. Pengunjung membuka landing page.
2. Pengunjung memilih **Masuk** atau **Coba Demo**.
3. **Masuk** membuka halaman login.
4. **Coba Demo** langsung mencoba login dengan akun demo.
5. Jika login berhasil, frontend menyimpan access token dan membuka dashboard.
6. Jika login gagal, pesan error ditampilkan dekat aksi.

### 8.2 Sesi Berakhir → Login Kembali

1. Frontend memeriksa token yang tersimpan.
2. Jika token ada, frontend memanggil `/auth/me`.
3. Jika valid, dashboard dibuka.
4. Jika tidak valid atau backend mengembalikan 401, token dibersihkan dan pengguna diarahkan ke login.
5. Jika sesi berakhir saat menggunakan aplikasi, event unauthorized mengarahkan pengguna ke login dengan pesan sesi berakhir.

### 8.3 Membuat Klien dan Proyek

1. Pengguna membuka menu **Klien**.
2. Pengguna menambahkan klien dengan nama dan email.
3. Pengguna membuka menu **Proyek**.
4. Pengguna memilih klien, mengisi nama proyek, dan membuat satu atau beberapa milestone.
5. Setiap milestone memiliki nama, nominal, trigger, dan informasi jatuh tempo.
6. Sistem menyimpan proyek dan milestone melalui backend.
7. Dashboard dimuat ulang agar data terbaru tampil.

### 8.4 Milestone → Invoice

1. Milestone bertipe tanggal tetap menjadi siap setelah tanggal readyOn tiba.
2. Milestone bertipe konfirmasi progres menjadi siap setelah pengguna mengonfirmasi progres.
3. Milestone yang siap dapat diterbitkan menjadi invoice.
4. Jika milestone memiliki agreedDueOn, invoice memakai tanggal tersebut.
5. Jika tidak ada agreedDueOn, pengguna memilih tanggal jatuh tempo saat menagih.
6. Setelah invoice dibuat, milestone berstatus INVOICED dan invoice dapat dibuka dari tab Invoice.

### 8.5 Invoice Manual → Pembayaran

1. Pengguna memilih klien dan mengisi nominal serta jatuh tempo.
2. Frontend membuat invoice melalui API.
3. Pengguna dapat membuka dialog **Link Invoice** untuk menyalin URL publik.
4. Untuk invoice belum dibayar, pengguna dapat mencatat transfer manual atau janji bayar.
5. Transfer dicatat dengan nominal, waktu pembayaran, dan referensi bank opsional.
6. Pembayaran tercatat mengubah ringkasan dan daftar pembayaran setelah refresh.

### 8.6 AI → Persetujuan → Tindakan

1. Pengguna membuka panel **Asisten AI**.
2. Pada tab **Tanya AI**, pengguna bertanya tentang data workspace.
3. Backend membaca data terkait dan merangkum jawaban.
4. Pada tab **Usulan AI**, pengguna menjalankan cek AI.
5. Backend menghasilkan proposal yang dapat ditindaklanjuti.
6. Pengguna meninjau tipe, alasan, fakta, jatuh tempo, dan draf email.
7. Pengguna memilih **Setujui** atau **Lewati**.
8. Persetujuan harus dikonfirmasi ulang.
9. Backend menjalankan tindakan yang disetujui.
10. Dashboard dimuat ulang setelah perubahan.

### 8.7 Klien Membuka Invoice Publik

1. Klien membuka `/invoices/:token`.
2. Frontend memanggil API invoice publik.
3. Jika token valid, invoice ditampilkan.
4. Jika token tidak valid, halaman “Link tidak dapat dibuka” ditampilkan.
5. Jika status OPEN dan QRIS tersedia, klien dapat menyiapkan QRIS mode tes.
6. Jika status PAYMENT_REVIEW, pesan pembayaran sedang ditinjau ditampilkan dan QRIS disembunyikan.
7. Klien dapat menyalin nomor rekening bank bila opsi bank tersedia.

## 9. Requirement Fungsional

### FR-01 Autentikasi

- Sistem wajib memeriksa access token yang tersimpan saat aplikasi dibuka.
- Sistem wajib memanggil `/auth/me` untuk memvalidasi sesi.
- Sistem wajib menyimpan access token hasil login atau change-password.
- Sistem wajib menghapus token dan mengarahkan ke login saat sesi tidak valid.
- Sistem wajib mendukung logout-all.
- Sistem tidak wajib menyediakan pendaftaran mandiri.

### FR-02 Landing dan Login

- Pengunjung wajib melihat landing page saat belum login.
- Landing wajib memiliki aksi Masuk dan Coba Demo.
- Login wajib menerima email dan kata sandi.
- Coba Demo wajib mencoba akun demo yang dikonfigurasi backend.
- Error backend wajib ditampilkan dengan pesan yang dapat dibaca.

### FR-03 Dashboard dan Navigasi

- Dashboard wajib memiliki menu Ringkasan, Klien, Proyek, Invoice, Pembayaran, dan Asisten AI.
- Dashboard wajib menampilkan workspace aktif dan email pengguna.
- Dashboard wajib mendukung refresh data.
- Dashboard wajib menampilkan loading, error, retry, dan empty state yang relevan.
- Pada layar kecil, sidebar wajib dapat dibuka dan ditutup.

### FR-04 Ringkasan

- Ringkasan wajib menampilkan:
  - Dana tercatat.
  - Belum dibayar.
  - Tinjauan AI/detected.
  - Siap ditagih.
  - Belum siap.
- Ringkasan wajib menampilkan antrean tindakan yang perlu ditindaklanjuti.
- Antrean wajib membedakan usulan AI, pembayaran perlu ditinjau, rekonsiliasi pembayaran, dan milestone siap ditagih.
- Klik kartu ringkasan wajib mengarahkan ke tab atau panel yang relevan.

### FR-05 Klien

- Pengguna wajib dapat melihat daftar klien.
- Pengguna wajib dapat menambah klien dengan nama dan email.
- Form wajib memvalidasi field yang diperlukan.
- Setelah tambah klien, dashboard wajib refresh.

### FR-06 Proyek dan Milestone

- Pengguna wajib dapat melihat daftar proyek.
- Pengguna wajib dapat membuka detail proyek beserta milestone.
- Pengguna wajib dapat membuat proyek untuk klien tertentu.
- Proyek wajib dapat memiliki satu atau beberapa milestone.
- Milestone wajib memiliki nama, nominal, trigger, dan data trigger.
- Trigger DATE wajib memiliki tanggal siap ditagih.
- Trigger PROGRESS wajib memiliki kondisi progres.
- Pengguna wajib dapat mengonfirmasi progres milestone.
- Milestone wajib menampilkan status BLOCKED, READY, atau INVOICED.
- Milestone siap dapat diterbitkan menjadi invoice.

### FR-07 Invoice

- Pengguna wajib dapat melihat daftar invoice.
- Pengguna wajib dapat membuat invoice manual untuk klien tertentu.
- Invoice manual wajib memiliki nominal dan jatuh tempo.
- Pengguna wajib dapat memfilter dan mencari invoice.
- Invoice wajib menampilkan reference, klien, nominal, jatuh tempo, dan status.
- Status invoice wajib mencakup OPEN, PAYMENT_REVIEW, dan PAID.
- Pengguna wajib dapat membuka link invoice publik.
- Jika shareUrl belum tersedia, frontend wajib mengambil detail invoice untuk mendapatkan shareUrl.
- URL publik frontend wajib ditulis ulang ke origin frontend `/invoices/:token` bila backend mengembalikan URL API.

### FR-08 Pembayaran dan Janji Bayar

- Pengguna wajib dapat mencatat transfer untuk invoice belum dibayar.
- Transfer wajib memiliki nominal dan waktu pembayaran.
- Referensi bank bersifat opsional.
- Pengguna wajib dapat mencatat janji bayar.
- Janji bayar wajib memiliki tanggal yang dijanjikan.
- Catatan janji bayar bersifat opsional.
- Pengguna wajib dapat melihat daftar pembayaran.
- Pembayaran wajib membedakan sumber MANUAL_TRANSFER dan XENDIT_TEST.
- Pembayaran wajib membedakan status RECORDED dan DETECTED.

### FR-09 Asisten AI — Tanya AI

- Pengguna wajib dapat mengirim pertanyaan bebas dalam Bahasa Indonesia.
- Chat wajib mendukung Enter untuk kirim dan Shift+Enter untuk baris baru.
- Riwayat maksimal 10 pesan terakhir wajib dikirim ke backend.
- Chat wajib menampilkan data sumber yang dibaca backend.
- Chat bersifat baca-saja; AI tidak boleh mengubah data atau mengirim email.
- Riwayat chat wajib hanya tersimpan di memori browser selama halaman terbuka.
- Pengguna wajib dapat membersihkan chat.

### FR-10 Asisten AI — Usulan

- Pengguna wajib dapat menjalankan cek AI.
- Daftar wajib hanya menampilkan proposal actionable.
- Proposal informasi WAIT/NEEDS_CONTEXT tidak boleh ditampilkan sebagai tindakan.
- Proposal wajib menampilkan tipe, status, alasan, fakta, jatuh tempo, penerima email, dan draf email bila tersedia.
- Proposal ISSUE_INVOICE tanpa jatuh tempo wajib meminta tanggal sebelum dapat disetujui.
- Pengguna wajib dapat mengubah jatuh tempo proposal.
- Pengguna wajib dapat menyetujui atau melewati proposal.
- Persetujuan wajib dikonfirmasi ulang.
- Persetujuan wajib menggunakan version untuk mencegah stale action.
- Setelah aksi, dashboard wajib refresh.

### FR-11 Audit Proposal

- Pengguna wajib dapat membuka riwayat proposal.
- Riwayat wajib menampilkan actor, action, outcome, version, dan waktu.
- Riwayat wajib dapat dimuat ulang saat status/version proposal berubah.
- Error riwayat wajib ditampilkan tanpa menghentikan panel AI.

### FR-12 Ubah Kata Sandi

- Pengguna wajib dapat mengubah kata sandi dari sidebar.
- Backend wajib mengeluarkan sesi perangkat lain.
- Token sesi saat ini wajib diperbarui otomatis.
- Form wajib memvalidasi kata sandi saat ini dan kata sandi baru.

### FR-13 Invoice Publik

- `/invoices/:token` wajib dapat dibuka tanpa login.
- Invoice valid wajib menampilkan issuer, klien, nominal, jatuh tempo, status, dan opsi pembayaran.
- Token invalid wajib menampilkan halaman error yang jelas.
- Jika status PAYMENT_REVIEW, QRIS wajib disembunyikan dan pesan sedang ditinjau ditampilkan.
- Jika QRIS tersedia, pengguna wajib dapat menyiapkan QRIS mode tes.
- QR string wajib dirender menjadi gambar QR di browser.
- QRIS gagal wajib menampilkan pesan dan mencoba memuat ulang status invoice.
- Nomor rekening bank wajib dapat disalin.

## 10. Requirement Data

### 10.1 Entitas Utama

- **Profile:** id, email, role, emailVerifiedAt, createdAt.
- **Workspace:** id, displayName.
- **Client:** id, displayName, email, createdAt.
- **Project:** id, clientId, title, createdAt.
- **Milestone:** id, label, amount, trigger, readyOn, progressCondition, progressConfirmedAt, agreedDueOn, status, invoiceId.
- **Invoice:** id, reference, clientId, milestoneId, amount, dueOn, status, createdAt, shareUrl.
- **Payment:** id, invoiceId, source, status, amount, paidAt, recordedAt, recordedById, bankReference.
- **PaymentPromise:** id, invoiceId, promisedOn, note, createdAt.
- **Proposal:** id, type, status, reason, facts, dueOn, recipientEmail, emailSubject, emailBody, version.
- **AuditEvent:** id, proposalId, actorKind, actorUserId, action, version, outcome, createdAt.
- **ActionQueueItem:** kind, proposalId, invoiceId, eventId, reconciliationStatus, projectId, milestoneId, title, amount, dueOn.

### 10.2 Status

- Invoice: OPEN, PAYMENT_REVIEW, PAID.
- Milestone: BLOCKED, READY, INVOICED.
- Milestone trigger: DATE, PROGRESS.
- Payment source: MANUAL_TRANSFER, XENDIT_TEST.
- Payment status: RECORDED, DETECTED.
- Proposal type: ISSUE_INVOICE, SEND_REMINDER, SETTLE_PAYMENT, WAIT, NEEDS_CONTEXT.
- Proposal status: ADVISORY, PENDING, APPROVED, SKIPPED, CANCELLED, EXECUTED, FAILED, UNCONFIRMED.
- Action queue kind: REVIEW_PROPOSAL, REVIEW_PAYMENT, RECONCILE_PAYMENT, BILL_MILESTONE.

## 11. Requirement Non-Fungsional

### NFR-01 Usability

- Bahasa UI utama adalah Bahasa Indonesia.
- Label status dan tindakan harus mudah dipahami.
- Form wajib memberi feedback sukses/error.
- Aksi berisiko wajib meminta konfirmasi.
- Navigasi utama wajib dapat digunakan pada desktop dan mobile.

### NFR-02 Reliability

- Request API gagal wajib ditangani dengan pesan error.
- Loading state wajib tersedia untuk request panjang.
- Retry wajib tersedia pada kegagalan pemuatan dashboard.
- Setelah aksi mutasi, data dashboard wajib refresh.
- Jika request logout gagal, frontend tetap menghapus sesi lokal.

### NFR-03 Security

- Access token wajib dikirim sebagai Bearer token.
- Token wajib disimpan di localStorage saat ini.
- Invoice publik hanya dilindungi oleh token URL.
- Tidak boleh menampilkan data internal pada halaman publik.
- AI chat bersifat baca-saja.
- Tidak boleh menjalankan tindakan AI tanpa persetujuan.

### NFR-04 Performance

- Dashboard awal wajib mengambil data secara paralel.
- UI wajib menampilkan loading saat request masih berjalan.
- Daftar backend saat ini dibatasi 100 data untuk klien, proyek, invoice, dan pembayaran.
- Chat AI wajib membatasi history maksimal 10 pesan.

### NFR-05 Compatibility

- Frontend wajib berjalan pada browser modern.
- Build wajib menggunakan TypeScript noEmit dan Vite build.
- Node.js minimum yang dicatat README adalah 22.12+.

### NFR-06 Maintainability

- API wrapper, tipe data, formatter, dan komponen halaman wajib dipisahkan.
- Konfigurasi API wajib dapat diubah melalui environment variable.
- Endpoint backend wajib memiliki error handling terpusat.

## 12. Acceptance Criteria

### AC-01 Login

- Dengan kredensial valid, pengguna masuk dan dashboard terbuka.
- Dengan kredensial salah, pesan error ditampilkan dan pengguna tetap di login.
- Dengan token invalid, pengguna diarahkan ke login dan token dibersihkan.

### AC-02 Dashboard

- Setelah backend aktif, dashboard memuat workspace, ringkasan, antrean, klien, proyek, invoice, dan pembayaran.
- Jika salah satu request gagal, error ditampilkan dan retry dapat dijalankan.
- Refresh data memperbarui seluruh data dashboard.

### AC-03 Proyek/Milestone

- Pengguna dapat membuat proyek dengan satu atau beberapa milestone.
- Milestone DATE menjadi READY setelah readyOn tiba.
- Milestone PROGRESS menjadi READY setelah confirm-progress.
- Milestone READY dapat diterbitkan menjadi invoice.
- Jika agreedDueOn kosong, pengguna wajib memilih jatuh tempo saat issue invoice.

### AC-04 Invoice

- Invoice manual dapat dibuat dengan klien, nominal, dan jatuh tempo valid.
- Invoice muncul pada daftar setelah refresh.
- Link publik mengarah ke origin frontend `/invoices/:token`.
- Invoice OPEN dapat mencatat transfer atau janji bayar.

### AC-05 AI

- Chat mengirim maksimal 10 pesan history.
- Chat menampilkan sumber data.
- Proposal actionable ditampilkan.
- WAIT/NEEDS_CONTEXT tidak ditampilkan sebagai tindakan.
- Persetujuan membutuhkan konfirmasi dan version.
- Setelah approve/skip/revise, dashboard refresh.

### AC-06 Invoice Publik

- Token valid menampilkan detail invoice.
- Token invalid menampilkan “Link tidak dapat dibuka”.
- Status PAYMENT_REVIEW menyembunyikan QRIS.
- QRIS mode tes menghasilkan QR image jika backend tersedia.
- Jika QRIS gagal, pesan error ditampilkan dan status invoice dimuat ulang.

## 13. KPI dan Ukuran Keberhasilan

Dokumen ini mencatat KPI yang disarankan, tetapi frontend saat ini belum memiliki analytics/telemetry:

- Persentase invoice yang dibuat dari milestone dibanding invoice manual.
- Waktu rata-rata dari milestone READY sampai invoice diterbitkan.
- Persentase invoice dibayar sebelum jatuh tempo.
- Jumlah proposal AI yang disetujui vs dilewati.
- Persentase gagal pengiriman email proposal.
- Jumlah invoice publik dibuka dan QRIS dibuat.
- Persentase error API dan retry berhasil.

## 14. Batasan dan Risiko

1. **Backend wajib tersedia.** Tanpa backend, dashboard dan fitur mutasi tidak dapat digunakan.
2. **Konfigurasi LLM wajib valid.** Cek AI dan chat tidak bekerja jika LLM tidak dikonfigurasi.
3. **Konfigurasi email wajib valid.** Proposal invoice/pengingat dapat gagal dikirim.
4. **QRIS hanya mode tes.** Kredensial Xendit uji diperlukan; bukan pembayaran produksi.
5. **Token publik bersifat rahasia.** Siapa pun yang memegang token dapat melihat invoice.
6. **localStorage token.** XSS dapat membahayakan access token.
7. **Tidak ada pagination UI.** Daftar dibatasi 100 dan tidak ada navigasi halaman.
8. **Tidak ada role/permission frontend granular.** Frontend mengandalkan backend untuk otorisasi.
9. **Riwayat chat tidak permanen.** Chat hilang saat reload atau halaman ditutup.
10. **Frontend belum memiliki analytics.** KPI hanya dapat diukur setelah telemetry ditambahkan.

## 15. Open Questions

1. Apakah target produk final adalah satu workspace per pengguna atau multi-workspace?
2. Apakah role OWNER/ADMIN/STAFF perlu dibedakan di UI?
3. Apakah daftar 100 data harus diganti dengan pagination/search server-side?
4. Apakah chat AI perlu disimpan permanen atau dibatasi per sesi?
5. Apakah QRIS produksi akan ditambahkan setelah mode tes stabil?
6. Apakah invoice publik perlu rate limit atau anti-abuse untuk token?
7. Apakah export PDF/report diperlukan untuk kebutuhan akuntansi?
8. Apakah registrasi mandiri akan ditambahkan untuk pelanggan atau workspace baru?
9. Apakah analytics internal wajib untuk mengukur conversion dan kegagalan API?
10. Apakah perubahan kata sandi harus mendukung MFA atau recovery?

## 16. Kriteria Rilis

Rilis dianggap siap bila:

- Build production berhasil dengan `npm run build`.
- Login, logout, sesi invalid, dan change-password teruji.
- Dashboard dapat memuat seluruh data backend.
- Klien, proyek, milestone, invoice, pembayaran, dan janji bayar dapat digunakan end-to-end.
- Proposal AI dapat ditinjau, disetujui, dilewati, dan direvisi sesuai permission backend.
- Invoice publik dapat dibuka tanpa login.
- QRIS mode tes dapat dibuat atau error ditampilkan dengan jelas.
- Error API tidak menyebabkan UI blank atau silent failure.
- Navigasi desktop/mobile dapat digunakan.
- Konfigurasi environment development dan production terdokumentasi.
