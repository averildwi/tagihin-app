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
| 03 DESIGN | `docs/DESIGN.md` (commit `28c2bc3`) | **Approved** 2026-12-31 | Owner "oke boleh" — approves DESIGN + 04 and launches 05. 11 sections from direction B, token layer, component map (DS v1.0.0 reuse / app-level / v1.1.0 candidates), 27 negative rules, self-check 8/8 PASS. |
| 04 Tech + contract | `docs/FE_DECISIONS.md`, `docs/FE_CONTRACT.md` (commit `2fb62b1`) | **Approved** 2026-12-31 | Owner "oke boleh". 11 decisions covering platform §4, target tree, config table; 30-endpoint map, error copy, auth flow, lists, projections, gaps, validation 5/5 PASS. |
| 05 Audit | `docs/FE_AUDIT.md` | **FIX FIRST (r1: 4 major/5 minor → fixed; r2: 1 major/5 minor → fixed; re-audit r3 requested)** (2026-12-31) | Independent auditor (fresh subagent session). r1 findings all fixed in sources; r2 found one remaining raw `rgba(156,38,55,.16)` in DESIGN §8 (now token `invalid-ring`, 28 colour roles), `border-strong` ratio 1.26→1.33, stale fold numbers in 03A_EXPLORATION (562/622), PG-PUB-1 state count 7→6, H2 PG-WS-6/PG-PUB-1 priorities aligned with UX, `empty-in` gap 5→8 (re-verified: VERIFY-B PASS, GEOMETRY-QA PASS, fold unavailable action 593–637). Re-audit r3 pending. |
| 06 Plan | `docs/FE_IMPLEMENTATION_PLAN.md` | Not started | — |
| 07 Polish | per-screen review reports | Not started | — |

## Notes

- UI copy is Indonesian (`lang="id"`); docs are English.
- The backend contract layer (`src/lib/api/**`, `src/app/api/**`, `src/proxy.ts`, tests) is kept and verified through 04–05; legacy `src/components/ui.tsx` primitives are retired per screen as 06/07 migrate them.
- `feat/golden-screen-dashboard` (`9ef6eae`, `e2e7901`) stays archived; it is not merged.
