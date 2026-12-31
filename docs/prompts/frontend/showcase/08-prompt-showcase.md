# 08 — Showcase page (landing, portfolio, pricing, event)

## Objective
Build and prove one public showcase page for the surface named in the brief, without a backend. Code-first only: brief, three coded directions, one system, the built page, then evidence. No FigCraft, no PRD, no API contract, no advisor.

## Required inputs
- `docs/SHOWCASE_BRIEF.md` from [brief.template.md](brief.template.md). If it does not exist yet, start at L1 with the template.
- [patterns.md](patterns.md) for the surface blueprint, signature and supporting catalog, defaults and budgets; [rubric.md](rubric.md) and the [03F](../app/design/03f-design-rubric.md) rows it reuses.
- Section 9 of the platform file named in the brief (not sections 1–8): [Next.js](../platforms/next.md#9-showcase-track-08) or [React + Vite](../platforms/react-vite.md#9-showcase-track-08); section 8 before naming framework APIs. React + Vite requires build-time prerendering from L2 on.
- [resources.md](resources.md) for recipes, support and measurement sources. [git-workflow](../skills/git-workflow/SKILL.md) before any repo write in L2-L4.
- `showcase/scripts/` when a reference template is attached or L4 runs: `dna.py` (extraction + diff), `audit.py` (fidelity + content gates), `verify.mjs` (browser evidence + snapshot), `tests/run_tests.py`; read [showcase/scripts/README.md](scripts/README.md) once. Python 3 stdlib only; `verify.mjs` uses the app's Playwright (already required by L4).
- [integrations/00-integrations.md](integrations/00-integrations.md) only when the brief has an enabled or unresolved design integration row; then read only the matching optional file for the active phase. Disabled or absent = off.
- Read only the active gate's inputs. Do not scan folders or load the whole kit.

## Scope
- One page, one route, one surface: `landing` / `portfolio` / `pricing` / `event`. Never add roles, login, endpoints, CMS, extra pages or analytics scripts.
- Write boundaries: L1 `docs/SHOWCASE_BRIEF.md`; L2 lab routes and the prerender/build config named in the brief (React + Vite only); L3–L4 the showcase route, its components and styles, the token file and build/prerender config named in the brief, `docs/SHOWCASE_DESIGN.md`, `docs/SHOWCASE_REPORT.md` and `design/showcase/evidence/`. Never edit `docs/FE_*`, `docs/UX.md`, app screens or another track's output. Track app keeps 01–07.
- If the brief asks for an API-backed form, auth area, payment or per-user data, stop and send that piece to track app (01–07). Never fake an endpoint.
- Every `?` is a question for the owner, never a guess. Ask in one message (max 8 questions, each with the consequence of the choice). Never invent content, numbers, logos, testimonials or credentials.
- Design integrations are optional advice, never authorities: the approved brief, `showcase/patterns.md`, `showcase/rubric.md` and `docs/SHOWCASE_DESIGN.md` prevail. Advisors never add FigCraft, modes, tiers, dependencies, pages or content. Never create a parallel `DESIGN.md` or `MASTER.md`; antislop uses `docs/SHOWCASE_DESIGN.md`.
- **Promotion to a design system (separate task).** Turning the page into a reusable design system (for example with `html-to-design-system`) is never part of L1–L4. Only an owner-approved READY production page may be frozen and handed to that task as its single sample. L2 previews, L3 drafts, snapshots and unapproved builds are never samples. `SHOWCASE_DESIGN.md` is this page's plan, not a reusable design system.
- Gates are stops, not phases to blend. Silence, scores and round limits never mean approval.

```text
SHOWCASE_BRIEF.md → L1 Brief → [L1.5 Reference DNA: dna.py + LOCKED/FLEX] → L2 Pass 1 (Art Direction) → L2 Pass 2 (Guardrails) + audit.py --preview → owner picks → L3 System → owner approves → L3 Build → L4 Polish (verify.mjs + audit.py + dna.py --diff) → owner approves → [separate later task: design-system promotion]
```

## Procedure

### L1 — Brief
- **Inputs.** [brief.template.md](brief.template.md), owner answers.
- **Do.** If `docs/SHOWCASE_BRIEF.md` is missing, copy the template and interview the owner. Check: valid `Surface`, `Showcase mode` (`clean` or `flagship`), platform and language, prerender approach when the platform section 9 requires it (React + Vite), one route, real primary and secondary CTA destinations, content spec rows with a `Status`, brand assets, media attribution placement (`footer-and-micro` default for clean hero folds), budget overrides, theme, viewports, allowed dependencies, integration rows (enabled, platform, phases, source, permissions; default off), references with their fields (`Design reference type`: `owned-template` / `inspiration` / `none`; `DNA lock`: yes/no; `Reference range`: tight / balanced / wide; `Fidelity floor`: default 75, 80 for Faithful), lab authorization. For rows marked `none`, propose skip or merge from the surface blueprint; never fill gaps with invented copy.
- **Report.** `SHOWCASE L1: READY` (no `?` left) or `SHOWCASE L1: BLOCKED` (list every missing field; no further writing).
- **Output.** `docs/SHOWCASE_BRIEF.md`.
- **Stop.** Wait for explicit brief approval and `Authorize L2 lab writes: yes` before L1.5/L2.

### L1.5 — Reference DNA (required when any visual reference is supplied)
- **Inputs.** The HTML template / live URL / video / screenshots listed in the brief's *References*, the brief's reference fields (`Design reference type`, `DNA lock`, `Reference range`, `Fidelity floor`), and `showcase/scripts/dna.py`.
- **Do.** Before writing any L2 code, turn the reference into measurable DNA under `design/showcase/evidence/reference-dna/`:
  1. **Machine snapshot.** `python showcase/scripts/dna.py <ref.html> > design/showcase/evidence/reference-dna/dna.json` and `python showcase/scripts/dna.py --md <ref.html> > design/showcase/evidence/reference-dna/dna.md`. For a live URL, save the rendered reference HTML first (for example a Playwright `page.content()` dump) and run the script on that file.
  2. **Code study.** Read the reference source itself section by section and write `reference-dna/study.md`: per section → layout, card/component style, motion (trigger + effect + timing), vectors, and the code snippet that does it. L2–L3 build from this file, not from memory.
  3. **Rendered check.** Capture the reference at the required viewports and inspect fold, section rhythm, fast scroll and reduced motion; note what a static screenshot cannot show.
  4. **LOCKED / FLEX table** in `reference-dna.md`: LOCKED = design language (fonts and type scale, radius set, spacing rhythm, motion vocabulary, vector style, component shapes, palette roles and contrast); FLEX = composition (hero arrangement, section order within the brief, grid splits, which component carries which content) — moved only as far as `Reference range` allows (`tight` / `balanced` / `wide`).
  5. **Kit precedence (non-negotiable).** The kit's MUSTs outrank the reference. A reference that hijacks scroll (Lenis or similar smooth-scroll) keeps its visual language but not that behaviour (M6); fonts are self-hosted instead of loaded from a CDN (PF3); JS stays inside the PF2 budget; the hero, promise and CTA exist without JS (V1/M3). Record every such override under *Avoid*.
- **Output `design/showcase/evidence/reference-dna.md`** (short, measurable; link the files in `reference-dna/`):
  - **Hero architecture:** full-bleed stage vs split vs centered; approximate visual-to-copy coverage %; layering (photo, scrim, grain, canvas).
  - **Typography tension:** display vs body ratio, `line-height`, `letter-spacing`, max H1 lines (no awkward orphans), single-family vs pairing.
  - **Color & surface polarity:** canvas, dark/contrast panel, accent energy, section-to-section rhythm (light → dark transitions).
  - **Shape & depth language:** radius scale, border vs filled surface, scrim softness, texture/grain.
  - **Above-the-fold cleanliness:** what earns space in fold 1, and what moves below/to footer (e.g., long license credits).
  - **Interactive story rhythm:** how the reference turns domain content into working modules and transitions.
  - **LOCKED / FLEX + reference range + fidelity floor:** the locked traits verbatim, what may recompose, the floor (default 80 for Faithful, 75 for Mix/Stretch with `--free-layout`).
  - **Take / Adapt / Avoid:** explicit adaptation rules to the project's own brand, assets and facts (never copy 1:1; re-author the reference's code traits in the project stack, do not paste its markup).
