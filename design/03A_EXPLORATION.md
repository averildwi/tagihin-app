# 03A — Dashboard exploration (code-first)

**Status: direction B — Meja Kerja selected by the owner (2026-12-31: "aku pilih B") and matching labs approved ("gas lanjut"); 05-audit corrections applied 2026-12-31.** Matching `lab` previews for the other 4 core PGs are in `design/lab/03a/b-pages.html` (`design/03A_B_LABS.md`); DESIGN is written after those previews are approved. The A/B/C comparison below stays as the 03A decision record; A and C are rejected experiments.

- Mode `code-first` · tier `standard` · first PG `PG-WS-1` Dashboard (UX [A]).
- Inputs: `docs/FE_BRIEF.md` (commit `f97f9f5`), approved `docs/UX.md` (`f37d65c`), proposed tokens below.
- No production code, routes or backend calls were touched; the lab is a static, isolated preview with fake data.

## How to review

1. Open `design/lab/03a/index.html` in a browser (or run `node design/lab/03a/serve.mjs` and open the printed `LAB_URL_INDEX`). It opens on direction **B** by default; a switcher at the bottom flips **A · Buku Besar**, **B · Meja Kerja**, **C · Konsol Tagih**; `?v=a|b|c&chrome=0` gives a clean capture without the switcher.
2. Everything is clickable in all three directions: **Jalankan cek agent** (750 ms pending → result + trace), **Jenis** filter → **Terapkan** / **Hapus filter**, numbered pagination (5 queue rows, 3 per page), **Buka / Tinjau / Lihat saran agent / Lihat semua proposal / nav items** → placeholder target with **Kembali ke Dashboard**, mobile **Menu** disclosure, and the skip link (**Tab** once → “Lewati ke konten”).
3. Fake data is identical in A/B/C: workspace “Studio Averil” · demo@tagihin.test; totals Tercatat Rp 18.400.000 · Menunggu tinjauan pembayaran Rp 1.800.000 · Belum dibayar Rp 5.200.000 · Siap ditagih Rp 2.400.000 · Belum siap ditagih Rp 4.800.000; 5 queue rows (REVIEW_PAYMENT, BILL_MILESTONE, REVIEW_PROPOSAL, RECONCILE_PAYMENT, BILL_MILESTONE); 3 pending proposals; check result “2 proposal dibuat, 1 saran basi dibuang” with `read_invoice_context 412 ms OK 6 record` and `read_project_milestones 388 ms OK 4 record`.
4. Evidence: `design/evidence/03a/` — 30 PNG (4 viewports full-page for each direction, 360/1280 fold, after-check, filtered, placeholder, mobile menu), `verify-report.json`, `typography.json`, `contrast.json`.

## The three directions

All three keep the same `PRIORITAS` (`fokus` = Ringkasan nominal; `sekunder` = Antrean tindakan + Proposal menunggu; `tersier` = check action/trace, filter, pagination, shell chrome), the same role, content, primary action and return path. They differ in composition, focus treatment, type, material and motion — not palette swaps.

### A — Buku Besar (editorial ledger)

- **Idea:** a studio’s printed ledger: paper-white surface on a faint canvas, hairlines instead of boxes, typography doing the hierarchy.
- **Layout:** 248 px labeled sidebar (teal rail marker at the active item), 56 px top bar with mono breadcrumb, content max 1120 px. Header, then the **five-total ledger strip** (five columns; `Tercatat` 34 px with a teal square tick, the other four 21 px; top rule in ink, hairline dividers). Below at ≥1180 px: queue (1.55fr) + proposals (1fr).
- **Focus treatment:** one hairline-bounded strip with type-scale contrast; no card around the totals.
- **Type:** Geist display 32/640, section 16.5/620, body 14–15; Geist Mono 12–13 for labels, dates, amounts, trace. Tabular numerals.
- **Shape/material:** 6 px controls, 0 px strips, 1 px hairlines `#E4E4E7`, no shadows; near-black primary `#171717`; teal `#007B70` only as the single accent (active rail, recorded tick, one kind label). Kind labels are mono uppercase with a 6 px square dot — no bordered pills.
- **Motion:** 280 ms page settle (opacity + 6 px rise), 120 ms hover, press scale .985, result strip rises in 240 ms; reduced motion removes movement (spinner keeps spinning).
- **Signature:** ledger strip + square-dot mono status labels.

### B — Meja Kerja (soft bento workbench)

