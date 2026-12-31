# Tagihin frontend — kit progress

Rebuild of the frontend documentation and UI for `tagihin-app` with the upgraded `prompt-kit-frontend` (track app 01–07).

- **Mode:** `code-first` · **Tier:** `standard` · **First PG:** `PG-WS-1` Dashboard
- **Core set:** `PG-WS-1`, `PG-AUTH-1`, `PG-WS-6`, `PG-WS-8`, `PG-PUB-1` (`lab`); the other 8 PGs are `pattern`.
- **Kit copy:** `docs/prompts/frontend/` (40 files, hash-identical to `C:\Workspace\prompt-kit-frontend`; local notes `HANDOFF-*`, `KEPUTUSAN-*`, `P5.2-*` excluded).
- **Archived pre-rebuild docs:** `docs/archive/pre-kit-rebuild/`.

## Gate log

| Gate | Artifact | Status | Owner evidence |
|---|---|---|---|
| 01 Brief | `docs/FE_BRIEF.md` (commit `f97f9f5`) | **Approved** 2026-12-31 | Owner: "oke lanjut" — confirms brief, mode/tier, first PG, core set, flow priorities, mood and dislikes. |
| 02 UX | `docs/UX.md` (commit `f37d65c`) | **Approved** 2026-12-31 | Owner: "udah oke". |
| 03A Exploration | `design/lab/03a/`, `design/evidence/03a/`, `design/03A_EXPLORATION.md`, `design/lab/03a/b-pages.html`, `design/evidence/03a-b/`, `design/03A_B_LABS.md` | **Approved** 2026-12-31 | Owner selected **B — Meja Kerja** ("aku pilih B"), then approved the matching labs for the 4 remaining core PGs and asked to proceed ("gas lanjut"). VERIFY-B PASS; entry bug fixed in `14c19eb`. |
| 03 DESIGN | `docs/DESIGN.md` (code-first: written from B after lab approval; no 03B–03E) | Written — **waiting owner approval** | 11 sections from direction B, token layer, component map and DS gap list. |
| 04 Tech + contract | `docs/FE_DECISIONS.md`, `docs/FE_CONTRACT.md` (prompt 04) | Written — **waiting owner approval** | 11 decisions covering platform §4, target tree, config table; 30-endpoint map, error copy, auth flow, lists, projections, gaps, validation checklist. |
| 05 Audit | `docs/FE_AUDIT.md` (fresh session, after DESIGN + 04 approval) | Not started | — |
| 06 Plan | `docs/FE_IMPLEMENTATION_PLAN.md` | Not started | — |
| 07 Polish | per-screen review reports | Not started | — |

## Notes

- UI copy is Indonesian (`lang="id"`); docs are English.
- The backend contract layer (`src/lib/api/**`, `src/app/api/**`, `src/proxy.ts`, tests) is kept and verified through 04–05; legacy `src/components/ui.tsx` primitives are retired per screen as 06/07 migrate them.
- `feat/golden-screen-dashboard` (`9ef6eae`, `e2e7901`) stays archived; it is not merged.
