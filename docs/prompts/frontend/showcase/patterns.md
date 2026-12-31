# Showcase patterns

Pick by job, not by trend. Each entry states the job, where it belongs, a short recipe, its cost, the contract for all four modes, when to skip it and the rubric IDs it serves. Recipes are recipes, not code to paste: the installed stack and section 9 of the platform file in the brief win (`platforms/next.md`, `platforms/react-vite.md`).

## How to pick

1. Take the surface blueprint for the brief's `Surface`.
2. Give every section one job: `grasp`, `believe`, `act`.
3. Choose **one signature** (S1–S7) or `none`, and at most **two supporting kinds** (P1–P8) beyond hover/press/focus feedback. Craft feedback is not a kind.
4. Fill the effect × mode matrix below in `SHOWCASE_DESIGN.md` for every effect used.
5. When the DESIGN does not override a value, use the defaults at the end of this file.

### Effect × mode matrix (copy into DESIGN)

| Effect | Fine pointer | Touch at 360 | `prefers-reduced-motion` | No-JS / unsupported |
|---|---|---|---|---|
| e.g. S1 mesh drift | drift | drift (or static if budget says) | static gradient | static gradient |
| e.g. P1 section reveal | reveal on scroll | reveal on scroll | visible immediately | visible immediately |

## Surface blueprints

Section order is the default, not a quota. Keep only sections that have rows in the brief's content spec; skip or merge the rest. Never invent content to complete a blueprint.

| Surface | Default section order | Notes |
|---|---|---|
| `landing` | Hero (signature) → proof strip → feature showcase (S5 **or** S4) → metrics → testimonial or quote → pricing teaser (optional) → final CTA → footer (S6) | One feature mechanism only: bento or sticky stack, never both in the same section. |
| `portfolio` | Hero identity → selected work (S5 or gallery) → case study teaser → about or timeline → contact CTA → footer (S6) | Work items carry outcome, not images alone. Gallery uses native grid and scroll, not a slider by default. |
| `pricing` | Hero → plan cards → comparison table → FAQ → final CTA → footer (S6) | Plan cards may use the bento grid. One recommended plan is a visual emphasis, not a second filled CTA. |
| `event` | Hero (what, when, where) → speakers or agenda → proof or past edition → venue or access → register CTA → footer (S6) | Date and place sit in the first viewport at 360. Countdown only with a real date and graceful expired state. |

## Signature patterns (choose one, or none)

### S1 — Ambient mesh + grain hero

**Job** grasp · **Where** hero background · **Rubric** M1–M4, PF4, A4

- **Recipe.** Two or three oversized `radial-gradient()` blobs behind the hero content, clipped by a container with `overflow: clip`; drift them with `transform: translate3d()` / `scale()` only, 18–30 s alternate loops, at most two animated layers. Softness comes from alpha falloff in the gradient stops, not from an animated `filter: blur()`. Grain is one non-animated layer (inline SVG `feTurbulence` data URI or a tiled PNG) at opacity .04–.08 above the gradients and below the text, `pointer-events: none`. Text sits on a calm zone whose worst-case contrast is measured.
- **Cost.** Low; compositor-only. `mix-blend-mode` on grain adds one composited layer: drop the blend on low-end or below 768 px when PF4 is tight.
- **4 modes.** Fine pointer and touch: same slow drift, or static below 768 px if the budget says so. Reduced motion: static gradient. No-JS: CSS background and text only.
- **Skip if.** The hero's signature is a kinetic headline (then mesh is background, not a signature); the brand is strictly flat monochrome; the honest hero already has a full-bleed product image behind text.
- **Rubric.** M1–M4, PF4, A4.

### S2 — Kinetic headline reveal

**Job** grasp · **Where** hero headline · **Rubric** V1, M1–M4, M7, A2

- **Recipe.** The headline exists in the server HTML and is readable without JS; it is the LCP element, so nothing may delay its paint. Animate lines or words rising inside an `overflow: clip` line wrapper: inner `translateY()` + `opacity`, 420–700 ms total, stagger 60–80 ms per line, at most 6 items. Words wrapped for splitting are `aria-hidden`; the parent keeps one readable label. Prefer keyframes on load (CSS, no JS) over scroll-triggered reveals. If the reveal moves LCP later, V1 and M3 win over the effect: drop it.
- **Cost.** Low with CSS. A JS library only for a declared reason (mask, split, 3D); usually avoidable.
- **4 modes.** Fine pointer and touch: plays once on load. Reduced motion: final state immediately. No-JS/unsupported: final state immediately.
- **Skip if.** The promise is long or needs close reading; the audience is utility-first; the headline is the only content above the fold and the reveal makes it feel late.
- **Rubric.** V1, M1–M4, M7, A2.

