# PG-WS-1 Dashboard — 07 review report

- **PG:** PG-WS-1 Dashboard (`/`), core `lab` page. **Branch:** `feat/screen-dashboard` (stacked on F1–F3; local only).
- **Reference:** approved direction B lab `design/lab/03a/index.html?v=b` (captures `design/evidence/03a/`), UX `PG-WS-1`, DESIGN §1/§4–§8.2/§9/§10, 03F rubric.
- **Verification:** `node design/evidence/07/PG-WS-1/verify.mjs` → **72/72 checks PASS**, 0 failures, 0 console/page errors, **23 captures** at 360×640, 768×1024, 1024×768 and 1280×800 (artifacts in this folder, details in `report.json`).
- **Fixture:** `fixture.mjs` (synthetic NestJS API on `:3998`, not shipped with the app; mirrors the approved lab data, no production simulation endpoint). The app was built with `npm run build` and served by `next start -p 3002` with `NEST_API_URL=http://127.0.0.1:3998` and `APP_ORIGIN=http://127.0.0.1:3002`.
- **Rerun:** start `node design/evidence/07/PG-WS-1/fixture.mjs`, start the built app on `:3002` with the env above, then run the verify command.

## Captures

| File | Content |
|---|---|
| `dashboard_default_{360x640,768x1024,1024x768,1280x800}.png` | Default state at the four required viewports (360×640 fold: money panel bottom **564.8 ≤ 640**) |
| `state_loading_1280x800.png` | Suspense skeletons (five summary slots, queue rows, preview rows) |
| `state_empty_1280x800.png`, `state_empty_360x640.png` | Successful zero totals, empty queue + in-card CTA, empty preview + "Lihat semua proposal" |
| `state_filtered_1280x800.png`, `state_pagination_page3_1280x800.png` | URL-backed filter result and last page (disabled next) |
| `state_submitting_1280x800.png`, `state_check_result_1280x800.png` | Agent check pending label/spinner/disabled, result banner + trace + advice link |
| `state_check503_*`, `state_checkUncertain_*`, `state_check429_*` | Known 503 copy, uncertain warning, throttled copy |
| `state_partial_summary_*`, `state_error_preview_*`, `state_error_all_*`, `state_rate_limit_*` | Partial failure keeps healthy blocks; every block error has retry; no zeros for failed summary |
| `state_forbidden_*`, `state_invalid_filter_*` | 403 forbidden view (no private content), invalid filter + reset |
| `state_long_amounts_360x640.png`, `state_long_amounts_1280x800.png` | 18-digit amounts stay on one line without clipping (fit down to 12 px at 360; page overflow 0) |
| `state_mobile_menu_360x640.png` | Mobile drawer open with scrim |

## 03F rubric (H / N / C / T / K)

| Axis | Result | Evidence |
|---|---|---|
| **H — Hierarchy** | PASS | One `h1` (30 px / 26 px mobile, line-height 1.12), focal point "Ringkasan nominal" panel with 44 px key amount + 2×2 secondary totals, secondary queue row cards and "Proposal menunggu" card, tertiary shell/filter/pagination. Matches lab B geometry: at 1280 h1 30/33.6, money panel 952×159.8 pad 24/28 radius 20, tiles 486×111.8, queue row 566.5×102.8 (lab 103.3), primary button 204×44, `Buka` 78.8×44. |
| **N — Noise** | PASS | No charts, no fake metrics, only API values (synthetic fixture mirrors the approved lab sample); 0 nested cards; exactly one filled primary action per view (1 on all four viewports); no bordered pills; the only hover ring is `border-strong` on the queue row. |
| **C — Contrast** | PASS | Rendered text/boundary contrast audit on every viewport: minimum **6.55:1** for text (normal-text threshold 4.5:1), 0 violations; shell/mobile brand mark fixed to use `primary-fg` on `primary`. Token table locked by `src/app/globals.spec.ts`. |
| **T — Typography** | PASS | Minimum rendered font **12 px**, 0 text below 12 px; body/meta scale 12.5–15 px; Geist/Geist Mono only; amounts use tabular numerals; long amounts shrink to 12 px instead of wrapping/clipping; headings use at most three sizes (30/26, 17/16.5, 15). |
| **K — Components** | PASS | Reuses `src/components/tagihin/` (`ButtonApp`, `BadgeApp`, `CardApp`, `EmptyState`, `ErrorState`, `ForbiddenState`, `Skeleton`, `ListPagination`, `TextActionLink`, `AvatarApp`, `PageHeaderApp`) + `SelectApp`, `Field`-style label, `DialogApp`; queue row and agent-check banner follow DESIGN §8.2. 0 undersized targets at every viewport (all interactive ≥44 px), shell 256 px sidebar + 64 px top bar at 1024+, drawer 308 px at <1024. |

