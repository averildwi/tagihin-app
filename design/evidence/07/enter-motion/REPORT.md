# Page-region entrance and loading→loaded swap - 07 fix report

- **Scope:** workspace page transition (DESIGN r4 / FIX-P, built on FIX-L and FIX-L2), branch `feat/app-shell-navigation` (stacked on `fix/loading-double-enter` `26f8fc0` → `feat/screen-security` `dfc0c1f`; local only).
- **History / root cause:** the `page-enter` entrance originally sat on every resolved page root, so after the Suspense loading fallback was shown the content replayed the entrance (double animation). FIX-L removed `page-enter` from the 11 loading fallbacks; FIX-L2 changed the skeleton pulse to start at full opacity (`1 → 0.55`). The owner still found the loading→loaded transition awkward, so FIX-P moved the entrance to a **pathname-keyed page-region wrapper** inside `<main>` (`workspace-navigation.tsx`, `<div key={pathname} className="page-enter">`) and removed `page-enter` from the 12 resolved workspace content roots. The region wraps the Suspense boundary, so the entrance plays once per route change (skeleton included, first load) and the region stays mounted across the skeleton→content swap; the swap inside it is instant and never replays the entrance. Same-pathname query updates (filters, pagination) keep the region mounted too.
- **Verification:** `node design/evidence/07/enter-motion/verify.mjs` -> **14/14 checks PASS**, 0 failures, 0 console/page errors, details in `report.json`.
- **Fixture:** shared synthetic fixture `design/evidence/07/PG-WS-1/fixture.mjs` on `:3998` (not shipped with the app); app built with `npm run build` and served by `next start -p 3002` with `NEST_API_URL=http://127.0.0.1:3998` and `APP_ORIGIN=http://127.0.0.1:3002`.
- **Rerun:** start the fixture, start the built app on `:3002` with the env above, then run the verify command.

## Checks

Each route is opened cold with delayed reads (`readsDelayMs: 1600`; `/settings/security` via client-side navigation from the Dashboard after `securityDelayMs: 1600`, because the workspace layout awaits `/auth/me` before rendering the page).

- **Loading state:** the first `main .page-enter` is the page region (`animation-name: page-enter` under normal motion, exactly one region); the first `main [aria-busy="true"]` loading wrapper sits inside that region, has no `page-enter` class, and computes `animation-name: none`; the first `[class*="skeleton-pulse"]` block computes `skeleton-pulse` at `opacity` 0.997–1.
- **Resolved state** (after the loading wrapper is detached and `main h1` exists, 520 ms settle): the tagged region DOM node is still the same node as `main .page-enter` (never remounted by the swap), there is exactly one element in `<main>` computing `animation-name: page-enter` (the region), `main .page-enter[aria-busy="true"]` count is 0, and no loading wrapper remains. A nested Suspense skeleton inside resolved content (proposal history card) is allowed.
- **Routes:** `dashboard` `/`, `clients` `/clients`, `projects` `/projects`, `project_detail` `/projects/c0ffee00-0000-4000-8000-000000000201`, `invoices` `/invoices`, `invoice_manage` `/invoices/manage/11111111-1111-4111-8111-111111111111`, `proposals` `/proposals`, `proposal_review` `/proposals/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa`, `payments` `/payments`, `audit` `/audit`, `security` `/settings/security`.
- **`skeleton.pulseStartsFull`:** every route's loading skeleton runs `skeleton-pulse` at `opacity >= 0.85` (measured 0.997–1), so loading never fades in.
- **`queryNavigation.keepsRegion`:** on `/?limit=2`, clicking "Halaman berikutnya" (same pathname, `page=2`) keeps the same region DOM node, produces 0 new `page-enter` animationstart events and shows the 2 page-2 rows.
- **`reducedMotion.noEntrance`:** with `reducedMotion: 'reduce'` the region computes `animation-name: none`, the loading wrapper and skeleton compute `none`, zero elements animate `page-enter`, and the region still persists across the swap.

## Live demo timeline (localhost:3001, real backend)

- Cold `/clients`: region wrapper inserted once (~7 ms), one `animationstart page-enter` (~69 ms), skeleton samples `1 → 0.99 → 0.98`; region never removed.
- Client-side navigation `/` → `/clients`: old region removed and new region inserted (~67 ms), one `page-enter` start (~86 ms), skeleton samples `1 → 0.99 → 0.97`.
- Cold `/`: one `page-enter` start (~77 ms), skeleton samples `1 → 0.99 → 0.98`. 0 console errors.

## Unit lock

`src/app/enter-motion.spec.ts` (vitest, 3 tests) fails if any `src/**/*.tsx` element carries both `aria-busy="true"` and `page-enter`; asserts `globals.css` defines `@keyframes page-enter` + `.page-enter { animation: page-enter ... }`, `@keyframes skeleton-pulse` runs `1 → 0.55`, and `Skeleton` keeps `opacity-70 motion-safe:opacity-100 motion-safe:animate-[skeleton-pulse_...`; asserts only `src/components/workspace-navigation.tsx` uses `className="page-enter"` and does so on `<div key={pathname} className="page-enter">{children}</div>`.

## Regression

All 13 PG suites were re-run against the same fixture and build (header selectors updated from `main .page-enter > header` to `main .page-enter header` in 7 suites, and loading selectors from `main > [aria-busy="true"]` to `main [aria-busy="true"]` in 6 suites because the region wrapper now sits between `<main>` and the fallback; artifacts regenerated): WS-1 87/87 (after FIX-C), AUTH-1 55/55, WS-6 71/71, WS-8 66/66, PUB-1 64/64, WS-2 115/115, WS-3 132/132, WS-4 114/114, WS-5 144/144, WS-7 121/121, WS-9 125/125, WS-10 110/110, WS-11 112/112 (0 console errors). Gates after FIX-C: eslint 0 errors (1 pre-existing warning), tsc OK, vitest 218, next build OK. Recorded in `docs/STATUS.md` `06 FIX-P` and `docs/FE_NOTES.md` 6u.

## Owner review

Status: **awaiting owner review**.
