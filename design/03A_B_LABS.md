# 03A — Direction B matching labs (PG-AUTH-1, PG-WS-6, PG-WS-8, PG-PUB-1)

**Status: approved by the owner (2026-12-31: "gas lanjut", after selecting B with "aku pilih B"), with 05-audit corrections applied 2026-12-31.** Direction B — Meja Kerja is the visual authority for `docs/DESIGN.md`; the matching `lab` previews in `design/lab/03a/b-pages.html` are approved lab references for the four remaining core PGs. No production code, route or backend call was touched; fake data only.

- Lab: `design/lab/03a/b-pages.html` (reuses `base.css` + `b.css`, adds `b-pages.css` + `b-pages.js`).
- Dashboard lab (reference): `design/lab/03a/index.html?v=b`.
- Evidence: `design/evidence/03a-b/` — 72 state captures (52 measured viewport captures + 20 fold), 16 zoom crops (`zoom-*.png`), `verify-report.json`, `geometry-qa.json`.
- Local server: `node design/lab/03a/serve.mjs` (prints `LAB_URL`, 127.0.0.1 only); opening the HTML directly without a query also works (defaults to Invoice privat · `open`; covered by `verify-report.json → defaultEntry`).

## How to review

Open `design/lab/03a/b-pages.html`. The bottom chrome has two rows: **Halaman** (Masuk · Invoice privat · Tinjau proposal · Invoice publik) and **State** (state buttons for the active page). Direct links: `?p=auth|invoice|proposal|public&state=<state>&chrome=0` for a clean capture.

| Page | PG | States shown |
|---|---|---|
| Masuk | PG-AUTH-1 | `default` · `error` (neutral sign-in error) · `submitting` (“Memeriksa…”) · `expired` (session-ended notice) |
| Invoice privat | PG-WS-6 | `open` · `review` (detected payment + settle link) · `review-none` (no settlement proposal → re-check) · `paid` (+ reconciliation notice) |
| Tinjau proposal | PG-WS-8 | `pending` (due date empty → approve disabled) · `filled` (v2, due 12 Jan 2027 → approve enabled) · `settlement` (record payment) · `advisory` (no actions) · `outcome` (email accepted) · `stale` (proposal changed → reload) |
| Invoice publik | PG-PUB-1 | `open` · `qr` (QRIS test instructions) · `unavailable` · `review` · `paid` · `notfound` (identical 404) |

Interactions are live in every screen:

- **Masuk:** submit → 750 ms “Memeriksa…” → neutral error state.
- **Invoice privat:** “Salin link publik” → “Link publik disalin.”; “Simpan janji pembayaran” → confirmation; “Catat transfer” with a wrong amount → field error + focus, with Rp 1.800.000 → paid state (“Invoice lunas”); empty payment history CTA “Catat transfer manual” → in-page link to the transfer form; “Jalankan cek agent” → pending → review state; “Tinjau pembayaran” → PG-WS-8 `settlement`; rail “Lihat invoice publik” → PG-PUB-1 `open`.
- **Tinjau proposal:** “Simpan revisi” with empty due date → field error + focus (approve stays disabled); with a date → saved as `filled` (note + due value kept, approve enabled); “Setujui penerbitan dan email” → pending → `outcome` (+ banner) → “Buka invoice” → PG-WS-6 `open`; “Setujui pencatatan pembayaran” → PG-WS-6 `paid`; “Lewati proposal” → inline skip note; `stale` “Muat ulang versi terbaru” → `filled`; `advisory` shows no decision buttons.
- **Invoice publik:** “Tampilkan QRIS uji coba” → pending → `qr` with a lab QR placeholder; “Perbarui status” → inline note per state; `notfound` shows the shared 404 view.
- **Shell (workspace labs):** mobile Menu drawer (308 px, Escape closes), skip link first Tab, placeholder overlay for out-of-scope nav items (focus moves to “Kembali” and returns to the trigger).

## What these labs add to direction B

