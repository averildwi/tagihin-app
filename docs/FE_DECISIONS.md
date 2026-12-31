# Tagihin — Frontend technical decisions (FE_DECISIONS)

**Status: Approved by the owner (2026-12-31: "oke boleh"; see `docs/STATUS.md`), with 05-audit corrections (2026-12-31).** Inputs: `docs/FE_BRIEF.md` (`f97f9f5`), approved `docs/UX.md` (`f37d65c`), `docs/DESIGN.md` (`28c2bc3`), backend `API_SPEC.md` at `325c75c`, and `docs/prompts/frontend/platforms/next.md` sections 4, 5, 7 and 8. Stack verified in the repo: Next.js `16.5.3`, React `19.3.1`, Tailwind CSS `4.3.3`, ESLint 10, TypeScript 5, Vitest 3. Backend skills folder: `../../tagihin-backend/.opencode/skills/` (`nest-auth-and-security`, `nest-response-and-errors`, `nest-validation-and-config`).

The decisions below keep the working App Router/BFF foundation and replace only what DESIGN and the rebuilt UX require (UI base, component layer, token file, the contract read-mode alias and copy alignment).

| # | Decision | Choice | Why | Consequence for the code |
|---|---|---|---|---|
| 1 | Server vs client components | **Server Components by default** on all 13 routes, including the public invoice. `"use client"` only on the smallest leaves that need state, effects, handlers or browser APIs: login form, agent check button, queue filter (`SelectApp` + form), invoice promise/transfer forms and copy-link button, proposal review form/decision buttons, list filter bars, mobile menu toggle, logout/dialog controls, public QR button and refresh island. | Keeps initial data server-side and business data out of the client bundle; matches the approved UX loading model. | Every page names its render location in the implementation plan; never serialize auth tokens, raw envelopes or private records into client props; client islands receive only display data and callbacks via BFF. |
| 2 | Reads (one pattern) | **Server-side contract client** `src/lib/server/nest.ts` (`nestEnvelope` → `requestEnvelope` in `src/lib/api/client.ts`) calling Nest directly with `cache: 'no-store'` and `Authorization: Bearer` from the httpOnly `tagihin_session` cookie; page modules call typed functions in `src/lib/api/*`. Public invoice reads and QR never send a Bearer token. | Private data, current proposal versions and public payment status cannot be served from a shared cache; one transport for every screen. | Search params drive lists/filters/pagination; failed reads stay errors (never `[]`, zero or `null` substitutes); independent dashboard blocks may keep successful content; no client-side fetching for initial page data. |
| 3 | Writes (one pattern) | **Next Route Handlers (BFF)**, not Server Actions: dedicated auth handlers (`/api/auth/login`, `/logout`, `/logout-all`, `/change-password`, `/session-expired`) plus an allowlisted `/api/proxy/[...path]` for domain writes (POST) and refreshes (GET). Client islands keep local pending state, use the returned outcome immediately, then `router.refresh()` (or re-read via BFF) for persisted state. | Extends the working BFF and supports httpOnly cookie writes; one explicit allowlist for domain traffic. | Allowlist matches P0 routes only (UUID and 43-char document-token patterns); unsupported methods return 405; every POST is same-origin checked; ambiguous outcomes re-read the record before another attempt; never auto-replay a write. |
| 4 | Forms | **Controlled inputs + native constraints + pure DTO field helpers** (`src/lib/api/auth.ts` style) next to the domain types. No React Hook Form, no Zod. | Small change from the existing forms; the backend stays the single source of business rules. | Field helpers mirror backend DTO limits (lengths, enums, shapes), not eligibility rules; 400 array items `"field.path: message"` split on the first `": "` and mapped to fields, otherwise form-level; preserve non-secret valid input; IDR is a validated positive digit string (never `Number`); date-only values and offset instants stay distinct; errors land per DESIGN §8 (`aria-invalid`, `aria-describedby`). |
| 5 | UI base, icons, QR | **Tailwind CSS 4 + Tagihin Design System v1.0.0 components** vendored/adapted under `src/components/tagihin/` (Radix primitives, `class-variance-authority`, `clsx`, `tailwind-merge`) plus the app-level components listed in DESIGN §8 (Field wrapper, MoneyPanel, InvoicePanel, RowCard, list rows, AuthCard, PublicDocument, states). Icons: **Lucide** (`lucide-react`), one set, 16/18/20 px, stroke 1.8. QR: local `qrcode` encoder from the server `qrString` only. | Gives one component source of truth with the owner-selected direction B and DS anatomy; removes the double component system (`ui.tsx` legacy + DS). | No shadcn CLI, no second UI library, no new dependency without an approved step; legacy `src/components/ui.tsx`, `data-state.tsx` and legacy class constants are retired per screen as 06 migrates it; `src/app/globals.css` carries the DESIGN §6 token block (applied in 06, foundation step); never send QR data to another service. |
| 6 | Global / client state | **None.** Profile and workspace come from server reads; list/filter/pagination state lives in URL search params; transient UI state (open menu, dialog, form fields, pending outcome) is local to its client island. No TanStack Query, Redux or Zustand. | One workspace, one server session, URL-driven lists; no state library needed for P0. | Never copy URL list state into a global store; new shared client state requires an approved UX flow. |
| 7 | Types | **Handwritten TypeScript projections from `API_SPEC.md`**: envelope/`PageMeta`/`ErrorIssue`/`BffFailure` in `src/lib/api/types.ts`; UI projections in `src/lib/types.ts`; request/response types per module under `src/lib/api/`; `AccessTokenResult`, `Profile`, `Workspace`, `Client`, `Project`, `Milestone`, `Invoice`, `PublicInvoice`, `QrInstructions`, `PaymentPromise`, `Payment`, `Fact`, `Proposal`, `Audit`, `AgentCheckResult`, `IncomeSummary`, `ActionQueueItem` (FE_CONTRACT §6). | The backend Swagger does not document response bodies (`@ApiOkResponse` absent), so generators add no value; the repo already uses reviewed projections. | Validate envelopes at the boundary (`requestEnvelope` rejects contradictory status/meta/shape); keep nullable response fields and omitted inputs distinct; never infer PRD states from raw provider or DB objects; do not convert IDR digit strings to numbers. |
| 8 | Folder structure and naming | **Layer-based under `src/`** (existing): `app/` routes + route handlers; `components/tagihin/` (DS v1.0.0 vendored + app adapters) and `components/` feature leaves; `lib/api/` contract + per-module functions; `lib/server/` (Nest transport, session cookie, origin guard); `lib/format.ts`, `lib/types.ts`. Kebab-case filenames (except Next conventions and route params), PascalCase components, `@/*` → `src/*`. | Limits churn in an existing app, keeps runtime boundaries visible and isolates DS components from feature code. | Target tree in the section below; do not import `lib/server/*` into client leaves; keep public/auth/workspace route groups separate; one component per file. |
| 9 | Environments and config | **Server-only** `NEST_API_URL` (explicit HTTP(S) URL; optional `/api` suffix normalized, BFF appends `/api`) and `APP_ORIGIN` (explicit browser-facing origin). `NODE_ENV` controls Secure cookies. No production URL fallback; no `NEXT_PUBLIC_*` backend URL; no backend/provider secrets in frontend env. | Keeps the browser on the BFF origin and the Nest origin server-side; env names match `API_SPEC` conventions and `.env.example`. | Config table below; invalid/missing env throws at use with the variable name (never echoing the value); same-origin mutation checks compare the `Origin` header to `APP_ORIGIN`; auth cookie is host-only `tagihin_session` (`httpOnly`, `sameSite=lax`, `secure` in production, `path=/`, TTL capped at 7 days or the upstream `exp`). |
| 10 | Access guarding on the client | `src/proxy.ts` is **optimistic only**: it attaches the requested path as `x-pathname` so server redirects can build a safe `returnTo`; it performs no auth. The workspace layout/pages verify through backend session reads (`GET /auth/me`, `GET /workspaces/current` via `nestRequest`/`requireNestEnvelope`): missing cookie or 401 → redirect `/login?returnTo=<safe path>` (an existing-but-invalid token is cleared via same-origin `POST /api/auth/session-expired`). Private 403 → forbidden state, private 404 → not-found; public token routes never require login. | A cookie is not proof of a valid session; the backend remains the real gate for every endpoint and ownership check. | `safeReturnTo` accepts only same-origin workspace paths + safe query keys (static list, `projects|proposals/:id`, `invoices/manage/:id`); external/encoded/ambiguous values fall back to `/`; no secret/redirect logic in client components. |
| 11 | Quality gate | `npx eslint .`, `npx tsc --noEmit`, `npm run test` (Vitest), `npm run build` when config, `package.json` or the root layout changes and on the final candidate; Playwright smoke for auth + core flows and the 07 visual/rubric check per screen (added with owner approval when 06 reaches that step). | Repeatable verification on the installed stack without adding tooling before its step. | A screen counts as done when: its UX `STATE` lines (loading, empty, error, forbidden, submitting/partial where applicable) are exercised; keyboard + 360/768/1280 (and 1024 shell) verified; no horizontal scroll; DESIGN §8 components used (no legacy `ui.tsx`); 03F H/N/C/T/K checks pass; no token/QR/password/secret in logs; tests and gate green. |