- **Skip if.** The brief lists `References: none` (then `DNA lock` is `no` and D1 is N/A).

### L2 — Direction (two distinct passes on coded previews)
- **Inputs.** Approved brief (content spec, `Showcase mode`, assets and integration rows); `reference-dna.md` + `reference-dna/` (when present); `showcase/scripts/` when `DNA lock: yes` (audit.py, verify.mjs); [patterns.md](patterns.md) surface blueprint + matching `clean` or `flagship` patterns; platform section 9 (on React + Vite prerender covers the lab routes).
- **Do.** First derive the asset gap list (`design/showcase/evidence/direction/assets.md`), then build three working directions A/B/C on the lab routes named in the brief (noindex; no production route or token edits). Each renders the hero plus the first below-fold section (in `flagship` mode, optionally a compact preview of one signature interactive band so pacing is testable) with the same content, CTA, surface and viewports.
  - **Asset gap list.** From the approved content spec and the surface blueprint, list the minimum assets the page needs before coding: `section | asset | count | role | master spec | output target | status | source`. Status is `available` (path from the brief) or `missing`. Reuse one asset across crops before asking for a new one. Save as `design/showcase/evidence/direction/assets.md`.
    - Missing assets: ask the owner in one message (within the 8-question limit): supply it, reuse an existing asset, or drop/merge the section or pattern that needs it. Never invent a photo, logo or fact.
    - Each direction adds any extra assets its signature/modules need as `A / B / C` rows in `assets.md`.
  - **Directions when `DNA lock: yes` (Faithful / Mix / Stretch).** Build the three coded lab directions as ranges of the same locked design language, all with the same brief content, CTA and surface, and each still differing meaningfully on at least 3 of the 5 V1–V5 dimensions: **Faithful** = locked design language on the reference's layout skeleton (floor 80, no `--free-layout`); **Mix** = hero + 1–2 sections recomposed (`--free-layout`); **Stretch** = any section recomposed with a bolder composition (`--free-layout`), still reading as the same designer. When `DNA lock: no`, use the surface blueprint and pattern catalog as before.
  - **Pass 1 — Art Direction & Visual Craft (do this first, without audit overload).**
    - Build A/B/C to genuinely match the bar set in `reference-dna.md` (**production-grade craft, not rough sketches**): full composition, staging, type tension, bold surface contrast, zero accidental empty voids, zero orphan words in H1, respectful media framing, **AND live signature motion + micro-interactions on the rendered chapters** (e.g., wordmark flight, curtain reveal, tactile pill hovers, circular View Transition theme wipe, smooth interactive module transitions). Do **not** defer core craft or signature motion to L3 — L2 only narrows *section count*, never *UI quality*.
    - Every pair differs meaningfully on at least 3 of the 5 direction dimensions of 03F (layout structure, how the focus stands out, typography, shape/material/depth, illustration or motion); no palette swaps (03F V4).
    - Inspect rendered `1280×800` and `360×640` screenshots *with a designer's eye* against `reference-dna.md`. Up to **3 visual refinement rounds** per direction to close obvious craft gaps (orphan headings, cramped/empty columns, weak hierarchy, flat contrast) before running Pass 2.
  - **Pass 2 — Guardrails & Lean Evidence (preserve Pass 1 craft).**
    - Fix contrast (**calibrate scrims/overlays over images; never replace a full-bleed stage with a flat box**), keyboard focus, reduced-motion, no-JS visibility, and responsive overflow at `360×640` / `768×1024` / `1280×800`.
    - **Fidelity audit (when `DNA lock: yes`).** For each direction, snapshot the rendered lab route (`node showcase/scripts/verify.mjs --url <lab-url> --out <tmp-dir> --snapshot`) and run `python showcase/scripts/audit.py <snapshot.html> --ref <reference> --preview [--free-layout for Mix/Stretch] --min <fidelity floor>`. Record the score and drift lines in `comparison.md` next to V1–V5. Drifted LOCKED traits are fixed from the reference's own code or listed for the owner's decision; house gates stay off (`--house` only when the brief asks).
    - **Anti-degradation rule:** Pass 2 fixes must not flatten the composition, type tension, or depth achieved in Pass 1.
    - **Integrations (optional).** Apply only the brief's enabled advisors as a review filter (not a creative straitjacket). Record actions/dials concisely in `design/showcase/evidence/integrations.md`.
    - Keep L2 evidence **lean**: screenshots (`360/768/1280`, plus dark when `both`), motion recording (normal + reduced), `assets.md`, and a concise `comparison.md` (V1–V5 + direction declarations + brief effect × mode matrix). Defer heavy Lighthouse/axe/CPU-throttle/exhaustive JSON dumps to **L4 Polish**.
