# Tagihin — Design System (DESIGN)

**Status: Approved by the owner (2026-12-31: "oke boleh"); r1 with 05-audit corrections (2026-12-31); r2 brand rebrand approved by the owner (2026-12-31: "B, terus sisanya sesuai rekomendasimu"); r3 workspace shell approved by the owner (2027-01-02: "lanjut shell"), READY via affected 05 re-audit r8 at `4976809` and applied; r4 page transition requested by the owner (2027-01-02: loading→loaded transition still awkward), READY via affected 05 re-audit r9 at `ce1221f` and applied; r5 sidebar rail motion approved by the owner (2027-01-02: "boleh opsi b"), READY via affected 05 re-audit r10 at `f2fb06f` and applied; r6 AvatarApp kit parity approved by the owner (2027-01-02: "opsi A, sekarang aja"), READY via affected 05 re-audit r12 at `025e3cc` and applied. See `docs/STATUS.md`.** Written from the owner-selected direction **B — Meja Kerja** after 03A lab approval (2026-12-31). Inputs: `docs/FE_BRIEF.md`, `docs/UX.md`, `design/03A_EXPLORATION.md`, `design/03A_B_LABS.md`. r2 updates the palette to the AA-corrected Tagihin Brand Assets tokens and switches the sans to Plus Jakarta Sans; inputs include `C:\Users\LOQ 31\Downloads\Tagihin-Brand-Assets\README.md`. r3 aligns the workspace shell with the frozen DS v1.0.0 kit shell (`SidebarApp` + `HeaderApp` + `BreadcrumbApp`): sticky 56 px header + breadcrumb, collapsible 256/48 px sidebar, 288 px mobile sheet. This document does not edit the app.

## 1. Direction

- **Mode / tier:** `code-first` / `standard`.
- **UX [A]:** `docs/UX.md` — 13 PGs; core `PG-WS-1`, `PG-AUTH-1`, `PG-WS-6`, `PG-WS-8`, `PG-PUB-1` (`lab`), 8 non-core `pattern` PGs.
- **First PG and choice:** `PG-WS-1` Dashboard; owner chose **B — Meja Kerja** from the A/B/C comparison ("aku pilih B", 2026-12-31). A (Buku Besar) and C (Konsol Tagih) are rejected experiments and must not be reused.
- **Evidence:** `design/03A_EXPLORATION.md` (V1–V5, 03F, captures in `design/evidence/03a/`); matching labs for the other four core PGs in `design/lab/03a/b-pages.html` (`design/03A_B_LABS.md`, captures in `design/evidence/03a-b/`, VERIFY-B PASS). Owner approved the labs and said "lanjut"/"gas lanjut" (2026-12-31).
- **Approved `lab` references:**
  - `PG-WS-1` Dashboard → `design/lab/03a/index.html?v=b`; `design/evidence/03a/b_*.png`.
  - `PG-AUTH-1` Masuk → `design/lab/03a/b-pages.html?p=auth&state=default|error|submitting|expired`; `design/evidence/03a-b/auth_*.png`.
  - `PG-WS-6` Invoice privat → `…b-pages.html?p=invoice&state=open|review|review-none|paid`; `design/evidence/03a-b/invoice_*.png`.
  - `PG-WS-8` Tinjau proposal → `…b-pages.html?p=proposal&state=pending|filled|settlement|advisory|outcome|stale`; `design/evidence/03a-b/proposal_*.png`.
  - `PG-PUB-1` Invoice publik → `…b-pages.html?p=public&state=open|qr|unavailable|review|paid|notfound`; `design/evidence/03a-b/public_*.png`.
- **03F results:** V1–V5 PASS (every pair differs 5/5) and H/N/C/T PASS for the three A/B/C Dashboard directions (03A exploration; K/P n/a for that single-screen set). For the required `lab` set in code-first (Dashboard B + the four matching labs) 03F requires H, N, C, T and K: per-ID evidence is recorded in `design/03A_B_LABS.md` §03F evidence, with geometry QA in `design/evidence/03a-b/geometry-qa.json` plus 3× zoom crops and a K3 state map. P (prototype) is N/A because `code-first` skips 03D. Scoped SHOULD exceptions: none. Authoring-time corrections (H3/T4/T1/H4) happened before the first capture run; after-fix measurements are in `design/evidence/03a/typography.json` and `verify-report.json` (no pre-fix captures retained; see the correction log in `design/03A_EXPLORATION.md`).
- **Mood:** calm, precise, tidy, modern, low-noise — approachable rather than corporate ("Meja Kerja": a tidy desk for a solo freelancer, not an enterprise admin panel). r2 keeps the layout/hierarchy but moves the surface temperature to the brand's cool canvas with indigo/navy.
- **Brand rebrand (r2, 2026-12-31):** owner approved option B — adopt the Tagihin Brand Assets palette with AA corrections and Plus Jakarta Sans. Primary indigo `#4F46E5` (hover `#4338CA`), navy ink `#0F172A`, muted `#475569`, cool canvas `#F8FAFC`; logo redrawn as SVG (indigo top bar + navy stem, light/dark lockups) replacing the text "T" tile. Supersedes the r1 warm canvas/teal palette and Geist sans; r1 lab B stays the authority for layout, hierarchy and sizes, and 07 evidence is regenerated with r2 tokens. The frozen DS v1.0.0 repo is not modified.
- **References — take / avoid:**
  - `docs/reference/lumbung-panel-toko.html` (AdminCN Free, MIT): take neutral surface hierarchy, calm density, type hierarchy, sidebar shell with labelled nav; avoid low-contrast borders (`#e5e5e5`) and muted (`#737373`), charts, percentage bars, illustrative metrics, Pro links, dead controls, sample data.
  - Tagihin DS v1.0.0 (`tagihin-design-system` repo, `/kit`): take component anatomy, state vocabulary and accessible targets; it is not the colour/primary-action authority for this direction (see §8.4).
  - Old Tagihin UI (pre-rebuild screens, archived docs, Stitch mock-ups): take nothing.
- **Three signature decisions:**
  1. **Soft bento focus** — the five totals live in one white, rounded (20 px) money panel lifted on a cool brand canvas `#F8FAFC`: `Tercatat` 44 px at left, the other four in a plain 2×2 grid behind one hairline (no nested tiles or cards).
  2. **Indigo single action accent** — filled primary actions are brand indigo `#4F46E5` with white text and a soft indigo shadow; secondary actions are soft (`#F1F5F9`) or ghost, never outline. Active navigation is an indigo-soft pill (`#EEF0FF` / `#3730A3`).
  3. **White row cards + soft pills** — dashboard queue rows are standalone white cards (16 px radius) on the canvas, while in-card lists use hairlines; statuses are soft pills (radius 999, no border), never bordered badges.
- **Mascot header:** none.
- **Revision:** r1 — initial DESIGN from direction B, 2026-12-31; r2 — brand rebrand (owner option B: brand palette with AA corrections, Plus Jakarta Sans, SVG logo), 2026-12-31; r3 — workspace shell aligned to the DS kit shell (`SidebarApp` + `HeaderApp` + `BreadcrumbApp`): sticky 56 px header + breadcrumb, collapsible 256/48 px sidebar, 288 px mobile sheet, 2027-01-02; r4 — page transition: the entrance plays once on a pathname-keyed page-region wrapper (skeleton included), the loading skeleton→content swap inside it is instant with no second animation, and the skeleton pulse starts at full strength (1→.55→1), 2027-01-02; r5 — sidebar rail motion: desktop rail collapse/expand tweens the sidebar and its layout gap 256↔48 px (200 ms, `cubic-bezier(.2,.8,.2,1)`, overflow clipped) with labels and brand cross-fading via opacity; icons stay 44×44; reduced motion swaps instantly; the only layout-property animation, a scoped rule 25 exception, 2027-01-02; r6 — AvatarApp adapted to full DS kit v1.0.0 parity (types initials/image/icon, sizes xs–xl + aliases, status dot, explicit fallback + name-derived default, hairline ring, forwardRef) with direction B token/type overrides, and restores the §5 pill radius (999 px) as a `--radius-pill` token in §6 so `rounded-pill` resolves at runtime, 2027-01-02.

## 2. Color roles

Semantic tokens only. Light theme only (brief). r2 brand palette (owner-approved 2026-12-31): indigo primary, navy ink, cool canvas. The Brand Assets README values are AA-corrected here: prototype `#6366F1` is 4.47:1 on white and 4.27:1 on the canvas, and prototype muted `#94A3B8` is 2.45:1 on the canvas, so primary uses `#4F46E5` and muted/disabled use `#475569`/`#94A3B8` (disabled-only).

| Role | Value | Used for |
|---|---|---|
| `canvas` | `#F8FAFC` | App background behind the shell content; public invoice and auth pages |
| `surface` | `#FFFFFF` | Cards, money/invoice panels, sidebar, inputs, dialogs, row cards |
| `surface-muted` | `#F1F5F9` | Soft fills: secondary buttons, neutral pills, inset notes, QR box, read-only fields, skeleton blocks |
| `surface-muted-2` | `#E2E8F0` | Avatar fills, soft hover/pressed depth on muted surfaces |
| `border` | `#E5EAF2` | Decorative hairlines, card rings, row separators |
| `border-strong` | `#CBD5E1` | Hover ring on white row cards and cards |
| `control` | `#64748B` | The only boundary for form controls (inputs, selects, textareas) and unchecked box/radio strokes |
| `ink` | `#0F172A` | Primary text, amounts, headings (brand navy) |
| `ink-secondary` | `#1E293B` | Row titles, reasons, labels, strong metadata |
| `ink-muted` | `#475569` | Descriptions, helper text, metadata, placeholders, neutral pill text |
| `primary` | `#4F46E5` | Filled primary action, brand accents, indigo links/actions |
| `primary-hover` | `#4338CA` | Primary hover/active |
| `primary-fg` | `#FFFFFF` | Text/icon on primary |
| `accent-soft` | `#EEF0FF` | Active nav pill, result banner, empty-state icon tile, sandbox note, brand tint |
| `accent-ink` | `#3730A3` | Text/icon on `accent-soft` |
| `danger` | `#9C2637` | Error text, invalid borders, destructive actions |
| `danger-fg` | `#FFFFFF` | Text on destructive |
| `danger-soft` | `#F8E9EC` | Error alerts, danger badges |
| `warning` | `#80500C` | Pending/blocked/overdue/reconciliation text and icons |
| `warning-soft` | `#F7EFE2` | Warning alerts and badges |
| `success` | `#11634E` | Paid/recorded/ready/accepted text and icons |
| `success-soft` | `#E6F2EE` | Success alerts and badges |
| `info` | `#2458BD` | Review/detected/in-progress text and icons |
| `info-soft` | `#E9EFFA` | Info alerts and badges |
| `focus` | `#4338CA` | Focus outline (`2px solid`, offset `2px`) on all interactive elements |
| `ink-disabled` | `#94A3B8` | Disabled-control text/icons only (disabled-control exemption; never for enabled text) |
| `scrim` | `rgba(15,23,42,0.45)` | Sidebar sheet, drawer and dialog overlay |
| `invalid-ring` | `rgba(156,38,55,0.16)` | 3 px halo behind an invalid control (the `danger` border carries the required contrast) |

Rules: colours exist only in the token block (§6); every tone has a matching soft tint for badges and alerts; never put `ink-muted` on `surface-muted-2`; brand indigo is never a decorative fill (only action, active or positive accent); semantic `danger`/`warning`/`success`/`info` stay reserved for state feedback.

### Contrast ratios (WCAG 2.x, computed; text pairs ≥ 4.5:1, boundaries/indicators ≥ 3:1)

