# Showcase brief

Save as `docs/SHOWCASE_BRIEF.md`. Keep it short. Anything applicable you leave as `?` the AI must ask about, not guess.

This brief is the requirements document for track 08. It replaces the backend PRD and API_SPEC: there are no roles, endpoints or state mutations here. If a section needs an API, that piece belongs to track app (01–07), not this brief.

## Surface
- Surface: ? (`landing` / `portfolio` / `pricing` / `event`) — selects the section blueprint in `showcase/patterns.md`.
- Showcase mode: ? (`clean` default / `flagship` for editorial, cultural, brand or competition pages with high visual/motion ambition — see `showcase/patterns.md` and `showcase/rubric.md`)
- One page, one route: ? (for example `/` or `/pricing`)
- Goal and one success metric: ? (for example waitlist signups, demo requests, contact clicks; say how it is known if at all)

## Audience and message
- Audience: ? (who they are, what they already know)
- Promise: ? (what they get, in one sentence)
- Why believe: ? (proof that exists: numbers, logos, testimonials, real product screenshots, credentials; write `none` when there is none)
- Tone in 3–5 words: ?
- UI language: ? (default Indonesian)
- Things you dislike and never want to see: ?

## Offer and CTA
- Primary CTA: ? (label → destination or action; must be real, never `#`)
- Secondary CTA: ? (`none` or label → destination)
- What happens after the click: ? (app route, external URL, anchor, mailto)

## Content spec
Fill one row per section, top to bottom. `Status`: `ready` (content exists), `draft` (owner will write it), `none` (not available). This table is the page's requirements: build only from rows that are `ready` or an owner-approved `draft`. Never invent facts, numbers, logos, testimonials or credentials.

| # | Section | Job | Message / headline | Proof or asset | CTA | Status |
|---|---|---|---|---|---|---|
| 1 | Hero | grasp | ? | ? | primary | ? |
| 2 | ? | ? | ? | ? | ? | ? |

## Assets and brand
- Brand assets that already exist: ? (logo, colors, fonts, with paths)
- Product visuals: ? (screenshots or video with paths; `none` if not available)
- Existing design doc or token file to reuse: ? (`none` or path)
- Media attribution placement (for CC BY-SA / licensed photos): ? (`footer-and-micro` default to keep hero above-the-fold clean / `inline-under-image` / `n/a`)
- List only assets that already exist or that you can supply. L2 derives the full minimum asset list and its gaps from the surface blueprint (`assets.md`); do not fill this section with wishes.

## Platform and constraints
- Platform: ? (`next` | `react-vite`; read only section 9 of the matching `platforms/<platform>.md`)
- Language: ? (`typescript` / `javascript`; React + Vite only, Next.js is TypeScript)
- App folder and showcase route: ? (for example `apps/web` with `app/(marketing)/page.tsx` on Next.js or `src/routes/home.tsx` on React + Vite)
- Styling and tokens: ? (for example Tailwind v4 `@theme` in `app/globals.css` on Next.js, `:root` in `src/styles/tokens.css` on React + Vite, or a new token file)
- Prerender approach (React + Vite only): ? (`n/a` on Next.js; React Router framework mode / Vike / prerender plugin, plus the config file path)
- Viewports: `360×640, 768×1024, 1280×800` + extra targets: ? (`none` or list)
- Theme: ? (`light` / `dark` / `both`)
- Performance budget: ? (`default` or override; `clean` defaults: LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 on mobile lab, showcase-effect JS ≤40 KB gzip, ≤2 font families / ≤3 files; `flagship` raises showcase-effect JS to ≤120 KB gzip)
- Animation dependencies allowed: ? (`none` = CSS only, or list the exact package)
- Kit rules over DNA: the reference's visual language never waives kit MUSTs — no scroll-jacking or Lenis-style hijack (M6), self-hosted fonts (PF3), JS inside the budget (PF2), hero and CTA present without JS (V1/M3). Record every override in References → avoid.
- Deadline: ?

