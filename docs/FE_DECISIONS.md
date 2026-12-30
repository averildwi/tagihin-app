# Tagihin — Frontend technical decisions

**Status: Ready for review (prompt 04).** Scope: approved [pilot brief](FE_BRIEF.md) and [P0 UX](UX.md), with [Design](DESIGN.md) and [API contract](FE_CONTRACT.md). Next.js 16.5.3, React 19.3.1, Tailwind 4.3.3. The plan keeps the current App Router/BFF foundation. Next behaviors below were checked against the installed `node_modules/next/dist/docs/app/` docs for cookies, fetch, route handlers, and routing.

| Decision | Choice | Why | Consequence for the code |
|---|---|---|---|
| Server vs. client | Server Components by default on all UX routes, including public invoice. Client leaves for forms, menu/dialog, agent check, copy and QR interaction. | Keep initial data server-side and interactivity local. | Never serialize auth tokens or upstream envelopes containing them. Render public routes outside the workspace shell; public reads use no session. |
| Reads | One server-side contract client fetching Nest directly, with `no-store`. | Protected data, current proposal versions and public payment status cannot be served from shared cache. | Search params drive list and history reads. Failures stay errors; independent sections can keep successful blocks. |
| Writes | Same-origin Next Route Handlers, not Server Actions; local pending state and `router.refresh()` for persisted state. | Extends existing BFF and supports auth cookie writes. | Explicit method/path allowlist for domain writes, dedicated auth handlers. Use returned outcome immediately; refresh affected reads. Disable duplicate submit; never auto-replay a write. |
| Forms | Controlled inputs, native constraints and pure DTO field helpers near domain types. No RHF/Zod for P0. | Small change from login; server remains authoritative. | Mirror lengths/enums/shape, not eligibility rules. Keep IDR a validated string, distinguish omitted from null, keep date-only and offset instants separate; map nested server errors to matching inputs. |
| UI base / icons / QR | Local Tailwind primitives, Lucide (`lucide-react`), local QR encoder (`qrcode` as implementation candidate; verify package/version when planning). | Preserve current UI base and use one icon vocabulary; do not send QR data to another service. | Implement tokens only at the coding stage. QR output stays within the public payment interaction, with safe text alternative, quiet zone and no persistence. Clear it if stale, expired or ineligible. |
| Global/client state | No global store or TanStack Query. | One workspace, one server session, URL-driven lists. | Use local state for transient controls and pending outcomes; profile/workspace reads supply the shell. |
| Types | Handwritten TypeScript projections and inputs from API_SPEC. | Matches repo baseline and reviewed response projections. | Separate envelopes, nullable response fields and omitted inputs. Validate wire envelope at boundary; PRD states are not inferred from raw provider or DB objects. |
| Folder structure | Layer layout under `src/`; naming below. | Limits churn in an existing app and keeps runtime boundaries visible. | Consolidate existing helper responsibilities into `src/lib/api`, not a second permanent client. Keep public and private layout groups separate. |
| Environments | Server-only `NEST_API_URL`, `APP_ORIGIN`; standard `NODE_ENV` controls dev vs. production cookie security. | Names match existing examples and contract. | Require explicit valid URLs; append `/api` once. No production fallback or browser `NEXT_PUBLIC_*` backend URL, and no backend/provider secrets in frontend env. Config table below. |
| Access | No `proxy.ts` required in pilot. Workspace pages/layout verify through backend session/workspace reads and each endpoint's ownership guard; any later proxy is optimistic only. | A cookie is not proof of a valid session or access. | Private 401 enters BFF cleanup/sign-in flow; private 403 stays forbidden; public link 404 remains separate. Session writes belong in route handlers, not Server Component rendering. |
| Quality gate | Lint, typecheck, conditional build, and Playwright smoke for login and core flows. | Repeatable pilot verification on the current stack. | Criteria below; Playwright and QR/icon libraries are decisions for future installation, not dependencies added by this document. |

## Target folder tree

Target P0 tree for the feature code; standard root tool config and starter assets can stay as-is. `[page]` below denotes a Next `page.tsx`, not a literal route segment. Migrate from the existing root `login`, `components/*.tsx`, and split `lib/client.ts`, `lib/types.ts`, `lib/server/*` when their replacements are used.