- **Output.** Lab routes; `design/showcase/evidence/reference-dna.md` + `reference-dna/{dna.json,dna.md,study.md}` (if references exist); `design/showcase/evidence/direction/` with screenshots, recordings, lean `comparison.md` (V1–V5, direction declarations, brief effect × mode matrix, and the fidelity score + drift lines per direction when `DNA lock: yes`), and `assets.md`; `design/showcase/evidence/integrations.md` when any integration row is enabled or reviewed.
- **Stop.** Wait for the owner to pick one direction or a mix. A mix is re-rendered and retested on the lab route; it is not a fourth competitor. Open asset gaps for the chosen direction are resolved in the same owner decision (asset supplied, reuse approved, section dropped or merged); unresolved gaps block L3. Explicit approval is required before L3.

### L3 — System, then build

**System (write, then wait).** Write `docs/SHOWCASE_DESIGN.md` with these 11 sections:
1. **Direction and signature.** Chosen direction or mix, signature + job it serves, supporting kinds, what is deliberately not used, reference take/avoid, the LOCKED/FLEX table with the reference range and fidelity floor, the chosen direction's audit score and drift decisions, evidence link.
2. **Color and surfaces.** Semantic tokens only (`canvas, surface, surface-muted, border, ink, ink-muted, primary, primary-fg, accent, focus, danger, success`), light and dark values where the brief asks for both; contrast for the worst-case composites over mesh, glass or images.
3. **Typography.** Font loading, scale (display, h1, h2, h3, body, small, label), fluid `clamp()` rules, max line length.
4. **Space, grid, radius, elevation.** Container widths, section rhythm, bento or grid areas per breakpoint (360 / 768 / 1280), border-versus-shadow rule.
5. **Motion table.** `element | trigger | change | duration | easing | reduced motion | unsupported`, using the patterns defaults unless overridden.
6. **Effect × mode matrix.** Every effect on the page × `{fine pointer, touch at 360, prefers-reduced-motion, no-JS/unsupported}`.
7. **Section map.** For every content-spec section: job, message, proof or asset, CTA, pattern used, state notes; dropped or merged rows with the reason.
8. **Performance budget.** Named LCP element, font files, image plan from the closed `assets.md`, JS islands, blur/blend layer count, overrides to the defaults.
9. **Tokens file.** Exact path and naming; authoritative once built.
10. **Negative rules and metadata.** At least 10 concrete negative rules (start from the anti-patterns in patterns and any enabled antislop rules that apply; write the purpose line for every retained technique), CTA labels and voice, title/description/OG plan.
11. **Self-check.** PASS/FAIL with evidence for direction, worst-case contrast, matrix completeness, asset gaps closed (`assets.md`), budget, token agreement, negative rules and — when `DNA lock: yes` — DNA fidelity (`dna.py --diff` on the chosen direction ≥ floor, every drift line reviewed or owner-decided).
- **Integrations (optional).** For enabled advisors, record candidates kept or rejected in `design/showcase/evidence/integrations.md`. With antislop enabled, `SHOWCASE_DESIGN.md` is its DESIGN: state each direction's dials in section 1 and derive the purpose/negative rules in section 10; no parallel design system, no auto-install.

