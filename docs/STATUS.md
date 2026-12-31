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
| 03 DESIGN r2 | `docs/DESIGN.md` (rebrand revision; commit follows this update) | **Approved (owner option B)** 2026-12-31 — **05 affected re-audit requested** | Owner supplied `Tagihin-Brand-Assets` and chose **B** ("B, terus sisanya sesuai rekomendasimu"): brand palette with AA corrections (primary indigo `#4F46E5`, hover `#4338CA`, ink/navy `#0F172A`, muted `#475569`, disabled-only `#94A3B8`, canvas `#F8FAFC`, focus `#4338CA`), Plus Jakarta Sans + Geist Mono via `next/font`, SVG symbol/lockups (indigo top bar + navy stem) replacing the "T" tile, §9 rules 4 and 6 updated; DS v1.0.0 frozen. Tokens/code/logo update happens after the r2 re-audit is READY. |
| 04 Tech + contract | `docs/FE_DECISIONS.md`, `docs/FE_CONTRACT.md` (commit `2fb62b1`) | **Approved** 2026-12-31 | Owner "oke boleh". 11 decisions covering platform §4, target tree, config table; 30-endpoint map, error copy, auth flow, lists, projections, gaps, validation 5/5 PASS. |
| 05 Audit | `docs/FE_AUDIT.md` | **READY** — independent audit r4 at `4ff6b99` (2026-12-31) | 0 blocker / 0 major / 0 minor after r1–r3 fixes (r1: 4 major/5 minor; r2: 1 major/5 minor; r3: 1 minor — all fixed and verified by the same independent auditor in a fresh subagent session). Advisor use: none; 0 owner-only questions. |
| 05 Audit r2 | `docs/FE_AUDIT.md` | **Affected re-audit requested** (brand rebrand r2, 2026-12-31) | Independent auditor re-checks DESIGN r2 (palette, contrast ratios, font, SVG logo spec, §9 rule changes, counts, consistency with runtime/test state as documented). Previous r4 READY at `4ff6b99` applies to r1; r2 READY needed before the rebrand implementation. |
| 06 Plan | `docs/FE_IMPLEMENTATION_PLAN.md` | **Approved** 2026-12-31 | Owner: "gas" - approves the 18-step plan and starts F1. Owner also turned antislop off for this session. |
| 06 F1 | `src/app/globals.css`, `src/app/globals.spec.ts`, legacy bridge in `src/components/ui.tsx` + legacy classes, `docs/FE_NOTES.md` | **Done** - awaiting owner review of the token foundation | DESIGN section 6 token block applied (28 colour roles + 24 DS aliases + scales), legacy bridge tokens kept (`font-control`, `rounded-indicator`, `max-w-paper`/`max-w-sign-in`, motion); controls read `border-control`; 7 token tests lock values, counts, contrast table and raw-colour rule. Gates: eslint 0 errors, tsc OK, vitest 92 pass, next build OK. |
| 06 F2 | `src/components/tagihin/**`, `src/app/globals.css`, `package.json` + `package-lock.json`, specs | **Done** - awaiting owner review of the DS foundation | DS v1.0.0 subset vendored with direction B overrides (ButtonApp, InputApp, TextareaApp, SelectApp, BadgeApp, AlertApp, CardApp, AvatarApp, PageHeaderApp, DialogApp) + app-level Field, InlineNotice, StatusBadge, Skeleton, EmptyState, ErrorState, ForbiddenState, NotFoundState, ListPagination; Radix deps declared explicitly. Shell/compositions land with S1-S13. Gates: eslint 0 errors, tsc OK, vitest 133 pass (41 new), next build OK. |
| 06 F3 | `src/lib/api/client.ts`, `auth.ts`, `errors.ts`, `src/app/api/proxy/[...path]/route.ts`, specs | **Done** | `requestRaw` alias (full Success envelope) added; expired-session copy aligned to "Sesi berakhir. Masuk lagi untuk melanjutkan." in AUTH_COPY, private 401 message and BFF 401 fallback; `client.spec.ts` + new `auth.spec.ts`. Gates: eslint 0 errors, tsc OK, vitest 142 pass. |
| 06 S1 | `src/app/(workspace)/{layout,page,error}.tsx`, `workspace-navigation.tsx`, `LogoutButton.tsx`, `agent-check-button.tsx`, `queue-filter.tsx`, `src/components/tagihin/*`, `design/evidence/07/PG-WS-1/**` | **Done — 07 evidence ready; awaiting owner approval** (2026-12-31) | PG-WS-1 Dashboard rebuilt on direction B: shell, five-total MoneyPanel, queue row cards + filter/pagination, agent check banner/trace, pending proposals card, all UX states. 07 verify: 72/72 checks PASS, 0 console errors, 23 captures, report.json + REPORT.md (H/N/C/T/K PASS; contrast min 6.55:1; min font 12 px; 0 small targets; fold money bottom 564.8 ≤ 640). Gates: eslint 0 errors, tsc OK, vitest 143 pass, next build OK. S2 waits for owner READY. |
| 07 Polish | per-screen review reports | Not started | — |

## Notes

- UI copy is Indonesian (`lang="id"`); docs are English.
- The backend contract layer (`src/lib/api/**`, `src/app/api/**`, `src/proxy.ts`, tests) is kept and verified through 04–05; legacy `src/components/ui.tsx` primitives are retired per screen as 06/07 migrate them.
- `feat/golden-screen-dashboard` (`9ef6eae`, `e2e7901`) stays archived; it is not merged.
