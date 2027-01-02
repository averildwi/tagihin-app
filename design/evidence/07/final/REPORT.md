# S14 final pass + release candidate — 07 final report

- **Scope:** final pass and release candidate for `tagihin-app` (code-first · standard · first PG `PG-WS-1`). Branch `feat/p0-final-pass`, stacked on `fix/cn-text-tokens` `e22d4c4` (chain: `feat/screen-security` → `fix/loading-double-enter` → `feat/app-shell-navigation` → `feat/avatar-kit` → `fix/cn-text-tokens` → `feat/p0-final-pass`; local only, nothing pushed).
- **Date:** 2027-01-02. **Changes in S14:** dead legacy files removed (`src/components/ui.tsx`, `data-state.tsx`, `AgentCheckButton.tsx`, `list-pagination.tsx` — zero remaining imports), `README.md` rewritten (env/config, local backend start, demo notes, 07 rerun pattern, deployment), final evidence added, docs updated. **No new features, no DESIGN/token/API/flow/dependency changes.**
- **Final verification:** `node design/evidence/07/final/verify.mjs` → **78/78 checks PASS**, **7/7 UF flows**, **52/52 viewport matrix cells**, 0 failures, 0 console/page errors, 14 final captures (`report.json` in this folder). All 13 PG suites + `enter-motion` were re-run on the same final build with regenerated artifacts: **all green** (table below).
- **Fixture / build:** shared synthetic fixture `design/evidence/07/PG-WS-1/fixture.mjs` on `:3998` (not shipped); app built with `npm run build` (after legacy removal) and served by `next start -p 3002` with `NEST_API_URL=http://127.0.0.1:3998` and `APP_ORIGIN=http://127.0.0.1:3002`.
- **Rerun:** start the fixture, start the final build on `:3002` with the env above, then run `node design/evidence/07/final/verify.mjs` (and any `design/evidence/07/<PG>/verify.mjs`).

## Gates (final candidate)

| Gate | Result |
|---|---|
| `npx eslint .` | 0 errors, 1 pre-existing warning (`docs/prompts/frontend/showcase/scripts/verify.mjs:27` unused `fileURLToPath`) |
| `npx tsc --noEmit` | PASS |
| `npm run test` | PASS — 20 files, **218 tests** |
| `npm run build` | PASS |
| Secrets / tokens in logs | No real secrets tracked; `.env` ignored, only `.env.example` tracked; synthetic fixture tokens (`fixture-token-*`) exist only in fixture/evidence text; no Bearer/JWT/Xendit/API keys in tracked files |

## Final 07 suites (same build, regenerated artifacts)

| Suite | Checks | Captures | Console errors | Report |
|---|---|---|---|---|
| PG-WS-1 Dashboard (`lab`) | 87/87 | 28 | 0 | `../PG-WS-1/REPORT.md` |
| PG-AUTH-1 Login (`lab`) | 55/55 | 16 | 0 | `../PG-AUTH-1/REPORT.md` |
| PG-WS-6 Invoice privat (`lab`) | 71/71 | 32 | 0 | `../PG-WS-6/REPORT.md` |
| PG-WS-8 Tinjau proposal (`lab`) | 66/66 | 25 | 0 | `../PG-WS-8/REPORT.md` |
| PG-PUB-1 Invoice publik (`lab`) | 64/64 | 23 | 0 | `../PG-PUB-1/REPORT.md` |
| PG-WS-2 Clients (`pattern`) | 115/115 | 31 | 0 | `../PG-WS-2/REPORT.md` |
| PG-WS-3 Projects (`pattern`) | 132/132 | 41 | 0 | `../PG-WS-3/REPORT.md` |
| PG-WS-4 Project & milestones (`pattern`) | 114/114 | 29 | 0 | `../PG-WS-4/REPORT.md` |
| PG-WS-5 Invoices (`pattern`) | 144/144 | 44 | 0 | `../PG-WS-5/REPORT.md` |
| PG-WS-7 Proposals (`pattern`) | 121/121 | 29 | 0 | `../PG-WS-7/REPORT.md` |
| PG-WS-9 Payments (`pattern`) | 125/125 | 28 | 0 | `../PG-WS-9/REPORT.md` |
| PG-WS-10 Audit (`pattern`) | 110/110 | 27 | 0 | `../PG-WS-10/REPORT.md` |
| PG-WS-11 Security (`pattern`) | 112/112 | 26 | 0 | `../PG-WS-11/REPORT.md` |
| `enter-motion` (DESIGN r4) | 14/14 | — | 0 | `../enter-motion/REPORT.md` |
| **final-pass (this folder)** | **78/78** | **14** | **0** | `report.json` |

