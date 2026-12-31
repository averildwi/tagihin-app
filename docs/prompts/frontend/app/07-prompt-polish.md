# 07 — Polish one rendered screen

> Track: **app** (01–07) — requires PRD and API_SPEC. For public pages (landing, portfolio, pricing, event) use [showcase/08-prompt-showcase.md](../showcase/08-prompt-showcase.md); this prompt never reads `SHOWCASE_*` files.

## Objective
Review and improve `<PAGE-ID>` only, including auth. Track rounds by PG across fixtures and integration. A plan is optional for this review.

## Required inputs
- `docs/FE_BRIEF.md`, this PG's UX [A]–[D], related UF steps, DESIGN 1, 5, 7–9 and mapped tokens. Select platform sections 3 and 7; use 8 before naming APIs.
- [03F](design/03f-design-rubric.md) scope and applicable categories. For enabled or unresolved 07 advisors only, recheck [permissions](integrations/00-integrations.md) even standalone. Use critique for observed issues, not a new design.
- FigCraft modes only: matching [03E index](design/03e-design-handoff.md#index-template) entries and approved evidence, read-only. No live session needed for matching exports.

## Scope
Match UX [A] to brief and DESIGN 1. If unclear, check [Mode dan tier](../00-README.md#mode-dan-tier). Follow the assignment, not available files. Never substitute another PG, rejected variant or `prototype-only` view.

| Reference | Required comparison |
|---|---|
| `frame` | Approved final export or override side by side at matching viewport, role, state, theme and fixture. |
| `lab` | This PG's approved code preview and captures at corresponding targets. No FigCraft checks. |
| `pattern` | Own [C]+[D], `PRIORITAS`, DESIGN 7–8 and shared examples. Verify mapping, layout, actions and states. No page design PNG or pixel comparison. App screenshots remain mandatory. |
| `backlog` | Stop. Complete 02 one-page mode, approval and affected audit before coding. |

In FigCraft modes verify handoff approval, revision, date, module defaults, overrides and explicit prior references. Compare shared states in context. Use mapped tokens and representative examples for token-only themes, not an exact match across themes.

## Procedure
1. **Render.** Capture every required viewport from platform section 3. Keep role, state and data constant across sizes. Use the actual phone viewport for H4, never a crop. Compare related screens without editing them.
2. **Interact.** Perform the checks below. Observe motion live or recorded; stills cannot prove behavior.
3. **Diagnose.** Show at most 5 issues per round: `failed rubric ID | width + element + evidence → user impact → fix`. For non-rubric issues cite DESIGN or the platform rule. Blockers first, then H and N for equal impact. Keep all findings on record.
4. **Fix and retest.** Apply only in-scope fixes. Repeat affected interactions and inspect new captures at all required viewports. Retest by ID.
5. **Report and wait.** Ask for feedback or approval under the 03F gate. Repeat only on feedback.

## Validation
- Apply 03F H, N, C, T, K to every rendered PG, including non-core pages. Check accessibility, clipping, tokens, spacing and device behavior. Match fonts, safe areas and density; exclude preview chrome. Separate rasterization from drift.
- Check primary action, focus, keyboard and hover where supported, press, loading, repeated submits, layout jumps, completion/error, entry/exit and reduced motion. Keep app feedback subtle per DESIGN 5.
- Exercise applicable steps in every UF including non-prototyped paths and recovery. Link results by UF-ID. Defer cross-screen checks only until integration. Without a plan reconcile all UX [B] flows in the standalone report.
- Optional `compare_design` only for matching local captures; never use pixel difference as the verdict.

## Output
In the plan or standalone report:
- Use [compact 03F evidence](design/03f-design-rubric.md#compact-evidence) with the PG reference and revision. Link retest captures and carry forward open checks.
- Show `PG | round n/5`, all required views (before/after if changed), fixes, actual advisor use and unverified checks. Fixture approval covers only the rendered scope.

## Stop conditions
- Missing spec or flow → 02. Missing, changed or conflicting design evidence → 03. Do not retarget a comparison. If required renders cannot be inspected, mark UNVERIFIED and stop; code alone is insufficient.
- Ask before changing flow, role, endpoint or dependencies. For token/rule changes propose exact DESIGN edits and affected PGs, renew approvals, update frames and handoff where applicable and re-audit before coding. Keep token code in sync.
- After round 5 stop and report unresolved items. Silence and round limits never mean approval.