| Screen | Layout | Components / patterns introduced |
|---|---|---|
| PG-AUTH-1 | Shell-free centred column (max 424 px card, radius 20, panel shadow), brand mark above | Auth brand, form fields (44 px, radius 12, control border), full-width teal primary, inline alerts (info/danger), pending button |
| PG-WS-6 | Workspace shell (Invoice active) → back link → header (state primary action) → invoice panel (status badge, 44 px amount, due/client/created meta, share URL + copy) → 1.55fr/1fr: payments + OPEN forms left, sticky status card right | Invoice panel, share URL block, payment row (icon tile, source, soft badge, amount, meta), inline empty state with CTA, form fields (date, Rp prefix, datetime), form consequence + submit, status card with reconciliation alert, alerts/notes |
| PG-WS-8 | Workspace shell (Proposal active) → back link → banners (stale/outcome) → header with state badge → 1.55fr/1fr: Alasan dan bukti card, Pratinjau aksi card (editable due/subject/body, read-only recipient, `{{shareUrl}}` helper), Riwayat card; sticky Keputusan rail | Soft status badges (warning/success/neutral), facts list, version chip, editable vs read-only inputs, disabled/pending approve button, ghost skip, history rows, inline skip note |
| PG-PUB-1 | Public document shell (no workspace chrome): brand top bar, white document (max 42 rem, radius 20), title 30 / amount 40, parties grid, payment area | Sandbox note, QRIS placeholder block (21×21 lab QR), refresh notes, customer-facing status badges (neutral/info/success), identical 404 card |

Component conventions used here (formalized in `docs/DESIGN.md` §8): one filled primary at most per view; secondary actions are soft (`surface-muted`) or ghost, never outline; inputs use the accessible control border `#71717A` (`control` token); status labels are soft pills (no border); badges/alerts use the soft tints below.

### Soft tints added for alerts/badges

| Tone | Background | Text | Contrast (text on tint) |
|---|---|---|---|
| neutral | `#F5F5F2` | `#52525B` | 7.08:1 |
| info | `#E9EFFA` | `#2458BD` | 5.67:1 |
| success | `#E6F2EE` | `#11634E` | 6.27:1 |
| warning | `#F7EFE2` | `#80500C` | 5.99:1 |
| danger | `#F8E9EC` | `#9C2637` | 6.50:1 |
| teal (active/notice) | `#E6F4F1` | `#0B5D54` | 6.86:1 |

White on danger `#9C2637` = 7.65:1; muted `#52525B` on `#FFFFFF` = 7.73:1, on `#F6F6F3` = 7.14:1; control border `#71717A` on white = 4.83:1; focus `#2458BD` on `#F6F6F3` = 6.05:1, on white = 6.55:1. Full table: `docs/DESIGN.md` §2.

## Verification (`design/evidence/03a-b/verify-report.json`, `geometry-qa.json`)

