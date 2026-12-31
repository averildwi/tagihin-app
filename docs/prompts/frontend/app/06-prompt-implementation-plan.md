# 06 — Implementation plan

> Track: **app** (01–07) — requires PRD and API_SPEC. For public pages (landing, portfolio, pricing, event) use [showcase/08-prompt-showcase.md](../showcase/08-prompt-showcase.md); this prompt never reads `SHOWCASE_*` files.

## Objective
After a READY audit, write `docs/FE_IMPLEMENTATION_PLAN.md`. Plan only: no coding, generators, installations, advisor calls or connections.

## Required inputs
- Brief, UX, DESIGN, FE_DECISIONS, FE_CONTRACT and FE_AUDIT in `docs/`; selected platform sections 3 and 7.
- Repository `AGENTS.md`, [git-workflow](../skills/git-workflow/SKILL.md), [07](07-prompt-polish.md#validation) acceptance checks and relevant [03F](design/03f-design-rubric.md) IDs.
- FigCraft modes only: [03E index](design/03e-design-handoff.md#index-template) and relevant exports, read-only. For configured 06/07 or legacy advisor entries only: [permissions](integrations/00-integrations.md).

## Scope
Plan all in-scope PGs, including auth. Match brief, UX [A], DESIGN 1 and audited coverage. Use [Mode dan tier](../00-README.md#mode-dan-tier) for plan requirements and legacy scope.

Follow the order below unless approved specs require otherwise. A planned action is never permission or evidence of use.

## Procedure
0. **Generators:** platform section 7. One unmodified commit per generator ([git-workflow](../skills/git-workflow/SKILL.md) rule 6). Never hand-write generated output.
1. **Foundation:** token file, fonts, root theme, locale, language, env loading and example, lint and analysis setup. Optional dev-only styleguide excluded from release.
2. **Contract:** API client, envelope/error types, error mapper and first screen types per FE_CONTRACT 1–3 and 8.
3. **First core PG:** use the approved 03A choice and final reference, shell, shared blocks and states. If auth is unavailable, render in isolation with contract fixtures. Never bypass access checks.
   - Run 07 and wait for explicit approval. Record this PG for pattern reuse, not as a substitute for other references. Fixture approval is not integration sign-off.
4. **Auth and shared UI:** implement enabled login, registration, OTP, password recovery/change, session storage, `/auth/me`, role landing, guards, logout, logout-all and push registration/removal.
   - Reuse existing auth screens. Require working auth before connecting protected screens.
   - Extend DESIGN 7–8: navigation, resource selection, shared states, skeletons, feedback, dialogs, pagination and badges.
5. **Screens:** connect fixtures to real data, test real states and resume 07 within the same round budget when rendering changes. Build remaining screens in UF order.
6. **Final pass:** replay all UFs after integration, including denial, recovery and device checks. Run the full platform gate, release build and section 7 greps. Document env/config and local backend startup in README.

## Validation
- Verify the audited revision, date, exports and module approvals before planning or generating in FigCraft modes. Recheck the revision before each step. Never edit the index.
- Resolve each PG by [07 reference rules](07-prompt-polish.md#scope). For named `backlog` PGs schedule 02 one-page approval and affected audit before coding. Never use a prototype, experiment or generated snippet as production code.
- Reconcile all PGs, modules, exceptions and required flows with implementation and 07 evidence. Completion requires integrated pages, every applicable STATE observed, every UF tested and owner-approved polish. Unverified required checks stay open.

## Output
For each step supply:

| Field | Required detail |
|---|---|
| Change | Full file paths; PG, F-ID and UF-ID; `feat/<topic>`; `type(scope): description` in lowercase imperative English. One complete commit including types, copy and states. Split steps over ~8 files. Verification follows [git-workflow](../skills/git-workflow/SKILL.md) rule 5 and platform section 7. |
| Design | `PG → reference + source → production path → 07 evidence`. Link shared rules, DESIGN sections, `PRIORITAS`, applicable rubric IDs, scoped exceptions and observable layout, token, state and interaction checks. |
| Tests | Platform section 7 commands, not backend lint globs. Include STATE triggers, section 3 viewports and 07 screenshots. Map every UF-ID to a runnable step, even without a prototype. |
| Flow results | During execution fill `UF-ID + role → steps and branches → expected vs actual → evidence → result`. Keep blocked tests pending. |
| Advisors | Matching 06 build / 07 polish entries only: ID, source, scope, permission and fallback. Otherwise `None`. A plan grants no permission. |
| Open items | Owner decisions and risks. Log reusable patterns and confirmed, changed or missing platform defaults in `docs/FE_NOTES.md` during execution. |

Include these execution instructions:
- Read approved specs per step. Recheck advisor permissions separately for 06 and 07. Apply platform rules to external patterns and log actual use.
- Follow [git-workflow](../skills/git-workflow/SKILL.md) on every step: branch before the first edit, stage specific files, atomic commit, report the hash and subject. The platform section 7 gate must pass before each commit; never commit red or use `--no-verify`, and never push, merge, rebase or amend.
- Run 07 after every screen, including auth. Record screenshots, rubric results, interactions and owner approval before moving on. Carry fixture-only gaps into integration.
- End the plan with a `step → status` checklist, initially `todo`.

## Stop conditions
- Stop on audit mismatch, changed evidence or missing coverage. Route scope, permission, design, flow, endpoint or platform changes through owner approval and affected audit. Ask before adding dependencies.
- No blanket staging (`git add .`), push or merge. If unavoidable, mark the exact command `needs user approval`. Plan backend fixes in their own repo, branch and commit, never inside a frontend step.
