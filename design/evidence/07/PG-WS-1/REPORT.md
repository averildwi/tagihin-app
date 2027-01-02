# PG-WS-1 Dashboard — 07 review report

- **PG:** PG-WS-1 Dashboard (`/`), core `lab` page. **Branch:** `feat/app-shell-navigation` (stacked on `fix/loading-double-enter` `26f8fc0` → `feat/screen-security` `dfc0c1f`; local only).
- **Reference:** approved direction B lab `design/lab/03a/index.html?v=b` (r1 layout/hierarchy evidence) + **DESIGN r2 brand rebrand** (owner-approved 2026-12-31; affected 05 re-audit r7 READY at `6fa13bd`): indigo `#4F46E5` primary, navy `#0F172A` ink, muted `#475569`, canvas `#F8FAFC`, Plus Jakarta Sans + Geist Mono, redrawn SVG logo (indigo top bar + navy stem) + **DESIGN r3 workspace shell** (owner-approved 2027-01-02 "lanjut shell"; affected 05 re-audit r8 READY at `4727e19`): DS kit `SidebarApp` + `HeaderApp` + `BreadcrumbApp` shell, sticky 56 px header/breadcrumb, 256/48 px collapsible sidebar, 288 px mobile sheet.
- **Verification:** `node design/evidence/07/PG-WS-1/verify.mjs` → **82/82 checks PASS**, 0 failures, 0 console/page errors, **26 captures** at 360×640, 768×1024, 1024×768 and 1280×800 (artifacts in this folder, details in `report.json`). Checks include `brand.mark` (SVG mark in the sidebar, wordmark "Tagihin"), `brand.font` (Plus Jakarta Sans loaded and applied), `brand.theme` (canvas `#F8FAFC`, active nav `#EEF0FF`, `/icon.svg` favicon) and the shell checks (`shell.1024.sidebar` 256 px aside + sticky 56 px header + 44 px trigger, `shell.breadcrumb.detail` 3-level trail + workspace chip, `shell.sticky` scrolled header at 360, `shell.768.sheetMode` full trail + avatar-only + no aside, `shell.collapse.rail` 48 px rail with 44×44 items + cookie + tooltip, `shell.collapse.cookie` persistence, `shell.collapse.shortcut` Ctrl+B, `shell.labels.descenders` FIX-T: 8 sidebar labels 14/20 px and breadcrumb current item 13/18 px keep descender room inside their truncated boxes).
- **Fixture:** `fixture.mjs` (synthetic NestJS API on `:3998`, not shipped with the app; mirrors the approved lab data, no production simulation endpoint). The app was built with `npm run build` and served by `next start -p 3002` with `NEST_API_URL=http://127.0.0.1:3998` and `APP_ORIGIN=http://127.0.0.1:3002`.
- **Rerun:** start `node design/evidence/07/PG-WS-1/fixture.mjs`, start the built app on `:3002` with the env above, then run the verify command.

## Captures

| File | Content |
|---|---|
| `dashboard_default_{360x640,768x1024,1024x768,1280x800}.png` | Default state at the four required viewports with r2 brand tokens/font/logo and the r3 kit shell (header 56 px; sidebar 256 px at 1024/1280; mobile/tablet top bar with trigger + current breadcrumb only at 360, full trail at 768; 360×640 fold: money panel bottom **560.8 ≤ 640**) |
| `state_loading_1280x800.png` | Suspense skeletons (five summary slots, queue rows, preview rows) |
| `state_empty_1280x800.png`, `state_empty_360x640.png` | Successful zero totals, empty queue + in-card CTA, empty preview + "Lihat semua proposal" |
| `state_filtered_1280x800.png`, `state_pagination_page3_1280x800.png` | URL-backed filter result and last page (disabled next) |
| `state_submitting_1280x800.png`, `state_check_result_1280x800.png` | Agent check pending label/spinner/disabled, result banner + trace + advice link |
| `state_check503_*`, `state_checkUncertain_*`, `state_check429_*` | Known 503 copy, uncertain warning, throttled copy |
| `state_partial_summary_*`, `state_error_preview_*`, `state_error_all_*`, `state_rate_limit_*` | Partial failure keeps healthy blocks; every block error has retry; no zeros for failed summary |
| `state_forbidden_*`, `state_invalid_filter_*` | 403 forbidden view (no private content), invalid filter + reset |
| `state_long_amounts_360x640.png`, `state_long_amounts_1280x800.png` | 18-digit amounts stay on one line without clipping (fit down to 12 px at 360; page overflow 0) |
| `state_mobile_menu_360x640.png` | Mobile sidebar sheet open (288×640, scrim, 44 px rows, profile + logout footer) |
| `state_sidebar_collapsed_1280x800.png`, `state_sidebar_collapsed_tooltip_1280x800.png` | Desktop sidebar collapsed to the 48 px icon rail (44×44 items, brand mark, avatar + icon logout) and the "Klien" tooltip on hover |
| `state_header_sticky_scrolled_360x640.png` | 360 px page scrolled 420 px: sticky 56 px header + current breadcrumb stay pinned at the top |