All 14 `report.json` files were checked: `passed === total`, `failuresCount === 0`, `consoleErrors === 0`.

## 03F final pass per PG

Each PG report carries the full H/N/C/T/K table, states/interactions/keyboard/reduced-motion notes and final captures in its folder (360×640, 768×1024, 1024×768, 1280×800).

| PG | Reference | H | N | C (min text contrast) | T (min font) | K | Result |
|---|---|---|---|---|---|---|---|
| PG-WS-1 | lab B (`design/lab/03a/index.html?v=b`) | PASS | PASS | PASS (6.15:1) | PASS (12 px) | PASS | PASS |
| PG-AUTH-1 | lab auth | PASS | PASS | PASS (6.29:1) | PASS (12.5 px) | PASS | PASS |
| PG-WS-6 | lab invoice | PASS | PASS | PASS (6.15:1) | PASS (12 px) | PASS | PASS |
| PG-WS-8 | lab proposal | PASS | PASS | PASS (5.99:1) | PASS (12 px) | PASS | PASS |
| PG-PUB-1 | lab public invoice | PASS | PASS | PASS (6.29:1) | PASS (12.5 px) | PASS | PASS |
| PG-WS-2 | pattern C+D + DESIGN 7–8 | PASS | PASS | PASS (6.15:1) | PASS (12 px) | PASS | PASS |
| PG-WS-3 | pattern C+D + DESIGN 7–8 | PASS | PASS | PASS (6.15:1) | PASS (12 px) | PASS | PASS |
| PG-WS-4 | pattern C+D + DESIGN 7–8 | PASS | PASS | PASS (5.67:1) | PASS (12 px) | PASS | PASS |
| PG-WS-5 | pattern C+D + DESIGN 7–8 | PASS | PASS | PASS (6.15:1) | PASS (12 px) | PASS | PASS |
| PG-WS-7 | pattern C+D + DESIGN 7–8 | PASS | PASS | PASS (6.15:1) | PASS (12 px) | PASS | PASS |
| PG-WS-9 | pattern C+D + DESIGN 7–8 | PASS | PASS | PASS (6.15:1) | PASS (12 px) | PASS | PASS |
| PG-WS-10 | pattern C+D + DESIGN 7–8 | PASS | PASS | PASS (6.15:1) | PASS (12 px) | PASS | PASS |
| PG-WS-11 | pattern C+D + DESIGN 7–8 | PASS | PASS | PASS (6.15:1) | PASS (12 px) | PASS | PASS |

## 7 UF replay (final, running app)

`final/verify.mjs` replays each flow end-to-end on the final build through the real UI (synthetic fixture), including denial, recovery and a device state; exhaustive per-step states remain in the PG suites referenced below.

