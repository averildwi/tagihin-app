# 05 — Independent frontend audit

> Track: **app** (01–07) — requires PRD and API_SPEC. For public pages (landing, portfolio, pricing, event) use [showcase/08-prompt-showcase.md](../showcase/08-prompt-showcase.md); this prompt never reads `SHOWCASE_*` files.

## Objective
Decide READY or FIX FIRST in a fresh session independent of the spec author.

## Required inputs
- `docs/FE_BRIEF.md`, `docs/UX.md`, `docs/DESIGN.md`, `docs/FE_DECISIONS.md` and `docs/FE_CONTRACT.md`; backend PRD and API_SPEC.
- Platform sections 2, 3 and 6; use 4–5 to check decisions and contract. Backend skills: `nest-response-and-errors`, `nest-validation-and-config`, `nest-auth-and-security`.
- [Mode dan tier](../00-README.md#mode-dan-tier), [03F](design/03f-design-rubric.md) scope and applicable checks, existing evidence. Only for configured or recorded advice: [permissions](integrations/00-integrations.md).

## Scope
Write only `docs/FE_AUDIT.md`. No input edits, generators, design sessions or remote calls. Use existing local evidence. Missing optional tools alone are not failures. Do not demand 07-only tests before implementation.

## Procedure
1. Rebuild coverage from PRD, brief and UX, not export counts. Match mode, tier, legacy defaults, owner-approved core list, first PG and DESIGN 1. Require exactly one valid [A] assignment per PG.
2. Check [C]+[D] except for permitted named backlog entries. Verify A/B/C, any mix, actual viewports including the uncropped phone render, and approval. Compare selected work to the chosen direction, not rejected experiments.
3. Inspect the applicable evidence below. Check 03F coverage, evidence links, measurements, retests and scoped SHOULD decisions. Reject unsupported grouped passes.

| Applies to | Verify |
|---|---|
| 03A, every mode | Verify the [V comparison](design/03f-design-rubric.md#visual-direction) for all three pairs and the same UX focus. Comparison failures block even if one variant wins; unrelated defects in rejected work do not. |
| FigCraft modes | [03E index](design/03e-design-handoff.md#index-template), revision, source, export date/folder, module approvals, explicit carry-forwards and 03B–D evidence. |
| `frame` | Exports and overrides for roles, ownership, denial, states, viewports and themes. Distinct variants for changed actions or layout; shared examples for identical cases or token-only themes. |
| `lab` | Approved captures and lab notes for each required PG. No FigCraft index for `code-first`. |
| `pattern` | [C]+[D] → DESIGN 7–8, role actions, responsive layout and all states. In FigCraft verify module mappings and shared examples. No final page PNG or visual verdict required yet. |
| 03D | Tested primary and critical UFs, return, recovery and approval. `prototype-only` is flow evidence, never a page reference. Verify all named hybrid experiments separately. |

## Validation
**Access (UX vs API_SPEC)**
- Every `v`/`o` in the role matrices: every endpoint the screen calls allows that role. Every `x`: the denied case has a destination.
- Per-resource roles: every gated action matches the PRD table, including relation-based roles. Resource selection and the "no resource yet" case are specified.
- Role-, per-resource- and ownership-gated actions inside screens match the backend rules. Nothing depends on hidden UI alone.
- Every role has a landing screen after login, and the role is read from `/auth/me`.
- No copy reveals whether an account exists (login, resend OTP, forgot password).

**States**
- Every Page Spec has all required STATE lines (the 4 base lines plus the platform's extra lines). None is blank, and every `n/a` has a reason.
- Every list screen has a loading skeleton, an empty state with a CTA, an error state with retry, and pagination from `meta`.
- Every form handles submitting, field errors from 400, 409, 429 and success feedback.
- Every flow in [B] is classified. Verify one primary per role, all critical jobs from the brief and complete secondary/supporting paths. Check failure branches and the platform's entry points even when no prototype is due.

**Contract**
- Every endpoint in UX exists in the API_SPEC with the same method and path, and every field shown exists in its Response.
- The error mapping covers every error of every endpoint used.
- The read mode of each endpoint matches its backend marker: `Paginated` -> page, `RawResponse` -> raw, otherwise plain.
- Session handling is consistent and matches the platform file.
- Env / config names are consistent, there is no production URL fallback, and there is no secret in client code.

**Design**
- Cross-check `PRIORITAS`, [D], `AKSI`, tabs, shortcut reasons and role/state changes against the 03F row for 02. Wireframes cannot prove visual success.
- The token code in DESIGN 6 matches sections 2-5. Compare the runtime file too if already implemented. No component spec contains a raw color. Every text pair has an AA ratio.
- Every PRD status (and every displayed per-resource role) has a mapping.
- The negative rules can be checked, and no wireframe or component spec contradicts them.

**Cross-checks**
- Apply every platform section 6 check. Flag contradictions, undefined terms and flows impossible with the API.
- Trace each F-ID to PGs or `backend-only`; each PG needs an F-ID. Every API gap names the affected PG.
- Check advisor use against phase, platform, scope and consent. Do not replay calls. Flag unauthorized disclosure, retrieval, costs, dependencies or competing design authorities.

## Output
1. Verdict: READY / FIX FIRST. Include mode, tier, first PG, reference counts and applicable approved revision.
2. Record PASS / FAIL / UNVERIFIED with location. Findings: `# | severity (blocker/major/minor) | doc + section | problem | suggested fix`. Tag backend changes `backend`.
3. Include actual 05 advisor use if applicable. Ask up to five owner-only questions. No praise or rewrites.

## Stop conditions
Missing, conflicting, unapproved or unverified required evidence, unresolved gates or blocking contradictions mean FIX FIRST. Route fixes to their source; do not start 06 until READY.
