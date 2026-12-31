# Platform: Next.js (App Router, web)

Status: **DRAFT from Fase 0** (webportfolio v2, web-portofolio, sigap docs). Not yet confirmed by a pilot.
Read by prompts 01-07 when the brief says `Platform: next`. Section 9 is read only by track 08 (showcase). Sections 1-8 keep the same numbers in every platform file.

## 1. Brief additions (Ask first)
- Next.js version: ? (from the app `package.json`)
- Auth mode: ?
  - `bearer-direct`: the browser keeps the access token and calls the API with `Authorization: Bearer`. Matches the backend as is (`nest-auth-and-security` rule 1). Authed data loads in client components; `proxy.ts` cannot see the session.
  - `bff-cookie`: Next route handlers / server actions log in and keep the token in an httpOnly cookie; server components can fetch authed data. Needs a CSRF stance and the X-Forwarded-For overwrite + `TRUST_PROXY_HOPS` answer (backend auth decision Q21).
- UI base: ? (shadcn/ui re-themed with our tokens / own components only)
- Server state on the client: ? (none: server components + server actions / TanStack Query with a query-key factory)
- Forms: ? (React Hook Form + zod / `useActionState` + zod)
- Folder structure: ? (layer-based `app/ components/ lib/ hooks/`, as in past projects / feature-based `features/<name>/`)
- Dark mode: ? (none / follow system / toggle)
- Hosting: ? (e.g. Vercel); web origin(s): ? (must be in the backend `FRONTEND_URL`)
- Minimum screen width: ? (default 360px)
- Tests: ? (none in v1 / Playwright smoke for auth + core flows)

## 2. UX adaptations (prompt 02)
- **Map form**: an ASCII route tree grouped by route group (`(public)`, `(auth)`, `(<area>)`).
- **Last Page Spec line**: `MOBILE  : <layout changes on small screens>` (mobile first).
- **Extra required STATE lines**: none.
- **Lists**: page and filter state live in URL search params, so the back button and shared links work. Use numbered pagination from `meta.totalPages` (or "load more", if UX says so).
- **Entry points**: direct URL / shared link, a hard refresh on any route, and `returnTo` after login.

## 3. Design output and verification (03, 05–07)
- **Required viewports**: **360 × 640** (phone, 03F H4), **768** and **1280** CSS px wide. Include any narrower supported minimum and additional distinct layouts required by the brief.
  - Record actual heights and reuse them for app comparisons. Resolve any conflicting minimum with the owner.
- Use the same targets for exploration, screen exports and app comparisons. A CSS breakpoint alone does not require an extra frame.
- **Tokens file**: the `@theme` block in `app/globals.css`. This block is the source of truth.
  - Tailwind v4 usage: utilities read tokens directly (`bg-primary`, `text-ink`). The arbitrary-variable form is `bg-(--x)`, never the v3 `bg-[--x]`.
  - shadcn: map its variables (`--background`, `--foreground`, `--primary`, `--muted`, `--destructive`, `--ring`, ...) to our roles. Do not keep the shadcn default palette.
- **Fonts**: `next/font` (name, weights, subsets).
- **Breakpoints**: 360, 768, 1024, 1280 (mobile first). Give a content max width per shell.
- **Interaction states** per component: hover, focus-visible, active, disabled, loading, invalid.
- **Extra negative rules**:
  - no `bg-[--x]` (v3 syntax)
  - no inline `style={{ color: ... }}`
  - no layout that scrolls horizontally at 360px

### FigCraft handoff (FigCraft modes only)
Match frames to CSS viewport pixels at each required target. Use responsive layout, semantic HTML and existing tokens, never absolute canvas coordinates. Test focus, hover and motion in the browser. Preview code is not implementation.

### External patterns (only when using an advisor)
For approved components check terms, React/Next.js and Tailwind versions, UI base, imports, client boundaries and dependencies (sections 4 and 8). Prefer existing controls. Map tokens, UX states and keyboard focus; run section 7. No silent installs.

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