- **72 state captures** — all 20 page/state pairs at 360×640 (full + fold) and 1280×800 full; extra 768×1024 for 8 representative states (auth default/error, invoice open/paid, proposal pending/filled, public open/qr); extra 1024×768 for 4 workspace states (invoice open/review, proposal pending/filled).
- Every capture: **0 horizontal overflow, 0 duplicate ids, 0 elements past the viewport, 0 console/page/request errors**, Geist + Geist Mono loaded, amounts fit their containers, **all visible interactive controls ≥ 44 px**, **minimum font size 12 px** (auth 12.5, others 12), page/state match the URL.
- **360×640 fold measurements are recorded in `verify-report.json → captures[pg][state]["360x640"].fold`:** auth card bottom 484 (default, submitting) / 531 (error, expired); invoice panel bottom 594 (open, paid) / 638 (review, review-none); proposal “Alasan dan bukti” bottom 619 (pending, filled) / 632 (settlement) / 633 (advisory), while `outcome` and `stale` keep the full state banner at 126–287 and the reason card starts at 446 (its full content continues below the fold by design); public doc-head 86–140, parties 247–313, open action 428–472, QR image 446–610, unavailable action 593–637, review action 488–532, 404 card 97–319 (in the `qr` state only the “Perbarui status” button sits below the fold at 724–768, after the in-fold QR block).
- **Interaction checks — all 25 recorded checks pass and are asserted in `verify-b.mjs`** (keys under `verify-report.json → interactions`, plus an empty `errors` list): `authPending`, `authError`, `invoiceCopy`, `invoicePromise`, `invoiceTransferBad`, `invoiceTransferOk`, `recheckPending`, `recheckDone`, `reviewToSettlement`, `pendingApproveDisabled` (**visible pending approve button: `disabled: true`**), `saveEmpty`, `saved` (state `filled`, due value kept, **`approveDisabled: false`**), `approvePending`, `approved`, `outcomeToInvoice`, `skip`, `advisory` (no visible decision buttons), `staleReload`, `settlementApprove`, `qrPending`, `qrDone` (135 SVG modules), `refresh`, `notfound`, `overlay` (title `Klien`, PG `PG-WS-2`, focus on “Kembali”), `overlayClosed` (hidden, focus returned). The script fails if any recorded value contradicts its expected state.
- **Geometry QA (`geometry-qa.json`, 16 targets + 3 gap groups, 16 zoom crops `zoom-*.png` at 3×):** all PASS — text containment, no horizontal overflow, control heights 44 px (buttons, fields, nav items, pagination item), field radius 12 + 1 px border, badge min-height 24 + symmetric padding (0–1.6 px), optical-centre offsets (group centre dx ≤ 1.6 px; text centre dy ≤ 1.6 px; icon/text centre delta ≤ 1.6 px; measured values 0–1.5 px), row-card descendants contained, equal gaps: dashboard pagination `[4,4,4]`, auth form `[16,16]`, proposal decision buttons `[8]` (spread 0).
- **Mobile menu (360, invoice):** opens a 308 px drawer, `aria-expanded=true`, Escape closes, no overflow.
- **Keyboard:** first Tab on auth and invoice lands on “Lewati ke konten” (144×44, outline `solid 2px rgb(36, 88, 189)` at 10, 10).
- **Filled-primary count per view (H3):** auth 1 (`Masuk`); invoice `open` 1 (`Salin link publik`), `review` 1 (`Tinjau pembayaran`), `review-none` 1 (`Jalankan cek agent`), `paid` 0; proposal `pending` 1 **disabled** primary (approve, 50 % opacity, disabled-control) with no enabled filled action, `filled` 1 enabled (approve), `settlement` 1 enabled (approve), `outcome` 1 enabled (`Buka invoice`), `advisory` 0, `stale` 0; public `open` 1 (`Tampilkan QRIS uji coba`), `qr`/`unavailable`/`review`/`paid`/`notfound` 0.
- **Default entry:** opening `b-pages.html` and `index.html` with no query string renders content with 0 errors (verified in `verify-report.json → defaultEntry`).

## 03F evidence for the four matching labs (03A after selection, code-first: H, N, C, T, K)

Scope: PG-AUTH-1 (4 states), PG-WS-6 (4), PG-WS-8 (6), PG-PUB-1 (6 states incl. `notfound`); 20 states total (4 + 4 + 6 + 6). Evidence: captures `<pg>_<state>_<viewport>_full.png` (+ 360 fold) and `verify-report.json` / `geometry-qa.json` / `zoom-*.png` in `design/evidence/03a-b/`; colour ratios in `docs/DESIGN.md` §2 and the tint table above. `P` is N/A because `code-first` has no 03D prototype; scoped SHOULD exceptions: none.

### H — Hierarchy and focus

