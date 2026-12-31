# Prompt kit frontend

Kit prompt untuk membangun frontend lewat dua track terpisah. Pilih track dari tabel di bawah, lalu ikuti satu rute saja.

## Dua track

| Kebutuhan | Track | Input | Mulai dari |
|---|---|---|---|
| App ber-backend: role, login, API, state, form | **app** (01–07) | `PRD.md` + `API_SPEC.md` backend READY + `docs/FE_BRIEF.md` | [01 Brief](app/01-frontend-brief.template.md) |
| Halaman publik: landing, portfolio, pricing, event | **showcase** (08) | `docs/SHOWCASE_BRIEF.md` (brief + content spec) | [08 Showcase](showcase/08-prompt-showcase.md) |

- Track **app** menerjemahkan produk ke layar dan kontrak. Fitur, role atau endpoint yang belum tersedia masuk *Gaps in API*, bukan ditambahkan sepihak. Gunakan setelah `PRD.md` dan `API_SPEC.md` backend berstatus READY.
- Track **showcase** membangun halaman publik tanpa backend, role atau API: satu halaman, code-first, bukti di browser. Tidak memakai PRD frontend; `SHOWCASE_BRIEF.md` adalah requirements-nya.
- Produk yang punya keduanya: jalankan dua run terpisah — 08 untuk halaman publik, 01–07 untuk app. Tiap track hanya menulis output track-nya sendiri (lihat [Output](#output) dan [Showcase](#showcase-track-08)).
- Halaman ber-login, dashboard, checkout, atau form yang memanggil API → track app, bukan showcase.

## Mulai di sini (track app)

1. Dari root repo frontend, gunakan path backend sesuai brief (monorepo atau repo terpisah). Salin `00-README.md`, `app/`, `showcase/`, `platforms/`, `skills/` ke `docs/prompts/frontend/`. File `HANDOFF-*`, `KEPUTUSAN-*`, `P5.2-*` adalah catatan lokal, bukan bagian kit.
2. Isi [01 Brief](app/01-frontend-brief.template.md), termasuk bagian 1 platform. Simpan sebagai `docs/FE_BRIEF.md`. Di repo terpisah, catat path relatif dan hash commit backend. Akses backend hanya baca.
3. Jalankan 02 dan setujui UX. Setelah itu 03 dan 04 boleh paralel. Setujui setiap tahap yang berlaku; jangan anggap diam sebagai persetujuan.
4. Jalankan 05 di sesi baru. Jika `FIX FIRST`, kembali ke tahap terkait. Perubahan backend dikerjakan terpisah di repo backend. Setelah `READY`, lanjut ke 06 sesuai tier.
5. Bangun satu halaman inti. Jalankan 07 dan tunggu persetujuan sebelum lanjut. Ulangi untuk setiap halaman termasuk auth, kemudian uji semua flow di aplikasi.

```text
01 Brief → 02 UX ┬→ 03A → [03B → 03C → 03D → 03E] → DESIGN ┐
                 └→ 04 Tech + Contract ─────────────────────┴→ 05 → 06 → Build ↔ 07
```

Contoh perintah setelah UX disetujui:

> Jalankan `docs/prompts/frontend/app/03-prompt-design.md` dengan `docs/FE_BRIEF.md`. Mulai dari 03A, tampilkan A/B/C pada halaman pertama, lalu tunggu pilihanku. Jangan ubah aplikasi atau timpa desain lama.

### Rute baca (track app)

Mulai dari brief dan **prompt tahap aktif**. Gunakan path yang diberikan, bukan inventaris folder. Jika brief sudah diisi, lewati template 01. Baca bagian terkait saja, cari judul atau rentang baris jika tersedia. Periksa diff, bukan seluruh dokumen lagi.

Untuk 02–04, gunakan `docs/FE_BRIEF.md` atau ganti `<BRIEF>` dengan brief yang sudah diisi. Path tautan relatif terhadap kit; path artefak seperti `docs/UX.md` dan `design/exports/` relatif terhadap root aplikasi.

| Tahap | Bagian platform | Tambahan sesuai tugas |
|---|---|---|
| [01 Brief](app/01-frontend-brief.template.md) | 1 | Pilih satu platform dan isi keputusan proyek. |
| [02 UX](app/02-prompt-ux.md) | 2 | PRD dan API_SPEC sesuai lingkup; [03F baris 02](app/design/03f-design-rubric.md#scope-and-decisions) untuk perencanaan. |
| [03 Desain](app/03-prompt-design.md) | 3; 8 bila memakai API | Periksa dokumen dulu. Untuk tugas baca-saja, laporkan kesiapan lalu berhenti. Baca subprompt aktif dan schema DESIGN hanya saat diperlukan. |
| [04 Tech dan kontrak](app/04-prompt-tech-and-contract.md) | 4, 5, 7, 8 | UX, API_SPEC dan skill backend; tanpa integrasi desain. |
| [05 Audit](app/05-prompt-audit.md) | 2, 3, 6; 4–5 untuk cek kontrak | Spec, bukti dan keputusan owner. Tidak menjalankan tool desain. |
| [06 Plan](app/06-prompt-implementation-plan.md) | 3, 7 | Hasil audit, spec dan acuan tiap langkah; tidak menjalankan generator. |
| [07 Polish](app/07-prompt-polish.md) | 3, 7; 8 bila memakai API | Hanya PG aktif, flow terkait dan contoh pembanding. Bisa dijalankan mandiri. |

Platform: [Flutter](platforms/flutter.md) masih pilot KelasKu; [Next.js](platforms/next.md) dan [React + Vite](platforms/react-vite.md) (`react-vite`, TypeScript atau JavaScript) masih draft. Bagian 3 menentukan viewport wajib, bukan semua breakpoint. Bagian 7 menentukan pengujian aplikasi. Untuk platform baru, pertahankan delapan nomor bagian (tambah bagian 9 bila mendukung showcase) dan isi dari pilot.

Aturan git untuk semua tahap implementasi (06, build, 07): [skills/git-workflow/SKILL.md](skills/git-workflow/SKILL.md). Wajib dibaca sebelum mengubah file di repo. Track showcase memakai aturan git yang sama saat build.

Untuk advisor, periksa `Enabled`, platform, fase dan tugas di brief dahulu. Jika tidak ada kecocokan, lewati panduannya. Izin 06 tidak berlaku untuk 07. Track app membaca [app/integrations/00-integrations.md](app/integrations/00-integrations.md); track showcase membaca [showcase/integrations/00-integrations.md](showcase/integrations/00-integrations.md). Keduanya opsional dan default mati: tidak ada auto-install, data proyek tidak keluar tanpa izin terpisah, dan advisor tidak pernah menggantikan brief, DESIGN, rubrik atau persetujuan owner. FigCraft tetap hanya untuk track app.

Di bagian 3, lewati *FigCraft handoff* untuk `code-first`, *External patterns* tanpa advisor dan *Interaction recipes* jika tidak menulis atau menguji interaksi. Baca bagian 8 sebelum memakai API framework.

### Lingkup tugas dan persetujuan

- **02 penuh** menyusun delapan bagian UX sesuai tier. **02 satu halaman** hanya mengerjakan [C]+[D] PG yang ditugaskan. Baca [A]+[B] sebagai acuan tetap, bukan pekerjaan tambahan. Jika ada konflik, minta keputusan sebelum mengedit.
- **Tier** menentukan syarat proyek, bukan jumlah halaman yang boleh diubah pada satu tugas. Satu PG selesai tidak berarti seluruh UX disetujui. Sebelum 03A FigCraft, semua PG dalam cakupan produk yang disepakati tetap memerlukan spec, wireframe dan persetujuan.
- **03 baca-saja** memisahkan kesiapan dokumen dari kesiapan tool. Lihat [pemeriksaan 03](app/03-prompt-design.md#readiness). Hanya sesi berizin yang boleh melanjutkan pemeriksaan operasional FigCraft.

## Mode dan tier

Acuan untuk 02, 03 dan audit 05. Pilih **mode** untuk cara kerja dan **tier** untuk cakupan. Saran proyek baru dengan akses FigCraft: `figcraft-first` + `standard`.

| Mode | Acuan visual | Tahap |
|---|---|---|
| `figcraft-first` | `frame` FigCraft final | 03A–E |
| `hybrid` | `frame` + eksperimen kode untuk risiko yang ditentukan | 03A–E |
| `code-first` | `lab` berupa preview kode terisolasi | 03A lalu DESIGN; tanpa FigCraft |

| Tier | Mode | Spec + wireframe sebelum 03 | Acuan per PG | 06 |
|---|---|---|---|---|
| `small` | Hanya `code-first` | Peta dan flow lengkap; spec 1–2 PG inti | Inti `lab`, sisanya `backlog` | Opsional |
| `standard` | Semua | Semua PG | 3–5 PG inti sesuai mode, sisanya `pattern` | Wajib |
| `full` | Semua | Semua PG | Setiap PG punya `frame` atau `lab` sesuai mode | Wajib |

- **Inti:** hitung PG unik, bukan role, state atau viewport. Sertakan PG pertama untuk A/B/C, pekerjaan utama tiap role, komposisi berbeda dan risiko hybrid. Owner menyetujui daftar.
- **Jumlah inti:** di `standard`, gunakan semua PG jika kurang dari tiga. Jika lima tidak cukup, minta perluasan atau `full`.
- **`pattern`:** pakai UX [C]+[D], `PRIORITAS`, shell, komponen dan state DESIGN 7–8. Tidak perlu PNG desain sendiri; wajib uji render aplikasi di 07. Contoh: dari delapan PG, tiga inti memakai `frame` dan lima memakai pola yang sudah disetujui.
- **`backlog`:** wajib lengkapi 02 satu halaman dan dapatkan persetujuan sebelum coding. Minta izin terpisah untuk memperbarui [A] ke `pattern` dan menghapus entri backlog. Tanpa 06, catat hasil semua UF di laporan 07.
- **Brief lama:** tanpa mode berarti `code-first`. Tanpa tier, kedua mode FigCraft tetap `full`; `code-first` mempertahankan lab, backlog bernama dan kewajiban 06 sebelumnya. PG lain yang sudah punya spec tetapi tanpa preview memakai `pattern`.
- **Konflik:** tanyakan `?`, kombinasi tidak valid atau cakupan yang ambigu. Perubahan mode, tier atau PG inti perlu persetujuan, pembaruan acuan dan audit ulang bagian terkait. Jangan mengganti bukti wajib dengan `pattern` atau `prototype-only`.

Track showcase tidak memakai mode atau tier: selalu code-first, satu halaman per run.

## Acuan kerja (track app)

| Pertanyaan | Sumber keputusan |
|---|---|
| Apa yang dibangun dan siapa boleh mengaksesnya? | PRD dan API_SPEC → UX [A] acuan PG, [B] flow UF, [C] Page Spec, [D] wireframe. Lacak `F-ID → PG → endpoint → state`. |
| Bagaimana menilai hasilnya? | [03F](app/design/03f-design-rubric.md) bagian *Scope and decisions* lalu kategori tahap aktif. Ringkas PASS dan N/A; uraikan FAIL dan UNVERIFIED. |
| Di mana hasil desain? | [03E](app/design/03e-design-handoff.md) untuk indeks, revisi dan approval FigCraft. `code-first` menggunakan catatan lab. Keduanya menghasilkan DESIGN. |
| Siapa pemilik token? | Sebelum coding: DESIGN 6. Setelah coding: file token platform, dengan DESIGN 2–6 tetap sinkron. |
| Bagaimana memakai FigCraft? | [Panduan lokal](app/integrations/figcraft.md) hanya untuk mode FigCraft. Izin tulis fase 03 harus eksplisit. Hasil ada di `design/` aplikasi, bukan folder instruksi. |
| Kapan membaca advisor? | [Aturan app](app/integrations/00-integrations.md) atau [aturan showcase](showcase/integrations/00-integrations.md), hanya jika ada kandidat aktif, izin belum jelas, atau penggunaan perlu diaudit. Abaikan folder `optional/` bila tidak cocok. |
| Kapan boleh commit, format pesan, dan apa yang harus lulus sebelum commit? | [skills/git-workflow/SKILL.md](skills/git-workflow/SKILL.md) (branch, commit atomik, staging, laporan); gate per platform di `platforms/<platform>.md` bagian 7. |

## Output

Output track app (relatif terhadap root repo aplikasi):

| Output | Dari | Isi |
|---|---|---|
| `docs/FE_BRIEF.md` | kamu | mode, tier, pilihan inti, jawaban Ask-first, arah desain, batasan |
| `docs/UX.md` | 02 | peta, role matrix, acuan per PG, flow, page spec, wireframe, backlog, traceability |
| Eksplorasi | 03A | tiga varian interaktif PG pertama, pilihan atau gabungan, preview lab sesuai tier, screenshot dan hasil uji |
| `design/<project>.figcraft` | 03A–E | dokumen editable, sistem desain, frame sesuai tier dan prototype utama/kritis (dua mode FigCraft) |
| `design/DESIGN_INDEX.md` | 03B–E | acuan frame/pola per modul, pengecualian, hasil prototype, revisi dan bukti persetujuan |
| `design/exports/`, `design/prototype/` | 03C–E | PNG per revisi dan prototype yang diuji; catat batasan ekspor HTML |
| `docs/DESIGN.md` | 03 | arah dari varian terpilih, token, status mapping, komponen, tabel motion, aturan negatif, kode token |
| `docs/FE_DECISIONS.md` | 04 | server/client, fetching, form, UI base, state, folder, env, gate |
| `docs/FE_CONTRACT.md` | 04 | envelope, API client, error mapping, auth flow, list, endpoint -> page |
| `docs/FE_AUDIT.md` | 05 | verdict + temuan |
| `docs/FE_IMPLEMENTATION_PLAN.md` | 06 | urutan langkah, layar acuan, kriteria visual dan checklist uji semua UF |
| Review per layar | 07 | screenshot sesuai bagian 3 platform, hasil uji interaksi, temuan per ID rubrik dan hasil uji ulang, status persetujuan |
| Catatan integrasi (jika diatur) | per tahap | sumber, aksi aktual, dampak atau alasan dilewati, data keluar dan biaya bila ada |
| `docs/FE_NOTES.md` | saat implement | kandidat pola untuk skill frontend (Fase 2) |

Output track showcase ada di [Showcase](#showcase-track-08); kedua track tidak menulis output satu sama lain.

## Showcase (track 08)

Untuk halaman publik tanpa backend: **landing, portfolio, pricing, event**. Satu halaman per run; tidak ada PRD, role, API atau FigCraft. Platform: [Next.js](platforms/next.md) atau [React + Vite](platforms/react-vite.md) (bagian 9 masing-masing); React + Vite wajib build-time prerender sejak L2 — SPA murni gagal V1/M3/PF2.

1. Salin [showcase/brief.template.md](showcase/brief.template.md) ke `docs/SHOWCASE_BRIEF.md` lalu isi; `Surface` memilih blueprint di [patterns](showcase/patterns.md). Bagian *Design integrations (optional)* default mati; aktifkan hanya advisor yang benar-benar ada dan diizinkan. Bila melampirkan template HTML milik owner sebagai referensi desain, isi juga `Design reference type`, `DNA lock` (default `yes`), `Reference range` (`tight`/`balanced`/`wide`) dan `Fidelity floor` (default 75; 80 untuk Faithful).
2. Jalankan [08-prompt-showcase.md](showcase/08-prompt-showcase.md) dengan brief itu. Prompt berhenti di setiap gate untuk persetujuan; diam bukan persetujuan. Untuk advisor, baca hanya [showcase/integrations/00-integrations.md](showcase/integrations/00-integrations.md) dan file opsional yang cocok dengan baris aktif. `antislop` adalah filter (memakai `SHOWCASE_DESIGN.md` sebagai DESIGN), `ui-ux-pro-max` hanya kandidat/kritik lokal, dan `21st.dev` untuk showcase React + Vite hanya `inspiration-only`. Catat pemakaian atau alasan dilewati di `design/showcase/evidence/integrations.md`. Skrip bukti ikut tersalin di `showcase/scripts/` (`dna.py`, `audit.py`, `verify.mjs`, `tests/run_tests.py`); baca [showcase/scripts/README.md](showcase/scripts/README.md) sekali. Prasyarat: Python 3 (stdlib) dan Playwright yang sudah dibutuhkan L4 di repo aplikasi.
3. Gate dan output:

| Gate | Output (relatif root repo aplikasi) | Berhenti untuk |
|---|---|---|
| L1 Brief | `docs/SHOWCASE_BRIEF.md` | persetujuan brief |
| L1.5 Reference DNA | `design/showcase/evidence/reference-dna.md` + `reference-dna/` (`dna.json`, `dna.md`, `study.md`, LOCKED/FLEX) | koreksi bila DNA salah baca (hanya bila ada referensi) |
| L2 Direction | 3 arah Faithful / Mix / Stretch di route lab + `design/showcase/evidence/direction/` (`comparison.md` dengan V1–V5 + skor fidelity, `assets.md`) | owner memilih satu arah atau mix; gap aset arah terpilih ikut diputuskan |
| L3 System | `docs/SHOWCASE_DESIGN.md` (11 bagian, termasuk LOCKED/FLEX + skor fidelity) | persetujuan rencana halaman sebelum build |
| L3 Build | kode route showcase, fondasi lalu satu section per commit; `dna.py --diff` tidak turun di bawah floor | — (lanjut ke L4) |
| L4 Polish | `docs/SHOWCASE_REPORT.md` + `design/showcase/evidence/polish/` (`verify-report.json`, `snapshot.html`, `audit.txt`, `dna-diff.txt`, screenshot, perf) | **tanda tangan visual owner**: "bagus / READY" |
| Promosi design system (tugas terpisah) | halaman produksi yang sudah di-freeze → sampel tunggal ekstraksi DS (mis. `html-to-design-system`) | izin terpisah + gate DS sendiri; hanya setelah owner READY |
| Integrasi (opsional) | `design/showcase/evidence/integrations.md` | dicatat per tahap; advisor tidak menggantikan gate |

**Promosi ke design system bukan bagian L1–L4.** Hanya halaman produksi yang sudah **READY + disetujui visual oleh owner** yang boleh di-freeze dan dijadikan sampel tunggal ekstraksi design system (code dan/atau FigCraft), sebagai tugas terpisah dengan izin dan gate-nya sendiri. Preview L2, draft L3, snapshot sebelum perbaikan, atau build yang belum di-approve tidak pernah dijadikan sampel. Sebaliknya, design system tidak pernah memimpin arah seni: halaman tetap dibangun dan dinilai dulu sampai bagus.

Aturan yang sama dengan track app: `?` ditanya bukan ditebak, gate berhenti untuk persetujuan eksplisit, bukti ringkas `PASS / FAIL / UNVERIFIED / N/A`, MUST wajib lulus, pengecualian SHOULD butuh keputusan owner, UNVERIFIED memblokir. Rubrik: [showcase/rubric.md](showcase/rubric.md) (V, D, M, PF, A + H/C/T/K dari [03F](app/design/03f-design-rubric.md)); D1 (DNA fidelity) MUST bila `DNA lock: yes`, D2 (card variety) SHOULD. Katalog pola: [patterns](showcase/patterns.md); referensi: [resources](showcase/resources.md); advisor opsional: [integrations](showcase/integrations/00-integrations.md); skrip: [showcase/scripts/README.md](showcase/scripts/README.md).

```text
SHOWCASE_BRIEF.md → L1 Brief → L1.5 Reference DNA (dna.py + LOCKED/FLEX) → L2 Direction (Faithful/Mix/Stretch + audit.py --preview) → pilih → L3 System → Build per section → L4 Polish (verify.mjs + audit.py + dna.py --diff) → OWNER "bagus/READY" → [tugas terpisah: promosi design system]
```

Contoh perintah:

> Jalankan `docs/prompts/frontend/showcase/08-prompt-showcase.md` dengan `docs/SHOWCASE_BRIEF.md`. Mulai L1: tanya semua `?`, jangan menebak, dan berhenti di setiap gate.

## Catatan pilot

Skill workflow [git-workflow](skills/git-workflow/SKILL.md) sudah tersedia di kit dan wajib dipakai pada 06 dan implementasi. Skill frontend internal untuk pola kode belum tersedia: gunakan `FE_DECISIONS.md`, `FE_CONTRACT.md` dan `DESIGN.md`; skill backend tetap dirujuk oleh 04 dan 05. Saat implementasi, simpan pola berulang dan hasil validasi asumsi platform di `docs/FE_NOTES.md` untuk ekstraksi skill setelah pilot.

Track showcase adalah tambahan baru dan belum diuji pilot; bagian 9 `platforms/next.md` dan `platforms/react-vite.md` juga masih draft. Skrip `showcase/scripts/` (`dna.py`, `audit.py`, `verify.mjs`) sudah tersedia dan punya `tests/run_tests.py`; lihat [showcase/scripts/README.md](showcase/scripts/README.md).