- **Idea:** a tidy, friendly desk for a solo freelancer; warm canvas `#F6F6F3`, white rounded surfaces, fills instead of strokes.
- **Layout:** 256 px sidebar with “T” mark and a teal-soft pill on the active item, 64 px top bar with workspace chip, content max 1160 px. Header, then **Ringkasan nominal** as one full-width white money panel (`Tercatat` 44 px at left with a teal dot; four other totals in a 2×2 grid at right behind a hairline; no nested tiles). Below: queue as **standalone white row cards** (16 px radius, 12 px gaps) and proposals as a white card with hairline rows.
- **Focus treatment:** elevation + soft surface contrast (white panel on warm canvas) with a large 44 px key figure.
- **Type:** Geist 30/650 heading, 16.5/640 section, 14.5 body, 12–13 labels; teal-soft `v1` chips and mono trace chips.
- **Shape/material:** 20 px money panel, 18 px cards, 16 px row cards, 12 px controls; decorative ring via shadow; teal primary `#00695F` (white text 6.59:1) with a soft teal shadow; active nav `#0B5D54` on `#E6F4F1`.
- **Motion:** 400 ms `cubic-bezier(.2,.8,.2,1)` page rise; primary button hover lifts −1 px and shadows grow; press scale .985; result banner fades in; hover on row cards deepens the ring.
- **Signature:** soft money panel + white row-card queue (bento rhythm).

### C — Konsol Tagih (operations console)

- **Idea:** a calm control desk: dark command bar, one inverted focus panel, monospaced figures and tight rows.
- **Layout:** **no sidebar** — a 60 px dark top bar `#0B0C0E` with the brand and eight horizontal text nav items (active = white + 2 px teal underline); below 1024 px it collapses to **Menu** + a dropdown panel. Content max 1320 px. Header, then a **dark console panel** with mono uppercase title and a five-column mono strip (`Tercatat` 36 px mono, the other four 21 px mono, dividers at 14 % white). Below: queue card (1.6fr) as table-like hairline rows + proposals card (1fr).
- **Focus treatment:** inverted dark mass and monospaced figures; hierarchy by contrast and mono rhythm.
- **Type:** Geist 25/640 heading, 15.5/620 section, 14–14.5 body; Geist Mono for amounts, labels (uppercase 12 px), metadata and row actions (`BUKA →`, `TINJAU →`); dense 72 px rows.
- **Shape/material:** 4 px radii on controls/rows, 6 px on panel/cards, flat with 1 px `#E4E4E7` rings; primary and filter buttons near-black `#0B0C0E`/soft; teal `#007B70` only as indicator, kind label and underline; dark panel text `#FAFAFA`, labels `#A1A1AA`.
- **Motion:** 200 ms linear page settle (3 px), hover = background only, press translateY(1 px); no elevation or lift.
- **Signature:** dark position strip + mono console rows with square status dots and uppercase mono actions.

## Proposed tokens (per direction, for DESIGN)

| Role | A Buku Besar | B Meja Kerja | C Konsol Tagih |
|---|---|---|---|
| `canvas` | `#FAFAFA` | `#F6F6F3` | `#FAFAFA` |
| `surface` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` |
| `ink` | `#0A0A0A` | `#0A0A0A` | `#0B0C0E` |
| `ink-muted` | `#52525B` | `#52525B` | `#52525B` |
| `border` (line) | `#E4E4E7` | `#ECECE8` | `#E4E4E7` |
| control border | `#71717A` | `#71717A` | `#71717A` |
| `primary` / `primary-fg` | `#171717` / `#FAFAFA` | `#00695F` / `#FFFFFF` | `#0B0C0E` / `#FAFAFA` |
| accent | `#007B70` (teal) | `#E6F4F1` soft / `#0B5D54` ink | `#007B70` (teal) |
| `focus` | `#2458BD` | `#2458BD` | `#2458BD` (dark bar `#93B4FF`) |
| `info` / `success` / `warning` | `#2458BD` / `#11634E` / `#80500C` | `#2458BD` / `#11634E` / `#80500C` | `#2458BD` / `#11634E` / `#80500C` |
| dark surface / text / label | — | — | `#0B0C0E` / `#FAFAFA` / `#A1A1AA` |

Spacing scale for all three: `4, 8, 12, 16, 20, 24, 32, 40, 48` for block gaps and section rhythm; control paddings/insets use the same scale plus optical insets; every interactive target is at least 44 px.

## V1–V5 comparison (03A, Dashboard, 1280×800 and 360×640)