| UF | Priority | Expected (UX §2) | Actual / evidence | Result |
|---|---|---|---|---|
| `UF-FREELANCER-1` | supporting | Sign in, change password, sign out | Wrong credentials → neutral copy "Tidak bisa masuk. Periksa email dan kata sandi." on `/login` (`uf.freelancer1.denial`); valid login → Dashboard (`signin`); `/settings/security` wrong current → field error "Kata sandi saat ini tidak sesuai." (`wrongCurrent`), then success "Kata sandi diperbarui. Sesi lama tidak berlaku lagi." with cleared inputs (`changePassword`, capture `final_uf1_security_password_changed_1280x800.png`); local sidebar logout → `/login` (`signout`); deep link `/payments` → `/login?returnTo=/payments` resumes `/payments` after sign-in (`returnTo`). PG-AUTH-1 + PG-WS-11 cover all 401/403/429/5xx/unknown states and logout-all. | **PASS** (6/6) |
| `UF-FREELANCER-2` | primary | Track income and run an agent check | Dashboard totals panel + 5 queue rows + 3 preview rows (`dashboard`); queue filter `kind=REVIEW_PROPOSAL` → 1 row, "Hapus filter" restores 5 (`filter`); "Jalankan cek agent" → "Cek selesai. 2 proposal dibuat, 1 saran basi dibuang." with trace and advisory link (`agentCheck`, capture `final_uf2_dashboard_check_result_1280x800.png`); "Lihat saran agent" → `/proposals?status=ADVISORY` 5 "Saran" rows (`advisoryList`); 360×640 mobile sheet opens (288 px, 8 destinations, no overflow), Escape closes with focus back (`mobileSheet`, capture `final_uf2_mobile_sheet_360x640.png`). PG-WS-1 covers 503/uncertain/429/partial/empty. | **PASS** (5/5) |
| `UF-FREELANCER-3` | secondary | Set up a client and reach an invoice that can be shared | `/clients` inline add "Klien Final Pass" → notice "Client ditambahkan." + row (`client`); `/projects` create "Studio Averil" project "Aplikasi final pass" with milestone "DP 50%" → navigates to `/projects/c0ffee00-…-000000000901` showing the new project and milestone (`project`, capture `final_uf3_project_detail_1280x800.png`); `/invoices` "Buat invoice" (client, Rp 1.500.000, due 2027-01-20) → `/invoices/manage/1a2b3c4d-…-000000000901`, `INV-2027-101`, public share URL visible + "Salin link publik" (`invoice`, capture `final_uf3_invoice_created_1280x800.png`). PG-WS-2/3/4/5/6 cover 400/403/404/409/429/ambiguous/empty/no-clients states. | **PASS** (3/3) |
| `UF-FREELANCER-4` | critical | Review an agent recommendation or settle detected payment | `/proposals/aaaa…` shows reason/facts/history and decision controls (`review`); revise due to `2027-01-12` saves version 2 and re-enables approval (`revise`); approve via dialog "Setujui versi 2?" → outcome banner "Email diterima penyedia untuk dikirim", "Buka invoice" → `/invoices/manage/1111…`, no pending decision buttons (`approve`, capture `final_uf4_proposal_approved_1280x800.png`). PG-WS-8 covers stale/400/409/skip/advisory/settlement/recovery; PG-WS-7 covers list filters. | **PASS** (3/3) |
| `UF-FREELANCER-5` | critical | Record a checked transfer, note a promise, or inspect reconciliation | Open invoice `INV-2026-018` shows promise + transfer forms, empty payments, due 5 Jan 2027 (`open`); promise `2027-01-10` → "Janji pembayaran tercatat. Jatuh tempo invoice tidak berubah.", due and badge "Belum dibayar" unchanged (`promise`, capture `final_uf5_promise_saved_1280x800.png`); manual transfer Rp 1.800.000 / 2026-12-31T10:05 / BANK-DEMO-01 → "Transfer tercatat. Invoice lunas.", badge "Lunas", forms gone, "Transfer manual" in payment history (`transfer`, capture `final_uf5_invoice_paid_1280x800.png`). PG-WS-6 covers field/server errors, conflict/429/unknown/reconciliation/promise validation. | **PASS** (3/3) |
| `UF-FREELANCER-6` | secondary | Inspect what the agent proposed and what happened | `/audit` shows 20 page-1 rows, proposal links, email accepted and rejected outcomes (`audit`, capture `final_uf6_audit_history_1280x800.png`); row "Buka proposal" → `/proposals/aaaa…` "Tinjau proposal" with `#proposal-history` (`proposalFromAudit`). PG-WS-10 + PG-WS-8 cover all email outcomes, context filter, empty/error/loading. | **PASS** (2/2) |
| `UF-PUBLIC-1` | primary | Open an invoice and view sandbox payment instructions | Public `/invoices/7Qm2…` renders without workspace chrome, sandbox note, only "Tampilkan QRIS uji coba" (`open`); QR SVG + "QRIS uji coba / Berlaku sampai" note + "Perbarui status" (`qr`, capture `final_uf_public_qr_1280x800.png`); refresh → "Status diperbarui. Pembayaran belum diterima.", QR removed, button restored (`refresh`); invalid token → "Tautan invoice tidak ditemukan" 404 without workspace chrome (`unknown404`). PG-PUB-1 covers QR 400/429/503/expiry/review/paid/404 identical states. | **PASS** (4/4) |