**Scroll reveal** (landing / portfolio only): apply to decorative elements below the fold, never to the main action. Without support or with reduced motion, leave them visible.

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
1. **Server vs client components**: server by default. Put `"use client"` on the smallest leaf needing state, effects, event handlers or browser APIs. Name each page’s render location; `bearer-direct` loads authenticated data in client components.
2. **Data fetching and mutations**: one pattern for reads (server fetch with a cache policy, or TanStack Query with a query-key factory per feature) and one for writes (server actions, or client mutations + invalidation). Do not mix them inside one page.
3. **Forms**: the library, where the zod schema lives, and how it mirrors backend DTO limits without becoming a second source of business rules. Say how server errors land on fields.
4. **UI base and icons** (one icon library).
5. **Global state**: none unless a UX flow needs it. Name the flow.
6. **Folder structure**: the full tree. Naming: kebab-case files, PascalCase components, one component per file, import alias `@/*`.
7. **Env vars**:
   - `bearer-direct`: `NEXT_PUBLIC_API_BASE_URL`.
   - `bff-cookie`: server-only `API_BASE_URL`; the browser never calls the API origin.
   - No hardcoded production URL as a fallback.
8. **Route protection**: `proxy.ts` (Next 16 name for middleware) may only do optimistic redirects. Say what the layout/page checks, and that the backend is the real gate.
9. **Quality gate**: lint, typecheck and build commands (section 7), plus the minimum before a page counts as done.

## 5. Contract specifics (prompt 04, Part B)
- **Language and location**: TypeScript in `lib/api/` (`client.ts`, `types.ts`, `errors.ts`, one file per backend module).
- **Token source**:
  - `bearer-direct`: client-side storage, chosen and justified (memory + `sessionStorage`, or `localStorage`), and the XSS trade-off stated.
  - `bff-cookie`: cookie flags (`httpOnly`, `secure`, `sameSite`, `path`), the CSRF stance, and the X-Forwarded-For overwrite + `TRUST_PROXY_HOPS` requirement.
- **Error mapping**:
  - 401: clear the session and go to `/login?returnTo=<path>`.
  - 403: forbidden state.
  - 404: `notFound()` or an inline block.
- **Lists**: map URL search params to the backend query DTO (names, defaults page 1 / limit 20, max 100, search debounce, reset to page 1 on filter change).
- **CORS**: every web origin must be in the backend `FRONTEND_URL`. CORS does not apply to `bff-cookie` server calls.
- **Read caching**: give each endpoint a cache policy (`revalidate` seconds + tags, or `no-store`). Authed data is never cached across users.

## 6. Audit checks (prompt 05)
- FAIL if `bearer-direct` is combined with authed fetches in server components.
- FAIL if `bff-cookie` has no X-Forwarded-For / CSRF answer.
- `proxy.ts` does only optimistic redirects.
- The `@theme` block matches DESIGN sections 2-5. No `bg-[--x]`.
- Env var names are consistent, with no production URL fallback.

## 7. Generators, gate, verification (04, 06, 07)
- **Generators** (as generated, one commit each — [git-workflow](../skills/git-workflow/SKILL.md) rule 6):
  - `create-next-app` with the flags chosen in FE_DECISIONS
  - `shadcn init` + only the components the first steps need, if the UI base is shadcn
  - In a monorepo, install packages the way the root `AGENTS.md` says (usually from the root with `-w <app>`).
- **Foundation step**:
  - the `@theme` block and the fonts in the root layout
  - root metadata and `lang` set to the UI language
  - `.env.example`
  - lint and typecheck scripts
  - optional dev-only `/styleguide` route, removed or blocked before release
- **Gate before every commit** ([git-workflow](../skills/git-workflow/SKILL.md) rule 5): `npx eslint .`, `npx tsc --noEmit`, and `npm run build` when config, `package.json` or the root layout changed. Run them for this app (workspace-aware in a monorepo).
- **Verify each page**:
  - all required viewports from section 3, including keyboard-only use
  - each STATE triggered: slow network (devtools throttling), empty database, account with the wrong role, backend stopped
