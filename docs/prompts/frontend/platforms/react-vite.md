# Platform: React + Vite (web)

Status: **DRAFT, UNTESTED.** New platform; no project has completed a pilot with it. Treat every default below as a proposal. Sections 1-8 are for track app (01-07); section 9 is for track showcase (08) and requires build-time prerendering.

Read by prompts 01-07 when the brief says `Platform: react-vite` (with `Language: typescript` or `javascript`). Section 9 is read only by track 08 (showcase). Sections 1-8 keep the same numbers in every platform file.

## 1. Brief additions (Ask first)
- Vite / React / TypeScript or JavaScript version: ? (from `package.json`)
- Language: ? (`typescript` default / `javascript`). Both use the same rules: template `react-ts` or `react`, files `.ts/.tsx` or `.js/.jsx`, separate folders or extensions never mixed in one feature. TypeScript adds a typecheck gate; JavaScript needs JSDoc types and runtime validation at API boundaries (e.g. zod).
- Auth mode: `bearer-direct` (a static SPA has no server; a cookie session needs a BFF, which is another platform).
- Router: ? (React Router library mode / React Router framework mode with prerender / TanStack Router / none for one page)
- UI base: ? (Tailwind v4 `@theme` + shadcn/ui Vite guide / own CSS components)
- Server state on the client: ? (none / TanStack Query with a query-key factory)
- Forms: ? (React Hook Form + zod / native form + zod)
- Folder structure: ? (layer-based `src/components/ src/lib/ src/hooks/` / feature-based `src/features/<name>/`), import alias `@/*`
- Dark mode: ? (none / follow system / toggle)
- Hosting, base path and fallback: ? (static host, served at root or subpath `base`; SPA fallback rewrite or per-route static files)
- Web origin(s): ? (must be in the backend `FRONTEND_URL`); local dev proxy: ? (none / `server.proxy` path)
- Minimum screen width: ? (default 360px)
- Tests: ? (none in v1 / Vitest / Playwright smoke for auth + core flows)

