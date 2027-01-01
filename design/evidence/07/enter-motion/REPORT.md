# Loading-to-content entrance motion - 07 fix report

- **Scope:** cross-screen fix for the double entrance animation on initial workspace load (post-S13, branch `fix/loading-double-enter`, stacked on `feat/screen-security` `dfc0c1f`; local only).
- **Root cause:** every workspace page wrapped both its Suspense loading fallback and its resolved content in `.page-enter` (`page-enter 400ms cubic-bezier(0.2, 0.8, 0.2, 1) both`, from `opacity: 0` + `translateY(10px)`). On first load the skeleton faded/slid in and the loaded content replayed the same entrance.
- **Fix:** removed `page-enter` from the 11 loading fallback wrappers (fallbacks keep `aria-busy="true"`, the live status line and their `skeleton-pulse` blocks); resolved content and error states keep `page-enter`, so the entrance plays once. Loading-state selectors in 7 suites' `verify.mjs` (`PG-WS-2/3/5/7/9/10/11`, 8 selectors) were updated from `main .page-enter > header` to `main > [aria-busy="true"] > header` so they target the fallback directly. **Follow-up (owner: "animasi double nya masih ada"):** the skeleton pulse itself started at `opacity: 0.55`, so on fast loads the skeleton still read as a fade-in before the content entrance. `@keyframes skeleton-pulse` now starts at `opacity: 1` and pulses down to `0.55` (same `.55 <-> 1` range, 1200 ms, ease-in-out, alternate; DESIGN 5/8.2) and `Skeleton` adds `motion-safe:opacity-100` so normal motion renders full-strength blocks immediately while reduced motion stays static at `opacity: 0.7` with `animation-name: none`.
- **Verification:** `node design/evidence/07/enter-motion/verify.mjs` -> **13/13 checks PASS**, 0 failures, 0 console/page errors, details in `report.json` (11 routes + `skeleton.pulseStartsFull` + reduced motion).
- **Fixture:** shared synthetic fixture `design/evidence/07/PG-WS-1/fixture.mjs` on `:3998` (not shipped with the app); app built with `npm run build` and served by `next start -p 3002` with `NEST_API_URL=http://127.0.0.1:3998` and `APP_ORIGIN=http://127.0.0.1:3002`.
- **Rerun:** start the fixture, start the built app on `:3002` with the env above, then run the verify command.

## Routes checked

Each route is opened cold with delayed reads (`readsDelayMs: 1600`). `/settings/security` is reached by client-side navigation from the Dashboard after `securityDelayMs: 1600`, because the workspace layout awaits `/auth/me` before rendering the page (the same path PG-WS-11 uses to observe its fallback). While suspended, the first `main [aria-busy="true"]` wrapper (tagged by the probe) must have no `page-enter` class and no `.page-enter` ancestor and computed `animation-name: none`, and the first loading skeleton must run `skeleton-pulse` at full strength (`opacity >= 0.85`; measured 0.997-1) so the skeleton never fades in. After resolution there must be exactly one `main .page-enter` with computed `animation-name: page-enter`, no `main .page-enter[aria-busy="true"]`, the tagged loading wrapper detached from the DOM, and no `.page-enter[aria-busy="true"]` element. A nested Suspense skeleton inside resolved content (the proposal history card) is allowed.

| Route | Path | Scenario |
|---|---|---|
| `dashboard` | `/` | `default` |
| `clients` | `/clients` | `clients_filled` |
| `projects` | `/projects` | `projects_filled` |
| `project_detail` | `/projects/c0ffee00-0000-4000-8000-000000000201` | `project_detail` |
| `invoices` | `/invoices` | `invoices_filled` |
| `invoice_manage` | `/invoices/manage/11111111-1111-4111-8111-111111111111` | `invoice_open` |
| `proposals` | `/proposals` | `proposals_filled` |
| `proposal_review` | `/proposals/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa` | `proposal_filled` |
| `payments` | `/payments` | `payments_filled` |
| `audit` | `/audit` | `audit_filled` |
| `security` | `/settings/security` | `security_filled` |

**Reduced motion:** in a `reducedMotion: 'reduce'` context the loading wrapper and the resolved `main .page-enter` both compute `animation-name: none` (entrance skipped, spinner keeps rotating).

## Unit lock

`src/app/enter-motion.spec.ts` (vitest, 3 tests) statically fails if any `src/**/*.tsx` element carries both `aria-busy="true"` and `page-enter`, asserts `globals.css` still defines `@keyframes page-enter` + `.page-enter { animation: page-enter ... }` with at least 11 resolved content roots using `className="page-enter"`, and locks `@keyframes skeleton-pulse` starting at `opacity: 1` -> `0.55` with `motion-safe:opacity-100` on `Skeleton`.

## Regression

All 13 PG suites were re-run against the same fixture and build (final run after the skeleton pulse follow-up on `feat/app-shell-navigation`): WS-1 81/81, AUTH-1 55/55, WS-6 71/71, WS-8 66/66, PUB-1 64/64, WS-2 115/115, WS-3 132/132, WS-4 114/114, WS-5 144/144, WS-7 121/121, WS-9 125/125, WS-10 110/110, WS-11 112/112 (0 console errors; rerun artifacts were not committed, results recorded in `docs/STATUS.md` `06 FIX-L` and `docs/FE_NOTES.md` 6r).

## Owner review

Status: **awaiting owner review**.