| ID | PG-AUTH-1 | PG-WS-6 | PG-WS-8 | PG-PUB-1 |
|---|---|---|---|---|
| H1 | PASS — the white auth card and h1 “Masuk ke Tagihin” (28/650) are the first and only content block; brand mark is smaller; no competing decoration (`auth_default_1280x800_full`) | PASS — state badge + 44 px amount in the white invoice panel lead; back link and eyebrow are muted (`invoice_open_1280x800_full`, `invoice_review_*`) | PASS — “Alasan dan bukti” card sits directly under the header; decision rail is secondary (`proposal_pending_1280x800_full`, `proposal_filled_*`) | PASS — document header (h1 “Invoice”, status pill, 40 px amount) leads the document (`public_open_1280x800_full`) |
| H2 | PASS — no secondary content blocks; the alert (when present) is state feedback, not a competing block (`auth_error_*`, `auth_expired_*`) | PASS — secondary = “Link publik” side + “Pembayaran” card (history); tertiary = “Ringkasan status” rail, OPEN forms (promise, transfer) and the reconciliation note (`invoice_open_*`) | PASS — secondary = “Pratinjau aksi” and sticky “Keputusan” rail; “Riwayat” is tertiary (`proposal_filled_*`); banners in `outcome`/`stale` are state feedback | PASS — secondary = “Petunjuk pembayaran” (QR/status block) + the payment action/refresh; tertiary = sandbox note and parties/reference rows (`public_open_*`) |
| H3 | PASS — one filled primary “Masuk”; no other filled control (`auth_default_*`; fold list above) | PASS — `open`: 1 filled primary “Salin link publik” (panel); `review`: “Tinjau pembayaran”; `review-none`: “Jalankan cek agent”; `paid`: 0; all other actions are soft/ghost (`invoice_*_full`) | PASS — `pending`: 1 disabled primary (approve), 0 enabled; `filled`/`settlement`: 1 enabled approve; `outcome`: 1 enabled “Buka invoice”; `advisory`/`stale`: 0 (`proposal_*_full`; `pendingApproveDisabled.disabled=true`, `saved.approveDisabled=false`) | PASS — `open`: 1 filled primary “Tampilkan QRIS uji coba”; all other states 0 (`public_*_full`) |
| H4 | PASS — 360×640 card bottom 484 (default/submitting) / 531 (error/expired) ≤ 640 (`fold`) | PASS — invoice panel bottom 594 (open/paid) / 638 (review, review-none) ≤ 640 (`fold`) | PASS — reason card bottom 619/632/633 for pending/filled/settlement/advisory ≤ 640; `outcome`/`stale` show the complete state banner (126–287) in place of the reason card (`fold`) | PASS — doc-head, parties, open/unavailable/review actions and the 404 card are in fold; QR image 446–610 in fold; only the qr refresh button is below it (724–768) (`fold`) |
| H5 | PASS — no illustration/mascot (thresholds n/a) | PASS — no illustration/mascot | PASS — no illustration/mascot | PASS — no illustration/mascot; the QR block is functional payment instruction |

### N — Navigation and shortcuts

| ID | PG-AUTH-1 | PG-WS-6 | PG-WS-8 | PG-PUB-1 |
|---|---|---|---|---|
| N1 | PASS — one destination per submission (safe `returnTo` or `/`); no duplicated links (`auth_*`) | PASS — one action per state; “Salin link publik” exists twice in the DOM for different states but only one is visible at a time; “Lihat invoice publik” appears once (`invoice_*`; `verify-report.json`) | PASS — “Simpan revisi”, approve and skip appear once in their visible state; “Buka invoice” only in the `outcome` banner (`proposal_*`) | PASS — one visible primary/refresh button per state (blocks are state-gated) (`public_*`) |
| N2 | N/A — no shortcut grid (not a dashboard) | N/A — no shortcut grid | N/A — no shortcut grid | N/A — no shortcut grid |
| N3 | N/A — no tile grid | N/A — no tile grid | N/A — no tile grid | N/A — no tile grid |
| N4 | N/A — no shortcut grid on auth | N/A — record actions follow the UX order; no shortcut grid | N/A — same | N/A — same |
| N5 | N/A — web app, no bottom tabs; auth has no navigation | N/A — web; workspace shell uses a sidebar and a labelled mobile Menu drawer | N/A — same shell | N/A — public document has no site navigation by design |

### C — Color (ratios from `docs/DESIGN.md` §2 and the tint table above)

