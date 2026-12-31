# Frontend Brief — Tagihin

**Status:** Rebuilt with the upgraded frontend prompt kit (track app 01–07) on 2026-12-31. The owner restarted the frontend documentation from scratch and accepted the recommended direction below. Supersedes `docs/archive/pre-kit-rebuild/FE_BRIEF.md`. Functional scope still comes from the backend PRD and API_SPEC at commit `325c75c`.

## Platform

- Platform: `next` — web, Next.js App Router.
- Platform file path: `docs/prompts/frontend/platforms/next.md`

## Inputs

- Repo layout: separate repos; frontend root `.` with App Router in `src/app/`. Backend is read-only at `../tagihin-backend`.
- Backend PRD: `../tagihin-backend/docs/PRD.md` (plus `PROJECT_BRIEF.md`, `DATA_MODEL.md`, `SPEC_AUDIT.md`)
- Backend API spec: `../tagihin-backend/docs/API_SPEC.md`
- Backend skills folder: `../tagihin-backend/.opencode/skills/` — cite `nest-auth-and-security`, `nest-response-and-errors`, and `nest-validation-and-config` as applicable.
- Backend commit the specs were read at: `325c75c` (`325c75c469aa626e9a6343f77f2c7e72234bf903`, 2026-12-17)
- Swagger in dev: `http://localhost:3000/docs` (per backend config; not verified running in this rebuild session)
- Frontend app folder: `.` (`src/app/`)
- Kit copy: `docs/prompts/frontend/`

## Product surface

- Main users and their device: Indonesian digital freelancers who handle their own billing. Workspace prioritizes laptop; the public invoice prioritizes phones. Both stay responsive, minimum width 360px.
- Role layers: one app-wide role `FREELANCER`, with one owned workspace per account. No per-resource role and no workspace switcher. Clients are visitors with a document token, not an account role. The agent proposes, the freelancer approves; Xendit only supplies evidence through callbacks.
- Public screens (no login): `/login` and public invoice `/invoices/[token]`. The public URL follows the backend `shareUrl` and is distinct from the private `/invoices/manage/[invoiceId]`.
- Core screens (names now; confirm PG-IDs and the final core set in 02): Dashboard `/` (first core PG for 03A and first build), Login `/login`, Private invoice `/invoices/manage/[invoiceId]` (share, payments, reconciliation), Proposal review `/proposals/[proposalId]`, Public invoice `/invoices/[token]`. Proposed final core set for `standard`: `PG-WS-1`, `PG-AUTH-1`, `PG-WS-6`, `PG-WS-8`, `PG-PUB-1`; the other 8 PGs use `pattern`. Owner confirms in 02.
- UI language: Indonesian (`lang="id"`); API messages are English and mapped to UI copy, including neutral login errors.
- Date / time / number / currency format: `id-ID`, WIB (`Asia/Jakarta`), whole Rupiah. IDR amounts are digit strings from the API and are never converted to `Number` for display. Business dates are `YYYY-MM-DD`, separate from instants.

## Decisions to settle (Ask first, every platform)

- Refresh tokens on the backend: no — 7-day session; 401 means sign in again. Change password and logout-all are supported.
- API types: handwritten TypeScript from API_SPEC (`src/lib/types.ts`, `src/lib/api/types.ts`); no generator, because the backend Swagger does not document responses.
- Global client state: none — profile/workspace come from server reads, list state lives in URL search params, transient UI state is local.
- Dark mode: none — light theme only.
- Realtime: none.
- File upload: none in P0.
- Push notifications: none in the P0 contract.
- Heavy libraries: none — no charts, maps, rich text or date picker. Local QR encoder `qrcode` only.

## Design direction (used by prompt 03)

