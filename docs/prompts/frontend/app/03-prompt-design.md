# 03 — Design workflow

> Track: **app** (01–07) — requires PRD and API_SPEC. For public pages (landing, portfolio, pricing, event) use [showcase/08-prompt-showcase.md](../showcase/08-prompt-showcase.md); this prompt never reads `SHOWCASE_*` files.

## Objective
Choose a distinctive direction, then document the approved system. Start after UX approval; 04 may run in parallel.

## Required inputs
- Start with `<BRIEF>` or `docs/FE_BRIEF.md` and `docs/UX.md`. Use named paths, relevant headings or line ranges, not directory scans. Skip the brief template and unchanged material.
- For readiness use only the [tier rules](../00-README.md#mode-dan-tier), [03A prerequisites](design/03a-design-exploration.md#required-inputs) and, for FigCraft modes, the [access boundary](integrations/figcraft.md#access-boundary).
- For execution add selected platform section 3, section 8 before framework APIs, named design references and active [03F](design/03f-design-rubric.md#scope-and-decisions) categories. For enabled or unresolved advisors only, check [permissions](integrations/00-integrations.md).

## Scope
### Readiness
Check documents first, even for a single target PG. Report both lines with evidence and the next action:

- `DOCUMENT READY | DOCUMENT BLOCKED` — reconcile mode, tier, actual scope, first PG, UX [A] references, [B] flows, [C]+[D] including `PRIORITAS`, shared patterns (UX 6), owner approval and required design write authorization.
- `TOOL READY | TOOL BLOCKED | TOOL UNVERIFIED` — use direct operational evidence only. For `code-first`, FigCraft is `N/A`. A named CLI, asset or folder does not prove access.

In FigCraft modes all PGs in the approved project scope require complete approved specs and wireframes before 03A. Context-only routes are not deliverables. One-page mode narrows the edit, not this gate. Missing evidence in an excerpt is not proof about the original project.

**Read-only or document-blocked?** Report missing evidence and stop. No CLI, MCP, scratch writes, renders or later prompts. Without a tool check report `TOOL UNVERIFIED`, not a tool failure. A readiness report never grants permission.

### Execution
Only 03 may edit explicitly authorized design files. Use fake data. No production code or changes to UX, roles, actions or endpoints. Read only the active subprompt. Defer the output schema until finalizing DESIGN.

| Mode | Route |
|---|---|
| `code-first` | 03A including required lab previews → DESIGN. Skip FigCraft, 03B–E and the index. |
| `figcraft-first` | Require [operational preflight](integrations/figcraft.md#preflight) and `TOOL READY`, then 03A–E. Write DESIGN in 03E. |
| `hybrid` | Same FigCraft route plus isolated code experiments for every named risk. |

## Procedure
Resume at the first incomplete approval after verifying scope, revision and prior decisions. Stop for owner approval at each applicable row.

| Stage | Decision |
|---|---|
| [03A](design/03a-design-exploration.md) | A/B/C comparison on the first core PG, chosen variant or mix, then any other `lab` previews. |
| [03B](design/03b-design-system.md) | Foundations, masters, shared states and reusable patterns. |
| [03C](design/03c-screen-design.md) | Required `frame` PGs and `pattern` mappings by module. |
| [03D](design/03d-prototyping.md) | Primary and critical paths, including recovery. |
| [03E](design/03e-design-handoff.md) | Approved revision, exports, index and DESIGN. |

## Validation
- Reconcile brief and UX [A]. Each specified PG needs [C]+[D], `PRIORITAS` and a valid reference. No silent mode changes or missing-frame substitutions.
- Apply both readiness checks above. Never substitute a one-page draft for project approval.
- Reuse existing approved values. List changes and reasons. Resolve dependencies with 04 before 05.
- Apply 03F gates to the A/B/C comparison and selected work. At finalization apply the self-check in section 11 below.

## Output
Write `docs/DESIGN.md` once from the approved direction, not a new alternative. Preserve all 11 sections even for `small` (shorten examples).

1. **Direction**: mode, tier, UX [A] link, first PG, choice/mix, evidence, revision if applicable, 03F comparison link, results and scoped exceptions. Include mood, what to take/avoid from references, three signature decisions and any approved mascot header.
2. **Color roles**: semantic tokens only, each with its light value (and dark value if the brief wants dark mode):
   `canvas, surface, surface-muted, border, ink, ink-muted, primary, primary-fg, danger, danger-fg, warning, success, info, focus` (+ `accent` if the direction needs one).
   Report contrast ratios for every rendered pair using 03F C3.
3. **Status mapping**: every PRD status and displayed resource role as `enum → localized label → background/text/border tokens → icon`. Give computed badges their own table.
4. **Typography**: the fonts (how they are loaded on this platform), then the scale (size / line height / weight) for display, h1, h2, h3, body, small, caption and numerals. Give the max line length for body text.
5. **Space, radius, elevation, motion**: the spacing scale, radius per component size, the border-vs-shadow (or elevation) rule, then a motion table:

   | Element | Trigger | What changes | Duration | Easing |
   |---|---|---|---|---|
   | Primary button | press | scale 1 -> 0.98 | 100ms | ease-out |

   Replace the example with actual interactions including exits. Keep app feedback subtle; reserve sticky stacks and large scroll effects for landing/portfolio pages. Reduced motion skips movement and reveals, never focus, press or loading feedback.
6. **Tokens file**: specify exact production code and platform path without editing the app. Map the base library to project tokens. Once implemented, the code is authoritative; sections 2–5 and approved variables must match it 1:1.
7. **Layout shells**: ASCII sketch per UX area (public, auth, roles), platform breakpoints or size classes, navigation by size and max content width.
8. **Components**: variants, sizes and platform interaction states. Use semantic roles, not raw colors or palette steps. Specify one icon set, size and stroke rule.
   - Include UX 6, buttons, fields, select, checkbox, dialog, feedback, lists/tables, cards, badges/chips, pagination or infinite footer, skeleton, empty, error, forbidden and platform states.
   - Map every `pattern` PG or group to its shell, components, responsive behavior, states and approved examples.
9. **Negative rules**: at least 10 concrete prohibitions. Label each `code`, `render` or `interaction`. Include:
   - Translate [03F](design/03f-design-rubric.md) H3–H5, N1–N3, C3, T1–T2 and T4 into project rules for actions, illustration limits, menus, contrast, type and nested cards. Preserve levels and approved exceptions.
   - No default purple/indigo gradient, emoji icons, raw colors outside tokens, centered body paragraphs on app screens or unlabeled icon controls.
   - No full-screen spinner when the content shape is known; use a skeleton. Include platform prohibitions and brief dislikes.
10. **Content and voice**: language, tone, button verbs, date/time/number/currency formats and display of backend errors per FE_CONTRACT.
11. **Self-check**: PASS/FAIL with evidence for each: PG coverage, status mappings, AA contrast, token agreement, observable negative rules, 03F gate and no raw component colors.

## Stop conditions
Return to 02 on missing coverage or flow decisions. Missing access, required evidence or owner approval blocks progress. Never overwrite an approved design. Obtain DESIGN approval before 05.