| Pair | Ratio | Min | Result |
|---|---:|---:|:---:|
| `ink` on canvas / surface / surface-muted / accent-soft | 17.06 / 17.85 / 16.30 / 15.76 | 4.5 | PASS |
| `ink-secondary` on surface / canvas / surface-muted | 14.63 / 13.98 / 13.35 | 4.5 | PASS |
| `ink-muted` on surface / canvas / surface-muted / accent-soft | 7.58 / 7.24 / 6.92 / 6.69 | 4.5 | PASS |
| `primary-fg` on `primary` / `primary-hover` | 6.29 / 7.90 | 4.5 | PASS |
| `primary` as text on surface / canvas / surface-muted | 6.29 / 6.01 / 5.74 | 4.5 | PASS |
| `accent-ink` on `accent-soft` | 8.77 | 4.5 | PASS |
| `danger` on surface / canvas / danger-soft | 7.65 / 7.31 / 6.50 | 4.5 | PASS |
| `danger-fg` on `danger` | 7.65 | 4.5 | PASS |
| `warning` on surface / warning-soft / surface-muted | 6.84 / 5.99 / 6.24 | 4.5 | PASS |
| `success` on surface / success-soft | 7.20 / 6.27 | 4.5 | PASS |
| `info` on surface / info-soft | 6.55 / 5.67 | 4.5 | PASS |
| `control` on surface / canvas (boundary) | 4.76 / 4.55 | 3.0 | PASS |
| `focus` on surface / canvas / surface-muted | 7.90 / 7.55 / 7.21 | 3.0 | PASS |
| `border` `#E5EAF2` on surface (decorative hairline) | 1.21 | exempt | N/A |
| `ink-disabled` on surface (disabled controls only) | 2.56 | exempt (WCAG inactive controls) | N/A — never used for enabled text |
| `border-strong` on surface (hover ring) / `scrim` over canvas (overlay) | 1.48 / overlay | exempt (decorative / overlay) | N/A |
| `invalid-ring` halo over surface (invalid control) | rgba halo | exempt (decorative halo; the `danger` border 7.65:1 is the required indicator) | N/A |

Ratios computed from the r2 brand tokens (2026-12-31) and locked by `src/app/globals.spec.ts`; `design/evidence/03a/contrast.json` and `design/03A_B_LABS.md` tint ratios are r1 lab evidence (warm/teal palette) and are superseded for colour by this section, while remaining the approved layout/hierarchy reference.

## 3. Status mapping

Badges are soft pills: `background = <tone>-soft`, `text = <tone>`, `border = none`, radius 999, min-height 24 px, 12/600. Icons are Lucide at 16 px, stroke 1.8. Queue kind labels are a 7 px dot + 12/600 text (no pill).

### Entity statuses

| Entity · enum | Label (id) | Background / text / border | Icon |
|---|---|---|---|
| Milestone `BLOCKED` | "Belum siap ditagih" | `warning-soft` / `warning` / none | `Lock` |
| Milestone `READY` | "Siap ditagih" | `success-soft` / `success` / none | `CircleCheck` |
| Milestone `INVOICED` | "Sudah ditagih" | `info-soft` / `info` / none | `FileText` |
| Invoice `OPEN` | "Belum dibayar" | `surface-muted` / `ink-muted` / none | `Clock` |
| Invoice `PAYMENT_REVIEW` | "Pembayaran terdeteksi, sedang ditinjau" | `info-soft` / `info` / none | `ScanSearch` |
| Invoice `PAID` | "Lunas" | `success-soft` / `success` / none | `CircleCheck` |
| Payment `DETECTED` | "Terdeteksi" | `info-soft` / `info` / none | `ScanSearch` |
| Payment `RECORDED` | "Tercatat" | `success-soft` / `success` / none | `CircleCheck` |
| Payment source `XENDIT_TEST` | "QRIS uji coba" | text only; row icon tile `surface-muted` / `ink-secondary` | `CreditCard` |
| Payment source `MANUAL_TRANSFER` | "Transfer manual" | text only; same row treatment | `CreditCard` |
| Proposal `ADVISORY` | "Saran" | `surface-muted` / `ink-muted` / none | `Info` |
| Proposal `PENDING` | "Menunggu tinjauan" | `warning-soft` / `warning` / none | `Clock` |
| Proposal `SKIPPED` | "Dilewati" | `surface-muted` / `ink-muted` / none | `SkipForward` |
| Proposal `CANCELLED` | "Dibatalkan" | `surface-muted` / `ink-muted` / none | `Ban` |
| Proposal `APPROVED` | "Disetujui, sedang diproses" | `info-soft` / `info` / none | `Clock` |
| Proposal `EXECUTED` (email) | "Email diterima penyedia untuk dikirim" | `success-soft` / `success` / none | `CircleCheck` |
| Proposal `EXECUTED` (settlement) | "Pembayaran tercatat" | `success-soft` / `success` / none | `CircleCheck` |
| Proposal `FAILED` | "Email gagal dikirim" | `danger-soft` / `danger` / none | `CircleX` |
| Proposal `UNCONFIRMED` | "Hasil pengiriman email belum terkonfirmasi" | `warning-soft` / `warning` / none | `CircleHelp` |

### Proposal types (text label before the status; not a tone badge)

| Enum | Label | Treatment |
|---|---|---|
| `ISSUE_INVOICE` | "Terbitkan invoice" | 12.5/600 `ink-secondary` + neutral mono version chip (`surface-muted`, `ink-muted`) |
| `SEND_REMINDER` | "Kirim pengingat" | same |
| `SETTLE_PAYMENT` | "Pencatatan pembayaran" | same |
| `WAIT` | "Tunggu" | same |
| `NEEDS_CONTEXT` | "Butuh konteks" | same |

### Queue kinds (PG-WS-1) — 7 px dot + 12/600 label, no pill

| Enum | Label | Text/dot token |
|---|---|---|
| `REVIEW_PAYMENT` | "Tinjau pembayaran" | `info` `#2458BD` |
| `REVIEW_PROPOSAL` | "Tinjau proposal" | `primary` `#4F46E5` |
| `RECONCILE_PAYMENT` | "Rekonsiliasi pembayaran" | `warning` `#80500C` |
| `BILL_MILESTONE` | "Tagih termin" | `success` `#11634E` |

### Computed indicators, outcomes, public copy

| Indicator | Label (id) | Background / text / border | Icon |
|---|---|---|---|
| Overdue (`OPEN` and WIB date after `dueOn`) | "Lewat jatuh tempo" | `warning-soft` / `warning` / none | `ClockAlert` |
| Reconciliation `NEEDS_REVIEW` | "Perlu rekonsiliasi" | `warning-soft` / `warning` / none | `ScanSearch` |
| Trace `OK` / `ERROR` | "OK" / "ERROR" | text `success` / `danger` on white trace chip | `CircleCheck` / `CircleX` |
| Public sandbox note | "Mode uji coba. Tidak ada pembayaran sungguhan." | `accent-soft` / `accent-ink` / none | `Info` |
| Public invoice status | same Invoice labels (`OPEN` "Belum dibayar", `PAYMENT_REVIEW` "Pembayaran terdeteksi, sedang ditinjau", `PAID` "Lunas"); no evidence details | as Invoice | as Invoice |
| App role (PG-WS-11 only) | "Freelancer" | plain text `ink-secondary` | none |

Rules: the overdue marker does not imply reminder eligibility; public status never exposes evidence, notes or identifiers; unknown enum values render "Status tidak dikenal" with neutral tone, never raw enums; internal QR lifecycle states are never shown.

## 4. Typography

**Fonts (Next.js):** `Plus_Jakarta_Sans` (brand sans, r2) + `Geist_Mono` (technical mono) via `next/font/google` in `src/app/layout.tsx`, exposing `--font-plus-jakarta-sans` and `--font-geist-mono`; tokens `--font-sans` / `--font-mono` point to them. Plus Jakarta Sans replaces Geist as the brand sans per the Brand Assets README; no other families, no CDN.

| Role | Size / line height | Weight | Tracking | Use |
|---|---|---|---|---|
| `display` | 40 / 44 (mobile 34 / 40) | 650 | −0.045em | Public invoice amount; largest document figure |
| `stat-xl` | 44 / 44 (≥740 px), 36 / 40 (<740) | 650 | −0.045em | Key workspace amount: `Tercatat` on PG-WS-1, invoice amount on PG-WS-6 |
| `stat-md` | 20 / 24 (mobile 18 / 22) | 620 | −0.025em | Secondary totals (2×2 money grid), payment amounts |
| `h1` | 30 / 34 (mobile 26 / 30) | 650 | −0.03em | Page title (Dashboard, INV-2026-018, Tinjau proposal); auth h1 28/32; public "Invoice" 30 |
| `h2` | 17 / 24 | 640 | −0.015em | Section and card titles ("Antrean tindakan", "Alasan dan bukti", "Keputusan") |
| `h3` | 15 / 22 | 620 | −0.01em | Decision lead / sub-heading (`status-lead`) |
| `body` | 15 / 22 (dense form copy 14.5 / 21) | 400 | 0 | Descriptions, reasons, email preview body |
| `body-strong` | 15 / 22 | 560–600 | −0.005em | Row titles, queue titles, strong labels |
| `small` | 13 / 18 | 400–550 | 0 | Metadata, helper text, field labels (13/550) |
| `caption` | 12 / 16 | 500–600 | 0 (mono micro-labels 0.07–0.1em, uppercase) | Badges, chips, mono kicker/eyebrow, captions |
| `mono-meta` | 12.5–13 / 18 | 400–500 (Geist Mono) | 0.02em | Share URL, reference, trace chips, `IDR · WIB`, pg chips, version chip, counts; all sans roles render in Plus Jakarta Sans |

Rules: minimum text size 12 px; body copy never below 14 px; never shrink text to satisfy H4 and never disable zoom; at most three heading sizes per view (h1 + h2 + h3) and one h1; max line length body 65ch, descriptions 54–58ch, helpers 46ch; `tabular-nums` on every amount, count, trace duration and date column; IDR values stay digit strings; Geist Mono is reserved for references, URLs, traces, micro labels and version/number chips — never body copy; Plus Jakarta Sans sets every other text role.

## 5. Space, radius, elevation, motion

**Spacing scale (px):** `4, 8, 12, 16, 20, 24, 32, 40, 48, 64` (4 px base); each step has a token in §6: `--spacing-unit` 4, `--spacing-compact` 8, `--spacing-row` 12, `--spacing-gutter` 16, `--spacing-stack` 20, `--spacing-section` 24, `--spacing-block` 32, `--spacing-region` 40, `--spacing-page` 48, `--spacing-page-xl` 64; plus `--spacing-target` 44 and `--spacing-icon` 16. Block gaps and section rhythm use this scale; control paddings use the same scale plus optical insets (14 px input padding, 18 px row padding).

- Content padding: 16 px at 360, 20 px at 768, 36 px at ≥1024; panels 24–28 px desktop / 20 px mobile; cards 24 px desktop / 18 px mobile.
- Rhythm: 20 px between cards/panels in a stack, 12 px between row cards, 24 px page-header → content, 16 px card-head → body, 14–16 px form rows.
- Control height: **44 px** (`--spacing-target`) for inputs, selects, textareas (min-height 132 px), buttons, pagination items, nav items, menu toggles and skip link.
- Icons: 16 px inline/buttons, 18 px nav/alerts/fields, 20 px empty-state tiles; brand mark is the redrawn SVG symbol (30 px sidebar header and 48 px rail; 26 px compact public/auth brand rows) followed by the "Tagihin" wordmark in Plus Jakarta Sans 640–700.