## Viewport matrix — 13 PG × 4 viewports

`final/verify.mjs` renders every PG at 360×640, 768×1024, 1024×768 and 1280×800 on the final build: **52/52 cells PASS** (exactly one `main h1`, `overflowX ≤ 0`, 0 targets under 44 px, minimum font ≥ 12 px, 0 text under 12 px, 0 console errors). Full geometry (contrast, nested cards, one primary, fold checks, 44×44) is in each PG suite: every PG passed `geometry.<viewport>.*` checks (see `../<PG>/report.json`).

| PG | 360×640 | 768×1024 | 1024×768 | 1280×800 |
|---|---|---|---|---|
| PG-WS-1 `/` | PASS | PASS | PASS | PASS |
| PG-AUTH-1 `/login` | PASS | PASS | PASS | PASS |
| PG-WS-6 `/invoices/manage/…` | PASS | PASS | PASS | PASS |
| PG-WS-8 `/proposals/…` | PASS | PASS | PASS | PASS |
| PG-PUB-1 `/invoices/[token]` | PASS | PASS | PASS | PASS |
| PG-WS-2 `/clients` | PASS | PASS | PASS | PASS |
| PG-WS-3 `/projects` | PASS | PASS | PASS | PASS |
| PG-WS-4 `/projects/…` | PASS | PASS | PASS | PASS |
| PG-WS-5 `/invoices` | PASS | PASS | PASS | PASS |
| PG-WS-7 `/proposals` | PASS | PASS | PASS | PASS |
| PG-WS-9 `/payments` | PASS | PASS | PASS | PASS |
| PG-WS-10 `/audit` | PASS | PASS | PASS | PASS |
| PG-WS-11 `/settings/security` | PASS | PASS | PASS | PASS |

Final captures: `final_dashboard_1280x800.png`, `final_dashboard_360x640.png`, `final_auth_1280x800.png`, `final_public_1280x800.png`, plus one capture per UF (see table above).

## UX STATE lines exercised

All 13 `STATE : loading` lines in `docs/UX.md` §3 are exercised by the loading checks of the matching PG suite and re-observed in the final matrix; the non-loading states in each page's STATE block (empty, error, forbidden, submitting, outcomes, partial, unknown, expired, etc.) are exercised in the same suite and listed in each `../<PG>/REPORT.md` "States and interactions exercised" section.