### S3 — Parallax depth band

**Job** grasp or believe · **Where** one section with real layers (product scene, illustration, photo band) · **Rubric** M1–M4, M6, PF4

- **Recipe.** Two or three depth layers at most, one section only. Move layers with `transform: translate3d(0, var(--p), 0)` from a CSS scroll-driven `view()` timeline where supported; otherwise `IntersectionObserver` + `requestAnimationFrame` (passive listeners, no per-frame layout reads) or nothing. Maximum offset about 10–15% of layer height. Never parallax the hero headline, body text or any CTA, and never use `background-attachment: fixed`. Anchor targets inside the section keep their real position.
- **Cost.** Low when transform-only. JS scroll loops are the usual jank source: measure PF4.
- **4 modes.** Fine pointer and touch: on (or on from 768 px up only). Reduced motion: every layer at rest. No-JS/unsupported: rest positions with correct layout.
- **Skip if.** The signature is already the sticky stack or kinetic headline; the section lacks real layers; the page is mostly text.
- **Rubric.** M1–M4, M6, PF4.

### S4 — Sticky stacking feature cards

**Job** believe · **Where** feature showcase, one section · **Rubric** M1–M4, M6, M7, T4

- **Recipe.** Cards in a tall wrapper; each card `position: sticky` with a small increasing `top` offset (for example 12 px + index × 8 px) and a subtle border or surface change so stacked cards separate. Optional outgoing-card `scale()` / `opacity` via a `view()` timeline where supported; plain sticky otherwise. No ancestor with `overflow: hidden/auto` or `transform`/`filter` (breaks sticky). Cards keep their natural height; never pin a card taller than the viewport at 360 px. Each card is complete and readable without any animation.
- **Cost.** Low; CSS only. Height comes from content, not from `100vh`.
- **4 modes.** Fine pointer and touch: stacking from 768 px up; below that a normal single-column stack. Reduced motion: `position: static`, normal stack. No-JS/unsupported: normal stack.
- **Skip if.** Fewer than three feature cards; the page's signature is the bento grid; card text alone fills a phone screen.
- **Rubric.** M1–M4, M6, M7, T4.

### S5 — Bento showcase grid

**Job** believe · **Where** feature showcase or selected work · **Rubric** H1, H3, T4, V3

- **Recipe.** CSS grid with explicit `grid-template-areas` per breakpoint: 360 single column, 768 two columns, 1280 three or four columns with two or three spans. Five to seven tiles, each with one job (one feature, one metric, one real screenshot, one quote). Tile order at 360 follows importance, not the desktop map. No card inside a tile (03F T4); no `auto-fit` equal cards; no lone tile in the last row — reflow or merge instead. Hover is border or spotlight only.
- **Cost.** Low, layout only. Tiles with images size them explicitly and lazy-load anything below the fold.
- **4 modes.** Fine pointer and touch: same grid. Reduced motion: no reveal (tiles visible). No-JS: visible static grid.
- **Skip if.** Content is a homogeneous list (plain feature rows read better); fewer than four distinct pieces; a comparison table is the real content (pricing).
- **Rubric.** H1, H3, T4, V3.

### S6 — Oversized brandmark curtain footer

**Job** close (act as the last prompt) · **Where** page footer · **Rubric** A2, A3, M6

- **Recipe.** Footer sits behind the page: a sticky/fixed footer layer at the bottom (`position: sticky; bottom: 0` or a fixed layer), while the main wrapper keeps its own background and higher stacking context and reserves the footer's height with bottom margin so the footer is revealed only as the content scrolls past. Use `svh`/`dvh`, never `100vh`. The brandmark is inline SVG `<text>` with `viewBox` and `width: 100%` (or a `font-size` tuned to the word) so it spans edge to edge regardless of word length; fade it with `mask-image: linear-gradient(...)` including the `-webkit-` prefix. The brandmark gets `aria-hidden="true"`, `pointer-events: none`, `user-select: none`; footer links above it keep their own text, focus and hit area. The same name also exists as real text in the header or footer so meaning never depends on decoration.
- **Cost.** Low; SVG scales with no JS. No sticky ancestor with `overflow: hidden/auto` or a transform.
- **4 modes.** Fine pointer and touch: curtain reveal. Reduced motion: footer in normal flow, no curtain and no parallax. No-JS: same as default (it is CSS). Letter-by-letter rise only as an optional one-off CSS animation on entry, skipped under reduced motion.
- **Skip if.** Footer navigation is dense (many link columns) or the brand is symbol-only; the brandmark needs to be read for the first time there.
- **Rubric.** A2, A3, M6.

