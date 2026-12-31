# Archive — pre-rebuild frontend docs

These files were produced with the earlier prompt-kit-frontend version and were superseded on 2026-12-31 when `tagihin-app` restarted its frontend documentation with the upgraded kit in `docs/prompts/frontend/` (branch `chore/rebuild-kit-docs`).

**Status: superseded, read-only reference for the rebuild.** They are not the current source of truth and must not be used for approvals, audits or implementation.

| File | Superseded by |
|---|---|
| `FE_BRIEF.md` | `docs/FE_BRIEF.md` (rewritten from the upgraded 01 template) |
| `UX.md` | `docs/UX.md` (rebuilt with prompt 02) |
| `DESIGN.md` | `docs/DESIGN.md` (rebuilt from the approved 03A direction) |
| `FE_DECISIONS.md`, `FE_CONTRACT.md` | rebuilt with prompt 04 |
| `FE_AUDIT.md` | re-run with prompt 05 in a fresh session |
| `FE_IMPLEMENTATION_PLAN.md` | re-run with prompt 06 after READY |
| `REDESIGN_PLAN.md` | retired; the Lumbung reference remains in `docs/reference/` |

Kept in place (not archived): backend docs at `../tagihin-backend` (commit `325c75c`), the contract layer in `src/lib/api/**`, `src/app/api/**`, `src/proxy.ts` and their tests, `docs/FE_NOTES.md`, and `docs/reference/lumbung-panel-toko.html`.