- **Stop (system).** Wait for explicit approval of `docs/SHOWCASE_DESIGN.md` and `Authorize L3–L4 build writes: yes`. Do not touch production code before both.

**Build (after approval).**
- **Foundation commit.** Tokens, fonts, root metadata, layout shell. Lab scaffolding stays out of the production build.
- **Section commits.** One commit per section in the approved order: hero first (the LCP element), then each section through the footer. Each commit is complete: copy, assets, states and responsive behavior at 360 / 768 / 1280. Split steps larger than about 8 files. When `DNA lock: yes`, snapshot the section after each commit and run `dna.py --diff`; fidelity must not fall below the floor (a drifted LOCKED trait is fixed before the next section).
- **Git.** Follow [git-workflow](../skills/git-workflow/SKILL.md): branch before the first edit, stage specific files, atomic `type(scope): description` commits, report hash and subject. Gate before every commit from the app folder per platform section 9: Next.js runs `npx eslint .`, `npx tsc --noEmit`, plus `npm run build` when config, `package.json` or the root layout changed; React + Vite runs `npm run lint`, its typecheck (`tsc --noEmit` or `tsc -b`; the default template's `npm run build` covers it), and `npm run build` once prerender or router config exists. Never commit red; never `--no-verify`, push, merge, rebase or amend.
- **Platform section 9.** Apply only the section of the platform named in the brief. Next.js: server components by default, `"use client"` only on the smallest island per effect, `next/font`, `next/image`, metadata. React + Vite: prerendered showcase and lab routes (hero and CTA in the HTML without JS), self-hosted fonts, `<picture>`/`<img>`, metadata in the prerendered head. Lab routes are removed or excluded from the production build and prerender list before L4.
- **Dependencies.** Only packages listed under "Animation dependencies allowed" in the brief. Anything else: ask first with size and reason; never install silently.
- **Spend.** CTA destinations are real; images carry alt text from the content spec. If a token, pattern or budget must change after approval, propose the exact DESIGN edit, get approval, update DESIGN first, then code, and retest affected rows.

### L4 — Polish and proof
- **Inputs.** Built page, approved brief and DESIGN, [rubric.md](rubric.md), platform section 9.
- **Procedure.**
  1. **Render the production build** (`npm run build` and start, or the brief's runner). Capture 360×640, 768×1024, 1280×800, fold and full page. Confirm no lab route is reachable.
  2. **Browser evidence.** From the app repo run `node docs/prompts/frontend/showcase/scripts/verify.mjs --url <production-url> --out design/showcase/evidence/polish --snapshot` (adjust the script path to where the kit was copied). It runs default, `prefers-reduced-motion` and JavaScript-disabled passes per viewport, one keyboard pass, and writes `polish/verify-report.json`, `polish/screens/` and `polish/snapshot.html` (no-JS HTML with same-origin CSS inlined). Fix every reported failure; record warnings. If Playwright is missing in the app, mark the browser rows UNVERIFIED and ask before installing anything.
  3. **DNA and content audit.** When `DNA lock: yes` (otherwise optional): `python …/showcase/scripts/audit.py design/showcase/evidence/polish/snapshot.html --ref design/showcase/evidence/reference-dna/ref.html [--free-layout] --min <fidelity floor>` and `python …/showcase/scripts/dna.py --diff <ref> design/showcase/evidence/polish/snapshot.html [--free-layout]`. Keep the outputs as `polish/audit.txt` and `polish/dna-diff.txt`; quote the score and drift lines in `SHOWCASE_REPORT.md`. House gates (`--house`) run only when the brief asks for them.
  4. **Apply every rubric row.** Observe motion live or recorded; stills cannot prove M rows. Verify all four modes. D1 and D2 apply when `DNA lock: yes`; D2 is SHOULD.
  5. **Measure.** Mobile Lighthouse on the production build, PSI/CrUX when the URL is public, DevTools CPU 4× throttle recording, JS transfer list, LCP element, CLS log, axe, keyboard-only pass, 200% zoom, 320 reflow, worst-case contrast calculation.
  6. **Fix and retest.** At most 5 issues per round: `failed ID | viewport + element + evidence → user impact → fix`. MUST and blockers first. **Anti-degradation:** fixes must preserve approved composition, type tension, scrim depth and visual craft — never flatten a flagship design just to satisfy a check. Rerun the commit gate and the scripts, retest by ID, keep before/after evidence. At most 5 rounds, then report unresolved items.
  7. **Report and wait.** Write `docs/SHOWCASE_REPORT.md`: verdict READY / FIX FIRST; per-ID compact evidence (case line `L4 / surface / revision / viewport + theme`); fidelity score and drift decisions; script outputs; fixes; owner decisions and exceptions; UNVERIFIED list. **READY needs the owner's explicit visual sign-off** — a passing score, a clean report or silence never approves. Wait for owner approval.
  8. **Promotion is a separate task, after READY.** Only once the owner has approved the production page may it be frozen (revision + commit/build id) and handed to a design-system extraction (for example `html-to-design-system`) as its single sample, under its own authorization and gates. Never hand over L2 previews, L3 drafts, pre-fix snapshots or an unapproved build.
  9. **Integrations (optional).** Apply only enabled advisors to observed issues on the production build. With antislop enabled, run the full Delivery Gate for the finished page, keep its report or a repository-relative link in `design/showcase/evidence/integrations.md` (or `polish/`), and fix every Hard Gate failure before READY; map findings to rubric IDs or record them as non-blocking notes. Advisors never replace `SHOWCASE_REPORT.md`, the rubric verdict or owner approval.
- **Evidence files.** `design/showcase/evidence/polish/` with `screens/` (default, reduced motion, no-JS; fold + full page; before/after), `recordings/` (signature in normal and reduced motion), `keyboard.md`, `verify-report.json`, `snapshot.html`, `audit.txt` and `dna-diff.txt` (when `DNA lock: yes`), and `perf/` (Lighthouse report, transfer list, LCP element and CLS values, throttle notes, axe result). Integration notes per stage stay in `design/showcase/evidence/integrations.md`.

## Validation
- Reconcile the content spec with the rendered page: in-scope sections exist, built only from `ready` or owner-approved `draft` rows, nothing invented.
- Every asset maps to a closed row in `design/showcase/evidence/direction/assets.md` (available and used, or owner-approved reuse/substitute); no fake stand-in for a missing photo, logo or fact; credits and alt text follow the content spec.
- Every CTA destination matches the brief; no dead `#` links; no analytics or extra script.
- Token code matches DESIGN 2–5; every effect × mode row is verified by an artifact; lab routes leave the production build.
- DNA (when `DNA lock: yes`): `reference-dna/` (dna.json, dna.md, study.md) and the updated `reference-dna.md` with LOCKED/FLEX, reference range and floor exist; `audit.py` on the L4 snapshot reports fidelity ≥ the brief's floor (with `--free-layout` for recomposed directions); every drift line is fixed or owner-decided (D1). House gates ran only when the brief asked (`--house`).
- Browser evidence: `verify-report.json` has 0 failures (or each failure/UNVERIFIED is accounted for in the report); screenshots cover the required viewports, reduced motion and no-JS.
- Promotion rule: no design-system extraction ran in L1–L4; promotion starts only after the owner's READY sign-off on the production page.
- Every enabled or reviewed integration entry has a row in `design/showcase/evidence/integrations.md` with what was used, skipped or unavailable; advisor output never overrides the brief, DESIGN, rubric or owner decision; antislop Delivery Gate has zero open Hard Gate failures when enabled; no parallel design system file exists.
- Use the compact evidence format of [rubric.md](rubric.md#compact-evidence). Never infer a measurement, contrast ratio or behavior from appearance. Unverified checks stay open.

## Output

| Output (relative to the app repo) | Gate | Content |
|---|---|---|
| `docs/SHOWCASE_BRIEF.md` | L1 | Surface, `Showcase mode`, goal, content spec, media attribution placement, constraints, references, authorizations |
| `design/showcase/evidence/reference-dna.md` + `reference-dna/` | L1.5 | Measurable visual anatomy (when references exist) + `dna.json`, `dna.md`, `study.md`, LOCKED/FLEX, reference range, fidelity floor |
| lab route files | L2 | Three coded directions Faithful / Mix / Stretch when `DNA lock: yes` (Pass 1 Art Direction → Pass 2 Guardrails); removed or excluded from the production build before L4 |
| `design/showcase/evidence/direction/` | L2 | Screenshots, recordings, lean `comparison.md` (V1–V5 + fidelity score and drift lines per direction when `DNA lock: yes`), effect × mode matrix per direction, `assets.md` (minimum asset list, status, gaps) |
| `design/showcase/evidence/integrations.md` | L2–L4 | Per-stage optional advisor notes: used/skipped/unavailable, actions, impact, data/code/credits/deps; antislop Design Read, dials and Delivery Gate summary/link |
| `docs/SHOWCASE_DESIGN.md` | L3 | 11 sections: chosen direction, tokens, motion table, effect × mode matrix, section map, budget, negative rules |
| Showcase route, components, styles, token file | L3 | Production code with one commit per step |
| `docs/SHOWCASE_REPORT.md` | L4 | Verdict, per-ID PASS/FAIL/UNVERIFIED/N/A, fixes, exceptions |
| `design/showcase/evidence/polish/` | L4 | Screenshots, recordings, keyboard notes, `verify-report.json`, `snapshot.html`, `audit.txt` + `dna-diff.txt` (DNA lock), performance and accessibility results |
| design-system promotion (separate task) | after L4 READY + owner sign-off | Frozen approved production page as the single sample of a design-system extraction; never a preview or unapproved build |

Not produced by this track: `PRD.md`, `API_SPEC.md`, `docs/UX.md`, `FE_*` docs, FigCraft files, deploys.

## Stop conditions
- Brief incomplete, conflicting, or any `?` unanswered → stay at L1 and ask.
- Missing `Authorize` for the next gate → stop before writing.
- Brief needs an API, auth, payment or per-user data → route that piece to track app (01–07); do not build it here.
- Platform cannot prerender the showcase route (plain React + Vite SPA) and the owner will not add prerender → stop at L1 and offer a platform that can (platform section 9).
- An asset needed by the chosen direction is still `missing` in `assets.md` → stay at L2; enter L3 only after the owner supplies it, approves a reuse, or drops/merges the section or pattern that needs it.
- Required evidence cannot be captured (no browser, recording or measurement tool) → mark UNVERIFIED and stop; do not substitute claims.
- A change to approved DESIGN or the token set is needed → propose the exact edit, get approval, retest affected rows.
- MUST failures, open UNVERIFIED checks or SHOULD failures without an owner decision mean not READY. After round 5, stop and report.
- DNA fidelity below the floor, or unaccounted LOCKED drift when `DNA lock: yes` → not READY; return to L2/L3 and fix from the reference's own code or get an owner decision.
- Owner has not given explicit visual sign-off → not READY; never start design-system promotion.
- No deploy, publish, push, merge or rebase without explicit owner approval.
