# 02 — UX specification

> Track: **app** (01–07) — requires PRD and API_SPEC. For public pages (landing, portfolio, pricing, event) use [showcase/08-prompt-showcase.md](../showcase/08-prompt-showcase.md); this prompt never reads `SHOWCASE_*` files.

## Objective
Describe where users go, who has access and what they experience. No styling or implementation.

## Required inputs
- Start with `<BRIEF>` or `docs/FE_BRIEF.md`, not its template. Use explicit paths, not directory scans. Read relevant headings or line ranges when supported. Do not reread unchanged files.
- Selected platform section 2, [tier rules](../00-README.md#mode-dan-tier) and [03F row 02](design/03f-design-rubric.md#scope-and-decisions) with only its planning checks. No render verdicts.
- Use relevant roles, features, endpoints and access rules from the brief's PRD and API_SPEC. Consult FE_CONTRACT and DESIGN when available. Only for enabled or unresolved 02 advisors: [permissions](integrations/00-integrations.md), local usability only.

## Scope
Choose the task before writing. Never add features, roles or endpoints. Backend access rules apply even to hidden actions.

| Task | Inputs and write boundary |
|---|---|
| Full UX | Inventory all in-scope PGs. Produce sections 1–8 per tier. |
| One-page | Use the named PG's existing [A]+[B], related patterns and dependencies. Write **only** that PG's [C]+[D]. This overrides full-document instructions, not product rules or project approval gates. |

In one-page mode, other PGs are context. Preserve [A], [B], order, references, metadata and unrelated text. Do not rebuild coverage, exclusions or backlog. Missing context? Ask for the specific dependency, never regenerate the whole UX.

## Procedure
1. **Preflight (02A) — read-only, before any write tool.** Check the assigned scope, role, target PG goal and parameters, required flows, contracts the page needs and [03F row 02](design/03f-design-rubric.md#scope-and-decisions) planning rules against the brief and existing sources. Identify missing mandatory data and separate it from minor notes. Check existing sources before asking; resolve applicable unknowns in one message (max 8 questions), separating backend contract gaps from product choices and avoiding unrelated project decisions.
   - **BLOCKED:** a conflict, missing mandatory data or missing owner decision — including a SHOULD rule without a valid exception — blocks writing. Report `UX PREFLIGHT: BLOCKED`, cite the competing requirements and affected PG/UF, offer options that preserve access and ask the minimum questions needed for a decision. End the turn before any write tool, including drafts, formatting or metadata. Sketch unaffected ideas only in the reply. Do not infer an owner choice from a preference; a draft label is not authorization. MUST rules cannot be waived.
   - **READY:** if no blocker remains, report `UX PREFLIGHT: READY` before editing, then continue to step 2 without asking for approval that is not required. READY allows writing the draft only; it is not UX or 03A approval.
2. **Write (02B) — only after READY.** In full mode confirm the first A/B/C PG and core set with the owner. In one-page mode change only the named PG's [C]+[D] and preserve every other section byte-for-byte. Write the output for the mode, keep unrelated deltas in the reply, verify the targeted diff or changed ranges before reporting, and wait for approval of the result.

## Validation
- Reconcile [A] with [C]+[D] for the assigned scope only. Check roles, ownership, states, recovery and responsive differences. In full mode only approved `backlog` PGs may lack specs.
- Compare destinations by PG and parameters, not labels. Mark a justified tab/tile duplicate `shortcut: <target + role + reason>` in `AKSI`. Never remove access to fit a grid.
- Check ownership explicitly; never write only “authorized users”. Use neutral login, resend OTP and forgot-password messages (`nest-auth-and-security` rule 12).
- Lists use platform conventions, `page`, `limit` ≤100, `meta.totalPages` and API_SPEC filters only.

## Output
Write `docs/UX.md` in English; quote UI copy in the brief's language.

**One-page:** when unblocked, use only items 3 and 4 below. Add their section headers if missing. Report relevant deltas for shared patterns, traceability, API gaps and open decisions in the reply, not new document sections.

**Full UX:** use all eight numbered sections below.

1. **Map + Role Matrix [A]**: platform route tree or navigation map, then:
   ```
   Page ID     Halaman        Route              ROLE1  ROLE2  PUBLIC
   ----------  -------------  -----------------  -----  -----  ------
   PG-<A>-<n>  <nama>         <route>             v      o      x
   ```
   - Columns are exactly the backend app-wide role enum names, plus `PUBLIC` if the app has screens without login.
   - `v` = allow, `x` = deny, `o` = allowed with a rule (state the rule under the table).
   - A cell may be `v`/`o` only if every endpoint the page calls allows that role in the API_SPEC access matrix.
   - For resource roles, add a second matrix using exact PRD roles, including relationship-based ones. Explain selection, switching and no-resource behavior.
   - State the post-login landing per role and every denial destination (redirect or forbidden state).
   - Below the matrices record mode, tier, first-build PG and exactly one `PG | core / non-core | reference | reason or reusable pattern` per PG. Use the tier rules for `frame`, `lab`, `pattern` or `backlog`.
   - For `pattern`, name the shell, shared patterns and state needs, not visual styling.
2. **User flows per role [B]**: one ASCII `UF-<ROLE>-<n>` per job, entry to completion. Name each step's PG and endpoint.
   - Tag one `primary` per role, additional owner-confirmed risks `critical`, others `secondary` or `supporting`. Cite the source for priorities; do not assume usage frequency.
   - Include platform entry points, validation, 401/403/404/409/429, network failure and empty results.
   - Include every enabled auth flow per `nest-auth-and-security` rule 21: registration, OTP, login, forgot/reset, change, logout and logout-all.
3. **Page Specs [C]**: one per required PG using this template. Use the platform's exact final line.
   ```
   HALAMAN : <nama>                         (PG-<AREA>-<n>)
   ROUTE   : <route>
   ROLE    : <who; which actions are role-, per-resource-role- or ownership-gated>
   FITUR   : <F-IDs from the PRD>
   DATA    : <METHOD /api/path per block; page/limit/sort/filter params; exact fields shown>
   AKSI    : <tap/click what -> goes where / calls which endpoint / what changes on screen>
   PRIORITAS : fokus=<one element>; sekunder=<up to two>; tersier=<remaining elements>
   STATE   : loading   -> <skeleton shape or spinner, and where>
             empty     -> <message + CTA>
             error     -> <message + retry; which errors land on fields>
             forbidden -> <redirect target or message>
             <the platform's extra required STATE lines>
   <LAYOUT line from the platform file>
   ```
   - Name actual elements. Use `none` for empty priority groups. Note replacement focus by role or state, e.g. retry instead of a list.
   - No blank STATE entries. Include platform states, justify every `n/a`, add states such as submitting or partial data when needed.
4. **Wireframes [D]**: ASCII per specced PG, smallest first. Reflect `PRIORITAS`, no colors or fonts.
5. **Page backlog**: deferred IDs, routes, purposes, F-IDs and endpoints. List excluded pages separately with reasons.
6. **Shared UI patterns**: name each pattern used on multiple screens and its PGs.
7. **Traceability**: `F-ID → PGs → endpoints`. Flag unmapped features or screens; identify intentional backend-only features.
8. **Gaps in API**: missing fields, filters, counts or endpoints with affected PGs. Never invent a fix.

Report assumptions and actual advisor use if applicable. For full UX include open questions in the document.

## Stop conditions
- Stop for owner approval. A one-page draft neither approves UX nor changes the project scope. Full UX and coverage approval remain prerequisites for 03 and 04.
- For an approved backlog PG, propose its DESIGN 7–8 mapping. Only a separately authorized follow-up may change its [A] entry to `pattern` and remove the backlog row. Re-audit before coding.