| ID | PG-AUTH-1 | PG-WS-6 | PG-WS-8 | PG-PUB-1 |
|---|---|---|---|---|
| C1 | PASS — danger alert `danger` on `danger-soft`; info notice `info` on `info-soft`; primary action `primary` (`auth_error_*`, `auth_expired_*`) | PASS — invoice badge neutral/info/success; payment badge info/success; reconciliation alert warning; teal primary/links (`invoice_open_*`, `invoice_review_*`, `invoice_paid_*`) | PASS — badge warning/success/neutral; version chip neutral; error `danger`; teal primary (`proposal_*`) | PASS — customer status neutral/info/success; sandbox note `accent-ink` on `accent-soft`; teal primary (`public_*`) |
| C2 | PASS — teal is the single action accent; alert colours follow state only | PASS — teal primary + teal links; semantic status tones only | PASS — teal approve/link; ghost skip neutral; badge tones by state | PASS — teal QR action; status tones by state; no decorative colour |
| C3 | PASS — min text pair 5.67:1 (info on info-soft), warning 5.99, danger 6.50, primary-fg 6.59, muted 7.73; control 4.83; focus 6.05–6.55 (DESIGN §2) | PASS — same pairs; share URL ink-secondary on white 14.89; status tints ≥ 5.67 | PASS — same pairs; facts ink-secondary 14.89; warning badge 5.99; success 6.27; helper muted 7.73 | PASS — same pairs; sandbox note accent-ink on accent-soft 6.86; muted on surface-muted 7.08; disabled button 50 % opacity (exempt) |

### T — Typography and density

| ID | PG-AUTH-1 | PG-WS-6 | PG-WS-8 | PG-PUB-1 |
|---|---|---|---|---|
| T1 | PASS — min font 12.5 px; labels 13; body/description 14.5 (`captures.auth.*.minFont`) | PASS — min 12 px; body 14.5; meta 13 (`captures.invoice.*.minFont`) | PASS — min 12 px; body 14–14.5; h1 30 (`captures.proposal.*.minFont`) | PASS — min 12 px; document title 30, amount 40/34, body 14 (`captures.public.*.minFont`) |
| T2 | PASS — footer 12.5 muted on canvas 7.14; description/helper muted on white 7.73 | PASS — payment meta 12.5–13 muted on white 7.73; history side 12.5 muted; share URL 12.5 ink-secondary 14.89 | PASS — version chip muted on surface-muted 7.08; history side 12.5 muted 7.73; fact meta ink-secondary 14.89 | PASS — reference mono 13 muted 7.73; due 14 muted; sandbox note 13 accent-ink 6.86 |
| T3 | PASS — 1 heading size (h1 28; alert title 14/600 is body-level) | PASS — 2 heading sizes (h1 30, h2 17) | PASS — 3 heading styles (h1 30, h2 17, decision lead h3 15/620) ≤ 3 | PASS — 1 heading per view (h1 30 in the document, h1 24 in the separate 404 view) |
| T4 | PASS — no cards nested; alerts are inline banners (14 px radius) inside the auth card (`auth_error_*`) | PASS — cards sit in a stack/panel; payment rows are flat inside cards; the reconciliation alert is a banner inside the status card, not a card (`invoice_paid_*`) | PASS — cards stacked; buttons live in the rail card; notes/banners are inline; no nested cards (`proposal_*`) | PASS — the QR box is a borderless inset group (`surface-muted`, radius 16) inside the document panel (no ring/shadow/header/action of its own); no nested cards (`public_qr_*`) |
| T5 | PASS — block gaps on the scale: form gap 16 (`geometry-qa.json` `auth-form-gaps` [16,16]), card padding 32, brand→card 20 (`b.css`/`b-pages.css`) | PASS — stack gap 20, layout gap 20, card padding 24, form-grid gap 16, payment rows 12/16 | PASS — stack gap 20, card padding 24 (mobile 16/14/12), form-grid 16, decision buttons gap 8 (`proposal-dec-actions-gaps` [8]) | PASS — payment area margin/padding 20, parties margin 20/padding 20, doc-head margin-bottom 20, qr-box margin 16, sandbox note margin 16 |

### K — Consistency