### S7 — View transitions (only with owner approval)

**Job** continuity · **Where** navigation between this page and one other same-origin page · **Rubric** M1–M4, M7

- **Recipe.** Cross-document `@view-transition { navigation: auto; }` with stable `view-transition-name` on the shared element, or the framework's equivalent. Progressive enhancement only: without support navigation works exactly as before; no transition runs on first load or under reduced motion. Pair only real same-origin destinations named in the brief.
- **Cost.** Medium; check browser support before promising it (see `resources.md`). Keep the shared element identical in both states to avoid layout shift.
- **4 modes.** Fine pointer and touch: transition on navigation. Reduced motion: instant. No-JS: normal page load.
- **Skip if.** Single page with no internal navigation; the brief gives no approval or no second page exists.
- **Rubric.** M1–M4, M7.

**Only with explicit owner approval, never by default:** WebGL or 3D hero (needs a static fallback image and its own JS budget), horizontal scroll galleries (native `scroll-snap`, never wheel hijack), autoplaying video heroes (muted, `playsinline`, poster, a pause control and a reduced-motion poster swap).

## Supporting and craft (at most two kinds beyond feedback)

### P1 — Scroll reveal (below the fold only)

- **Job** give sections a gentle entrance. **Recipe** CSS scroll-driven `view()` inside `@supports (animation-timeline: view())`; base state is visible. Optional `IntersectionObserver` class toggle as fallback. 12–24 px `translateY` + `opacity`, 420–600 ms, stagger at most 6 children with 60–80 ms steps. Never on the hero, the LCP element, a CTA or anything above the fold.
- **Cost** low. **4 modes** fine/touch same; reduced motion → no reveal; no-JS/unsupported → visible. **Skip if** the section is the signature or the page has more than two reveal groups.

### P2 — Cursor spotlight on cards

- **Job** invite exploration on feature tiles. **Recipe** one `pointermove` listener on a card container writes `--mx` / `--my` (in %) via `requestAnimationFrame`; a pseudo-element paints a soft `radial-gradient(240px circle at var(--mx) var(--my), accent at low alpha, transparent 60%)` above the surface and below the text. Cache the rect on pointerenter/resize, never per move. Wrapped in `@media (hover: hover) and (pointer: fine)` and `prefers-reduced-motion: no-preference`.
- **Cost** low. **4 modes** fine pointer → on; touch → no listener; reduced motion → off; no-JS → normal cards. **Skip if** tiles are text-dense or contain controls (the glow hurts contrast) or most traffic is touch at 360.

### P3 — Magnetic CTA

- **Job** make the primary action feel responsive. **Recipe** primary CTA only. On `pointermove` inside a padded hit area, translate a wrapper by at most 6 px toward the cursor; inner label stays put; leave transition 220–320 ms ease-out; the layout box and hit area never move; keyboard focus never triggers it.
- **Cost** low. **4 modes** fine pointer only; touch off; reduced motion off; no-JS normal. **Skip if** a second button would compete, or the CTA lives in a sticky bar.

### P4 — Spring press and active indicator

- **Job** tactile feedback. **Recipe** press: `transform: scale(.98)` in 100–120 ms ease-out, never removed by reduced motion. Active pills, tabs or toggles: move the indicator with `transform` and a `linear()` spring approximation (or FLIP when widths differ); overshoot under 5%; animate the indicator, not layout properties.
- **Cost** low without a library; a physics library only when drag or real spring physics is part of the brief. **4 modes** press feedback always; indicator movement off under reduced motion (state still changes). **Skip if** plain text links, or a dependency would be added only for this.

### P5 — Infinite marquee (logos or short quotes)

- **Job** proof or scale in one strip. **Recipe** a track duplicated once, the duplicate `aria-hidden="true"`; CSS `translateX(-50%)` loop, 24–40 s linear infinite. Auto-movement beyond 5 s requires a visible, keyboard-focusable pause/play button (WCAG 2.2.2); hover pause alone is not enough. Animation only inside `@media (prefers-reduced-motion: no-preference)`; reduced motion renders a static wrapped row. No item exists only inside the loop.
- **Cost** low; resize/compress the logos. **4 modes** fine/touch loop with pause control; reduced motion static row; no-JS static row without duplication. **Skip if** fewer than five items or the items are long testimonial paragraphs.