## Target folder tree

```text
tagihin-app/
|-- .env.example, package.json, next.config.ts, tsconfig.json, eslint.config.mjs, vitest.config.ts
|-- docs/            FE_BRIEF, UX, DESIGN, FE_DECISIONS, FE_CONTRACT, FE_AUDIT, FE_IMPLEMENTATION_PLAN, FE_NOTES, STATUS
|   |-- prompts/frontend/   (kit copy)
|   |-- archive/pre-kit-rebuild/
|   `-- reference/lumbung-panel-toko.html
|-- design/          03A_EXPLORATION.md, 03A_B_LABS.md, lab/03a/, evidence/03a/, evidence/03a-b/
|-- public/
|-- src/
|   |-- app/
|   |   |-- layout.tsx, globals.css, not-found.tsx
|   |   |-- login/page.tsx
|   |   |-- (public)/invoices/[token]/page.tsx, not-found.tsx
|   |   |-- (workspace)/layout.tsx, page.tsx, error.tsx
|   |   |   |-- clients/page.tsx
|   |   |   |-- projects/page.tsx, projects/[projectId]/page.tsx
|   |   |   |-- invoices/page.tsx, invoices/manage/[invoiceId]/page.tsx
|   |   |   |-- proposals/page.tsx, proposals/[proposalId]/page.tsx
|   |   |   |-- payments/page.tsx, audit/page.tsx, settings/security/page.tsx
|   |   `-- api/auth/{login,logout,logout-all,change-password,session-expired}/route.ts
|   |       api/proxy/[...path]/route.ts
|   |-- components/
|   |   |-- tagihin/      DS v1.0.0 vendored + app adapters per DESIGN §8 (Button, Input, Textarea, Select,
|   |   |                 Alert, Badge, Card, Avatar, PageHeader, shell nav/header, Field, MoneyPanel,
|   |   |                 InvoicePanel, RowCard, list rows, StatusBadge, states, ListPagination, AuthCard,
|   |   |                 PublicDocument, Dialog)
|   |   `-- (feature leaves: login-form.tsx, agent-check-button.tsx, queue-filter.tsx, ...)
|   `-- lib/
|       |-- api/          client.ts, errors.ts, types.ts, auth.ts, clients.ts, projects.ts, invoices.ts,
|       |                 payments.ts, proposals.ts, audit-events.ts, agent-checks.ts, income-summaries.ts,
|       |                 action-queues.ts, public-invoices.ts, workspaces.ts
|       |-- server/       nest.ts, origin.ts
|       |-- format.ts, types.ts, client.ts
|-- tests/ (Playwright smoke when added in 06; Vitest specs live beside source)
```