| ID | PG-AUTH-1 | PG-WS-6 | PG-WS-8 | PG-PUB-1 |
|---|---|---|---|---|
| K1 | PASS — shell-free by UX design (no workspace header exists on auth); the brand lockup (9 px mark + wordmark 19/650) matches the sidebar/topbar/public brand instances (`auth_*`, `invoice_*`, `public_*`) | PASS — workspace header: 64 px top bar (60 px mobile: Menu + brand), crumb “Invoice / INV-2026-018”, 256 px sidebar with Invoice active; page header h1 30/650 (26 < 740) + description 14.5 + right actions; identical structure to Dashboard and PG-WS-8 (`invoice_*`, `03a/b_*`) | PASS — same workspace shell with Proposal active, crumb “Proposal / Tinjau proposal”, same h1/description/actions slot and back-row position as PG-WS-6 (`proposal_*`, `invoice_*`) | PASS — document shell per UX: no workspace chrome; brand row + “Invoice publik”; document title 30/650; the 404 card uses the same radius/shadow family and icon tile (`public_*`) |
| K2 | PASS — shares `b.css`/`base.css` classes with all labs: `.auth-card`, `.f/.in`, `.btn.btn-primary`, `.alert`, `.spin`, `.mark`; geometry QA `zoom-auth-primary.png` (44 px, content centred dx 0, dy −0.5), `zoom-auth-input.png` (44 px, radius 12, 1 px border) | PASS — shared `.btn`, `.badge`, `.card`, `.pay-row`, `.f/.in`, `.alert`, `.nav-i`, `.top`, `.side`; geometry QA: `zoom-invoice-primary.png` (dx 0, dy −0.5, icon delta 0.5), `zoom-invoice-badge.png` (h 24, dx 0, dy −0.8, padding symmetry ≤ 1.6), `zoom-invoice-row-action.png` (h 44, icon delta 0.13), `zoom-dash-*` for the same primitives | PASS — shared `.btn`, `.badge`, `.card`, `.f/.in`, `.facts`, `.hist-row`, `.dec-actions`; geometry QA: `zoom-proposal-approve.png` (dx 0, dy −0.5, h 44), `zoom-proposal-input.png` (h 44, radius 12, 1 px border), `proposal-dec-actions-gaps` [8] | PASS — shared `.pub`, `.doc`, `.badge`, `.sandbox-note`, `.qr-box`, `.btn.btn-primary`; geometry QA: `zoom-public-primary.png` (dx 0, dy −0.5, h 44), `zoom-public-badge.png` (h 24, dx 0, dy −0.8) |
| K3 | PASS — see the K3 state map: all 4 applicable UX states are lab captures; `forbidden` is n/a by UX | PASS — all state families mapped (lab captures + shared treatments; see K3 map) | PASS — all state families mapped (lab captures + shared treatments; see K3 map) | PASS — all state families mapped; `empty`/`forbidden` are n/a by UX and covered by `unavailable`/`notfound` lab states |

**K3 state map** (lab capture = `design/evidence/03a-b/<pg>_<state>_*.png`; shared treatment = `docs/DESIGN.md` §8.1–8.2 component, built and verified in 07):

