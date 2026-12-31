# Showcase rubric

Shared checks for track 08. Apply the active rows to the lab directions (L2), the system (L3) and the built page (L4). Format, levels and decision rules follow [03F](../app/design/03f-design-rubric.md#compact-evidence); this file adds showcase rows and reuses H, C, T and K.

## Scope and decisions

| Review | Apply to | Checks |
|---|---|---|
| L2 Direction | three lab directions A/B/C on the same brief and content | V1, M1, M3, C1–C2, T1–T4 per direction; D1–D2 per direction when `DNA lock: yes`; [V1–V5 comparison](../app/design/03f-design-rubric.md#visual-direction) of 03F for the set |
| L3 System | `SHOWCASE_DESIGN.md` and its effect × mode matrix | M1–M4, PF2, A2, A4 by reading the system; D1 by reading the LOCKED/FLEX table and the chosen direction's audit score; rendered checks defer to L4 |
| L4 Polish | built showcase page at every required viewport | every row below (including D1–D2 when `DNA lock: yes`) plus reused 03F rows |

Reused from 03F as written unless noted: **H1** (first noticed element serves the focus), **H3** (at most one filled primary action per view), **C1–C3** (C3 includes the worst-case composite over animated or glass backgrounds), **T1–T5** (text size, metadata contrast, at most three heading sizes in `clean`, no card inside a card, spacing scale), **K2** (repeated components trace to one shared source). Not applied in track 08: N1–N5, H4–H5, P1–P2.

## Mode differences (`clean` vs `flagship`)

When the brief sets `Showcase mode: flagship`, these specific thresholds shift while all honesty, accessibility, zero scroll-jacking and no-JS readability rules stay **MUST**:

| Check | `clean` (default) | `flagship` |
|---|---|---|
| **V1** | At `360×640` and `1280×800` (no scroll, no JS), hero shows promise + primary CTA. | At `1280×800`, full stage visual + promise + primary CTA fit above the fold. At `360×640`, stage visual + headline + primary CTA (or crisp lower-fold cue) are immediately visible without JS; never shrink the visual to a postcard just to pack extra metadata. |
| **D1** | Fidelity floor from the brief (default 75; Faithful 80), `--free-layout` for recomposed Mix/Stretch directions. | **Same floor** — flagship does not relax DNA fidelity. Every drifted LOCKED trait is fixed or owner-decided. |
| **M1** | Exactly 1 signature + ≤2 supporting kinds beyond hover/press/focus. | **1 cohesive choreography system** (F1–F4 / S1–S7 may be combined when every effect serves the story and is listed in the effect × mode matrix). |
| **T3** | At most 3 heading sizes. | Up to **5 typographic scale levels** (e.g., giant wordmark, display/h1, h2, h3, label) to preserve strong editorial contrast. |
| **PF2** | Showcase-effect JS ≤40 KB gzip. | Showcase-effect JS ≤120 KB gzip (itemized per chunk; framework baseline reported separately). |
| **C3 / A4** | ≥4.5:1 worst-case contrast. | Same ≥4.5:1 threshold — **solve contrast over photography with calibrated scrims/overlays**, never by replacing a full-bleed visual with a plain flat box. |
| **Anti-degradation** | — | Compliance fixes in Pass 2 / L4 must **not** flatten composition, type tension, or visual depth achieved in Pass 1. |

## Compact evidence

Record the case once: `stage (L2/L3/L4) / surface / variant or revision / viewport + theme`. Reuse existing review links. Account for every in-scope ID; omission never means PASS.

```text
PASS: <IDs> → <capture or source>; <measured IDs> → <values or measurement log>
N/A: <IDs> → <shared reason>
FAIL <ID> | <element + observed mismatch + evidence> → <fix + retest or approved exception>
UNVERIFIED <ID> | <missing evidence> → <next check>
```

- **MUST**: fix and retest. **SHOULD**: fix or get explicit owner approval of `ID + scope + reason + trade-off + decision reference`; keep exceptions as FAIL with that decision.
- Applicable UNVERIFIED checks block acceptance. Never infer measurements or live behavior from appearance. Keep before/after evidence for fixes.
- Gate the A/B/C comparison and the selected work, not rejected experiments. At most 5 issues per round and 5 polish rounds per page; then report unresolved items and stop. Scores and silence never approve.

## V — Value and conversion

| ID | Level | Test |
|---|---|---|
| V1 | MUST | At 360×640 and 1280×800, without scrolling and without JS, the hero shows the promise and the primary CTA. The hero focus per surface is in the table below. |
| V2 | MUST | Every CTA resolves to a real destination or action (route, external URL, mailto, anchor). No dead `#` links, no button that does nothing; the rendered destination matches the brief. |
| V3 | SHOULD | Proof appears within the first two sections as named in the surface table. No lorem ipsum, placeholder logo, invented number or fake testimonial. |

| Surface | V1 hero focus (no scroll, no JS) | V3 proof within the first two sections |
|---|---|---|
| `landing` | promise + primary CTA | numbers, logos, testimonials or real product visuals |
| `portfolio` | identity/role + selected-work entry + contact CTA | real work items with outcome, not images alone |
| `pricing` | plan names, one differentiator line each, primary CTA | comparison or FAQ answering the main buying objection |
| `event` | what, when, where + register CTA | speakers, agenda or evidence from a past edition |

## D — Reference DNA (apply when the brief sets `DNA lock: yes`; otherwise N/A)

The locked design language (fonts and type scale, radius set, spacing rhythm, motion vocabulary, vector style, component shapes, palette roles and contrast) comes from the brief's owned design reference; theme, copy, assets and motif are new; composition may move only within `Reference range`. **Kit MUSTs outrank the reference**: V1/M3 (hero present without JS), M6 (no scroll-jacking) and PF3 (self-hosted fonts) cannot be waived by DNA lock; PF3's lazy-loading and V2's real external CTA destinations take precedence over the start-template house rules (so `audit.py --house` runs only when the brief asks).

Mechanical evidence comes from `showcase/scripts/audit.py` (fidelity reads `dna.py --diff`) on a rendered snapshot from `showcase/scripts/verify.mjs --snapshot`.

| ID | Level | Test |
|---|---|---|
| D1 | MUST | When `DNA lock: yes`: `audit.py` on the rendered snapshot reports fidelity ≥ the brief's floor (default 75; Faithful 80) against the design reference, with `--free-layout` for recomposed Mix/Stretch directions (and `--preview` at L2). Every drifted LOCKED trait is fixed from the reference's own code or recorded as an owner decision (`ID + scope + reason + trade-off + decision reference`). No score is inferred by eye; quote the script output. |
| D2 | SHOULD | Card variety: no two adjacent sections repeat the same card layout (`audit.py` "cards not monotonous"); the monotony ledger or the script line is in evidence. At most one card layout per section family; vary span, content type or emphasis instead of stacking identical cards. |

## M — Motion

| ID | Level | Test |
|---|---|---|
| M1 | MUST | Exactly one declared signature moment on the page (or `none`); everything else is supporting, at most two kinds beyond hover/press/focus feedback. The signature serves the job named in the brief. |
| M2 | MUST | Rendered durations, easings, delays and stagger match the DESIGN motion table; no ad-hoc values in code. |
| M3 | MUST | For every effect the effect × mode matrix is verified by artifact: fine pointer, touch at 360, `prefers-reduced-motion: reduce`, and no-JS/unsupported. Default state is content visible; without JS no content or CTA is hidden. |
| M4 | MUST | Movement animates only `transform` and `opacity`. Any paint-based exception (e.g. `color` or `background-position` on a text highlight) is named in DESIGN, small in area and measured. No layout-triggering property is animated. |
| M5 | MUST | Auto-moving or autoplaying content lasting more than 5 s (marquee, loop, video) has a reachable pause/stop control; nothing flashes more than three times per second. |
| M6 | MUST | No scroll-jacking (no wheel or touch override, no smooth-scroll hijack). Anchors, back button and deep links work; sticky or fixed elements never cover a focused element. |
| M7 | SHOULD | Under reduced motion the layout and hierarchy are unchanged (no overlap, no missing content) and focus, press and loading feedback still respond. |

## PF — Performance

| ID | Level | Test |
|---|---|---|
| PF1 | MUST | Production build on mobile lab throttling: LCP ≤2.5 s, CLS ≤0.1, INP ≤200 ms in the recorded interaction (or TBT as lab proxy). Report PSI/CrUX field data when the URL is public. |
| PF2 | MUST | JS that exists only for showcase effects stays within the DESIGN budget (default 40 KB gzip). With JS disabled, hero content and every CTA are present and usable. |
| PF3 | MUST | Images are responsive and AVIF/WebP where supported, with explicit dimensions (no media-driven CLS). At most two font families / three files, preloaded, `font-display: swap`. |
| PF4 | SHOULD | No main-thread long task over 50 ms while scrolling animated sections in the 4× throttle recording; blur/blend layers stay within the DESIGN budget. |

## A — Accessibility

| ID | Level | Test |
|---|---|---|
| A1 | MUST | Keyboard-only pass: skip link reaches main content first, focus is visible with ≥3:1 contrast on every background, focus is never hidden behind sticky elements, tab order follows visual order, every CTA, control and pause control is reachable and operable. |
| A2 | MUST | One `h1`, semantic heading order and landmarks. Decorative layers (giant brandmark, marquee duplicate, gradient blobs, grain) are `aria-hidden="true"` and `pointer-events: none` when they do not act. Meaningful images have alt text from the content spec. |
| A3 | MUST | At 200% zoom on 1280 and 320 px reflow from 360, no text is clipped and no horizontal scrolling appears; the primary CTA stays reachable. |
| A4 | MUST | Text over animated or glass backgrounds keeps ≥4.5:1 (≥3:1 for large text and essential UI) at the worst frame of the animation and the worst composited state. |
| A5 | SHOULD | `lang`, title, meta description and OG image are present; forced-colors and `prefers-contrast` do not hide CTAs or text. |