| UX line | PG | Loading evidence | Other states evidence |
|---|---|---|---|
| L224 | PG-WS-1 | `state.loading` (`main [aria-busy]` skeleton, live status) | empty/partial/error all/preview error/503/uncertain/429/forbidden/invalid filter/submitting/result in `PG-WS-1/REPORT.md` |
| L256 | PG-AUTH-1 | `state.submitting` (no page read on entry) | invalid, disabled, 429, 500, network, expired notice, returnTo in `PG-AUTH-1/REPORT.md` |
| L294 | PG-WS-2 | `state.loading` (form disabled) | empty, form open/closed, 400 fields, 403/429/ambiguous, search/miss, empty created, 401 in `PG-WS-2/REPORT.md` |
| L340 | PG-WS-3 | `state.loading` (form disabled until clients load) | empty/no clients/filtered empty, builder 50, 400 fields, 403/404/429/ambiguous, 401 in `PG-WS-3/REPORT.md` |
| L401 | PG-WS-4 | `state.loading` (no action) | confirm/ready/invoiced rows, 400/409/403/404/429/ambiguous, read error/forbidden/not-found/empty in `PG-WS-4/REPORT.md` |
| L450 | PG-WS-5 | `state.loading` (form disabled until clients load) | empty/no clients/filtered empty/invalid range/filter 400/out-of-range, create 400/403/404/429/500/network/ambiguous, 401 in `PG-WS-5/REPORT.md` |
| L531 | PG-WS-6 | `state.loading` (skeletons) | open/review/review-none/paid, copy + fallback, promise validation/saved/400, transfer fields/success/mismatch/conflict/unknown/429, settlement recheck, reconciliation, read error/forbidden/not-found, 401 in `PG-WS-6/REPORT.md` |
| L591 | PG-WS-7 | `state.loading` (filter positions kept) | empty/filtered empty/no context/combined context, invalid filter, 400, out-of-range, read error/network/429/forbidden, 401 in `PG-WS-7/REPORT.md` |
| L639 | PG-WS-8 | `state.loading` (no action) | pending/filled/advisory/outcome/stale/approve/skip/settlement/revise/400/409/429/ambiguous/read error/forbidden/not-found, 401 in `PG-WS-8/REPORT.md` |
| L682 | PG-WS-9 | `state.loading` (filter positions kept) | empty/filtered empty/context/combined, invalid filter, 400, out-of-range, read error/network/429/forbidden, 401 in `PG-WS-9/REPORT.md` |
| L716 | PG-WS-10 | `state.loading` (context notice stays) | filled, page 2, context, context empty, limit, invalid filter, 400, out-of-range, read error/network/429/forbidden, 401 in `PG-WS-10/REPORT.md` |
| L748 | PG-PUB-1 | `state.loading` (skeleton) | open/preparing/qr/refreshed/expired/400/429/503/network/review/paid/unavailable, unknown + malformed token identical 404 in `PG-PUB-1/REPORT.md` |
| L800 | PG-WS-11 | `state.loading` (skeleton) | password local/server errors, submitting, success, 429, 5xx/network/protocol uncertain + reload, logout-all dialog/uncertain/429/403/401, local logout error, read error/401, 403 in `PG-WS-11/REPORT.md` |

## DESIGN §9 negative rules re-verified against the final app