| Lab PG | UX STATE line | Lab evidence (captured) | Shared treatment (07 test) |
|---|---|---|---|
| PG-AUTH-1 | loading → submitting label/spinner | `auth_submitting_*` (also interaction `authPending`) | — |
| PG-AUTH-1 | empty → n/a (two required fields) | n/a (UX reason) | — |
| PG-AUTH-1 | error → neutral sign-in error + field copy | `auth_error_*`; field copy in UX/DESIGN §10 | field-level 400 rendering (07) |
| PG-AUTH-1 | forbidden → n/a (auth visit → `/` or returnTo) | n/a (UX reason) | — |
| PG-AUTH-1 | notice → expired-session notice | `auth_expired_*` | — |
| PG-WS-6 | loading → skeletons | — | Skeleton blocks (DESIGN §8.2), 07 |
| PG-WS-6 | empty → payment history empty + CTA; 404 view | `invoice_open_*` (empty + CTA); 404 not framed | full 404/forbidden card, 07 |
| PG-WS-6 | error → field/state/agent errors | `invoiceTransferBad` (interaction), `recheckPending` (pending) | other copy + retry states, 07 |
| PG-WS-6 | forbidden → 401/403/404 | — | Forbidden/404 card (DESIGN §8.2), 07 |
| PG-WS-6 | submitting → promise/transfer/re-check pending | `recheckPending`; buttons pending style in DESIGN §8.1 | promise/transfer pending, 07 |
| PG-WS-6 | states → OPEN, PAYMENT_REVIEW, PAID | `invoice_open_*`, `invoice_review_*`, `invoice_review-none_*`, `invoice_paid_*` (+ recon note) | — |
| PG-WS-8 | loading → skeletons | — | Skeleton blocks, 07 |
| PG-WS-8 | empty → history empty / 404 | — | history empty + “Semua proposal” CTA, 404 card, 07 |
| PG-WS-8 | error → field/stale/unknown outcome | `proposal_stale_*`; `saveEmpty` (due error); `proposal_pending_*` | other errors/outcomes, 07 |
| PG-WS-8 | forbidden → 401/403/404 | — | Forbidden/404 card, 07 |
| PG-WS-8 | advisory / pending / submitting / outcome | `proposal_advisory_*`, `proposal_pending_*`, `proposal_filled_*`, `approvePending`, `proposal_outcome_*` | skip next-version state, 07 |
| PG-PUB-1 | loading → skeleton | — | Skeleton blocks, 07 |
| PG-PUB-1 | empty → n/a (single record; OPEN without instructions = unavailable) | `public_unavailable_*` | — |
| PG-PUB-1 | error → 404 identical, 503 QR, 400 state change | `public_notfound_*`, `public_unavailable_*`; `qrPending` (pending) | network/5xx copy + retry, 07 |
| PG-PUB-1 | forbidden → n/a (same 404) | `public_notfound_*` | — |
| PG-PUB-1 | OPEN / PAYMENT_REVIEW / PAID | `public_open_*`, `public_qr_*`, `public_review_*`, `public_paid_*` | — |

### P and SHOULD decisions

- **P1–P2: N/A** — `code-first` skips 03D (no prototype); UF flows are exercised in 06/07.
- **Scoped SHOULD exceptions: none.** SHOULD items either pass (H1–H5, N1, C2, T3, T4), or are N/A with the shared reasons in the N table (N2–N5). No SHOULD item is waived.

## 05-audit corrections (2026-12-31)

- Added `data-approve` to the visible **disabled** pending approve button; `verify-b.mjs` now asserts the visible pending button `disabled === true` and the filled state `approveDisabled === false`; `verify-report.json` regenerated (`pendingApproveDisabled: {exists: true, disabled: true, dueValue: ""}`). Corrected this report’s interaction and filled-primary wording.
- Added the in-card empty-state CTA “Catat transfer manual” (`href="#inv-transfer-h"`) for PG-WS-6 OPEN; `b-pages.html`/`b-pages.css` updated and re-verified.
- Recorded fold measurements inside `verify-report.json` (`captures[pg][state]["360x640"].fold`); added `.doc-404` fold capture.
- Added `geometry-qa.mjs` → `geometry-qa.json` (16 targets, 3 gap groups, 16 3× zoom crops) and the compact 03F H/N/C/T/K evidence above (including the K3 state map).
- Tightened off-scale block gaps to the 4 px scale (`doc-parties` 22→20, `pay-area` 22→20, `qr-box`/`pay-actions`/`sandbox-note`/`dec-actions` 14→16, `qr-box` gap 10→12, `form-foot` gap 10→12, `empty-in` gap 5→8) and shortened the settlement reason/facts copy so the 360×640 fold shows the full reason card (676 → 632); all labs re-verified: VERIFY-B PASS, GEOMETRY-QA PASS.

## Limits of these labs

- Only the states listed above are framed; loading skeletons, exhaustive 400/409/429/5xx copy, private 403, workspace-missing, overlong content and public-token edge cases stay specified in `docs/UX.md` and are built and verified in 06/07 (K3 map above).
- The QR is a non-scannable placeholder generated in the lab; production uses the server `qrString` only.
- The workspace labs link non-core nav items to a placeholder overlay by design; the real pages arrive in 06/07.
- `docs/DESIGN.md` consolidates these page-level components into the component inventory, the DS v1.0.0 map and the v1.1.0 candidate list.

## Next step

Owner approved these labs (`design/03A_B_LABS.md`, 2026-12-31) → `docs/DESIGN.md` written and approved → 04 approved → **05 audit** (this revision re-audited; see `docs/FE_AUDIT.md`).