## Configuration and deployment

| Setting | Owner | Decision |
|---|---|---|
| `NEST_API_URL` | Next server | Explicit HTTP(S) URL, optionally ending in `/api`; normalized to origin, BFF appends `/api` once. Dev example `http://localhost:3000`. Never exposed to the browser; no production fallback. |
| `APP_ORIGIN` | Next server | Explicit browser-facing origin (no path/query). Dev `http://localhost:3001`; must equal the deployed web origin used in `Origin` headers; used for same-origin mutation checks and canonical links. |
| `NODE_ENV` | Next runtime | `production` enables `Secure` cookies; localhost HTTP uses the dev exception. |
| `PUBLIC_APP_URL` / `FRONTEND_URL` | Nest deployment | Public share links and origin allowlist must target the actual Next origin; align with `APP_ORIGIN`. Not frontend env. |
| `JWT_EXPIRES_IN` / `TRUST_PROXY_HOPS` | Nest deployment | 7-day session baseline; cookie TTL is capped at the token `exp` (max 7 days). `TRUST_PROXY_HOPS=0` is provisional: the BFF does not trust or forward caller-supplied `X-Forwarded-For`; forwarded headers must be set only from a verified ingress once topology is confirmed (open item in FE_CONTRACT §9). |
| `JWT_SECRET`, `DATABASE_URL`, provider/agent/seed variables | Nest only | Outside frontend env and browser. Xendit test credentials, callback token, Resend key, LLM key and demo seed credentials are deploy/demo gates, not frontend config. |

## Notes and open items carried into 04–06

- `requestRaw` does not exist yet as a named export: `requestEnvelope` already returns the un-unwrapped envelope; 06 adds `requestRaw` as the documented third read mode (thin wrapper) so the contract matches FE_CONTRACT §2. No P0 endpoint is `RawResponse`.
- `AUTH_COPY.sessionExpired` currently reads "Sesi berakhir. Silakan masuk lagi."; the approved UX copy is "Sesi berakhir. Masuk lagi untuk melanjutkan." — align in 06 along with the login/session UI.
- The gateway/proxy forwarding topology and the deployed public origin remain open deployment items (FE_CONTRACT §9).
- No production code is changed by 04; the UI base move to DS components and the token block happen in 06 as planned steps.