### P6 — Glass surface (one layer)

- **Job** separate one floating panel from a rich background. **Recipe** at most one translucent surface per section: `background: color-mix(in srgb, var(--surface) 72%, transparent)`, `backdrop-filter: blur(12px) saturate(1.1)` with the `-webkit-` prefix, and a 1 px hairline border at low alpha. Solid `surface` fallback inside `@supports not (backdrop-filter: blur(1px))` and under `prefers-reduced-transparency: reduce`. Text contrast is measured against the worst background behind it. Never over body copy or form fields; never animate the blur radius.
- **Cost** medium: one composited GPU layer, counted in the DESIGN layer budget. **4 modes** fine/touch blur; reduced transparency and unsupported → solid; no-JS same CSS. **Skip if** text-heavy card, large scrolling area or busy background.

### P7 — Scroll-linked text highlight

- **Job** make one statement feel spoken. **Recipe** a short display statement (≤40 words). Base state is full contrast; per-word `view()` timelines raise opacity or colour as the line enters, via registered custom properties. The paint-based change on this small area is the named exception in M4. Never on body copy, legal text or essential information.
- **Cost** low–medium (paint per frame on text); confirm PF4. **4 modes** fine/touch same; reduced motion → static full contrast; no-JS/unsupported → static full contrast. **Skip if** the paragraph is long or carries information the reader must not miss.

### P8 — Sticky header condense

- **Job** keep navigation reachable without eating the viewport. **Recipe** `position: sticky; top: 0`. Condensed state switches to the solid or glass surface and slides the secondary row out with `transform`; the primary row keeps one constant height so nothing jumps (CLS). Anchor targets use `scroll-margin-top` equal to the header height; focused elements are never behind the header.
- **Cost** low. **4 modes** fine/touch same; reduced motion → state switches instantly; no-JS → static header that simply stays at top. **Skip if** the page has three sections or fewer.

## Flagship patterns (only when brief sets `Showcase mode: flagship`)

Use these when the page needs editorial, cultural, brand or competition-level staging (for example matching an art-directed HTML/video benchmark). In `flagship` mode, you may combine them as **one cohesive choreography system** instead of capping at 1 signature + 2 isolated tricks — provided every effect serves the story, avoids scroll-jacking, and keeps a readable reduced-motion and no-JS state.

### F1 — Full-bleed stage hero

**Job** grasp / immerse · **Where** hero · **Rubric** V1, C3, A4, PF1

- **Recipe.** Full-viewport visual stage (`min-height: 100svh`, inner container `overflow: clip`) with a high-resolution photo or layered visual, calibrated dark scrim gradient (`linear-gradient` / `radial-gradient`) for guaranteed text contrast, optional non-animated subtle grain layer (`opacity .04–.08`, `pointer-events: none`), oversized display lockup, and a clean bottom/lower rail holding the promise and primary CTA. Avoid putting long legal/license paragraphs inside the stage fold; route full credits to a footer section or compact micro-toggle.
- **4 modes.** Fine pointer/touch: full stage. Reduced motion: static stage with crisp contrast. No-JS: image, scrim, headline and CTA all rendered and readable.
- **Avoid.** Dropping the stage for a plain flat cream box just to simplify contrast math — calibrate the scrim instead.

### F2 — Wordmark scale & header flight

**Job** grasp / brand anchor · **Where** hero → sticky header · **Rubric** M3, M4, M6

- **Recipe.** Oversized display wordmark spanning the upper hero (`clamp(56px, 11vw, 168px)`, tight tracking `-0.04em` to `-0.06em`, `line-height: 0.88–0.92`) paired with a sticky header mark. On scroll, smoothly transition scale/position (`transform` + `opacity` only) from hero scale into the header anchor using ScrollTrigger/view timeline. Keep the header mark readable in both no-JS and reduced-motion states.
- **4 modes.** Fine pointer/touch: scrubbed transform transition. Reduced motion / no-JS: wordmark sits statically in hero and header mark renders cleanly at rest.

### F3 — Editorial manifesto band (progressive ink highlight)

**Job** orient / pacing · **Where** first or second section below hero · **Rubric** M4, T3, A4