## 2. UX adaptations (prompt 02)
- **Map form**: an ASCII route tree from the router config. Layout routes that render `<Outlet />` (or the router's equivalent) are the shell; mark auth and role guards on the routes they protect.
- **Last Page Spec line**: `MOBILE  : <layout changes on small screens>` (mobile first).
- **Extra required STATE lines**: none.
- **Lists**: page, filter and search state live in URL search params (`useSearchParams` or the router equivalent), so the back button and shared links work. Use numbered pagination from `meta.totalPages` (or "load more", if UX says so).
- **Entry points**: direct URL / shared link, a hard refresh on any route (needs the hosting fallback in section 4), `/` redirect by auth state, and `returnTo` after login.

## 3. Design output and verification (03, 05–07)
- **Required viewports**: **360 × 640** (phone, 03F H4), **768** and **1280** CSS px wide. Include any narrower supported minimum and additional distinct layouts required by the brief.
  - Record actual heights and reuse them for app comparisons. Resolve any conflicting minimum with the owner.
- Use the same targets for exploration, screen exports and app comparisons. A CSS breakpoint alone does not require an extra frame.
- **Tokens file**: `src/styles/tokens.css` (`:root` custom properties) or the Tailwind v4 `@theme` block in the CSS entry (`src/index.css`). That file is the source of truth.
  - Raw hex/rgb values live only in the token file; components use `var(--color-...)` or utilities that read tokens (`bg-primary`, `text-ink`).
  - Tailwind v4 arbitrary-variable syntax is `bg-(--x)`, never v3 `bg-[--x]`. Never inline `style={{ color: ... }}`.
- **Fonts**: self-hosted `.woff2` via `@fontsource` or files in `src/assets/fonts/` with `@font-face` (name, weights, subsets, `font-display: swap`). `next/font` does not exist here. Preload only fonts used above the fold.
- **Breakpoints**: 360, 768, 1024, 1280 (mobile first). Give a content max width per shell.
- **Interaction states** per component: hover, focus-visible, active, disabled, loading, invalid.
- **Extra negative rules**:
  - no raw color values outside the token file
  - no `bg-[--x]`, no `next/*` imports, no inline color
  - no layout that scrolls horizontally at 360px
  - no secret in a `VITE_*` variable

### FigCraft handoff (FigCraft modes only)
Match frames to CSS viewport pixels at each required target. Use responsive layout, semantic HTML and existing tokens, never absolute canvas coordinates. Test focus, hover and motion in the browser. Preview code is not implementation.

### External patterns (only when using an advisor)
For approved components check terms, React, Vite and Tailwind versions, UI base, imports, router compatibility and dependencies (sections 4 and 8). Prefer existing controls. Map tokens, UX states and keyboard focus; run section 7. No silent installs.

### Interaction recipes (03, 07)
Check APIs against the installed versions (section 8). Match timings and easing to DESIGN 5. Animate only transform and opacity. Keep the submit button wide enough for either label; `pending` follows the real request.

```tsx
<button className="action" type="submit" disabled={pending} aria-busy={pending}>
  {pending ? 'Menyimpan...' : 'Simpan'}
</button>
```

```css
.action:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 3px; }
.action[aria-busy="true"] { cursor: progress; }
@media (hover: hover) {
  .action:enabled:hover { opacity: .9; }
  @media (prefers-reduced-motion: no-preference) {
    .action:enabled:hover { transform: translateY(-1px); }
  }
}
.action:enabled:active { opacity: .8; }
.notice { pointer-events: none; }
.notice[aria-hidden="true"] { opacity: 0; }
@media (prefers-reduced-motion: no-preference) {
  .action, .notice { transition: transform 100ms ease-out, opacity 100ms ease-out; }
  .action:enabled:active { transform: scale(.98); }
  .notice[aria-hidden="true"] { transform: translateY(4px); }
}
```

**Enter / exit**: keep `<span className="notice" aria-hidden={!shown}>Tersimpan</span>` mounted. Set `shown` to `true` to enter and `false` to exit. Keep focus and state feedback immediate with reduced motion. Check contrast in every state.

**Scroll reveal** (decorative elements below the fold only): never on the main action or the hero. Without support or with reduced motion, leave them visible.

```css
@keyframes reveal { from { opacity: 0; transform: translateY(12px); } }
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) and (animation-range: entry 0% entry 100%) {
    .reveal {
      animation: reveal linear both;
      animation-duration: auto;
      animation-timeline: view();
      animation-range: entry 0% entry 100%;
    }
  }
}
```

## 4. Tech decisions (prompt 04, Part A)
One row per decision: `Decision | Choice | Why | Consequence for the code`.
1. **Language and type boundary**: TypeScript strict, or JavaScript with JSDoc + runtime validation at API and form boundaries. Say where API response types live (handwritten from API_SPEC, or zod schemas inferred to types).
2. **Router and guards**: the router, the route tree, where layout routes and guards live. A guard is an optimistic redirect only; the backend is the real gate. Preserve `returnTo`.
3. **Data fetching and mutations**: one pattern for reads (TanStack Query with a query-key factory, or a small fetch wrapper) and one for writes (mutation + invalidation). Do not mix them inside one page. Abort or ignore stale responses on route change.
4. **Forms**: the library, where the zod schema lives, and how it mirrors backend DTO limits without becoming a second source of business rules. Say how server errors land on fields.
5. **UI base and icons** (one icon library).
6. **Global state**: none unless a UX flow needs it. Name the flow.
7. **Folder structure**: the full tree. Naming: kebab-case files, PascalCase components, one component per file, import alias `@/*` (tsconfig paths for TS; `resolve.alias` or jsconfig for JS).
8. **Env vars**: `VITE_API_BASE_URL` and any other `VITE_*`. Everything prefixed `VITE_` is shipped to the browser and is public; never put a secret, service key or private token there. Commit `.env.example` only. No hardcoded production URL as a fallback. Local proxy decision from section 1.
9. **Session**: the token is kept by the auth store only (storage chosen and justified in Part B), attached as `Authorization: Bearer` in `src/lib/api/client`, cleared on logout and on 401.
10. **Build, base path and hosting**: `base` in `vite.config.ts` when served from a subpath; `dist/` is the build output and is never committed. SPA fallback rewrite (all unknown paths → `dist/index.html`) or per-route static files. Say which one the host uses.
11. **Quality gate**: lint, typecheck (TS), build and tests (section 7), plus the minimum before a page counts as done.

## 5. Contract specifics (prompt 04, Part B)
- **Language and location**: `src/lib/api/` (`client.ts|js`, `types.ts|js`, `errors.ts|js`, one file per backend module). With TypeScript, response types are handwritten from API_SPEC or inferred from zod schemas. With JavaScript, every API boundary is validated (zod or equivalent) or documented with JSDoc typedefs; no unvalidated cast.
- **Token source**: `bearer-direct`; client-side storage chosen and justified (memory + `sessionStorage`, or `localStorage`), and the XSS trade-off stated.
- **Error mapping**:
  - 401: clear the session and query cache, then go to `/login?returnTo=<path>`.
  - 403: forbidden state.
  - 404: inline not-found block (or the router's not-found route for unknown URLs).
  - network failure: inline error with retry.
- **Lists**: map URL search params to the backend query DTO (names, defaults page 1 / limit 20, max 100, search debounce, reset to page 1 on filter change).
- **CORS**: every web origin (including the dev origin) must be in the backend `FRONTEND_URL`, or the dev server proxies the API (`server.proxy`) so the browser sees one origin. Production builds cannot proxy; the deployed origin must be allowed.
- **Read caching**: give each query a stale time / refetch rule. Clear the query cache on logout. Never share one cache entry across users; key it by user or clear it.

## 6. Audit checks (prompt 05)
- FAIL if a `VITE_*` variable holds a secret or a private key, or if `.env` other than `.env.example` is tracked.
- FAIL if `next/*` imports, `next/font` or `next/image` leaked in from another kit project.
- The token file matches DESIGN sections 2-5. No raw colors outside the token file, no `bg-[--x]`, no inline color.
- Env var names are consistent, with no production URL fallback.
- Deep link and hard refresh have an answer: hosting fallback rewrite or per-route files, named in FE_DECISIONS.
- Guards only redirect optimistically; 401 clears token and cache; no cross-user query cache.
- JavaScript projects: API boundary has runtime validation or documented JSDoc types; TypeScript projects: no unexplained `any` or unchecked `as`.

## 7. Generators, gate, verification (04, 06, 07)
- **Generators** (as generated, one commit each — [git-workflow](../skills/git-workflow/SKILL.md) rule 6):
  - `npm create vite@latest <app> -- --template react-ts` (or `--template react` for JavaScript)
  - Tailwind v4: install `tailwindcss` and `@tailwindcss/vite`, register the Vite plugin and import Tailwind in the CSS entry; shadcn/ui via its Vite guide, only the components the first steps need (if chosen)
  - router, TanStack Query, zod, React Hook Form: installed in the step that first needs them, one commit each
  - if the app uses build-time prerendering, its setup is its own `chore(build)` commit
- **Foundation step**:
  - the tokens file and fonts with preload links in `index.html`
  - root layout, error boundary and not-found route
  - `lang` and the static head metadata in `index.html`
  - `.env.example`, lint and typecheck scripts
  - optional dev-only `/styleguide` route, removed or excluded from the production build before release
- **Gate before every commit** ([git-workflow](../skills/git-workflow/SKILL.md) rule 5): read the scripts in `package.json` first.
  - `npm run lint` (or `npx eslint .`)
  - TypeScript: the typecheck from the project (`npx tsc --noEmit`, or the default template's `tsc -b` which `npm run build` already runs)
  - `npm run build`; always before release, and every commit once prerender or the router config is involved
  - JavaScript: `npm run lint` and `npm run build`; there is no typecheck gate
- **Verify each page**:
  - all required viewports from section 3, including keyboard-only use
  - each STATE triggered: slow network (devtools throttling), empty data, account with the wrong role, backend stopped
  - direct URL and hard refresh on every route, console free of errors
- **Final greps**: raw colors outside the tokens file, `next/`, `dangerouslySetInnerHTML`, `VITE_.*(KEY|SECRET|TOKEN|PASSWORD)`, `.catch(() =>`, `any` / `as any` (TS).

## 8. Version truth
Read `package.json` and the lockfile for the versions actually installed. Before naming an API, read the docs for that exact version: the package README/CHANGELOG and type definitions in `node_modules/<package>/`, or the official docs for that version. Do not trust memory for fast-moving packages:
- React (19+) and its hooks/types
- Vite (config, env, build, plugins): template flags and `server.proxy` options change between majors
- React Router: library mode vs framework mode have different APIs and file conventions; React Router v7 changed imports from v6
- TanStack Query (v5 options) and zod (v3 vs v4 APIs)
- Tailwind v4 is CSS-first (`@theme`, `@tailwindcss/vite`); v3 `tailwind.config.js` habits do not apply

## 9. Showcase track (08)

Read only by track 08 (`showcase/08-prompt-showcase.md`). Sections 1-7 stay for track app; this section carries the showcase platform rules.

- **Prerender is mandatory.** A plain Vite SPA build (`<div id="root"></div>` filled by JavaScript) fails V1, M3 and PF2: the hero, primary CTA and content must exist in the HTML without JavaScript. Before L2, the brief must name one prerender approach and its config file:
  - React Router in framework mode (the Vite-based mode) with build-time prerendering of the named routes
  - Vike with its prerender option
  - a Vite prerender plugin or post-build step that writes each route's HTML from the built app
  Follow the installed version's docs (section 8); do not copy config from memory. This setup is a foundation commit. Enabling it is part of the lab authorization at L2 (it must be listed in the brief under lab/build writes) or already exists in the project. If the owner will not add prerender, stop at L1 and use a server-rendered platform such as [Next.js](next.md).
- **Lab directions (L2) also need it.** Lab routes are checked for V1 and M3 without JavaScript, so the prerender path must cover them (for example `/lab/showcase/a|b|c`) before captures. The three directions are lab routes excluded from the production build and from the production prerender list before L4.
- **Viewports**: 360 × 640, 768 × 1024, 1280 × 800 CSS px. Record the real heights; add any extra target the brief names.
- **Routes**: one production showcase route; each showcase route must resolve to its own prerendered HTML document, not the SPA fallback with an empty root. A hard refresh and direct link work with static-host rewrites or per-route files. The lab routes and any preview switcher are removed or excluded from the production build before L4.
- **Tokens**: `:root` in `src/styles/tokens.css` or the `@theme` block in the CSS entry named in the brief. Raw colors only there. Utilities read tokens (`bg-primary`, `text-ink`); never `bg-(--x)` or v3 `bg-[--x]`, never inline `style={{ color }}`.
- **Fonts**: self-hosted `.woff2` via `@fontsource` or local files with `@font-face` (`font-display: swap`). At most two families / three files unless the brief says otherwise; preload only fonts used above the fold (`<link rel="preload" as="font" type="font/woff2" crossorigin>` matching the built URL, respect `base`).
- **Images**: responsive `<picture>` (AVIF/WebP with fallback) or `<img>` with explicit `width`/`height` or `aspect-ratio`, `srcset`/`sizes`; `loading="lazy"` and `decoding="async"` below the fold; `fetchpriority="high"` only on the hero LCP image. Prefer imported assets under `src/assets/` (hashed by Vite) or `public/` for stable URLs, respecting `base`. Alt text from the brief's content spec.
- **Metadata**: in the prerendered HTML head for the route: `<html lang>`, title, description, canonical and OG/Twitter tags (static `index.html` for one route, or the router/prerender head mechanism for several). Metadata set only from JavaScript after load does not count.
- **Hero**: lives in the prerendered HTML. LCP text and the primary CTA are present without JS; no `opacity: 0` waiting for hydration. Scroll reveals only for below-fold decorative elements: CSS first or `IntersectionObserver`, content visible by default.
- **Effects**: CSS first (scroll-driven inside `@supports`, `linear()`, `@property`). A JS animation library only if the brief lists it; load it in one lazy client island (`React.lazy` + dynamic `import()` when it is below the fold), honor `prefers-reduced-motion`, and report its gzip cost against the budget. No dependency may land in the critical chunk without being counted.
- **Verification (L4)**: from the app folder run `npm run lint`, the TS typecheck (`npx tsc --noEmit` or `tsc -b`), and `npm run build`; serve the production build with `npm run preview` (or the static host) and test that build, not the dev server. Fetch each route with JS disabled (Playwright `javaScriptEnabled: false`, or `curl`) and confirm hero copy and CTA are in the HTML. Playwright (or the existing runner) captures 360×640, 768×1024 and 1280×800 default and `reducedMotion: 'reduce'`, one no-JS context and one keyboard-only pass. Lighthouse mobile against the production preview, CPU 4× throttle in DevTools, PSI/CrUX when the URL is public. Record the numbers in `docs/SHOWCASE_REPORT.md`. Showcase scripts (shipped with the kit, copied to `docs/prompts/frontend/showcase/scripts/`): `node …/showcase/scripts/verify.mjs --url <production-url> --out design/showcase/evidence/polish --snapshot` runs the browser passes and writes `verify-report.json` + `snapshot.html`; then `python …/showcase/scripts/audit.py design/showcase/evidence/polish/snapshot.html --ref <reference> [--free-layout] --min <floor>` and `python …/showcase/scripts/dna.py --diff <reference> design/showcase/evidence/polish/snapshot.html [--free-layout]` back rubric D1 (when `DNA lock: yes`). The snapshot inlines the built CSS so the DNA heuristics can read it. If Playwright is not installed in the app, mark the browser rows UNVERIFIED and ask before installing. L2 lab routes use the same `verify.mjs --snapshot` with a temporary `--out`.
- **Negative rules**:
  - no showcase deliverable from a plain SPA build with an empty root (V1, M3, PF2 fail)
  - no client-only title, description, canonical or OG tags
  - no horizontal scroll at 360 px
  - no lab route or preview switcher in the production build or prerender list
  - no animation library without the brief's permission
  - no `bg-[--x]`, inline color or raw hex outside the token file
  - no smooth-scroll hijack library (Lenis or similar), even when the DNA reference uses one (M6)
  - no L2 preview, draft or unapproved build handed to a design-system extraction (promotion requires owner READY, rubric D1)
  - no secret in a `VITE_*` variable
  - no route that 404s on direct visit or hard refresh on the target host
