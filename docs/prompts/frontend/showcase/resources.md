# Showcase resources

Reference list for track 08. Use it with [patterns.md](patterns.md) and [rubric.md](rubric.md). Check browser support before promising a feature and verify every API against the installed version (section 8 of the platform file in the brief). Galleries are for direction only: inspect references directly, never infer visuals from a URL, never copy.

## Standards and numbers

| Topic | Source | Use for |
|---|---|---|
| WCAG 2.2 Quick Reference | https://www.w3.org/WAI/WCAG22/quickref/ | Checklist behind the A rows |
| Pause, Stop, Hide (2.2.2) | https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html | Marquee, loops, autoplaying video |
| Three Flashes (2.3.1) | https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html | Flash limit in M5 |
| Focus Not Obscured (2.4.11) | https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html | Sticky header/footer and focus (A1, M6) |
| Contrast Minimum (1.4.3) / Non-text Contrast (1.4.11) | https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html · https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html | C3, A4 thresholds |
| Reflow (1.4.10) | https://www.w3.org/WAI/WCAG22/Understanding/reflow.html | 320 px reflow check (A3) |
| Resize Text (1.4.4) | https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html | 200% zoom check (A3) |
| Core Web Vitals thresholds | https://web.dev/articles/vitals | PF1 budgets |
| LCP · CLS · INP in depth | https://web.dev/articles/lcp · https://web.dev/articles/cls · https://web.dev/articles/inp | Diagnosing PF1 failures |

## Browser support

| Source | Use for |
|---|---|
| Baseline (webstatus.dev) — https://webstatus.dev/ | Is the feature Baseline (scroll-driven animations, view transitions, `linear()`, `@property`)? Check before promising it |
| MDN compatibility tables on each feature page (below) | Exact browser versions and prefixes |

## Implementation references

| Feature | Source |
|---|---|
| Scroll-driven animations (`animation-timeline`, `view()`, `scroll()`) | https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations · https://developer.chrome.com/docs/css-ui/scroll-driven-animations |
| View Transitions API | https://developer.chrome.com/docs/web-platform/view-transitions |
| `prefers-reduced-motion` | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion |
| `prefers-reduced-transparency` | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency |
| `prefers-contrast` / `forced-colors` | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-contrast · https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors |
| `linear()` easing (spring approximation) | https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear |
| `@property` (animatable custom properties) | https://developer.mozilla.org/en-US/docs/Web/CSS/@property |
| `mask-image` (fade, text mask) | https://developer.mozilla.org/en-US/docs/Web/CSS/mask-image |
| `backdrop-filter` (glass) | https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter |
| `color-mix()` (hairline borders, translucent surfaces) | https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix |
| Viewport units `svh` / `dvh` / `lvh` | https://developer.mozilla.org/en-US/docs/Web/CSS/length |
| Next.js `next/image` · `next/font` | https://nextjs.org/docs/app/api-reference/components/image · https://nextjs.org/docs/app/api-reference/components/font |
| Vite guide (templates, env, build, base) | https://vite.dev/guide/ |
| React Router (framework mode, prerendering) | https://reactrouter.com/ |
| Vike (prerendering) | https://vike.dev/ |

## Libraries (decision ladder)

| Option | When | Notes |
|---|---|---|
| CSS and platform APIs | Default for every pattern in `patterns.md` | No dependency, 0 KB JS. Scroll-driven animations, `linear()`, `@property`, View Transitions |
| Motion (motion.dev) — https://motion.dev/ | UI springs, gestures or presence that CSS `linear()` cannot express | Import inside one component (Next.js client island or a lazily loaded React component); use its reduced-motion hook (https://motion.dev/docs/react-use-reduced-motion); count gzip against PF2 |
| GSAP + ScrollTrigger — https://gsap.com/docs/v3/Plugins/ScrollTrigger/ | Complex timelines or pinning when CSS sticky and scroll-driven animations are not enough | Free since 3.13 including plugins; verify the installed version and licence; needs the brief's permission and the PF2 budget |
| Avoid by default | Smooth-scroll hijack libraries (Lenis and similar), a full animation library for a simple reveal, WebGL/three.js without owner approval and a static fallback | Each breaks a negative rule in `08-prompt-showcase.md` |

## Assets

Asset planning starts at L2 (`08-prompt-showcase.md`): derive the minimum asset list and gaps from the surface blueprint before coding directions, and save it as `design/showcase/evidence/direction/assets.md`.