- **Final greps**: raw colors outside the tokens file, the `"use client"` count, `any`, `.catch(() =>`.

## 8. Version truth
Before naming any Next API, read the docs bundled with the installed version in `node_modules/next/dist/docs/`. Memory may be outdated (Next 16: `proxy.ts` replaces `middleware.ts`).

## 9. Showcase track (08)

Read only by track 08 (`showcase/08-prompt-showcase.md`). Sections 1-7 stay for track app; this section carries the showcase platform rules.

- **Viewports**: 360 × 640, 768 × 1024, 1280 × 800 CSS px. Record the real heights; add any extra target the brief names.
- **Stack**: Next.js App Router from the installed `package.json`; read `node_modules/next/dist/docs/` before naming APIs (section 8). Server components by default; `"use client"` only on the smallest island that needs state, effects or browser APIs (one island per effect, never the whole page).
- **Route**: one showcase route. Lab directions live on separate routes in the same project (e.g. `app/(showcase-lab)/showcase-a|b|c/page.tsx`) and are removed or excluded from the production build before L4.
- **Tokens**: the `@theme` block in `app/globals.css` or the token file the brief names is the source of truth. Utilities read tokens (`bg-primary`, `text-ink`); never `bg-(--x)` or v3 `bg-[--x]`, never inline `style={{ color }}`.
- **Fonts**: `next/font` with name, weights, subsets and `display: 'swap'`. At most two families / three files unless the brief says otherwise; preload only fonts used above the fold.
- **Images**: `next/image` with real dimensions, AVIF/WebP enabled, `priority` only on the hero image (LCP), everything below the fold lazy. Alt text from the brief's content spec.
- **Hero**: server-rendered. LCP text and the primary CTA are in the first HTML response; no `opacity: 0` waiting for hydration. Scroll reveals only for below-fold decorative elements: CSS first (section 3 recipe) or `IntersectionObserver`, content visible by default.
- **Metadata**: `metadata` export with title, description, canonical and OG/Twitter image; `lang` from the brief.
- **Effects**: CSS first (scroll-driven inside `@supports`, `linear()`, `@property`). A JS animation library only if the brief lists it; import it inside one client island, use its reduced-motion API (`useReducedMotion`), and report its gzip cost against the budget.
- **Verification (L4)**: `npx eslint .`, `npx tsc --noEmit` and `npm run build` from the app folder. Playwright (or the existing runner) captures 360×640, 768×1024 and 1280×800 default and `reducedMotion: 'reduce'`, one no-JS context (`javaScriptEnabled: false`) and one keyboard-only pass. Lighthouse mobile on the production build (`npm run start`), CPU 4× throttle in DevTools, PSI/CrUX when the URL is public. Record the numbers in `docs/SHOWCASE_REPORT.md`. Showcase scripts (shipped with the kit, copied to `docs/prompts/frontend/showcase/scripts/`): `node …/showcase/scripts/verify.mjs --url <production-url> --out design/showcase/evidence/polish --snapshot` runs the browser passes and writes `verify-report.json` + `snapshot.html`; then `python …/showcase/scripts/audit.py design/showcase/evidence/polish/snapshot.html --ref <reference> [--free-layout] --min <floor>` and `python …/showcase/scripts/dna.py --diff <reference> design/showcase/evidence/polish/snapshot.html [--free-layout]` back rubric D1 (when `DNA lock: yes`). The snapshot inlines the built CSS so the DNA heuristics can read it. If Playwright is not installed in the app, mark the browser rows UNVERIFIED and ask before installing. L2 lab routes use the same `verify.mjs --snapshot` with a temporary `--out`.
- **Negative rules**:
  - no horizontal scroll at 360 px
  - no effect that needs `"use client"` on the whole page
  - no lab route or preview switcher left in the production build
  - no animation library without the brief's permission
  - no smooth-scroll hijack library (Lenis or similar), even when the DNA reference uses one (M6)
  - no L2 preview, draft or unapproved build handed to a design-system extraction (promotion requires owner READY, rubric D1)
  - no `bg-[--x]`, inline color or raw hex outside the token file