- **Recipe.** A calm, spacious full-width editorial statement (≤60 words) paired with one strong atmospheric photograph. Animate progressive opacity/ink emphasis per line or word as the section scrolls into view (`transform`/registered paint exception named in DESIGN). Keep base readability high so nothing looks broken before scrolling.
- **4 modes.** Fine pointer/touch: progressive ink rise. Reduced motion / no-JS: full high-contrast statement immediately visible.

### F4 — Interactive story / explorer module

**Job** believe / engage · **Where** middle sections · **Rubric** V3, M3, A1, A2

- **Recipe.** Turn verified domain knowledge into a working module visitors can operate — e.g., layered terrain/map pins, accordion narrative strips with texture reveals, tabbed role/specimen inspector, or interactive comparison drawer. Every fact, label, and image must come from verified brief sources (never invented). Provide an accessible keyboard path and a complete static HTML fallback (`<dl>`, ordered list, or stacked cards) for no-JS.
- **4 modes.** Fine pointer/touch: interactive module. Reduced motion: instant state switches, zero swooping transforms. No-JS: complete readable static content.

**Still requires explicit owner approval in the brief:** WebGL or 3D canvas hero (needs a static poster fallback and JS budget check), horizontal scroll galleries (native `scroll-snap`, never wheel hijack), autoplaying video heroes (muted, `playsinline`, poster, pause control and reduced-motion poster swap).

## Anti-patterns (never)

- Content or CTA hidden until JS, hydration or a scroll reveal runs.
- Scroll-jacking, custom smooth-scroll hijack, or a horizontal section driven by wheel events.
- Replacing the native cursor; magnetic effects on every button.
- Animating `width`, `height`, `top`, `left`, `margin`, `font-size`, `filter: blur()` or `box-shadow`.
- Marquee, video or any loop over 5 s without a reachable pause/stop control.
- Glass on body copy or forms; two glass layers stacked; blur layers not counted in the budget.
- Giant wordmark without `aria-hidden` and `pointer-events: none`, or spanning width by luck of word length.
- Bento with a lone last-row tile, `auto-fit` equal cards, or a card nested in a card.
- Sticky stack inside an `overflow: hidden` ancestor; sticky cards taller than a 360 px viewport.
- A second signature, or more than two supporting kinds, competing in one page.
- Invented numbers, logos, testimonials, credentials or placeholder `#` links.
- `opacity: 0` defaults, reveal classes baked into the HTML, or no reduced-motion path.
- Leaving lab routes, preview switchers or unused dependencies in the production build.

## Defaults when DESIGN does not override

### Motion tokens

| Token | Value | Use |
|---|---|---|
| `duration/press` | 100–120 ms | press, toggle knob |
| `duration/hover` | 160–200 ms | hover, focus ring, border |
| `duration/enter` | 220–320 ms | reveal, enter, indicator |
| `duration/section` | 420–720 ms | hero load, signature reveal (total) |
| `duration/ambient` | 18–30 s | mesh drift, parallax-independent loops |
| `duration/marquee` | 24–40 s | one full loop |
| `ease/out` | `cubic-bezier(.2, .8, .2, 1)` | enter, reveal, press release |
| `ease/inout` | `cubic-bezier(.4, 0, .2, 1)` | colour, state switch |
| `ease/spring` | `linear(0, .25 18%, .62 34%, .9 52%, 1.03 68%, 1.01 82%, 1)` | indicator, pop; only with approval |
| `stagger` | 60–80 ms per item, max 6 items | lists, headline lines |

### Budgets

| Budget | `clean` default | `flagship` default |
|---|---|---|
| LCP / CLS / INP (mobile lab) | ≤2.5 s / ≤0.1 / ≤200 ms | ≤2.5 s / ≤0.1 / ≤200 ms |
| Showcase-effect JS | ≤40 KB gzip (CSS-only is 0) | ≤120 KB gzip (itemized per chunk) |
| Fonts | ≤2 families, ≤3 files, preloaded, `swap` | ≤2 families, ≤4 files (variable preferred), preloaded, `swap` |
| Animated blur layers | ≤1 per viewport; never animated radius | ≤1 per viewport; never animated radius |
| Full-viewport decorative layers | ≤2 | ≤3 (e.g., visual + scrim + grain) |
| Motion kinds | 1 signature + ≤2 supporting | 1 cohesive choreography system (every effect in matrix) |
| Viewports | 360×640, 768×1024, 1280×800 + brief extras | 360×640, 768×1024, 1280×800 + brief extras |