```text
tagihin-app/
|-- .env.example
|-- package.json, next.config.ts, tsconfig.json, eslint.config.mjs
|-- playwright.config.ts
|-- docs/
|-- public/
|-- tests/
|   `-- e2e/ (auth, dashboard, proposal-review, public-invoice smoke)
`-- src/
    |-- app/
    |   |-- layout.tsx, globals.css, favicon.ico
    |   |-- (auth)/login/page.tsx
    |   |-- (public)/invoices/[token]/page.tsx
    |   |-- (workspace)/
    |   |   |-- layout.tsx, page.tsx, error.tsx
    |   |   |-- clients/page.tsx
    |   |   |-- projects/page.tsx, projects/[projectId]/page.tsx
    |   |   |-- invoices/page.tsx, invoices/manage/[invoiceId]/page.tsx
    |   |   |-- proposals/page.tsx, proposals/[proposalId]/page.tsx
    |   |   |-- payments/page.tsx, audit/page.tsx
    |   |   `-- settings/security/page.tsx
    |   `-- api/
    |       |-- auth/ (login, logout, logout-all, change-password, session-expired; route.ts each)
    |       `-- proxy/[...path]/route.ts
    |-- components/
    |   |-- ui/ (local primitives, one component per file)
    |   `-- (shared UI files such as login-form.tsx, agent-check-button.tsx, invoice-qr.tsx)
    `-- lib/
        |-- api/
        |   |-- client.ts, types.ts, errors.ts (transport-neutral contract boundary)
        |   |-- auth.ts, workspaces.ts, clients.ts, projects.ts, milestones.ts
        |   |-- invoices.ts, public-invoices.ts, payments.ts
        |   |-- agent-checks.ts, proposals.ts, audit-events.ts
        |   |-- income-summaries.ts, action-queues.ts
        |   `-- server/ (Nest transport, session and same-origin policy; server-only)
        `-- format.ts
```

Use kebab-case filenames except Next file conventions and route params; PascalCase components; `@/*` resolves to `src/*`. Do not import the server transport into client leaves. Add layout/loading/not-found boundaries where the UX states require them, rather than defaulting all errors to a single root fallback.

## Configuration and deployment

| Setting | Owner | Decision |
|---|---|---|
| `NEST_API_URL` | Next server | Dev example `http://localhost:3000` (no `/api`); preserve API_SPEC name over the kit's illustrative `API_BASE_URL`. |
| `APP_ORIGIN` | Next server | Dev `http://localhost:3001`; deployed browser-facing HTTPS origin, used for same-origin mutation checks. |
| `NODE_ENV` | Next runtime | `production` enforces Secure cookies; localhost HTTP can use the dev exception. |
| `PUBLIC_APP_URL` / `FRONTEND_URL` | Nest deployment | Public share links must target the actual Next origin. Set backend's origin allowlist explicitly; CORS does not authorize BFF server-to-server requests. |
| `JWT_EXPIRES_IN` / `TRUST_PROXY_HOPS` | Nest deployment | 7-day session baseline; capped cookie lifetime must agree with actual token TTL. Proxy trust stays `0` provisionally (shared rate-limit bucket behind proxy); verify actual trusted ingress for both Next and direct Xendit callbacks before enabling nonzero trust. BFF only sets forwarding information from a verified ingress source. |
| `JWT_SECRET`, `DATABASE_URL`, provider and seed variables | Nest only | Stay outside frontend env and browser. Public origins, provider credential/quota checks, callback and sender verification are deploy/demo gates. |

## Quality and review gate

- Before implementation commits: `npx eslint .`, `npx tsc --noEmit`; `npm run build` when package/config/root layout changes and on the final pilot candidate. These are future implementation checks, not results of this documentation turn.
- Playwright smoke in a deterministic test environment with provisioned/synthetic records: sign-in/deep-link return; dashboard five totals and queue navigation/check; current proposal review with stale or changed state handled explicitly; public invoice valid/invalid link and sandbox-to-review transition with payment controls removed. Auth smoke also checks expired session, local/global sign-out semantics and password change as those surfaces land. Use a test fixture for deterministic state, not a public simulation route; live Xendit/Resend checks remain separate demo gates.
- A page is done when relevant success, loading, empty, invalid, forbidden, unavailable and uncertain outcomes are exercised per [UX](UX.md); verify keyboard and 360/768/1280 widths (plus laptop breakpoint where layout changes), no overflow, no raw kit-placeholder styles, and no secret/session/share-token data in logs.