Geometry cross-check against lab B: money panel, tiles, key amount, h1, queue row, primary button and `Buka` match within 0.5–1 px at 1280 and 360 (preview card +5–7 px from the 24 px version-chip minimum height; lab uses a 22 px chip; both inside the approved DS badge sizing).

## States and interactions exercised

- **Loading:** skeleton in five summary slots + three queue rows + three preview rows, live status text "Memuat ringkasan nominal."; content replaces it after reads resolve.
- **Empty:** totals show `Rp 0` only on successful zero; "Belum ada aksi yang perlu ditinjau" + in-card "Jalankan cek agent" (runs the same check and shows the result banner); "Belum ada proposal menunggu" + "Lihat semua proposal".
- **Error / partial:** summary failure shows error + "Coba lagi" without zeros, queue and preview remain; retry recovers; preview failure, all-block failure and 429 wait copy all covered.
- **Forbidden / invalid filter:** 403 hides all private blocks and offers sign-out; `?kind=BOGUS` shows inline reset and "Hapus filter" clears the filter.
- **Submitting / check:** button label "Sedang mengevaluasi.", `disabled`, `aria-busy`, `aria-disabled`, 14 px spinner; result banner "Cek selesai. 2 proposal dibuat, 1 saran basi dibuang." with two mono trace chips and "Lihat saran agent" → `/proposals?status=ADVISORY`; 503, uncertain and 429 copies verified.
- **Filter / pagination:** selecting "Tinjau proposal" + "Terapkan" updates URL `kind=REVIEW_PROPOSAL`, resets `page`, shows 1 row + reset; "Hapus filter" restores all 5 rows; `limit=2` gives 3 pages, next/page 3/disabled next verified; filter from page 2 drops `page`.
- **Keyboard:** skip link is the first Tab stop (44 px, visible) and moves focus to `#workspace-content`; Select opens/selects with Enter/ArrowDown/Enter; pagination next via Enter; mobile drawer moves focus inside, traps Tab, closes on Escape and scrim with focus returned to the Menu button, closes on navigating to the current Dashboard link.
- **Reduced motion:** `.page-enter` animation is `none`, transitions 0 s, while the loading spinner keeps rotating at 0.7 s infinite as loading feedback.

## Known deviations / notes

- The preview card header action is "Lihat saran agent" and the card footer is "Lihat semua proposal", matching lab B and UX AKSI (the Dashboard preview itself remains `PENDING` only).
- `ListPagination` keeps the three-page window + chevron controls with aria-labels from the approved FE_NOTES 4a pattern, styled with the direction B tokens (mono 12 info, 44 px items, soft current + ink underline).
- On first load no result banner is shown until a check runs (the lab shows a sample result); therefore vertical positions below the header in the lab are 40 px lower than the app before a check.
- Legacy screens still use the old `src/components/ui.tsx` primitives until their own screen steps; Dashboard, shell, logout and workspace error no longer import them.

## Owner review

Status: **awaiting owner approval** before S2 (PG-AUTH-1 Login). Reply "READY" / "lanjut" to approve, or list what to change (round budget 5 for this PG).