| Dimension | A Buku Besar | B Meja Kerja | C Konsol Tagih |
|---|---|---|---|
| Layout structure | Labeled sidebar; header; hairline ledger strip; two-column text lists (queue + proposals) | Labeled sidebar with pill nav; header; elevated money panel; bento: row-card queue + proposal card | Horizontal top bar (no sidebar); header; full-width dark console panel; dense table-like queue + proposal card |
| How the focus stands out | Type scale inside one hairline-bounded strip; `Tercatat` 34 px vs 21 px; no container | White rounded panel lifted on warm canvas; `Tercatat` 44 px vs 20 px; teal dot | Inverted dark mass against light page; mono `Tercatat` 36 px vs 21 px |
| Typography | Sans display + mono metadata; uppercase square-dot kind labels; tabular figures | Sans throughout, generous scale; soft `v1` chips; sentence-case labels | Mono-dominant labels/amounts/actions; uppercase 12 px labels; dense 72 px rows |
| Shape, material, depth | 6 px controls, flat hairlines, no shadows, near-black action | 12–20 px radii, soft shadow/ring, fills, teal action with tinted shadow | 4–6 px radii, flat rings, dark block, soft/ink actions, no elevation |
| Illustration or motion | None; 280 ms rise, 120 ms hover, press scale .985 | None; 400 ms rise, primary hover lift −1 px, press .985 | None; 200 ms linear rise, bg-only hover, press translateY(1 px) |
| Signature → benefit | Ledger strip → financial precision at a glance | Money panel + row cards → a calmer, friendlier daily workspace | Console strip + mono rows → fast repeated scanning of dense data |

Pairwise results (evidence: `design/evidence/03a/{a,b,c}_1280x800_full.png`, `*_360x640_fold.png`, `verify-report.json`):

- **A / B — 5/5 different:** layout (ledger strip + hairlines vs money panel + bento row cards), focus (type-led strip vs elevated teal-dotted panel), typography (32/34 display & square-dot mono labels vs 30/44 & soft chips), material (flat, no shadow vs 20 px radii, ring/shadow, tinted fills), motion (280 ms / no lift vs 400 ms / lift).
- **A / C — 5/5 different:** layout (sidebar vs top bar, strip vs dark console panel), focus (light type-led vs inverted mono mass), typography (sans display + mono meta vs mono-dominant labels, amounts, actions), material (6 px flat light vs 4 px flat with dark block), motion (rise + scale press vs 200 ms linear + translateY press).
- **B / C — 5/5 different:** layout (sidebar + money panel + bento vs top bar + dark panel + table-like cards), focus (white elevated panel vs dark strip), typography (generous sans vs dense mono), material (rounded, soft tinted, shadows vs sharp, flat rings, dark block), motion (lift + 400 ms vs linear 200 ms, no lift).

V1 PASS · V2 PASS (unique visible decision per direction: A hairline ledger strip + tick; B white money panel + 2×2 metric grid; C dark mono console strip) · V3 PASS (A → precise money overview for freelancers who think in ledgers; B → a calmer daily workspace that lowers billing anxiety; C → control-desk clarity for frequent scanning) · V4 PASS (differences are structural, not palette/radius/ornament swaps) · V5 PASS (same `PRIORITAS`, role, data, primary action and return path; tested in all three).

## 03F evidence — 03A A/B/C Dashboard exploration set (V for the set; H, N, C, T per variant; K/P n/a for this single-screen set)

For the owner-selected code-first `lab` set (Dashboard B + the four matching labs) 03F also requires K; per-ID H/N/C/T/K evidence for the four matching labs is in `design/03A_B_LABS.md` §03F evidence, with geometry QA in `design/evidence/03a-b/geometry-qa.json` and 16 zoom crops. P is N/A in code-first (no 03D prototype).

Common measurements (`verify-report.json`, `typography.json`, `contrast.json`):