- **Roles, not vibes.** Typical roles: hero visual, cut-out or portrait, editorial or context photo, detail, CTA demo still or clip, brandmark, OG image. One strong asset can fill several slots through crops; ask for a new shoot only when a role has no candidate.
- **Master first, outputs second.** Keep originals outside the bundle; export only the largest size a slot needs at 360/768/1280 as AVIF/WebP (with fallback) in 2-3 widths. Only the hero image is eager/high priority.
- **Few and consistent beats many and mixed.** The same lighting, angle and crop family across photos reads better than a larger, mismatched collection.
- **Rights and truth.** Owned, commissioned or clearly licensed; record credit and license next to the file. Never pass a stand-in or AI-generated image off as an authentic artifact.
- **Gaps stay visible.** A missing asset remains `missing` in `assets.md`; a stand-in is not allowed to ship as final (V3 fails at L4).

| Asset | Source or rule |
|---|---|
| Fonts | Variable fonts from Fontshare (https://www.fontshare.com/) or Google Fonts (https://fonts.google.com/). Next.js: `next/font`. React + Vite: self-hosted `.woff2` via `@fontsource` or local `@font-face`. ≤2 families, ≤3 files, subset, `swap` |
| Images | Next.js: `next/image`. React + Vite: responsive `<picture>`/`<img>` with `srcset`/`sizes`. AVIF/WebP, explicit dimensions; priority (`priority` or `fetchpriority="high"`) only on the hero image |
| Video | `<video muted playsinline loop preload="metadata" poster="…">`; poster swap under reduced motion; pause control when it runs over 5 s |
| Icons | One icon set, inline SVG, no emoji icons, no icon fonts |

## Verification tools

| Need | Tool |
|---|---|
| Screenshots at 360×640, 768×1024, 1280×800; reduced motion; no-JS; keyboard | Playwright — https://playwright.dev/docs/screenshots · emulation https://playwright.dev/docs/emulation |
| Lab performance on production build | Lighthouse (Chrome DevTools) — https://developer.chrome.com/docs/lighthouse/overview · mobile preset, lab only |
| Field performance (public URL) | PageSpeed Insights — https://pagespeed.web.dev/ · CrUX — https://developer.chrome.com/docs/crux |
| Filmstrip, throttled mobile | WebPageTest — https://www.webpagetest.org/ |
| Runtime: CPU 4× throttle, long tasks, paint flashing, layer borders | Chrome DevTools Performance — https://developer.chrome.com/docs/devtools/performance/overview · Rendering — https://developer.chrome.com/docs/devtools/rendering |
| Accessibility smoke | axe DevTools — https://www.deque.com/axe/devtools/ · Accessibility Insights — https://accessibilityinsights.io/ |
| Contrast measurement | WebAIM Contrast Checker — https://webaim.org/resources/contrastchecker/ (composite worst-case colours first) |

Lighthouse is a lab indicator, not proof of field quality. Never report a score in place of the measured LCP element, CLS or INP values required by PF1.

## Design advisors (optional)

Use only when `docs/SHOWCASE_BRIEF.md` has an enabled or unresolved row; rules are in [integrations/00-integrations.md](integrations/00-integrations.md). Advisors never replace `patterns.md`, `rubric.md` or `docs/SHOWCASE_DESIGN.md`.

| Advisor | Source | Use for | Guardrail |
|---|---|---|---|
| antislop | https://github.com/miqdadbadjuber/anti-slop | Filter for generic UI, copy and AI-shaped comments; Design Read + Delivery Gate | Uses `SHOWCASE_DESIGN.md` as its DESIGN from L3; not a style guide; no auto-install |
| UI UX Pro Max | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | Local candidate search and review for typography, contrast, density, motion and accessibility | Read-only; no `--persist`, `MASTER.md` or token export; directions must stay distinct |
| 21st.dev | https://docs.21st.dev/mcp | Inspiration-only reference for modern layout and motion patterns | Explicit search permission; no code retrieval, generation, installs or project data on React + Vite |

## Inspiration and learning

| Source | Use for |
|---|---|
| Godly — https://godly.website/ | Cutting-edge real sites; study restraint as much as effects |
| Land-book — https://land-book.com/ | Landing pages by industry and structure |
| Lapa Ninja — https://www.lapa.ninja/ | Landing page gallery |
| SaaS Landing Page — https://saaslandingpage.com/ | Common SaaS section patterns |
| Mobbin — https://mobbin.com/ | Real product web and app screens |
| Awwwards — https://www.awwwards.com/ | High-end art direction and motion; judge cost and feasibility |
| Codrops — https://tympanus.net/codrops/ | Tutorials and experiments behind many recipes here |

## How to use a reference

- 3–5 references at most, each with a `take` and an `avoid` line in the brief; inspect the actual file or site, not a thumbnail or a URL you did not open.
- References set direction, not content: never copy copy, assets, logos or a whole layout.
- Never add a dependency because a reference uses it; only packages listed in the brief's allowed list, or ask first.
