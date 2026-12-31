# 03A — Direction B matching labs (PG-AUTH-1, PG-WS-6, PG-WS-8, PG-PUB-1)

**Status: approved by the owner (2026-12-31: "gas lanjut", after selecting B with "aku pilih B").** Direction B — Meja Kerja is the visual authority for `docs/DESIGN.md`; the matching `lab` previews in `design/lab/03a/b-pages.html` are approved lab references for the four remaining core PGs. No production code, route or backend call was touched; fake data only.

- Lab: `design/lab/03a/b-pages.html` (reuses `base.css` + `b.css`, adds `b-pages.css` + `b-pages.js`).
- Dashboard lab (reference): `design/lab/03a/index.html?v=b`.
- Evidence: `design/evidence/03a-b/` — 72 PNG (52 measured captures + 20 fold) and `verify-report.json`.
- No production code, route or backend call was touched; fake data only.

## How to review

**Serve it locally (recommended):** run `node design/lab/03a/serve.mjs` (prints `LAB_URL`, 127.0.0.1 only) and open `http://127.0.0.1:<port>/b-pages.html`; the lab can also be opened directly from `design/lab/03a/b-pages.html` (no query needed — it defaults to Invoice privat · `open`). The 2026-12-31 entry bug for opening without `?p=` is fixed and covered by `verify-report.json → defaultEntry`.

Open `design/lab/03a/b-pages.html`. The bottom chrome has two rows: **Halaman** (Masuk · Invoice privat · Tinjau proposal · Invoice publik) and **State** (state buttons for the active page). Direct links: `?p=auth|invoice|proposal|public&state=<state>&chrome=0` for a clean capture.

| Page | PG | States shown |
|---|---|---|
| Masuk | PG-AUTH-1 | `default` · `error` (neutral sign-in error) · `submitting` (“Memeriksa…”) · `expired` (session-ended notice) |
| Invoice privat | PG-WS-6 | `open` · `review` (detected payment + settle link) · `review-none` (no settlement proposal → re-check) · `paid` (+ reconciliation notice) |
| Tinjau proposal | PG-WS-8 | `pending` (due date empty → approve disabled) · `filled` (v2, due 12 Jan 2027 → approve enabled) · `settlement` (record payment) · `advisory` (no actions) · `outcome` (email accepted) · `stale` (proposal changed → reload) |
| Invoice publik | PG-PUB-1 | `open` · `qr` (QRIS test instructions) · `unavailable` · `review` · `paid` · `notfound` (identical 404) |

Interactions are live in every direction B screen:

- **Masuk:** submit → 750 ms “Memeriksa…” → neutral error state.
- **Invoice privat:** “Salin link publik” → “Link publik disalin.”; “Simpan janji pembayaran” → confirmation; “Catat transfer” with a wrong amount → field error + focus, with Rp 1.800.000 → paid state (“Invoice lunas”); “Jalankan cek agent” → pending → review state; “Tinjau pembayaran” → PG-WS-8 `settlement`; rail “Lihat invoice publik” → PG-PUB-1 `open`.
- **Tinjau proposal:** “Simpan revisi” with empty due date → field error + focus; with a date → saved as `filled` (note + due value kept, approve enabled); “Setujui penerbitan dan email” → pending → `outcome` (+ banner) → “Buka invoice” → PG-WS-6 `open`; “Setujui pencatatan pembayaran” → PG-WS-6 `paid`; “Lewati proposal” → inline skip note; `stale` “Muat ulang versi terbaru” → `filled`; `advisory` shows no decision buttons.
- **Invoice publik:** “Tampilkan QRIS uji coba” → pending → `qr` with a lab QR placeholder; “Perbarui status” → inline note per state; `notfound` shows the shared 404 view.
- **Shell (workspace labs):** mobile Menu drawer (308 px, Escape closes), skip link first Tab, placeholder overlay for out-of-scope nav items (focus moves to “Kembali” and returns to the trigger).

## What these labs add to direction B

| Screen | Layout | Components / patterns introduced |
|---|---|---|
| PG-AUTH-1 | Shell-free centered column (max 424 px card, radius 20, panel shadow), brand mark above | Auth brand, form fields (44 px, radius 12, control border), full-width teal primary, inline alerts (info/danger), pending button |
| PG-WS-6 | Workspace shell (Invoice active) → back link → header (state primary action) → invoice panel (status badge, 44 px amount, due/client/created meta, share URL + copy) → 1.55fr/1fr: payments + OPEN forms left, sticky status card right | Invoice panel, share URL block, payment row (icon tile, source, soft badge, amount, meta), inline empty state, form fields (date, Rp prefix, datetime, textarea-less), form consequence + submit, status card with reconciliation alert, alerts/notes |
| PG-WS-8 | Workspace shell (Proposal active) → back link → banners (stale/outcome) → header with state badge → 1.55fr/1fr: Alasan dan bukti card, Pratinjau aksi card (editable due/subject/body, read-only recipient, `{{shareUrl}}` helper), Riwayat card; sticky Keputusan rail | Soft status badges (warning/success/neutral), facts list, soft chips, editable vs read-only inputs, disabled/pending approve button, ghost skip, history rows, inline skip note |
| PG-PUB-1 | Public document shell (no workspace chrome): brand top bar, white document (max 42 rem, radius 20), title 30 / amount 40, parties grid, payment area | Sandbox note, QRIS placeholder block (21×21 lab QR), refresh notes, customer-facing status badges (neutral/info/success), identical 404 card |