**Radius**

| Token | Value | Use |
|---|---|---|
| pill | 999 px | Badges, chips, count chip, avatars, workspace chip |
| `radius-mark` | 9 px (8 px at 26 px) | Brand symbol tile / app icon |
| `radius-control` | 12 px | Buttons, inputs, textareas, selects, nav items, soft row buttons, QR image, notes |
| `radius-row` | 16 px | Standalone row cards, result banner, empty/QR boxes |
| `radius-card` | 18 px | Cards, public document, auth card, 404 card (dialog uses 20) |
| `radius-panel` | 20 px | Money panel, invoice panel, dialog/overlay card |

**Elevation — border vs shadow rule**
- Form controls are the only elements with a real border: `1px solid var(--color-control)`.
- Containers get definition from a 1 px ring via `box-shadow` plus a soft shadow; never combine a CSS border and a ring on the same container; never nest cards.
- T0 flat: canvas and hairlines (`1px solid #E5EAF2`) inside cards/lists.
- T1 row card: `--shadow-row`; hover ring uses `border-strong` (background stays `surface`).
- T2 card: `--shadow-card`.
- T3 panel (money, invoice, auth, public doc, 404): `--shadow-panel`; dialog/overlay card `--shadow-overlay` above the `scrim` token.
- Primary button: `--shadow-primary`; hover `--shadow-primary-hover`.
- No shadow on flat rows, inputs, nav items or the top bar.

**Motion**

| Element | Trigger | What changes | Duration | Easing |
|---|---|---|---|---|
| Page region (workspace `<main>` content wrapper, keyed by pathname) | route change / first load | opacity 0→1, translateY 10px→0, played once per route; the Suspense loading skeleton→content swap inside the region is instant and never replays the entrance | 400 ms | cubic-bezier(.2,.8,.2,1) |
| Dialog / overlay card | open | opacity 0→1, scale .98→1 (translateY 6px→0), scrim fade | 200 ms | cubic-bezier(.2,.8,.2,1) |
| Dialog / overlay card | close | opacity 1→0, scale 1→.98; focus returns to opener immediately | 140 ms | ease-in |
| Mobile sidebar sheet | open | translateX −100%→0; scrim fades in | 220 ms | cubic-bezier(.2,.8,.2,1) |
| Mobile sidebar sheet | close | translateX 0→−100%; scrim fades out | 180 ms | ease-in |
| Sidebar rail collapse / expand (≥1024 px) | toggle | width 256 ↔ 48 px tween on the sidebar and its layout gap (shell chrome only; rule 25 exception) with `overflow: hidden`; labels fade out 100 ms / fade in 150 ms after a 75 ms delay; brand lockup cross-fades to the compact mark; icons stay 44×44; reduced motion = instant swap | 200 ms | cubic-bezier(.2,.8,.2,1) |
| Sidebar tooltip | open / close | opacity 0→1 + translateX −4px→0; exit opacity→0 | 140 / 100 ms | ease-out / ease-in |
| Select listbox / menu | open / close | opacity + translateY 4px; exit opacity | 140 / 100 ms | ease-out / ease-in |
| Primary button | hover | background `#4F46E5→#4338CA`, translateY −1px, shadow grows | 150 ms | cubic-bezier(.2,.8,.2,1) |
| Primary button | press | scale .985 | 100 ms | ease-out |
| Soft / ghost / row action | hover | background `surface-muted` or `accent-soft`; row ring `border-strong` | 140 ms | ease |
| Inputs / selects | hover, focus | border/bg shift; focus outline appears immediately | 140 ms | ease |
| Agent check result banner | enter | opacity 0→1, translateY 8px→0 | 240 ms | cubic-bezier(.2,.8,.2,1) |
| Inline notice (copy, promise, saved, skip, refresh) | enter / exit | opacity 0→1 + translateY 4px→0; exit opacity→0 | 140 / 100 ms | ease-out / ease-in |
| Button spinner | busy | rotate 360° continuously; label changes in place | 700 ms | linear, infinite |
| Skeleton block | loading | opacity 1→.55↔1 pulse (starts at full strength; no skeleton fade-in before the content swap) | 1200 ms | ease-in-out, alternate |

Reduced motion (`prefers-reduced-motion: reduce`): transforms, reveals and transitions are skipped (durations ≈ 0); state changes, focus outlines, press feedback and labels switch instantly; the spinner keeps rotating as loading feedback. Only `transform` and `opacity` animate (plus colour/shadow on hover), with one scoped exception: the desktop sidebar rail width/gap tween (256↔48 px, 200 ms, §5) — the rail swap is skipped under reduced motion (instant width/labels/brand), and no other layout property animates; no scroll-jacking or scroll-triggered reveals.

## 6. Tokens file

**Target file:** `src/app/globals.css` (Tailwind CSS v4 `@theme`). This block is the r2 brand token layer applied in the rebrand implementation (runtime `src/app/globals.css` carries it plus the documented legacy bridge/motion tokens); it keeps the existing `--spacing-*` names, uses Tailwind v4 syntax, and adds the DS/shadcn alias names so vendored DS v1.0.0 components resolve their classes. `next/font` variables come from `src/app/layout.tsx`.

```css
/* src/app/globals.css — token layer (DESIGN 6 r2 brand; applied in F1, rebranded) */
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *)); /* inert: light-only brief */

@theme {
  /* Brand r2 — Tagihin: semantic colour roles */
  --color-canvas: #F8FAFC;
  --color-surface: #FFFFFF;
  --color-surface-muted: #F1F5F9;
  --color-surface-muted-2: #E2E8F0;
  --color-divider: #E5EAF2;
  --color-border-strong: #CBD5E1;
  --color-control: #64748B;
  --color-ink: #0F172A;
  --color-ink-secondary: #1E293B;
  --color-ink-muted: #475569;
  --color-primary: #4F46E5;
  --color-primary-hover: #4338CA;
  --color-primary-fg: #FFFFFF;
  --color-accent-soft: #EEF0FF;
  --color-accent-ink: #3730A3;
  --color-danger: #9C2637;
  --color-danger-fg: #FFFFFF;
  --color-danger-soft: #F8E9EC;
  --color-warning: #80500C;
  --color-warning-soft: #F7EFE2;
  --color-success: #11634E;
  --color-success-soft: #E6F2EE;
  --color-info: #2458BD;
  --color-info-soft: #E9EFFA;
  --color-focus: #4338CA;
  --color-ink-disabled: #94A3B8;
  --color-scrim: rgba(15, 23, 42, 0.45);
  --color-invalid-ring: rgba(156, 38, 55, 0.16);

  /* DS v1.0.0 / shadcn alias layer (vendored components read these names) */
  --color-background: var(--color-canvas);
  --color-foreground: var(--color-ink);
  --color-card: var(--color-surface);
  --color-card-foreground: var(--color-ink);
  --color-popover: var(--color-surface);
  --color-popover-foreground: var(--color-ink);
  --color-secondary: var(--color-surface-muted);
  --color-secondary-foreground: var(--color-ink);
  --color-muted: var(--color-surface-muted);
  --color-muted-foreground: var(--color-ink-muted);
  --color-accent: var(--color-accent-soft);
  --color-accent-foreground: var(--color-accent-ink);
  --color-destructive: var(--color-danger);
  --color-border: var(--color-divider);
  --color-input: var(--color-control);
  --color-ring: var(--color-focus);
  --color-sidebar: var(--color-surface);
  --color-sidebar-foreground: var(--color-ink);
  --color-sidebar-primary: var(--color-primary);
  --color-sidebar-primary-foreground: var(--color-primary-fg);
  --color-sidebar-accent: var(--color-accent-soft);
  --color-sidebar-accent-foreground: var(--color-accent-ink);
  --color-sidebar-border: var(--color-divider);
  --color-sidebar-ring: var(--color-focus);

  /* Fonts */
  --font-sans: var(--font-plus-jakarta-sans), "Segoe UI", system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;

  /* Type scale: size / line-height / weight / tracking */
  --text-display: 2.5rem;
  --text-display--line-height: 2.75rem;
  --text-display--font-weight: 650;
  --text-display--letter-spacing: -0.045em;
  --text-stat-xl: 2.75rem;
  --text-stat-xl--line-height: 2.75rem;
  --text-stat-xl--font-weight: 650;
  --text-stat-xl--letter-spacing: -0.045em;
  --text-stat-md: 1.25rem;
  --text-stat-md--line-height: 1.5rem;
  --text-stat-md--font-weight: 620;
  --text-stat-md--letter-spacing: -0.025em;
  --text-h1: 1.875rem;
  --text-h1--line-height: 2.125rem;
  --text-h1--font-weight: 650;
  --text-h1--letter-spacing: -0.03em;
  --text-h2: 1.0625rem;
  --text-h2--line-height: 1.5rem;
  --text-h2--font-weight: 640;
  --text-h2--letter-spacing: -0.015em;
  --text-h3: 0.9375rem;
  --text-h3--line-height: 1.375rem;
  --text-h3--font-weight: 620;
  --text-h3--letter-spacing: -0.01em;
  --text-body: 0.9375rem;
  --text-body--line-height: 1.375rem;
  --text-body--font-weight: 400;
  --text-body-strong: 0.9375rem;
  --text-body-strong--line-height: 1.375rem;
  --text-body-strong--font-weight: 560;
  --text-small: 0.8125rem;
  --text-small--line-height: 1.125rem;
  --text-small--font-weight: 400;
  --text-caption: 0.75rem;
  --text-caption--line-height: 1rem;
  --text-caption--font-weight: 500;

  /* Spacing scale (4 px base) + 44 px target */
  --spacing-unit: 0.25rem;
  --spacing-compact: 0.5rem;
  --spacing-row: 0.75rem;
  --spacing-gutter: 1rem;
  --spacing-stack: 1.25rem;
  --spacing-section: 1.5rem;
  --spacing-block: 2rem;
  --spacing-region: 2.5rem;
  --spacing-page: 3rem;
  --spacing-page-xl: 4rem;
  --spacing-target: 2.75rem;
  --spacing-icon: 1rem;

  /* Radius */
  --radius-pill: 999px;
  --radius-mark: 0.5625rem;
  --radius-control: 0.75rem;
  --radius-row: 1rem;
  --radius-card: 1.125rem;
  --radius-panel: 1.25rem;

  /* Elevation */
  --shadow-row: 0 0 0 1px #E5EAF2, 0 10px 24px -22px rgba(15, 23, 42, 0.22);
  --shadow-card: 0 0 0 1px #E5EAF2, 0 12px 30px -26px rgba(15, 23, 42, 0.22);
  --shadow-panel: 0 0 0 1px #E5EAF2, 0 1px 2px rgba(15, 23, 42, 0.04),
    0 18px 40px -28px rgba(15, 23, 42, 0.25);
  --shadow-primary: 0 8px 18px -10px rgba(79, 70, 229, 0.55);
  --shadow-primary-hover: 0 12px 22px -10px rgba(79, 70, 229, 0.5);
  --shadow-overlay: 0 24px 60px -24px rgba(15, 23, 42, 0.45);

  /* Breakpoints */
  --breakpoint-phone: 22.5rem;
  --breakpoint-tablet: 48rem;
  --breakpoint-laptop: 64rem;
  --breakpoint-wide: 80rem;

  /* Containers */
  --container-public: 42rem;
  --container-auth: 26.5rem;
  --container-workspace: 72.5rem;
  --container-reading: 65ch;
}
```