| Rule(s) | Check | Evidence | Result |
|---|---|---|---|
| 1 raw colours | No raw hex/rgb/hsl/oklch outside `globals.css` | static scan of `src/**/*.{ts,tsx}` excluding specs: 0 hits; `src/app/globals.spec.ts` raw-colour scan passes | PASS |
| 2 syntax / inline colour | No `bg-[--x]`, no inline colour style | scans: 0 hits | PASS |
| 3 legacy primitives | No `@/components/ui` imports / `buttonClass` / `inputClass` / `secondaryButtonClass` | legacy files removed (`ui.tsx`, `data-state.tsx`, `AgentCheckButton.tsx`, `list-pagination.tsx`); 0 remaining imports (the only `list-pagination` import is the live `src/components/tagihin/list-pagination.tsx`); scan `buttonClass` etc.: 0 | PASS |
| 4 brand palette | Single indigo primary, no off-brand palette, no gradients/glass/blobs | dependency scan: no other component library; static scan for gradients/backdrop/blur blobs: 0; token-only colour utility; filled primary count = 1 on every PG geometry (`geometry.*.onePrimary`) | PASS |
| 5 icons | Lucide only, 44×44 labelled icon buttons | `lucide-react` only icon dependency; `UserRound` icon fallback in `AvatarApp`; geometry `targets` checks: 0 small targets on every PG/viewport | PASS |
| 6 fonts / sizes | Plus Jakarta Sans + Geist Mono only, min 12 px, body ≥ 14 px | `next/font` in `layout.tsx`; final matrix min font ≥ 12 px and 0 tiny texts (52/52); `brand.font` check | PASS |
| 7 44 px targets | Every interactive control ≥ 44 px | PG suites `geometry.*.targets` PASS; final matrix 52/52 cells 0 small targets; `shell.avatars`, dialog/keyboard checks | PASS |
| 8 URL-backed lists | `page`, `limit`, filters only; filter resets page | PG-WS-1/2/3/5/7/9/10 filter/pagination checks PASS | PASS |
| 9 failed reads | Every failed read shows error/offline; no empty catch/zero-filled | PG read-error/network/429/partial checks PASS (`state.readError*`, `state.partial*`, `state.error*`); `.catch(() =>` hits are only safe JSON body parses (`LoginForm` ×2, `LogoutButton` ×1) that still branch on `response.ok` | PASS |
| 10 escaping | No `dangerouslySetInnerHTML` | static scan: 0 | PASS |
| 11 one primary | ≤ 1 filled primary, secondary soft/ghost, no outline | every PG `geometry.*.onePrimary`; Button variants only primary/soft/ghost/danger (`primitives.spec.ts`) | PASS |
| 12 nested cards | No card in card | every PG `geometry.*.nestedCards === 0` | PASS |
| 13 pills/outlines | Soft pills (no bordered pills, no double outlines) | badges/chips use `rounded-pill` 999 px + soft tones (FIX-A/r6), no border; `shell.avatars` ring hairline is `after:` overlay only; static grep borders on badges: none | PASS |
| 14 no horizontal scroll | 360 px overflow 0; amounts never wrap/clip; URLs wrap | all PG `geometry.360x640.overflow`, `amounts.fit360`, final matrix overflow ≤0 at 360 (and 768/1024/1280) | PASS |
| 15 no charts/fake metrics | No charts/sparklines/fake counts | dependency scan: no chart libs; static scan `recharts|chart.js|d3|sparkline|<canvas`: 0; data only from API / synthetic fixture | PASS |
| 16 alignment | No centred body paragraphs outside auth/public/empty/404 | PG reports (layout checks) and capture review | PASS |
| 17 dashboard shortcuts | No shortcut grid | PG-WS-1 `H`/`N` PASS (queue + preview rows only) | PASS |
| 18 list states | skeleton → empty(+CTA) → error(retry) → content; 403/404 distinct; public 404 identical | PG list suites states sections + `PG-PUB-1` unknown/malformed 404 checks (`uf.public1.unknown404`) | PASS |
| 19 metadata tones | 12–13 px `ink-muted` or tone-on-soft; never `ink-muted` on `surface-muted-2` | contrast checks in every PG suite (min 5.67:1 ≥ 4.5:1); `AvatarApp` uses `ink-secondary` on `surface-muted-2` (11.87:1); `typography.badge` 12/600 | PASS |
| 20 headings | ≤ 3 heading sizes, one h1, caps only on 12 px mono micro-labels | every PG `oneH1`; final matrix h1 = 1 in 52/52; `brand`/labels checks | PASS |
| 21 no full-screen spinner | Layout-matched skeletons; in-place spinners only | `state.loading` checks + `enter-motion` (skeleton pulse starts at 1); `state.submitting` spinner checks | PASS |
| 22 no dead controls | Every control reaches destination/action | UF replay 7/7 (final) + PG interaction checks (filter, pagination, dialogs, copy, forms, links) | PASS |
| 23 single-flight writes | `aria-busy`/`aria-disabled`, labels, ambiguous copy + reread | PG-WS-2/3/4/5/6/8/11 submitting/ambiguous checks PASS (`state.createSingleFlight`, `state.createSubmitting`, `state.approving`, `state.logoutPending`, etc.) | PASS |
| 24 no browser dialogs | No `alert()`/`confirm()`/`prompt()`; Dialog + live regions | static scan: only local `confirm()` helper in `confirm-dialog.tsx`; PG dialog/alert checks PASS | PASS |
| 25 motion | Reduced motion + only scoped width exception | `reducedMotion.*` checks in PG-WS-1/6/8/11/PUB-1/enter-motion PASS; `shell.rail.motion` only `sidebar-container` + `sidebar-gap` width; no other layout transitions (`shell.spec.ts` lock) | PASS |
| 26 focus | Visible focus ring, dialog trap/Esc/return focus | PG keyboard checks (`keyboard.mobileFocusTrap`, `keyboard.mobileEscape`, dialog focus/escape, skip link, `keyboard.*` outline checks) PASS | PASS |
| 27 copy claims | No false email/session/Lunas/QR claims | PG-WS-8/11/6/PUB-1 copy checks PASS (email "Email diterima penyedia untuk dikirim", session uncertainty, "Lunas" only after recorded payment, no forms/QR in review/paid) | PASS |