## References (used by L1.5 Reference DNA & L2)
- References: ? (HTML file, live URL, screenshots or recordings; for each: source → what to take → what to avoid; `none` is allowed. When provided, L1.5 runs `showcase/scripts/dna.py` and writes measurable anatomy + LOCKED/FLEX to `design/showcase/evidence/reference-dna.md` and `reference-dna/` before coding L2.)
- Design reference type: ? (`owned-template` = an HTML template the owner owns or may adapt, eligible for DNA lock | `inspiration` | `none`)
- DNA lock: ? (`yes` or `no`; default `yes` when an `owned-template` is the design reference. Locks design language: fonts and type scale, radius set, spacing rhythm, motion vocabulary, vector style, component shapes, palette roles and contrast. Theme, copy and content change; composition moves only within Reference range. Set `no` for inspiration-only references.)
- Reference range: ? (`tight` | `balanced` default | `wide` — maps to Faithful / Mix / Stretch in L2)
- Fidelity floor: ? (default `75`; Faithful direction `80`; Mix/Stretch audit with `--free-layout`. Gate: `showcase/scripts/audit.py`, rubric D1)
- Primary visual benchmark (optional): ? (one reference that sets the quality bar for typography, staging, contrast and craft; adapted in principle, never copied 1:1)
- Signature moment you want: ? (`let the AI propose`, `none`, or a pattern name from `showcase/patterns.md`)
- Existing showcase code to reuse: ? (`none` or paths)

## Scope and out
- Sections in scope: ? (from the content spec)
- Explicitly out: ? (for example CMS, blog, auth, analytics, i18n)
- Content that must not be invented: ? (default: every number, logo, testimonial and credential)

## Design integrations (optional)

Blank or disabled = off. FigCraft is app-only. Only for enabled or unresolved entries, follow [integrations rules](integrations/00-integrations.md); read only the matching optional file for the active phase. Use one row per skill or MCP; `Phases` are `L2`, `L3`, `L4`. Source is not installation permission.

| ID | Kind | Enabled | Platform | Phases | Scope / mode | Source / ref |
|---|---|---|---|---|---|---|
| antislop | skill | no | all | L2,L3,L4 | UI and copy filter + Delivery Gate; `SHOWCASE_DESIGN.md` supplies direction | project skill path + version |
| ui-ux-pro-max | skill | no | all | L2,L3,L4 | type, contrast, density, motion and visual review candidates | project skill path + version |
| 21st.dev | mcp | no | all | L2,L4 | inspiration-only: layout and motion references | configured server alias |

- `Enabled`: `yes` / `no`; platform: `react-vite` / `next` / `all`. React + Vite is `inspiration-only`. Use a separate `next` row for `inspiration-and-components`. Replace example sources with actual IDs, paths or aliases, never credentials.
- Remote reference search: `no` (set `yes` explicitly for generic queries only).
- Retrieve component source: `ask`. Hosted generation: `ask`. Spend credits: `ask`. Add a dependency for an integration: `ask`. Each may be tightened to `no`, never pre-approved.
- Share project files, screenshots, source or private data: `no`. Publish: `no`. Local skills are read-only; no auto-install, no `--persist` and no generated `MASTER.md` or parallel `DESIGN.md`.

## Authorization (L2–L4)
- Authorize L2 lab writes: `no` (set `yes` explicitly; name the lab route paths, and the prerender/build config file on React + Vite)
- Authorize L3–L4 build writes: `no` (set `yes` explicitly; name the showcase route, component folder, token file and any build/prerender config the AI may edit)
- Dependencies: `ask` (or `no`); installs only from "Animation dependencies allowed"

## Platform notes
- From section 9 of the platform file: ? (fill after reading; e.g. Next.js: `"use client"` islands, test runner; React + Vite: prerender setup, lab route paths, preview command)