Component conventions used here (to be formalized in `docs/DESIGN.md` §8): one filled primary at most per view; secondary actions are soft (`#F5F5F2`) or ghost, never outline; inputs use the accessible control border `#71717A`; status labels are soft pills (no border); badges/alerts use the soft tints below.

### Soft tints added for alerts/badges

| Tone | Background | Text | Contrast (text on tint) |
|---|---|---|---|
| neutral | `#F5F5F2` | `#52525B` | 7.08:1 |
| info | `#E9EFFA` | `#2458BD` | 5.67:1 |
| success | `#E6F2EE` | `#11634E` | 6.27:1 |
| warning | `#F7EFE2` | `#80500C` | 5.99:1 |
| danger | `#F8E9EC` | `#9C2637` | 6.50:1 |
| teal (active/notice) | `#E6F4F1` | `#0B5D54` | 6.86:1 |

White on danger `#9C2637` = 7.65:1; muted `#52525B` on `#FFFFFF` = 7.73:1, on `#F6F6F3` = 7.14:1; control border `#71717A` on white = 4.83:1; focus `#2458BD` on `#F6F6F3` = 6.05:1, on white = 6.55:1.

## Verification (`design/evidence/03a-b/verify-report.json`)

- **52 measured captures** — all 20 page/state pairs at 360×640 (full + fold) and 1280×800 full; extra 768×1024 for 8 representative states (auth default/error, invoice open/paid, proposal pending/filled, public open/qr); extra 1024×768 for 4 workspace states (invoice open/review, proposal pending/filled).
- Every capture: **0 horizontal overflow, 0 duplicate ids, 0 elements past the viewport, 0 console/page/request errors**, Geist + Geist Mono loaded, amounts fit their containers, **all visible interactive controls ≥ 44 px**, **minimum font size 12 px** (auth 12.5, others 12), page/state match the URL.
- **360×640 fold:** auth card bottom 483 (default) / 529 (error); invoice panel bottom 594 (`open`, `paid`) / 638 (`review`, `review-none`); proposal Alasan dan bukti card bottom 619; public doc head, QR image (bottom 612) and parties inside the fold.
- **Interactions:** all 25 recorded assertions pass (pending/busy states, submit → error, copy note, promise note, transfer amount rejection + focus, transfer → paid, re-check → review, settle navigation, empty due date rejection + focus, save revision keeps the chosen date and enables approve, approve pending → outcome, outcome → invoice, skip note, advisory has no decision buttons, stale reload → filled, settlement approve → invoice paid, QRIS prepare → QR (135 SVG modules), refresh note, 404 view, overlay open/close with focus return).
- **Mobile menu (360, invoice):** opens a 308 px drawer, `aria-expanded=true`, Escape closes, no overflow.
- **Keyboard:** first Tab on auth and invoice lands on “Lewati ke konten” (144×44, outline `solid 2px rgb(36, 88, 189)` at 10, 10).
- **At most one filled primary per view:** auth 1 (`Masuk`); invoice `open` 1 (`Salin link publik`), `review`/`review-none` 1 (`Tinjau pembayaran` / `Jalankan cek agent`), `paid` 0; proposal `filled`/`settlement` 1 (approve), `outcome` 1 (`Buka invoice`), `pending`/`advisory`/`stale` 0; public `open` 1 (`Tampilkan QRIS uji coba`), other states 0.

## Limits of these labs (what stays for DESIGN and 06–07)

- Only the key states above are framed; loading skeletons, exhaustive 400/409/429/5xx copy, private 403, workspace-missing, overlong content, role/ownership and public-token edge cases stay specified in `docs/UX.md` and are built and verified in 06/07.
- The QR is a non-scannable placeholder generated in the lab; production uses the server `qrString` only.
- The workspace labs link non-core nav items to a placeholder overlay by design; the real pages arrive in 06/07.
- These labs add new page-level components on top of the Dashboard reference (invoice panel, payment row, status card, history rows, facts list, read-only/editable field states, soft badges/alerts, public document, 404 view). `docs/DESIGN.md` will consolidate them into the component inventory, states and the DS v1.0.0 gap list.

## Stop condition

Waiting for owner approval of these labs (“oke” / “lanjut”). After approval: write `docs/DESIGN.md` (11 sections) from direction B, and 04 (`FE_DECISIONS.md`, `FE_CONTRACT.md`) can run in parallel; then 05 audit in a fresh session.