## Final static audit (greps)

| Check | Result |
|---|---|
| Raw colours outside `globals.css` (non-spec `src`) | **0** |
| Legacy imports (`@/components/ui`, `data-state`, `AgentCheckButton`, `list-pagination` root) | **0** (4 dead files removed) |
| `any` in non-spec `src` | **0** |
| `.catch(() =>` | **3** — `LoginForm.tsx:62,105` and `LogoutButton.tsx:67`; safe JSON parsing / cleanup only, errors still handled (`response.ok` branches) |
| `bg-[--x]` | **0** |
| Inline `style={{ color/background }}` | **0** |
| `dangerouslySetInnerHTML` | **0** |
| `window.alert/confirm/prompt` | **0** (only local `confirm()` helper in ConfirmDialog) |
| Gradients / glass / decorative blur | **0** |
| Non-Lucide icon libraries / chart libraries | **0** (deps: `lucide-react`, `qrcode`, `radix-ui`, `clsx`, `tailwind-merge`, `class-variance-authority`) |
| `"use client"` modules | **41** (see per-route islands below); all route `page.tsx` remain server components |

Per-route client islands (transitive, including layouts):

| Route | Client modules | Islands |
|---|---|---|
| `/` PG-WS-1 | 14 | shell (AppShell/Sidebar/Header/Breadcrumb primitives, AvatarApp, FitAmount, SelectApp, workspace-navigation, LogoutButton), AgentCheckButton, QueueFilter |
| `/login` PG-AUTH-1 | 1 | LoginForm |
| `/invoices/manage/[invoiceId]` PG-WS-6 | 16 | shell + invoice activity, payment promise form, record transfer form, settlement recheck button, share link button |
| `/proposals/[proposalId]` PG-WS-8 | 16 | shell + ProposalActions, ProposalDecisionPanel, ProposalReviewForm, SkipButton, ConfirmDialog, DialogApp |
| `/invoices/[token]` PG-PUB-1 | 2 | PublicInvoiceQr, FitAmount |
| `/clients` PG-WS-2 | 13 | shell + ClientsScreen, ClientCreateForm, ClientSearch |
| `/projects` PG-WS-3 | 14 | shell + ProjectsScreen, ProjectCreateForm, ProjectFilter (+ SelectApp) |
| `/projects/[projectId]` PG-WS-4 | 11 | shell + MilestoneActions |
| `/invoices` PG-WS-5 | 14 | shell + InvoicesScreen, InvoiceCreateForm, InvoiceFilter (+ SelectApp) |
| `/proposals` PG-WS-7 | 12 | shell + ProposalFilter (+ SelectApp) |
| `/payments` PG-WS-9 | 12 | shell + PaymentFilter (+ SelectApp) |
| `/audit` PG-WS-10 | 10 | shell |
| `/settings/security` PG-WS-11 | 13 | shell + SecurityForm, ConfirmDialog, DialogApp |