r1 → r2 mapping when the rebrand replaces the r1 tokens: `canvas #F6F6F3 → #F8FAFC`; `primary #00695F → #4F46E5`; `primary-hover #005950 → #4338CA`; `accent-soft #E6F4F1 → #EEF0FF`; `accent-ink #0B5D54 → #3730A3`; `ink #0A0A0A → #0F172A`; `ink-secondary #27272A → #1E293B`; `ink-muted #52525B → #475569`; `surface-muted #F5F5F2 → #F1F5F9`; `surface-muted-2 #EDEDE8 → #E2E8F0`; `divider #ECECE8 → #E5EAF2`; `border-strong #E0E0DA → #CBD5E1`; `control #71717A → #64748B`; `focus #2458BD → #4338CA`; `ink-disabled #A1A1AA → #94A3B8`; `scrim rgba(10,10,10,0.42) → rgba(15,23,42,0.45)`. Semantic `danger`/`warning`/`success`/`info` and `invalid-ring` are unchanged. The runtime file additionally carries the legacy bridge tokens (`--font-weight-control`, `--radius-indicator`, `--container-paper`, `--container-sign-in`) and motion defaults (`--ease-ui`, `--default-transition-duration`, `--duration-overlay`) for unmigrated screens; the alias layer keeps the same 24 DS/shadcn names. Tailwind v4 reads `--color-*`, `--text-*`, `--spacing-*`, `--radius-*`, `--shadow-*`, `--breakpoint-*`, `--container-*`, `--font-*`; vendored DS v1.0.0 components read the shadcn-style names listed above (`bg-card`, `text-foreground`, `border-input`, `bg-muted`, `text-muted-foreground`, `bg-primary`, `text-primary-foreground`, `bg-secondary`, `bg-accent`, `ring-ring`, …). DS size utilities (`h-9`, `rounded-md`) are superseded by the app-level overrides in §8.1 and must not lower the 44 px target or the 12 px control radius.

## 7. Layout shells

**Breakpoints:** 360 (phone, minimum), 768 (tablet), 1024 (laptop — sidebar appears), 1280 (wide); content max 1160 px. Required viewports for 03/07: 360×640, 768×1024, 1280×800, plus 1024×768 for the shell switch.

**Workspace shell (PG-WS-1..11):** the DS kit shell composed from `AppShellApp` + `SidebarApp` + `HeaderApp` + `BreadcrumbApp` (vendored/adapted under `src/components/tagihin/`). At ≥1024 px (laptop) the left sidebar is 256 px (`sidebar` token = `surface`, right hairline) and collapses to a 48 px icon rail (`sidebar_state` cookie, `Ctrl/Cmd+B`, header trigger) with tooltips on rail items; items are 44 px rows and the active item is an accent-soft pill with accent-ink text/icon. Collapsing or expanding the rail tweens the sidebar and its layout gap 256↔48 px over 200 ms `cubic-bezier(.2,.8,.2,1)` with clipped overflow; labels fade out in 100 ms and fade in over 150 ms after a 75 ms delay, the brand lockup cross-fades to the compact mark, icons stay 44×44, and reduced motion keeps the swap instant. The top bar is `HeaderApp`: sticky `top-0 z-30`, 56 px tall (`h-14`), `canvas` with a bottom hairline, holding a 44 px sidebar trigger (`PanelLeft` icon), a 16 px vertical separator, `BreadcrumbApp`, and the account cluster (workspace display-name chip + avatar at ≥1024; avatar only below 1024). Content max 1160 px. Below 1024 px the sidebar becomes a 288 px off-canvas sheet from the header trigger, over the `scrim` token, with focus trap, Esc/scrim/link close and focus returning to the trigger. Breadcrumb trail: `Workspace › <section>` on list pages (section = sidebar label: Dashboard, Klien, Proyek, Invoice, Proposal, Pembayaran, Riwayat tindakan, Keamanan akun); 3 levels on detail routes: `Workspace › Proyek › Detail proyek`, `Workspace › Invoice › Kelola invoice`, `Workspace › Proposal › Tinjau proposal`; ancestors are muted links (44 px hit height), the last item is current (`aria-current="page"`, 13/600 ink); below the tablet breakpoint (768 px) only the current item is shown (truncated). Sidebar footer: avatar + display name + email and a ghost "Keluar dari perangkat ini" (rail: avatar + 44×44 icon-only logout with tooltip). `<main>` wraps the page in a pathname-keyed page-region container (`page-enter`) around the Suspense boundary, so the entrance plays once per route change and stays mounted across the loading skeleton→content swap.

```text
>= 1024 px (expanded 256 / rail 48)             < 1024 px (sheet 288)
+------------+---------------------------------+  +--------------------------------+
| Tagihin    | [btn] | Workspace > Invoice     |  | [btn] | Workspace > Invoice    |
|            |              [Studio Averil] [SA] |  |                             [SA] |
| Dashboard  |                                 |  |                                |
| Klien      |  <main max 1160 px, pad 36>     |  +--------------------------------+
| Proyek     |  Back row                       |  | Page header + full-width       |
| Invoice    |  Page header 30/650 + actions   |  | action                         |
| Proposal   |  Panels / cards (stack/bento)   |  | Panels / cards (stacked)       |
| Pembayaran |                                 |  |                                |
| Riwayat    |                                 |  |                                |
| Keamanan   |                                 |  |                                |
| ---------- | --------------------------------- |  |                                |
| [SA]       |                                 |  |                                |
| Studio A.  |                                 |  |                                |
| Keluar     |                                 |  |                                |
+------------+---------------------------------+  +--------------------------------+
  header: sticky 56 px, trigger 44x44 + separator + BreadcrumbApp + account cluster
  sidebar: 256 px expanded / 48 px rail (44x44 items + tooltips), 44 px rows
  rail collapse/expand: 200 ms width tween 256<->48 (reduced motion instant)
  active item = accent-soft pill + accent-ink text/icon
  mobile sheet: 288 px, overlay = scrim token, Esc/scrim close, focus returns to trigger
  mobile top bar: trigger 44x44 + separator + current breadcrumb item (truncated) + avatar
```

**Auth shell (PG-AUTH-1):** no workspace chrome; centred column on canvas, brand lockup (SVG symbol + wordmark) above a 424 px white card (radius 20, padding 32; mobile 24/20), footer line 12.5 px muted.

```text
+----------------------------------+
|         [logo] Tagihin           |
|  +----------------------------+  |
|  | Masuk ke Tagihin    28/650 |  |
|  | description 14.5 muted     |  |
|  | [alert: error / expired]   |  |
|  | Email                      |  |
|  | Kata sandi                 |  |
|  | [       Masuk   (indigo) ] |  |
|  +----------------------------+  |
|  Tagihin · Workspace ... 12.5    |
+----------------------------------+
```

**Public document shell (PG-PUB-1):** canvas background, no workspace chrome; brand row (max 42 rem) with the brand lockup (SVG symbol + “Tagihin”) and “Invoice publik”; white document max 42 rem (672 px), radius 20, padding 32 (mobile 22/18); an identical 404 card replaces the document for an invalid or unknown token.

```text
+--------------------------------------+
| [logo] Tagihin         Invoice publik|
|  +--------------------------------+  |
|  | Invoice            [status pill]|  |
|  | INV-2026-018  mono 13 muted     |  |
|  | Rp 1.800.000  display 40/34     |  |
|  | Jatuh tempo 5 Jan 2027          |  |
|  | Penerbit        Klien           |  |
|  | ------------------------------  |  |
|  | payment area by state:          |  |
|  |  open: sandbox note + QR button |  |
|  |  qr: QR box + Perbarui status   |  |
|  |  unavailable / review / paid    |  |
|  +--------------------------------+  |
+--------------------------------------+
```

**Navigation by size:** `<1024` header trigger (`PanelLeft`, 44 px) → 288 px workspace sheet; `≥1024` sidebar 256 px (collapsible to 48 px rail via header trigger, `Ctrl/Cmd+B`, persisted in `sidebar_state`). No bottom tabs (N5 n/a). The active nav item carries `aria-current="page"` on exact routes (detail routes use `aria-current="location"` on their section parent) + accent-soft pill; the brand links to `/`. Breadcrumb ancestors link to their list route; the last item carries `aria-current="page"`. Max content widths: workspace 1160 px, public 672 px, auth 424 px.

**Body grid:** ≥1100 px `minmax(0,1.55fr) minmax(0,1fr)` with `gap: var(--spacing-stack)` (20 px; primary column + rail, rail card sticky 20 px from the top); 740–1099 px single column (money panel stacks: key above the 2×2 grid at ≤1099); <740 px stacked, page padding 16 px, primary actions full width.

## 8. Components

**Icon set:** Lucide (`lucide-react`), 24 viewBox, stroke 1.8, round caps/joins; sizes 16 px (inline, buttons, chips), 18 px (nav, alerts, fields), 20 px (empty-state tile); the brand mark is the redrawn SVG symbol (indigo top bar + navy stem) with the Plus Jakarta Sans wordmark lockup (`tagihin-horizontal-light.svg` on light surfaces, `-dark.svg` on dark surfaces); 30 px mark in the sidebar header and 48 px rail; 26 px in the compact public/auth brand rows. No emoji, no mixed icon libraries; icon-only controls require `aria-label` and 44×44 hit area.

**Interaction states (every interactive component):** `default`, `hover`, `focus-visible` (2 px solid `focus`, offset 2 px — never removed), `active/pressed`, `disabled` (opacity .5, `cursor: not-allowed`, no hover/transform), `loading` (`aria-busy="true"`, `aria-disabled="true"`, in-place label + spinner, duplicate submits ignored), `invalid` (border `danger` + `box-shadow 0 0 0 3px invalid-ring` + `aria-invalid` + `aria-describedby`). Every interactive element is ≥44 px high (icon buttons ≥44 px wide).

### 8.1 Primitives (DS v1.0.0 mapping in brackets)