- Viewports 360×640, 768×1024, 1024×768, 1280×800: **0 horizontal overflow, 0 duplicate ids, 0 console/page/request errors**, fonts loaded (`Geist`, `Geist Mono`).
- All visible interactive controls ≥ 44 px high (17–18 controls at 360, 25–26 at 1280).
- Amount fit (`data-fit`): all totals inside their containers at every viewport.
- 360×640 fold shows the complete five-total summary in every direction: `typography.json → summaryRect.bottom` = A 564, B 562, C 622 (≤ 640).
- Keyboard: first Tab → “Lewati ke konten”, 44 px, outline `solid 2px rgb(36, 88, 189)`, visible at (10, 10).
- Interactions (all three pass): check pending label/`aria-busy`/`aria-disabled` → result visible + live region + label restored; filter REVIEW_PROPOSAL → 1 row, count 1, “Halaman 1 dari 1”, reset visible; reset → 3 rows, count 5, page 1 of 2; page 2 → 2 rows; row “Buka” → placeholder title/PG, focus on back, back → dashboard + Dashboard active; nav “Klien” → placeholder `PG-WS-2`.
- Mobile menu (360×640): opens (A 304 px drawer, B 308 px drawer, C 360 px dropdown), `aria-expanded` true, Escape closes, no overflow.
- Reduced motion (360×640): result still appears, no overflow.

### H — Hierarchy and focus

| ID | A | B | C |
|---|---|---|---|
| H1 | PASS — first noticed is the ledger strip (`Tercatat` 34 px, top rule) | PASS — white money panel with 44 px `Tercatat` on warm canvas | PASS — dark panel is the only dark mass below the header; 36 px mono key |
| H2 | PASS — two secondary blocks (queue, proposals); check result is transient action feedback in a hairline strip | PASS — two secondary cards; result is a transient teal banner tied to the button | PASS — two secondary cards; result is a transient white console strip |
| H3 | PASS — one filled primary action (“Jalankan cek agent”); “Terapkan” is soft; active page is an underline, not a filled button | PASS — one filled primary (teal “Jalankan cek agent”); “Terapkan” and “Buka” are soft/white; active page is teal-soft | PASS — one filled primary (ink “Jalankan cek agent”); “Terapkan” is soft; active page is soft with ink underline |
| H4 | PASS — 360×640 fold: summary bottom 564 ≤ 640 | PASS — bottom 560 ≤ 640 | PASS — bottom 621 ≤ 640 |
| H5 | PASS — no illustration/mascot on the screen; H4 verified | PASS — same | PASS — same |

### N — Navigation and shortcuts

| ID | A | B | C |
|---|---|---|---|
| N1 | PASS — one entry per destination; “Lihat saran agent” (`/proposals?status=ADVISORY`) and “Lihat semua proposal” (`/proposals`) are different parameters; row actions target distinct records | PASS — same | PASS — same |
| N2 | PASS — no shortcut tile group (0 shortcuts); content lists are not capped | PASS — same | PASS — same |
| N3 | N/A — no multi-column shortcut grid | N/A — same | N/A — same |
| N4 | PASS — primary action “Jalankan cek agent” matches `UF-FREELANCER-2` (primary flow, brief gate) | PASS — same | PASS — same |
| N5 | N/A — web app, no bottom tabs; mobile navigation is a labeled Menu disclosure with `aria-current` | N/A — same | N/A — same |

### C — Color (ratios from `contrast.json`; all pairs PASS)

| ID | A | B | C |
|---|---|---|---|
| C1 | PASS — kind colors map to semantic roles: info `#2458BD`, teal `#007B70`, success `#11634E`, warning `#80500C`; same meaning shares the role across the screen | PASS — same semantic mapping on the card/row surfaces | PASS — same semantic mapping; teal underline/indicator is the only non-status accent |
| C2 | PASS — one dominant action accent (near-black); teal used for active rail/recorded tick/one kind label | PASS — teal is the single action accent (`#00695F`); status dots remain semantic | PASS — near-black action accent; teal only as indicator/kind/underline |
| C3 | PASS — text min 4.95:1 (teal kind on canvas), body 18.97:1, muted 7.41:1; boundaries 4.63–4.83:1; focus 6.28:1 | PASS — text min 6.03:1 (teal kind on tile), button 6.59:1, active nav 6.86:1, chip 14.40:1; boundaries 4.83:1; focus 6.05:1 | PASS — dark panel text 18.75:1, labels 7.64:1, idle nav 13.24:1, teal bar 3.79:1 (non-text indicator), dark focus 9.52:1; boundaries 4.83:1 |

### T — Typography and density