## Legacy cleanup (S14)

Removed dead files (no imports anywhere; verified before removal and by `tsc`/`vitest`/`build`/all suites after):

- `src/components/ui.tsx` (legacy primitives re-exporting `data-state`)
- `src/components/data-state.tsx` (legacy state views)
- `src/components/AgentCheckButton.tsx` (legacy button; live replacement is `src/components/agent-check-button.tsx`)
- `src/components/list-pagination.tsx` (legacy root pagination; live replacement is `src/components/tagihin/list-pagination.tsx`)

Note: the four legacy bridge tokens in `DESIGN §6` (`--font-weight-control`, `--radius-indicator`, `--container-paper`, `--container-sign-in`) remain documented and locked by `globals.spec.ts` but now have **zero usages** in `src/`. Retiring them needs a DESIGN token-block amendment + affected 05 re-audit; left for a follow-up (recommended r7 cleanup or DS v1.1.0), not changed in S14.

## Release candidate notes & open items

- **Included since S13:** FIX-L / FIX-L2 / FIX-P page entrance + skeleton pulse; FIX-S kit shell; FIX-T label clipping; FIX-R sidebar rail motion (DESIGN r5); FIX-A AvatarApp kit parity + `--radius-pill` token (DESIGN r6); FIX-C `cn` text-token merge config; S14 legacy cleanup + README + final evidence.
- **E1 Playwright smoke (`@playwright/test`):** deferred — dependency install + browser download were not explicitly approved, so `package.json` is unchanged and E1 stays `todo` in the plan. All 07 replay automation currently runs through the external Playwright require path used by the evidence scripts.
- **Release / deploy gates (owner/ops):** align production `APP_ORIGIN` with backend `FRONTEND_URL` and `PUBLIC_APP_URL`; configure trusted ingress + `TRUST_PROXY_HOPS`; verify Xendit test-account QR/callback with the real backend; confirm production hosting origin.
- **Merge/tag:** owner signed off 2027-01-02 ("oke gas lulus"); `feat/p0-final-pass` merged into local `main` by fast-forward (`9cb1d65` + sign-off docs commit `eadbfea`). With explicit owner permission ("oke boleh aku izinin", 2027-01-02) `main` was pushed to origin/main (`eadbfea`) and annotated tag `v1.0.0` created/pushed on `eadbfea`. Hosting deploy + production gates remain ops/owner actions.
- **Branch hygiene:** remote heads at review time were `origin/main` (`80a2a5c`) and `origin/wildan-tagihin` (`18d2495`); all work is stacked on `main` only — `wildan-tagihin` was not fetched, merged or touched.
- **Kit feedback (DS v1.1.0 candidates from this pass):** add `--radius-pill` to the token block (was missing, leaving `rounded-pill` at 0 px); register custom `text-*` roles in the app `cn` helper (tailwind-merge drops custom size/color tokens otherwise); export the updated `AvatarApp` API (status aria-labels localized, xs 12 px floor); keep the Tooltip trigger mounted across sidebar rail transitions; include the portaled rail error-notice pattern.

## Owner sign-off

Status: **signed off by the owner (2027-01-02: "oke gas lulus, siap rilis ya?") and released to origin/main (`eadbfea`) with tag `v1.0.0` pushed on 2027-01-02 (explicit permission: "oke boleh aku izinin"). Hosting deploy + production gates remain ops/owner actions.**