## 03F rubric (H / N / C / T / K) — r2 tokens

| Axis | Result | Evidence |
|---|---|---|
| **H — Hierarchy** | PASS | One `h1` (30 px / 26 px mobile, line-height 1.12, Plus Jakarta Sans), focal point "Ringkasan nominal" panel with 44 px key amount + 2×2 secondary totals, secondary queue row cards and "Proposal menunggu" card, tertiary shell/filter/pagination. Geometry matches lab B: at 1280 money panel 952×159.8 pad 24/28 radius 20, tiles 486×111.8, queue row 566.5×102.8 (lab 103.3), primary button 204×44, `Buka` 78.8×44; h1 width is 394.3 vs lab 387.1 because the lab used Geist and r2 uses Plus Jakarta Sans (same 30/33.6 box). |
| **N — Noise** | PASS | No charts, no fake metrics, only API values (synthetic fixture mirrors the approved lab sample); 0 nested cards; exactly one filled primary action per view (1 on all four viewports, now `#4F46E5`); no bordered pills; the only hover ring is `border-strong` on the queue row. |
| **C — Contrast** | PASS | Rendered text/boundary contrast audit on every viewport: minimum **6.15:1** for text at all four viewports (normal-text threshold 4.5:1), 0 violations; brand mark uses `primary` bar + `ink` stem on white; `/icon.svg` is navy with indigo/white mark; breadcrumb links use `ink-muted` on canvas (7.24:1) and the current item `ink` on canvas; rail tooltip uses `surface` on `ink` (17.85:1). Token table (35 pairs) locked by `src/app/globals.spec.ts`. |
| **T — Typography** | PASS | Plus Jakarta Sans (sans) + Geist Mono (references/versions/trace/pagination info) via `next/font`; minimum rendered font **12 px**, 0 text below 12 px; body/meta scale 12.5–15 px; tabular numerals on amounts; long amounts shrink to 12 px instead of wrapping/clipping; headings use at most three sizes (30/26, 17/16.5, 15). Shell labels keep descender room inside `truncate`: sidebar items 14/20 px (`leading-5`), breadcrumb items 13/18 px (`text-small` line-height), verified by `shell.labels.descenders` (FIX-T). |
| **K — Components** | PASS | Reuses `src/components/tagihin/` (`ButtonApp`, `BadgeApp`, `Brand`/`BrandMark`, `CardApp`, `EmptyState`, `ErrorState`, `ForbiddenState`, `Skeleton`, `ListPagination`, `TextActionLink`, `AvatarApp`, `PageHeaderApp`, and the r3 kit shell `AppShellApp`/`SidebarApp`/`HeaderApp`/`BreadcrumbApp` + sidebar/sheet/tooltip/separator primitives) + `SelectApp`, `DialogApp`; queue row and agent-check banner follow DESIGN §8.2. 0 undersized targets at every viewport (all interactive ≥44 px, including header trigger 44×44, breadcrumb links ≥44 high and rail items 44×44); shell 256 px sidebar (collapsible to 48 px rail, cookie `sidebar_state`, Ctrl/Cmd+B, tooltips) + sticky 56 px top bar with breadcrumb at ≥1024, 288 px sheet at <1024. Badge/Alert tones renamed `teal` → `brand`. |

Geometry cross-check against lab B: h1, money panel, tiles, key amount, queue row, primary button and `Buka` match within 0.5–1 px at 1280 and 360; text widths differ only where Plus Jakarta Sans differs from the lab's Geist. The preview card stays +5–7 px (24 px version chip minimum height vs lab's 22 px; approved DS badge sizing).

## States and interactions exercised