| Component | Anatomy, sizes, variants | States | DS mapping / app override |
|---|---|---|---|
| **Button** | `primary`: indigo `primary`, white text, height 44, radius 12, padding 0 20, weight 600, `--shadow-primary`; `soft` (the only secondary): `surface-muted`, ink text, height 44, padding 0 16; `ghost`: transparent, ink, padding 0 10; `danger`: `danger` bg + `danger-fg` (destructive confirm only); `min-width 44`; full width in mobile stacks and the auth card | hover (primary `primary-hover` + translateY −1px; soft `surface-muted-2`; ghost `surface-muted`; danger darken), press scale .985, focus ring, disabled, loading (spinner 14 px + label: “Memeriksa…”, “Memproses…”, “Sedang mengevaluasi…”, “Menyimpan…”, “Menyiapkan QRIS…”), `aria-disabled` while busy | `ButtonApp` vendored; app layer maps primary to indigo `primary`, forces `h-11 rounded-xl` (44 px), and does not expose the `outline` variant in product screens (soft replaces it). DS md 36 px must not be used as-is. |
| **Text action / link button** | Indigo 13.5/600 with 16 px arrow (`Buka`, `Tinjau`, `Lihat saran agent`, `Lihat semua proposal`, `Buka invoice`) or ink ghost with arrow-left for back rows (`Kembali ke Dashboard`, `Semua invoice`, `Semua proposal`); 44 px height, padding 0 10, radius 11; hover `accent-soft` + arrow translateX 2 px | hover, focus, active, disabled | composed from ButtonApp soft/ghost + Lucide; route links use Next `Link` |
| **Icon button** | 44×44, radius 12, ghost/soft, icon 18, required `aria-label` | hover/focus/press/disabled | ButtonApp icon size, app-forced 44×44 |
| **Field (Input / Textarea)** | Label 13/550 `ink-secondary` above (`(opsional)` muted 400); control height 44 (textarea min 132), radius 12, `1px solid control`, white bg, 14.5 px text, placeholder `ink-muted`; helper 12.5 muted; error 12.5/500 `danger`; Rp prefix variant (prefix 14/500 muted, padding-left 40, tabular numerals); read-only = `surface-muted` bg + hairline border + `aria-readonly="true"` | hover (background `canvas`), focus (outline + border `focus`), invalid (border `danger` + ring), disabled, read-only, owning-button pending | `InputApp` / `TextareaApp` vendored at radius 12 / 44 px with `--color-input = control`; the `Field` wrapper (label + helper + error + `aria-describedby`) is app-level — DS v1.1.0 candidate |
| **Select** | Trigger 44 px, radius 12, `1px solid control`, white, 14.5 px, chevron 16 muted; listbox white, radius 14, T3 shadow, item 44 px, selected check `primary`; label 13/550 above; queue filter applies on “Terapkan” (URL `kind`, page resets) | hover, focus, open, invalid, disabled | `SelectApp` (Radix) vendored; trigger `h-11 rounded-xl` override |
| **Checkbox / Radio / Switch** | Checkbox 20 px radius 6, checked `primary` + white check; radio 20 px circle; switch 44×26; each inside a 44 px hit area; label 14.5 | hover, focus, checked, indeterminate, disabled, invalid | Radix primitives through DS when vendored; not used on P0 screens yet (reserved) |
| **Badge / Chip** | Soft pill: radius 999, min-height 24, padding 2 10, 12/600, no border; tones neutral/info/success/warning/danger/brand (soft tint + tone text); version chip neutral mono 12/500; count chip 24 px min-width; pg-chip accent-soft mono 12 (lab overlays only) | static (no interactive badges in P0) | `BadgeApp` vendored; tones mapped to `*-soft` tokens; `StatusBadge` adapter maps enums → tone + label (§3); no bordered pills |
| **Avatar** | DS kit `AvatarApp` adapted at full v1.0.0 parity (r6): round (`pill`), `surface-muted-2` fill with `ink-secondary` initials 500, hairline `divider` ring (`after:border`, `mix-blend-darken`, light-only); `type` initials / image (`object-cover`) / icon (`UserRound` `size-1/2`, `aria-hidden`); sizes `xs` 24 · `sm` 32 · `md` 36 · `lg` 40 · `xl` 100 plus aliases `default`=`sm`, `sm-ui`=`xs`, `lg-ui`=`lg`; glyph text kept ≥ 12 px: `xs`/`sm`/`md` caption 12/16, `lg` 14/20, `xl` 24/32 (kit's 10 px `xs` text overridden by the §3 floor); fallback precedence explicit `fallback` → initials from `name` → `?` (kit sample default “KW” not used); optional status dot 8/10/12 px for `sm`/`default`/`lg` primitive size — tones `success` online, `ink-muted` offline, `danger` busy, `warning` away, `ring-2 ring-background` halo, Indonesian `aria-label` (`Online`, `Offline`, `Sibuk`, `Pergi`). Contrast: fallback initials 11.87:1 on `surface-muted-2`; status dots 6.54–7.65:1 on `surface`/`canvas`; hairline ring is decorative like other `divider` hairlines. Workspace usage: header avatar `sm` 32 px, sidebar + rail profile `md` 36 px, all initials type | static; image load/error falls back to initials; no screen currently supplies a photo URL or presence status (backend exposes display name + email only) | `AvatarApp` vendored (full kit API: `id`, `data-ui-id`, `data-type`, `data-size`, `forwardRef`, rest props); shell header/profile/rail via `workspace-navigation.tsx`; `AvatarGroup`/`AvatarGroupCount` not vendored (no screen need) |
| **Alert banner** | Radius 14, padding 12 14, icon 18 + title 14/600 + body 14 (1.45); tones danger/warning/success/info/brand on their soft tint with tone text; no border; optional button inside (“Muat ulang versi terbaru”, “Buka invoice”) | enter (fade + rise 240 ms); errors never auto-dismiss | `AlertApp` vendored with tones mapped to soft tokens; app sets radius 14 |
| **Inline notice** | 13 px text under a control or block (`Link publik disalin.`, `Janji pembayaran tercatat. Jatuh tempo invoice tidak berubah.`, `Revisi tersimpan sebagai versi 2.`, skip/refresh notes); success `success`, danger `danger`, neutral `ink-muted`; `role="status"`/`aria-live="polite"` | enter/exit 140/100 ms | composed (not in DS) |
| **Card** | White, radius 18, padding 24 24 20 (mobile 18 16 14), ring + `--shadow-card`; header: h2 17/640 + optional count chip, filter/action right, wraps on mobile | static | `CardApp` vendored with B tokens/radius/shadow |
| **Money / Stat panel** | White, radius 20, padding 24 28 (mobile 20), `--shadow-panel`; left: label 13.5/550 muted with indigo dot, key amount `stat-xl` 44 px, optional hint 13 muted; right behind a vertical hairline (`padding-left: 28px`): 2×2 grid (`gap: 16px 24px`) of label 12.5 muted + value `stat-md` 20 px; no inner tiles/cards; stacks to one column ≤1099 px (hairline becomes top border) | static; values update after check | app-level `MoneyPanel` (replaces `StatCardApp` for this direction); DS v1.1.0 candidate |
| **Invoice panel** (PG-WS-6) | White, radius 20, padding 24 28, `--shadow-panel`; left: status Badge, amount `stat-xl` 44/36, meta 13.5 muted with strong values; right behind a hairline: “Link publik” 13/550 + share URL mono 12.5 wrapped + copy Button + copy note; single column ≤899 px | state-driven badge/amount; copy note | app-level composition |
| **Row card (queue item)** | White, radius 16, padding 16 16 16 18, ring + `--shadow-row`; grid `1fr auto` (stacks ≤419 px); kind dot label 12/600, title 15/600, meta 13 muted with amount strong + optional warning tag; action = white soft “Buka” button (44 px, radius 11, ring shadow, arrow 16; hover `accent-soft`/`accent-ink`) | hover ring `border-strong` (background stays `surface`), focus on buttons | app-level `QueueRow`; DS v1.1.0 candidate |
| **In-card list rows** (proposals, payments, history, facts, milestones) | Hairline `1px solid divider` between rows, no row fills (hover `canvas` on read-only rows); proposal row: type 12.5/600 + version chip, reason 14/1.45 clamped 2 lines, foot due 12.5 muted + indigo “Tinjau”; payment row: icon tile 38/12 `surface-muted`, source 14/600, Badge, amount 15/620, meta 13; history row: action 14/600 + Badge, sub 13 muted (actor · version), side time 12.5 right (left on mobile); facts: 6 px indigo dot + 14/1.5 `ink-secondary` | hover on read-only rows, focus on actions | `ListRowApp` adapted; app-level row groups |

### 8.2 Composite patterns and states

| Pattern | Anatomy / behaviour | States | Used by |
|---|---|---|---|
| **Workspace shell** | DS kit shell: `AppShellApp` wraps `SidebarProvider` + `SidebarApp` + sticky `HeaderApp` (56 px: 44 px trigger, separator, `BreadcrumbApp`, workspace chip + avatar) and the content region (`main#workspace-content`, max 1160 px, pad 36 / 20 / 16); sidebar 256 px expanded / 48 px icon rail (tooltips) at ≥1024, 288 px sheet below 1024; skip link "Lewati ke konten" as the first tab stop. Page content sits in a pathname-keyed `page-enter` wrapper inside `<main>`, so the entrance plays once per route and the loading skeleton→content swap inside it is instant. Nav landmark `aria-label="Navigasi workspace"`; sidebar is an `<aside aria-label="Sidebar workspace">` | expanded / collapsed rail (cookie `sidebar_state`, `Ctrl/Cmd+B`; 200 ms width tween 256↔48 px with labels/brand opacity fade, reduced motion instant); mobile sheet open/closed; focus trap, Esc/scrim/link close, focus returns to trigger; reduced motion = instant sheet and rail | all workspace PGs |
| **Agent check result** | Indigo-soft banner (`accent-soft`) radius 16, padding 12 16: white icon tile 34/11 with check, summary 14/600 + regular text (“Cek selesai. 2 proposal dibuat, 1 saran basi dibuang.”), mono trace chips 12 (white `surface` chips on `accent-soft`, `OK` in `success`), wrap on mobile | hidden → enter on check (240 ms); pending on the button; error via AlertApp danger/warning | PG-WS-1, PG-WS-6, PG-WS-8 |
| **Page header** | h1 30/650 + description 14.5 muted; actions right, wrap; full-width actions on mobile; optional eyebrow/kicker mono caption above (auth/public/lab only) | static | all workspace PGs; `PageHeaderApp` vendored with h1 size override (30 / 26 mobile) |
| **Back row** | Ghost text action with arrow-left, 44 px, `margin-left: -12px`, above the page header | hover/focus | PG-WS-6, PG-WS-8 |
| **Queue filter** | Label “Jenis” + SelectApp + soft “Terapkan” + underlined ghost “Hapus filter” (visible when a filter is active); submit updates URL `kind`, resets page to 1; client state drives the SelectApp while the URL carries the filter | applied state, reset visible, invalid filter → inline reset + copy | PG-WS-1; same bar reused for list filters on pattern PGs |
| **Pagination** | “Halaman x dari y” mono 12 muted left; right group of 44×44 radius-12 buttons: prev (aria-label “Halaman sebelumnya”), page numbers, next; current = `accent-soft` bg + `accent-ink` text + inset 2 px ink underline (not filled); disabled text `ink-disabled` (disabled-control exemption; never enabled text), no hover | current, hover `surface-muted`, disabled | PG-WS-1 queue, PG-WS-8 history, all list PGs (`ListPagination` with Next `Link` for pattern pages) |
| **Dialog / confirm** | Radix Dialog: scrim `scrim`, card max 420 px, radius 20, padding 28, `--shadow-overlay`; title 22/650, body 14.5 muted; actions stacked full width on mobile / right row on desktop — confirm `primary` (normal) or `danger` solid (destructive), cancel `soft`; focus trapped, Esc closes, focus returns to opener. Logout-all dialog: title “Keluar dari semua perangkat?”, body “Semua sesi, termasuk perangkat ini, akan berakhir. Kamu perlu masuk lagi.”, actions “Batal” (soft) and “Keluar dari semua perangkat” (danger). | open/close 200/140 ms; submitting (confirm spinner + disabled); failure closes to inline Alert “Belum bisa memastikan semua sesi berakhir.” | PG-WS-11 (logout-all), PG-WS-4 (issue invoice confirm), future destructive actions |
| **Skeleton** | Blocks `surface-muted` radius 12, pulse opacity 1→.55↔1 starting at full strength (no fade-in); the skeleton→content swap in the page region is instant and plays no second entrance; shapes mirror the final layout: text line 12–14 h, title 20 h, chip 24×72, row card 76 h, card 180 h, panel 214 h, avatar circle 36; rendered inside the real shell; no full-screen spinner when the shape is known; button spinner only for in-place action pending | loading; reduced motion = static blocks (opacity .7) | every screen loading state in UX [C] |
| **Empty state** | In-card: centred stack padding 16 12 10: indigo-soft (`accent-soft`) icon tile 40/13, title 15/600, description 13.5 muted ≤42ch, one CTA below (required on every list empty state — “Buka invoice”, “Buka Dashboard”, or the in-card “Catat transfer manual” — optional on non-list blocks); page-level: white card max 480 px padding 36 on canvas | static; CTA hover | Dashboard queue/preview, payment history, lists, PG-WS-3 no clients, PG-PUB-1 unavailable |
| **Error state** | Block-level Alert (danger-soft) or error text + “Coba lagi” soft button; partial failures keep successful blocks; page-level read error card with retry; field errors inline; never zeros for failed sums | idle / retry pending / failed | all reads (PG-WS-1 partial, PG-WS-6 payment block, lists, detail pages) |
| **Forbidden / 404** | Private 403: white card with icon tile, h1 24–26/650 “Anda tidak memiliki akses ke …”, helper 14 muted, primary “Kembali ke dashboard”; private 404: “&lt;resource&gt; tidak ditemukan” + soft back link; public invalid/unknown token: identical 404 card on the public canvas, no workspace chrome, “Tautan invoice tidak ditemukan” + “Minta tautan terbaru kepada penerbit invoice.” | static | PG-WS-1–11, PG-PUB-1 |
| **Public document** | `pub` canvas wrapper, `pub-top` brand row, `doc` article (radius 20, padding 32 / 22 18, `--shadow-panel`): head (h1 “Invoice” 30, ref mono 13 muted, status Badge), amount `display` 40/34, due 14, parties 2-col `dl` (Penerbit / Klien), payment area: sandbox note (`accent-soft` 13), QR box (`surface-muted` radius 16 padding 18, white QR frame 180/164 px radius 12 ring, notes 13 muted), actions: primary “Tampilkan QRIS uji coba” (open) or soft “Perbarui status”; review/paid show only status lead + help; 404 replaces the doc | open, pending QR, qr, unavailable, review, paid, notfound (identical); refresh notes | PG-PUB-1 |
| **Auth card** | Centred card 424 px, radius 20, padding 32 / 24 20, `--shadow-panel`; h1 28/650, description 14.5 muted; alerts: `expired` info, `error` danger (`role="alert"`); fields stacked 16 px; full-width primary “Masuk” (44 px) with spinner + “Memeriksa…”; footer 12.5 muted | default, submitting, error (neutral copy for 401/403), expired notice | PG-AUTH-1 |
| **Placeholder overlay (lab only)** | Scrim + white card 420 px for out-of-scope destinations in the lab. Not a production component; do not ship. | — | Lab only |

### 8.3 Pattern PGs → shell, components, responsive, states, approved examples

All pattern PGs use the workspace shell (256 px sidebar collapsible to a 48 px rail + sticky 56 px header with breadcrumb, §7; active pill on the matching nav item), content max 1160 px, page padding 36 / 20 / 16 px.

| PG | Shell + nav | Components | Responsive | States (UX [C]) | Approved example |
|---|---|---|---|---|---|
| PG-WS-2 Clients | Workspace; Klien active | Header + primary “Tambah client” opening an inline Card form (`InputApp` Nama / Email, soft “Simpan client”); list Card with search Input (debounce ~300 ms, URL `search`) + hairline rows (Nama, Email, Dibuat) + Pagination; neutral empty/skeleton/error blocks | ≥1024 form above list, rows shift to two columns; <1024 rows stack; pagination wraps | loading skeleton rows; empty “Belum ada client” / miss “Hapus pencarian”; error + retry; 401/403; submitting + field errors | Lab components: card, fields, soft buttons, pagination, alerts; shell from Dashboard lab B |
| PG-WS-3 Projects | Workspace; Proyek active | Inline Card form: SelectApp client, InputApp judul, milestone builder (InputApp termin/nominal, SelectApp pemicu Tanggal/Progres, conditional `InputApp` date / `TextareaApp` syarat progres, optional “Jatuh tempo invoice”, ghost “Tambah termin”, subtle remove) + soft “Simpan project”; filter bar (SelectApp client + soft Terapkan + reset); list Card rows (judul, client name, Dibuat) + Pagination | Form 2-col ≥768 → 1-col mobile; rows stacked <1024 | loading; empty / filtered-empty / no-clients link (PG-WS-2); 400 per field; 404/403 client; ambiguous create; submitting | Fields/selects/pills from auth + invoice labs |
| PG-WS-4 Project & milestones | Workspace; Proyek active | Header + metadata; Card with milestone rows: label 15/600, amount 15/620, Milestone Badge, trigger/condition/dates 13 muted; per-row action: ghost “Konfirmasi progres” + inline consequence, or READY row → inline confirm (read-only agreed due date or `InputApp` “Jatuh tempo invoice” + soft “Terbitkan invoice” + consequence), INVOICED → “Buka invoice” link; back row | Rows stack on mobile with full-width actions; inline confirm under the row | loading skeleton; absent project 404 card; no milestones empty text; 400/409 inline + reread; ambiguous write; submitting “Mengonfirmasi…” / “Menerbitkan…” | Invoice lab buttons/alerts/fields + proposal lab decision consequence pattern |
| PG-WS-5 Invoices | Workspace; Invoice active | Header + primary “Buat invoice” inline Card form (SelectApp client, Rp `InputApp` nominal, date jatuh tempo, soft “Simpan invoice”); filter bar: SelectApp client, SelectApp status, date from/to, soft Terapkan, ghost reset; list Card rows (reference, client, nominal, jatuh tempo, Invoice Badge, “Buka invoice”) + Pagination | Filters wrap into rows; form 2-col ≥768 → 1-col; rows stacked <1024 | loading; empty / filtered empty / no clients; invalid range inline; 400 fields; ambiguous create; 401/403; submitting | Invoice lab badges + payment rows; auth fields |
| PG-WS-7 Proposals | Workspace; Proposal active | Header + description; filter bar (SelectApp status, SelectApp jenis, soft Terapkan, ghost reset; context notice “Untuk invoice ini” / “Untuk milestone ini” + reset); list Card rows: type 12.5/600 + version chip + Proposal Badge, reason 14 (2-line clamp), due/created, “Tinjau” → PG-WS-8; Pagination | Filter controls stack on mobile; rows wrap | loading; empty “Belum ada proposal” + CTA “Buka Dashboard” (PG-WS-1) / filtered empty “Hapus filter”; 400 filter; 403; no writes (submitting n/a) | Dashboard lab B “Proposal menunggu” card rows |
| PG-WS-9 Payments | Workspace; Pembayaran active | Header + description; filters (SelectApp status, SelectApp sumber, context notice + reset); list Card rows reusing the Payment row (icon tile, source, Payment Badge, amount, paidAt, optional bankReference, “Buka invoice” link) + Pagination | Rows stack; actions full width mobile | loading; empty “Belum ada pembayaran” + CTA “Buka invoice” (PG-WS-5) / filtered empty “Hapus filter”; 400 filter; 403; no writes | Invoice lab B payment rows |
| PG-WS-10 Audit | Workspace; Riwayat tindakan active | Header + description; context notice (“Untuk proposal ini” + reset); list Card with History rows (action 14/600 + outcome Badge, sub actor/version, right time 12.5 muted, “Buka proposal” link when applicable) + Pagination | Rows stack with left-aligned time on mobile | loading; empty “Belum ada riwayat tindakan.” + CTA “Buka Dashboard” (PG-WS-1) / context-empty “Hapus filter”; 400 filter; 403; no writes | Proposal lab B Riwayat card |
| PG-WS-11 Security | Workspace; Keamanan akun active | Identity Card (Akun email, Peran “Freelancer” read-only text); password Card (`InputApp` current/new password, helpers, soft “Simpan kata sandi”, `AlertApp` success/danger, consequence “Mengganti kata sandi mengakhiri sesi lama di perangkat lain.”); session Card: “Keluar dari semua perangkat” block with immediate consequence + “Keluar dari semua perangkat” (opens Dialog: title “Keluar dari semua perangkat?”, body “Semua sesi, termasuk perangkat ini, akan berakhir. Kamu perlu masuk lagi.”, confirm `danger` solid, “Batal” soft) and separate ghost “Keluar dari perangkat ini” block | Single column at all sizes, readable max width; dialog actions stacked on mobile | loading; error + retry; 400 field errors / “Kata sandi saat ini tidak sesuai.” under field; logout-all unknown → Alert warning beside the action, stay on page; submitting per block | Dialog/alert/field patterns from auth + invoice labs |

### 8.4 DS v1.0.0 map and gap list

**Reused from DS v1.0.0 with the B token layer/overrides** (vendored under `src/components/tagihin/`): `ButtonApp`, `InputApp`, `TextareaApp`, `SelectApp` (Radix), `AlertApp`, `CardApp`, `BadgeApp`, `AvatarApp`, `PageHeaderApp` (h1 overridden to 30/26, description 14.5), `AppShellApp` + `SidebarApp` + `HeaderApp` + `BreadcrumbApp` (r3 workspace shell; `next/link`; see app overrides below), `SeparatorApp`, `ListPagination` (app adapter, DS look), `StatusBadge` (adapter).

**App-level composition / variants (not in DS v1.0.0 or deliberately different in B):**
- Primary indigo `primary` + radius 12 + 44 px height on `ButtonApp`; soft is the only secondary (no `outline` variant exposed in product screens).
- `MoneyPanel` / `InvoicePanel` (replacing `StatCardApp` for the five-total focus and invoice header), `RowCard` queue items, in-card list rows (proposal / payment / history / facts / milestones), `Field` wrapper with label/helper/error, inline notices, auth card, public document + QR box, empty/error/forbidden/404 states, skeleton blocks, filter/reset bar, pattern-PG inline forms and confirmation dialog.
- DS v1.0.0 keeps `h-9` / `rounded-md` defaults on several components; the app layer must enforce 44 px heights and radius 12 on form controls — never lower the target.
- Workspace shell overrides on the DS kit shell: breakpoint 1024 (`laptop`, not shadcn's 768) for the mobile sheet; 44 px targets on sidebar rows/menu buttons (44×44 in the rail), trigger, breadcrumb links and rail logout; sheet and tooltip styles built from app tokens/keyframes (`scrim`, `divider`, `shadow-overlay`; no tw-animate classes); no 16 px drag rail handle (toggle via header trigger, `Ctrl/Cmd+B`, cookie); rail collapse/expand tweens width/gap 256↔48 px over 200 ms `cubic-bezier(.2,.8,.2,1)` (shell chrome only, the single rule 25 exception; labels and brand fade via opacity; reduced motion instant); sidebar rendered as `<aside aria-label="Sidebar workspace">` and menu wrapped in `<nav aria-label="Navigasi workspace">`; skip link kept in the shell.
- AvatarApp overrides on the DS kit `AvatarApp` (r6): kit API and attributes kept (`id`/`data-ui-id`, `fallback`, `type` initials|image|icon, `size` xs/sm/md/lg/xl + `default`/`sm-ui`/`lg-ui` aliases, `status` online|offline|busy|away, `forwardRef` + rest props); direction B visuals: fallback fill `surface-muted-2` + `ink-secondary` (§2 avatar-fill role; 11.87:1) and weight 500, glyph sizes follow the §3 12 px floor (`xs`/`sm`/`md` caption 12/16, `lg` 14/20, `xl` 24/32 — kit's 10 px `xs` text raised to 12 px), hairline ring `border` (= `divider`, decorative) with `mix-blend-darken` and no dark-mode variant, badge halo `ring-2 ring-background` (= `canvas`), status tones `success` / `ink-muted` / `danger` / `warning` with Indonesian aria-labels (`Online`, `Offline`, `Sibuk`, `Pergi`); fallback precedence explicit `fallback` → initials derived from `name` → `?` (kit sample default “KW” not used); `AvatarGroup`/`AvatarGroupCount` are not vendored (no screen need).

**Candidates for DS v1.1.0** (after the app rollout, Gate 1–4 + owner approval; v1.0.0 stays frozen): `Field`/`FormField`, `MoneyPanel`/`StatPanel` soft variant, `InvoicePanel`, `RowCard`, data-list rows (payment row, history row, facts list), soft `DialogApp`/`Tabs`/`Dropdown`/`Tooltip`/`Toast` if adopted, `Skeleton`, `EmptyState`, `Pagination` link variant, `PublicDocument` shell, `AuthCard`.

## 9. Negative rules

`[03F]` marks the rubric translation. Each rule is checkable in code or render.

**Code**
1. `code` — No raw hex, rgb/hsl or oklch colours outside `src/app/globals.css` (tokens); components use semantic utilities (`bg-surface`, `text-ink-muted`, `border-input`, `shadow-card`). [C1]
2. `code` — No `bg-[--x]`, no inline `style={{ color/background }}`, no Tailwind v3 arbitrary-variable syntax; Tailwind v4 utilities or `bg-(--x)` only.
3. `code` — No second component library and no legacy primitives: `src/components/ui.tsx` imports are forbidden on migrated screens; no `buttonClass` / `inputClass` / `secondaryButtonClass`. [brief dislike]
4. `code` — No off-brand colours and no default shadcn/indigo-500 palette: brand indigo `primary` is the only filled primary/action colour (semantic `danger` solid is reserved for destructive confirmation dialogs only); no gradients (purple, indigo or any other), no glassmorphism or decorative blobs.
5. `code` — No icon library other than Lucide; no emoji as icons; every icon-only control has an `aria-label` and 44×44 hit area. [brief dislike]
6. `code` — No font other than Plus Jakarta Sans / Geist Mono via `next/font`; no CDN fonts; no text below 12 px and no body copy below 14 px. [T1]
7. `code` — Every interactive control (button, input, select, textarea, nav item, pagination item, menu toggle) is at least 44 px high; DS md/sm sizes must not leak into forms or actions.
8. `code` — Lists are URL-backed: `page`, `limit` (≤100) and declared filters only; no invented `sort` params; changing a filter resets `page=1`. [platform §2]
9. `code` — Every failed read renders an error/offline state; never `.catch(() => [])` or zero-filled summaries for failed reads.
10. `code` — No `dangerouslySetInnerHTML` for backend copy (email bodies render as text with `pre-wrap`); React escaping handles all dynamic values.

**Render**
11. `render` — At most one filled primary action per view (indigo `primary`); secondary actions are soft or ghost, never outline or bordered buttons; the active pagination item is a soft tint + underline, not a filled button. [H3]
12. `render` — No card inside a card and no nested independent surfaces; inside cards use hairlines or plain grids; soft metric groups are plain text, not tiles. [T4]
13. `render` — No bordered pill badges/chips and no double outlines (border + ring) on the same container; containers use a ring (`box-shadow`) or a hairline, form controls use `1px solid control`. [brief dislike, T4]
14. `render` — No horizontal scroll at 360 px; amounts never wrap or clip (`data-fit` in lab, same assertion class in app); long URLs/emails/IDs use `overflow-wrap: anywhere`; lists stack on mobile. [platform §3]
15. `render` — No charts, sparklines, percentage bars, trend deltas, illustrative metrics, fake counts or lorem ipsum; only API values or explicitly labelled lab fake data (lab never ships).
16. `render` — No centred body paragraphs on app screens (centring only in auth, public document and empty/404 states); descriptions never exceed 58ch.
17. `render` — No dashboard shortcut grid beyond six items and no lone tile in the last row; P0 uses preview links and record rows, not a shortcut grid. [N2, N3]
18. `render` — Every list screen renders skeleton → empty (+ CTA) → error (retry) → content; forbidden (403) and not-found (404) are distinct views; public invalid tokens share one identical 404 with no workspace chrome. [states]
19. `render` — Metadata (dates, versions, IDs, secondary amounts) uses 12–13 px `ink-muted` on white/canvas or the tone on its own soft tint (≥ 4.5:1); never `ink-muted` on `surface-muted-2`. [T2, C3]
20. `render` — At most three heading sizes per view (h1, h2, h3) and one h1; no all-caps headings except 12 px mono micro-labels with 0.07–0.1em tracking. [T3]

**Interaction**
21. `interaction` — No full-screen spinner when the content shape is known: use layout-matched skeletons; spinners appear only in-place inside the acting button (14 px, 700 ms linear) or the QR area. [03]
22. `interaction` — No dead or placebo controls: every button/link reaches its UX destination or performs its action; no “Pro”/upsell/GitHub links; lab-only overlays never ship.
23. `interaction` — No duplicate submits: one in-flight write per block (`aria-busy`, `aria-disabled`, label “Memproses…” / “Menyimpan…” / “Mencatat…” / “Sedang mengevaluasi…”), conflicting actions disabled; ambiguous outcomes show “belum bisa dipastikan” and reread before another attempt. [states]
24. `interaction` — No browser `alert()` / `confirm()` / `prompt()`; confirmations use the Dialog; failures and unknowns are announced via `role="status"` / `aria-live` regions without stealing focus.
25. `interaction` — No motion without `prefers-reduced-motion` handling: transforms/reveals become instant while focus, press and loading feedback stay; never animate layout properties except the desktop sidebar rail width/gap tween (256↔48 px, 200 ms, shell chrome only, skipped under reduced motion); nothing moves longer than 400 ms except loading loops.
26. `interaction` — Focus is never removed (`outline: none` without replacement); focus-visible is `2px solid focus` offset 2 px; dialogs trap focus, Esc closes menus/dialogs, focus returns to the opener.
27. `interaction` — Never claim email delivery (only “Email diterima penyedia untuk dikirim”), never claim sessions revoked before confirmed success, never show “Lunas” without a recorded payment, never offer transfer/promise forms on `PAYMENT_REVIEW`/`PAID`, never show QR or pay actions on public `PAYMENT_REVIEW`/`PAID`.

## 10. Content and voice

- **Language:** Bahasa Indonesia (`lang="id"`), concise, neutral, verb-first. Backend/API English is never shown raw except as a last-resort fallback; errors are mapped to Indonesian copy per FE_CONTRACT.
- **Button verbs:** “Jalankan cek agent”, “Terapkan”, “Hapus filter”, “Buka”, “Tinjau”, “Simpan revisi”, “Setujui penerbitan dan email”, “Setujui pencatatan pembayaran”, “Lewati proposal”, “Salin link publik”, “Simpan janji pembayaran”, “Catat transfer”, “Tampilkan QRIS uji coba”, “Perbarui status”, “Buka invoice”, “Kembali ke Dashboard”, “Masuk”, “Keluar dari semua perangkat”. No vague “OK”/“Submit”/“Proses”.
- **Tone:** state what is true and what happens next; no exclamation marks, no blame, no claims the system cannot prove (“Tidak bisa masuk. Periksa email dan kata sandi.” for 401/403; “Terlalu banyak percobaan. Coba lagi nanti.” for 429; a reconciliation notice never implies an action exists).
- **Terminology:** `client` (lowercase entity, matching UI copy), `invoice`, `proposal`, `termin`, `pembayaran`, `janji pembayaran`, `transfer manual`, `QRIS uji coba`, `workspace`. Keep “Terdeteksi” distinct from “Tercatat”; “Disetujui, sedang diproses” distinct from “Email diterima penyedia untuk dikirim” and “Pembayaran tercatat”.
- **Formatting:** locale `id-ID`; currency whole Rupiah `Rp 18.400.000` (`Rp` + space + dot thousands, no decimals); date-only business dates `5 Jan 2027` (WIB calendar date, no timezone shift); instants in WIB `31 Des 2026, 09.14 WIB`; due dates as date-only; counts plain (`5`, `Halaman 1 dari 2`); trace durations mono `412 ms`; record counts `6 record`; references `INV-2026-018`; share URLs full and wrapped (never shortened with “…”). API IDR digit strings stay strings.
- **Status copy:** §3 labels verbatim (public `PAYMENT_REVIEW` = “Pembayaran terdeteksi, sedang ditinjau”; public 404 title “Tautan invoice tidak ditemukan”, copy “Minta tautan terbaru kepada penerbit invoice.”).
- **Field copy:** sentence case labels (“Email”, “Kata sandi”, “Nama”, “Jatuh tempo invoice”, “Tanggal janji”, “Nominal transfer”, “Tanggal dan waktu transfer (WIB)”, “Referensi bank”); optional marked `(opsional)`; short specific errors (“Jatuh tempo invoice wajib diisi.”, “Nominal transfer harus sama dengan nominal invoice.”).
- **Empty/error copy:** title + one line of help + next action (“Belum ada pembayaran” / “Pembayaran yang terdeteksi atau tercatat akan muncul di sini.”; “Belum ada riwayat tindakan.”; “Bagian ini belum bisa dimuat”).
- **Agent trace copy:** “Cek selesai. 2 proposal dibuat, 1 saran basi dibuang.”; trace chips `read_invoice_context 412 ms OK 6 record`.

## 11. Self-check

| Check | Result | Evidence |
|---|---|---|
| PG coverage | PASS | All 13 PGs mapped: 5 core `lab` references (Dashboard + 4 matching labs in `design/03A_B_LABS.md`), 8 `pattern` PGs mapped in §8.3 to shell, components, responsive and states; matches the UX [A] core/non-core table. |
| Status mappings | PASS | Every PRD state and displayed resource role is mapped in §3 (Milestone, Invoice, Payment, Payment source, Proposal, Proposal type, queue kinds, overdue, reconciliation, trace, public sandbox/status, app role); unknown values fall back to neutral "Status tidak dikenal". |
| AA contrast | PASS | §2 r2 table: all rendered text pairs ≥ 4.5:1 (lowest 5.67:1 info on info-soft; ink on surface 17.85:1; muted 6.69–7.58:1); boundaries ≥ 3:1 (control 4.55–4.76:1); focus ≥ 3:1 (7.21–7.90:1). `ink-disabled` (2.56:1 on surface) is restricted to disabled controls (WCAG inactive-control exemption) and never used for enabled text; `border-strong` / `scrim` are decorative/overlay only. `src/app/globals.spec.ts` locks all r2 ratios; `design/evidence/03a/contrast.json` is r1 lab evidence, superseded for colour. |
| Token agreement | PASS | §6 matches the §2/§4/§5/§7 scales and counts after the r2 rebrand: 28 colour roles (+ 24-name DS alias layer), 10 type steps, 12 spacing tokens (10 scale steps + `target` + `icon`), 6 radii (`pill` 999 px + 5 step radii), 6 shadows, 4 breakpoints, 4 containers. Component specs in §8 reference §2/§6 semantic tokens only (0 raw colours in §8–§10). Documented optical insets and sub-step values outside the token block are intentional: layout paddings 36/28/18/14 px, control text 13.5/14.5/12.5 px, and control/nav radii 11/14 px. Runtime `src/app/globals.css` carries this §6 block (+ documented legacy bridge/motion tokens) and `src/app/globals.spec.ts` locks the §2 ratios. |
| Brand rebrand (r2) | PASS | Owner approved option B (2026-12-31): brand palette with AA corrections (`#6366F1`→`#4F46E5`, muted `#94A3B8`→`#475569`, disabled-only `#94A3B8`), Plus Jakarta Sans + Geist Mono, redrawn SVG symbol/lockups (indigo top bar + navy stem) replacing the text "T" tile, §9 rules 4 and 6 updated, DS v1.0.0 repo untouched. Applied: runtime tokens/tests, Plus Jakarta Sans in `src/app/layout.tsx`, `Brand`/`BrandMark` + `public/brand/*` + `src/app/icon.svg`, lockup applied in shell/login/public/404; 07 PG-WS-1 evidence regenerated (75/75 checks). |
| Workspace shell (r3) | PASS | Owner approved applying the DS kit shell (`BreadcrumbApp` + `SidebarApp` + `HeaderApp`) to the workspace and a sticky header/breadcrumb (2027-01-02: "lanjut shell"); DESIGN r3 §5/§7/§8 updated (sticky 56 px header + breadcrumb, 256/48 px collapsible sidebar, 288 px mobile sheet, 44 px targets, instant collapse, sheet/tooltip motion). No token, scope, flow, endpoint or dependency change (`radix-ui` primitives already declared; DS v1.0.0 repo untouched). 05 affected re-audit r8 READY at `4976809` (0 findings). Applied and verified: kit shell components vendored/adapted under `src/components/tagihin/`, `(workspace)/layout.tsx` + `workspace-navigation.tsx` wired; PG-WS-1 07 81/81 checks / 26 captures (shell, sticky, rail, tooltip, cookie, Ctrl+B, tablet, mobile sheet keyboard), all 13 PG suites re-run green, `enter-motion` 12/12, vitest 203, gates green. |
| Page transition (r4) | PASS | Owner reported the loading→loaded transition still felt awkward (2027-01-02: "masih aneh & janggal buat animasi atau transisi dari loading state ke loaded state nya"). DESIGN r4 §5/§7/§8.2: the `page-enter` entrance applies once to a pathname-keyed page-region wrapper inside `<main>` (skeleton included); the Suspense skeleton→content swap inside that wrapper is instant and never replays the entrance; the skeleton pulse starts at full strength (`1→.55↔1`) so loading never fades in. No token, scope, flow, endpoint or dependency change. 05 affected re-audit r9 READY at `ce1221f` (0 findings). Applied and verified: `workspace-navigation.tsx` keyed region wrapper, 12 resolved content roots cleaned; `enter-motion` 07 14/14 (11 routes, `skeleton.pulseStartsFull`, `queryNavigation.keepsRegion`, `reducedMotion.noEntrance`), live demo one `page-enter` start per route (cold `/clients` ~69 ms, client nav ~86 ms, cold `/` ~77 ms), all 13 PG suites re-run green (WS-1 81/81), vitest 204, gates green. |
| Sidebar rail motion (r5) | PASS | Owner approved option B (2027-01-02: "boleh opsi b"): desktop sidebar rail collapse/expand now tweens the sidebar and its layout gap 256↔48 px over 200 ms `cubic-bezier(.2,.8,.2,1)` with `overflow: hidden`; labels fade out 100 ms / fade in 150 ms after a 75 ms delay; brand lockup cross-fades to the compact mark; icons stay 44×44, tooltips and the mobile sheet are unchanged. Scoped DESIGN §5 motion-row + §9 rule 25 exception (shell chrome only); reduced motion keeps the instant swap (width, labels, brand). Affected 05 re-audit r10 READY at `f2fb06f` (0 findings). No token, scope, flow, endpoint or dependency change. Applied and verified: `sidebar.tsx` (sidebar gap + container tween `width` 200 ms `cubic-bezier(0.2,0.8,0.2,1)` with `overflow: hidden`; header/group/footer inner wrappers keep `px-4` and translate −14 px in the rail; labels stay in flow and fade opacity 100 ms out / 150 ms in after a 75 ms delay; buttons `min-w-target` track the tweening container with 44 px height and no width/padding transition; the tooltip trigger stays mounted on desktop so links keep DOM identity, tooltip content exists only in the rail), `sidebar-app.tsx` (stacked grid brand cross-fade expanded lockup ↔ compact mark), `workspace-navigation.tsx` (rail footer profile `w-11`), `globals.css` (reduced-motion `transition-delay: 0ms !important`), `LogoutButton.tsx` (rail icon-only error notice portaled to `document.body` as a fixed 240 px alert beside the 48 px rail so the container's `overflow: hidden` no longer clips it). 07 PG-WS-1 85/85 checks / 28 captures: adds `shell.rail.motion` (only `sidebar-container` + `sidebar-gap` transition `width` at 200 ms `cubic-bezier(0.2,0.8,0.2,1)`; mid-tween width 60<p<256 with equal gap; label/brand opacity mid-values; compact hidden until its delayed fade; −14 px translate; fluid 44 px-tall buttons; no other layout-property transitions; final 48/256 px + 44×44 items) `reducedMotion.rail` (instant swap, 0 running transitions, computed 0s durations/delays) and `shell.rail.logoutNotice` (intercepted 500 on rail logout shows the `role=alert` notice parented to `body`, `position: fixed`, left 54 px beside the 48 px aside, 240 px wide, inside the viewport and hit-testable); new captures `state_sidebar_rail_tween_1280x800.png` and `state_sidebar_rail_logout_error_1280x800.png`. Unit `shell.spec.ts` 7 tests (vitest 206). All 13 PG suites + `enter-motion` 14/14 re-run green with regenerated artifacts (WS-1 84/84, AUTH-1 55/55, WS-6 71/71, WS-8 66/66, PUB-1 64/64, WS-2 115/115, WS-3 132/132, WS-4 114/114, WS-5 144/144, WS-7 121/121, WS-9 125/125, WS-10 110/110, WS-11 112/112). Gates: eslint 0 errors (1 pre-existing warning), tsc OK, vitest 206, next build OK. |
| Avatar kit parity (r6) | PASS | Owner approved option A (2027-01-02: "opsi A, sekarang aja"): adapt DS kit v1.0.0 `AvatarApp` at full API parity into `src/components/tagihin/avatar-app.tsx` with direction B token/type overrides (§8.1 Avatar row, §8.4 override bullet). Types initials/image/icon, sizes xs 24–xl 100 + aliases, status dot, explicit fallback + name-derived initials default, hairline ring, `forwardRef`, `data-*` attributes kept; glyph text floor 12 px; fallback contrast 11.87:1 and status dots 6.54–7.65:1 on surface/canvas; the §6 token block also restores `--radius-pill: 999px` (the `pill` radius already specified in §5 and already referenced by `rounded-pill` in `BadgeApp`/`AvatarApp`/chips, which currently computes 0 px) so the runtime matches §5; no colour/type/spacing/shadow change, no flow, endpoint or dependency change (Lucide `UserRound` already a dependency; DS v1.0.0 repo untouched). Affected 05 re-audit r12 READY at `025e3cc` (0 findings; r11 at `8a0232e` + pill-token delta `d0843db`). Applied and verified: `avatar-app.tsx` at full kit API parity (`forwardRef`, `id`/`data-ui-id`/`data-slot`/`data-type`/`data-size`, types initials/image/icon with `UserRound` icon fallback, sizes xs 24 · sm 32 · md 36 · lg 40 · xl 100 + `default`/`sm-ui`/`lg-ui` aliases, fallback precedence explicit `fallback` → initials from `name` → `?`, optional status dot with tones `success`/`ink-muted`/`danger`/`warning` + Indonesian aria-labels `Online`/`Offline`/`Sibuk`/`Pergi`, hairline `divider` ring, canvas halo; glyph text on the fallback so the root colour and glyph size never collide in `cn`); `workspace-navigation.tsx` migrates the 3 shell call sites with ids (`workspace-header-avatar` `sm` 32 px; `workspace-profile-avatar` + `workspace-rail-avatar` `md` 36 px, redundant class overrides dropped); `globals.css` adds `--radius-pill: 999px` so `rounded-pill` now computes 999 px across avatars, badges, chips and skeleton pills; `globals.spec.ts` locks the pill radius token; new `avatar-app.spec.ts` 8 tests (vitest 214). 07 PG-WS-1 86/86 checks / 28 captures: adds `shell.avatars` (expanded header 32 px `sm` + sidebar 36 px `md`, collapsed header + rail 36 px `md`, restored profile; initials `SA` at 12 px/500 `ink-secondary` on `surface-muted-2`, radius 999 px on root/fallback/ring, 1 px `divider` hairline ring, workspace chip radius 999 px, mixed rail/profile exclusivity). All 13 PG suites + `enter-motion` 14/14 re-run green with regenerated artifacts (WS-1 86/86, AUTH-1 55/55, WS-6 71/71, WS-8 66/66, PUB-1 64/64, WS-2 115/115, WS-3 132/132, WS-4 114/114, WS-5 144/144, WS-7 121/121, WS-9 125/125, WS-10 110/110, WS-11 112/112). Gates: eslint 0 errors (1 pre-existing warning), tsc OK, vitest 214, next build OK. |
| Observable negative rules | PASS | §9 lists 27 rules labelled code/render/interaction. Lab 03A evidence (r1 layout evidence, superseded for colour by r2): rendered captures at 360/768/1024/1280 plus the measured typography, geometry (16 targets, 3 gap groups) and interaction/keyboard/reduced-motion results recorded in `design/evidence/03a/verify-report.json`, `design/evidence/03a/typography.json`, `design/evidence/03a-b/verify-report.json` and `design/evidence/03a-b/geometry-qa.json`; the labs intentionally include the placeholder destination overlay. 07 evidence for PG-WS-1 (r2 tokens) checks: 0 overflow, no nested cards, one filled primary, min font 12 px, 44 px targets, rendered text contrast ≥ 6.15:1, 0 console errors, brand.mark/font/theme. `src/app/globals.spec.ts` scans components for raw colours outside `globals.css` and rejects Tailwind v3 arbitrary-variable syntax. |
| 03F gate | PASS | V1–V5 PASS and H/N/C/T PASS for the A/B/C Dashboard exploration at 03A (r1 palette/type; layout and hierarchy reference); matching labs H/N/C/T/K accounted in `design/03A_B_LABS.md` §03F evidence with `design/evidence/03a-b/geometry-qa.json`. 07 per-screen evidence `design/evidence/07/PG-WS-1/` (fixture, verify, captures, report, H/N/C/T/K table) uses the r2 tokens (75/75 checks) and matches lab B layout within ~1 px (text widths differ with Plus Jakarta Sans). P N/A (no 03D prototype in code-first). |
| No raw component colours | PASS | §8 component specs reference semantic roles only (`primary`, `surface-muted`, `accent-soft`, `border-strong`, `ink-disabled`, `scrim`, `canvas`, …), never raw hex; raw values live only in §2/§5 value tables, the r1→r2 mapping note and the §6 token block. |
| No unsupported visual PASS | PASS | No visual PASS comes from wireframes: every verdict rests on rendered lab captures (r1 layout evidence) or 07 app captures with r2 tokens (`design/evidence/07/PG-WS-1/`). |

**Open items for 06–07:** r2 rebrand applied and verified by 07 PG-WS-1; r3 workspace shell and r4 page transition applied and verified (PG-WS-1 82/82 at r4; all 13 suites + `enter-motion` green); r5 sidebar rail motion READY (affected 05 re-audit r10 at `f2fb06f`) and applied (PG-WS-1 85/85 at r5); r6 AvatarApp kit parity READY (affected 05 re-audit r11 at `8a0232e` + r12 at `025e3cc`) and applied with the pill radius token (`--radius-pill: 999px`); FIX-L/FIX-L2 page transition, FIX-S workspace shell, FIX-T label clipping, FIX-R rail motion, FIX-A AvatarApp kit parity (r6) and FIX-C cn text-token merge fix are applied and verified (PG-WS-1 87/87, 28 captures; all 13 PG suites + `enter-motion` 14/14 green); S14 final pass evidence is ready in `design/evidence/07/final/` (78/78 checks, 7/7 UF replay, 52/52 viewport matrix, 03F + §9 re-verified) signed off by the owner (2027-01-02: "oke gas lulus") and merged into `main` and pushed to origin/main (`eadbfea`; tag `v1.0.0`); DS v1.1.0 candidates in §8.4 stay deferred (DS v1.0.0 frozen).