| ID | A | B | C |
|---|---|---|---|
| T1 | PASS — min 12 px (mono labels); body/description 14–15 px (`typography.json`) | PASS — min 12 px; body/description 14–14.5 px | PASS — min 12 px; body/description 14–14.5 px |
| T2 | PASS — dates/amounts/meta in mono 12–13 px, `#52525B` on `#FAFAFA` 7.41:1 (or ink-2 13.6:1 on records) | PASS — meta 12–13 px, muted 7.08:1 on soft, 7.41:1 on canvas; version chip 7.08:1 | PASS — meta mono 12 px muted 7.73:1 on surface; dark-panel labels 7.64:1 |
| T3 | PASS — 2 heading sizes (h1 32, h2 16.5) | PASS — 2 heading sizes (h1 30, h2 16.5) | PASS — 3 heading sizes (h1 25, h2 15.5, mono panel title 12) |
| T4 | PASS — no card inside a card; surfaces are hairlines only | PASS — no card inside a card: money panel has no inner surfaces (plain 2×2 grid behind one hairline); queue rows are standalone cards on the canvas; proposals card has hairline rows only | PASS — no card inside a card; ring-bounded cards with hairline rows |
| T5 | PASS — block gaps on the 4 px scale (28/40/24/16/12/8); insets separate | PASS — block gaps on scale (24/20/16/12/8, grid 20, card padding 24); insets separate | PASS — block gaps on scale (28/24/16/12/8, grid 16); insets separate |

### K / P

K1–K3 and P1–P2: **N/A for 03A** (one screen per direction; no shared masters, prototypes or cross-screen consistency checks yet — 03F's 03A row excludes K and P). K and P apply in 07.

### Correction log (authoring-time fixes during 03F self-review, before the first capture run)

These corrections were made while authoring the lab, before any capture existed; no pre-fix screenshots were saved. The table records each change and the after-fix evidence (05-audit finding 9).

| Fix | Change made | After-fix evidence |
|---|---|---|
| H3 one filled primary | C filter “Terapkan” changed from an ink-filled button to soft; pagination current page changed from filled ink to a soft tint + inset underline in A/C; A primary stays near-black, B teal | screenshots `design/evidence/03a/{a,b,c}_1280x800_full.png`; only “Jalankan cek agent” is filled with a solid background on the Dashboard in each direction (`verify-report.json`) |
| T4 no nested cards | B money panel inner tiles removed (plain 2×2 grid behind one hairline); B queue rows moved out of the card to standalone white row cards | `design/evidence/03a/b_1280x800_full.png`, `b_360x640_full.png` |
| T1 min text 12 px | A brand label 11.5→12, top avatar 10→12; B version chip 11.5→12, top avatar 11→12; C avatar 11→12 | `typography.json → minFont` = 12 px for A, B, C at 360 and 1280 |
| H4 phone fold | C mobile top bar 56 px, main padding 16, panel/head spacing tightened, cell padding 11 px → summary compacted | before 657 → after **622** (`typography.json → summaryRect.bottom` C 360×640); A 564, B 562 |

## Risks and notes (honest)

- **A:** between 1024 and 1279 px the four secondary ledger amounts drop to 17 px and the ledger uses 10 px side insets so five columns fit; the ledger depends on tabular numerals. The two-column body needs ≥1180 px.
- **B:** teal as primary departs from the near-black action of the Lumbung reference; white row cards on the warm canvas rely on ring + soft shadow for definition (low surface-to-canvas contrast) — check in 07 on real displays. The money panel uses a plain 2×2 metric grid (no nested tiles) after the T4 review.
- **C:** two dark masses (top bar + focus panel) and mono-dense rows can feel heavier; eight horizontal nav items fit from 1024 px up but need the Menu panel below that; uppercase mono actions are a deliberate console voice.
- All three: only default state is framed here. Loading, empty, error, partial and submitting variants are specified in UX [C] and will be built and verified in 07. Motion is implemented only in the lab; production must reuse tokens rather than raw hex values. The lab itself is not production code and will not ship (it lives outside `src/`).
- The `check agent` trace uses `6 record` / `4 record` to stay in Indonesian copy.

## Builder's note (not a decision)

- **A** is the calmest and closest to the reference’s near-black/neutral language while removing the bordered/pill clutter the owner dislikes; lowest styling risk.
- **B** has the strongest product identity and warmth; best if the workspace should feel friendlier than a ledger.
- **C** is the most distinctive and densest; best if scanning speed and an “ops console” character matter more than warmth.

The owner chooses one direction or a mix. A mix is rendered and re-tested against 03F before 03B/DESIGN; it is not a fourth competitor.

## Stop condition

Waiting for owner selection: **A**, **B**, **C**, or a named mix. After selection (code-first): write `docs/DESIGN.md` (11 sections) from the chosen direction and record `lab` references for the 5 core PGs; 04 (`FE_DECISIONS.md`, `FE_CONTRACT.md`) can run in parallel. This exploration changes no UX, role, action or endpoint.