- **Loading:** skeleton in five summary slots + three queue rows + three preview rows, live status text "Memuat ringkasan nominal."; content replaces it after reads resolve.
- **Empty:** totals show `Rp 0` only on successful zero; "Belum ada aksi yang perlu ditinjau" + in-card "Jalankan cek agent" (runs the same check and shows the result banner); "Belum ada proposal menunggu" + "Lihat semua proposal".
- **Error / partial:** summary failure shows error + "Coba lagi" without zeros, queue and preview remain; retry recovers; preview failure, all-block failure and 429 wait copy all covered.
- **Forbidden / invalid filter:** 403 hides all private blocks and offers sign-out; `?kind=BOGUS` shows inline reset and "Hapus filter" clears the filter.
- **Submitting / check:** button label "Sedang mengevaluasi.", `disabled`, `aria-busy`, `aria-disabled`, 14 px spinner; result banner "Cek selesai. 2 proposal dibuat, 1 saran basi dibuang." with two mono trace chips and "Lihat saran agent" → `/proposals?status=ADVISORY`; 503, uncertain and 429 copies verified.
- **Filter / pagination:** selecting "Tinjau proposal" + "Terapkan" updates URL `kind=REVIEW_PROPOSAL`, resets `page`, shows 1 row + reset; "Hapus filter" restores all 5 rows; `limit=2` gives 3 pages, next/page 3/disabled next verified; filter from page 2 drops `page`.
- **Shell / navigation:** at 1024/1280 the sidebar is a 256 px `<aside aria-label="Sidebar workspace">` inside `nav[aria-label="Navigasi workspace"]` with 8 destinations and the active item marked `aria-current`; the header trigger (44×44, "Ciutkan sidebar") collapses it to a 48 px rail (labels hidden, 44×44 items, brand mark, avatar + icon-only logout with tooltip "Keluar dari perangkat ini") and writes `sidebar_state=false`; reload keeps the rail, Ctrl/Cmd+B expands back and writes `sidebar_state=true`. Sticky 56 px header/breadcrumb verified scrolled at 360 (scrollY 420, top 0). At 768 the sidebar is a closed sheet (no aside in DOM), the trigger is "Buka menu navigasi", the breadcrumb keeps its full trail and the workspace chip is hidden. At 360 only the current breadcrumb item shows (no horizontal overflow). FIX-T: sidebar label line-height is 20 px (14 px font) and breadcrumb line-height 18 px (13 px font), so descenders (y, p, g) are not clipped at the bottom of the text.
- **Keyboard:** skip link is the first Tab stop (44 px, visible) and moves focus to `#workspace-content`; Select opens/selects with Enter/ArrowDown/Enter; pagination next via Enter; at 360 the 288 px mobile sheet opens from the trigger (focus moves to the current nav item "Dashboard"), traps Tab (last → first), closes on Escape and scrim with focus returned to the trigger, and closes on navigating to the current Dashboard link; sheet open locks body scroll (data-scroll-locked) and restores it on close.
- **Reduced motion:** `.page-enter` animation is `none`, transitions 0 s, while the loading spinner keeps rotating at 0.7 s infinite as loading feedback; the global reduced-motion rule also zeroes the sheet/tooltip keyframes.

## Known deviations / notes

- The preview card header action is "Lihat saran agent" and the card footer is "Lihat semua proposal", matching lab B and UX AKSI (the Dashboard preview itself remains `PENDING` only).
- `ListPagination` keeps the three-page window + chevron controls with aria-labels from the approved FE_NOTES 4a pattern, styled with the r2 tokens (mono 12 info, 44 px items, soft current + ink underline).
- On first load no result banner is shown until a check runs (the lab shows a sample result), so lab vertical positions below the header are ~40 px lower before a check.
- Legacy r1 labs (`design/lab/03a/*`) remain the approved layout/hierarchy evidence with the warm/teal palette and Geist; DESIGN r2 supersedes them for colour/type. Login, public invoice and 404 currently use the new `Brand` lockup while their layouts are rebuilt in S2/S5 and the remaining screens.
- Legacy `src/components/ui.tsx` primitives remain only on unmigrated screens; Dashboard, shell, logout, login brand row, public brand row and workspace error use the DS/tagihin layer + `Brand`.

## Owner review

Status: **PG-WS-1 Dashboard approved as part of S1 evidence; r2 rebrand re-verified (75/75); r3 workspace shell applied and re-verified (81/81, now 82/82 with the FIX-T label clipping fix and `shell.labels.descenders`) — awaiting owner review of the shell update and FIX-T.**