- Mood in 3-5 words: calm, precise, tidy, modern, low-noise.
- Core screen for A/B/C and first build: Dashboard `/` (`PG-WS-1`).
- References (file -> what to take -> what to avoid):
  - `docs/reference/lumbung-panel-toko.html` (AdminCN Free by shadcn/studio, MIT; local snapshot) -> neutral surface hierarchy, sidebar + topbar shell, calm card/list density (the reference's near-black primary and Geist typography are superseded by DESIGN r2: brand indigo primary and Plus Jakarta Sans) -> low-contrast control border `#e5e5e5` and muted `#737373`, charts and percentage trends, illustrative metrics, dead controls, "Pro" upsell links, sample store data.
  - Tagihin Design System v1.0.0 catalog (`C:\Users\LOQ 31\Project\tagihin-design-system`, `/kit`, frozen) -> component anatomy, token roles, variant and state vocabulary -> treat as a reference, not the art-direction authority; keep the accessible semantic values (danger `#9C2637`, success `#11634E`, warning `#80500C`, info `#2458BD`) and 44px touch targets; DESIGN r2 supersedes the control border (`#64748B`), focus (`#4338CA`) and muted (`#475569`) with brand-AA-corrected values.
  - Old Tagihin UI (pre-rebuild screens, archived docs, Stitch Soft Minimalism mockups) -> nothing; do not reuse.
- Brand assets that already exist: text wordmark "Tagihin"; Geist + Geist Mono loaded with `next/font` (`--font-geist-sans`, `--font-geist-mono`); no logo or brand mark yet; `public/` only contains starter SVGs. **Addendum (2026-12-31):** the owner supplied `Tagihin-Brand-Assets` (initial direction: Plus Jakarta Sans, indigo `#6366F1`, navy `#0F172A`, designed symbol/wordmark/lockups) and approved option B — DESIGN r2 supersedes the Geist sans and text wordmark with Plus Jakarta Sans and a redrawn SVG brand mark, using the AA-corrected brand palette (`#4F46E5` primary, `#475569` muted, `#94A3B8` disabled-only, `#F8FAFC` canvas). All earlier r1 notes in this brief about a near-black primary, Geist sans, or the old control/focus/muted values are superseded by DESIGN r2.
- Things you dislike and never want to see: leftover legacy Tagihin design; stroked/bordered buttons and form controls as the default look ("stroke"); two component systems mixed on one screen; bordered pill badges; low-contrast control borders; charts, illustrative trend percentages, fake or sample data, dead controls; template "Pro" upsell links.
- Existing design doc to reuse: none — old docs are archived under `docs/archive/pre-kit-rebuild/`; Tagihin DS v1.0.0 is a component reference only.

## Design workflow (choose before 02)

- Mode: `code-first` — coded lab previews for 03A; `DESIGN.md` after selection; no FigCraft and no 03B–03E.
- Project tier: `standard` — all 13 PGs need approved [C]+[D] before 03A; 3–5 core PGs are `lab`; the remaining PGs are `pattern`; 06 is required.
- Viewports (platform section 3): required 360×640, 768×1024, 1280×800 CSS px; extra distinct layout 1024×768 (the workspace shell switches from the mobile menu to the sidebar at 1024px).
- Critical flows beyond the main job of each role: `UF-FREELANCER-2` agent check including its uncertain/unavailable outcome; `UF-FREELANCER-4` review, approve, skip or revise with stale or changed versions, and settlement review; `UF-FREELANCER-5` record a checked transfer, note a payment promise, and inspect reconciliation. The primary UF per role and all UF IDs are confirmed in 02.

### FigCraft only (skip for `code-first`)

Not applicable — `code-first`.

## Design integrations (optional)

| ID | Kind | Enabled | Platform | Phases | Scope / mode | Source / ref |
|---|---|---|---|---|---|---|
| ui-ux-pro-max | skill | no | all | 02, 03, 05, 07 | usability, type, visual review | — |
| 21st.dev | mcp | no | all | 03 | inspiration-only: layout patterns | — |

- Remote reference search: `no`.
- Retrieve component source: `ask`. Hosted generation: `ask`. Spend credits: `ask`. Add a dependency for an integration: `ask`.
- Share project files, screenshots or private data: `no`. Publish: `no`.

## Deploy / constraints

- Distribution: web. Dev origin `APP_ORIGIN=http://localhost:3001`. Production hosting and origin are not yet confirmed; set them explicitly in the backend `FRONTEND_URL` / `PUBLIC_APP_URL` before deploy. Server-only `NEST_API_URL` with no production fallback.
- Deadline: Tech League 2026 — Software Development; **6 January 2027, 23:59 WIB**. Synthetic data, sandbox-labeled payments, dummy inbox and LLM quota. If callbacks are unavailable, use an isolated, labeled local simulation; no public simulation endpoint.

## Out of scope (frontend v1)

- Deferred P1: public proposals (penawaran publik), project cost planning, scheduled agent checks.
- Out of v1: teams/admin/multi-workspace, data deletion, partial payments, recurring invoices, income calendar, public work-result approval, change orders, bank CSV import, QRIS production onboarding, wallet/custody, full accounting, paying Tagihin fees through the app.
- Rebuild boundary: the backend contract layer (`src/lib/api/**`, `src/app/api/**`, `src/proxy.ts`, and their tests) is not rebuilt as part of UI work; it is verified in 04–05 against this brief and UX. Legacy `src/components/ui.tsx` primitives are retired as each screen migrates to the DS-based component set.

## Platform additions — Next.js

Copied from `docs/prompts/frontend/platforms/next.md` section 1 and filled.

- Next.js version: `16.5.3` (React `19.3.1`, Tailwind CSS `4.3.3`; read `node_modules/next/dist/docs/` before naming APIs; `proxy.ts` is the Next 16 name for middleware).
- Auth mode: `bff-cookie` — httpOnly cookie `tagihin_session` (`secure` in production, `sameSite=lax`, `path=/`); the browser only talks to the Next BFF, and Next calls Nest with Bearer using server-only `NEST_API_URL`. State-changing BFF requests are same-origin validated; `X-Forwarded-For` is overwritten from a trusted ingress; `TRUST_PROXY_HOPS=0` is provisional and must be verified in 04 against `nest-auth-and-security`.
- UI base: Tailwind CSS 4 + Tagihin Design System v1.0.0 components (vendored/adapted in `src/components/tagihin/`, Radix primitives, `class-variance-authority`, `clsx`, `tailwind-merge`), icons Lucide. No generic shadcn default palette; `src/components/ui.tsx` legacy primitives are retired per screen.
- Server state on the client: none — Server Components fetch through the server-side contract client (`no-store`), writes go through Next Route Handlers (BFF), list state lives in URL search params, transient state is local; `router.refresh()` after mutations. No TanStack Query.
- Forms: controlled inputs with native constraints and pure DTO field helpers; no React Hook Form or Zod; backend DTO limits are mirrored and the backend stays authoritative; server field errors land on their fields.
- Folder structure: layer-based `src/app`, `src/components`, `src/lib`; DS components under `src/components/tagihin/`; naming kebab-case files, PascalCase components, import alias `@/*`.
- Dark mode: none.
- Hosting: not yet confirmed; dev origin `http://localhost:3001`; the deployed web origin must be listed in the backend `FRONTEND_URL` and must match `PUBLIC_APP_URL`.
- Minimum screen width: `360px`.
- Tests: Vitest unit tests (`npm run test`, existing); Playwright smoke/e2e for auth and core flows plus the 07 visual/rubric checks (to be (re)introduced with owner approval when 06 reaches that step). Platform gate: `npx eslint .`, `npx tsc --noEmit`, `npm run build` when config, `package.json` or the root layout changes.
