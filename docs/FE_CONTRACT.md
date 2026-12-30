# Tagihin — Frontend API contract

**Status: Ready for review (prompt 04).** Inputs: [FE_BRIEF.md](FE_BRIEF.md), [UX.md](UX.md), [FE_DECISIONS.md](FE_DECISIONS.md), and [backend API_SPEC](../../tagihin-backend/docs/API_SPEC.md) at `325c75c`. P0 only. Paths prefixed `/api` in the endpoint table are **NestJS** routes; Next BFF paths are identified separately.

## 1. Envelope types

References: `nest-response-and-errors` rules 1–4, 6, 8–11; `nest-validation-and-config` rules 6 and 10; `nest-auth-and-security` rules 1, 5, 10, 12, 16 and 21, in the [backend skills folder](../../tagihin-backend/.opencode/skills/). Types shown are a contract sketch, not installed source code.

```ts
type Success<T> = { statusCode: number; message: string; data: T; timestamp: string };
type PageMeta = { total: number; page: number; limit: number; totalPages: number };
type PaginatedResponse<T> = Success<T[]> & { meta: PageMeta };
type ErrorResponse = {
  statusCode: number; message: string | string[]; data: null;
  error: string; timestamp: string;
};
```

All Nest endpoints below are enveloped, including the provider ack. `error` is the reason phrase or Prisma code, never an API_SPEC shorthand. `data: null` on a successful logout-all is valid; absent `data` or missing page `meta` is a protocol error. HTTP status governs; reject contradictory or malformed envelopes instead of casting them into success. BFF-generated responses are normalized separately from the Nest wire format; never assume a gateway HTML response is valid JSON.

## 2. API client

| Mode in `src/lib/api/client.ts` | Contract |
|---|---|
| `request<T>` | Returns validated envelope `data` for a non-paginated read or mutation, including legal `null`. |
| `requestPage<T>` | Returns `{ items: T[], meta: PageMeta }`; `meta` is required. |
| `requestRaw` | Reserved for a future API_SPEC `RawResponse`. No P0 callers. |

- Server transport calls configured Nest origin only. Private requests attach Bearer from `tagihin_session`; public invoice read/QR omit it even for a signed-in viewer. Client leaves call the same-origin BFF for writes. Dedicated auth handlers consume `accessToken` and strip it from browser-visible responses. Other browser writes use `/api/proxy/...` with an explicit P0 method/path allowlist; no browser route to the provider callback.
- State-changing handlers require exact same-origin validation against configured `APP_ORIGIN`, including auth and public QR writes; no acceptance of a conflicting Origin. Apply the checks before forwarding. Resolve trusted forwarding configuration per `nest-auth-and-security` rule 16 and [FE_DECISIONS](FE_DECISIONS.md); do not reuse caller-supplied forwarding headers. Keep `TRUST_PROXY_HOPS=0` pending verified topology and report the shared bucket. Nest's CORS config is not a BFF session or mutation guard.
- Normalize HTTP failures into `ApiError { status, message: string | string[], issues: { field?: string; message: string }[], code?: string }`; preserve HTTP status, optional upstream `error` code and context for translation. A transport failure is `NetworkError`; a syntactically successful but invalid response is an explicit protocol failure. Do not conflate upstream unreachability with QR-specific or agent-specific 503s. Never replace failed reads with `[]`, zero, or `null`.
- No shared caching for private content or document-token routes. Upstream requests use `no-store`; prevent intermediary caching of BFF responses/public invoice documents as well. Do not log document tokens/URLs, QR strings, passwords, message bodies, or session/provider secrets; use redacted route labels for diagnostics.

## 3. Error mapping

For each endpoint use the codes in §6 plus the following table. All screen endpoints can receive **T**, network or unexpected 5xx; a BFF-origin rejection is separate from backend ownership **O**. `A` only applies to JWT routes. Invalid document credential is **L**, never private **M/O**. Translate known cases before any safe generic fallback; do not display raw provider, database or auth diagnostics.

| Code / status | Behavior | Indonesian copy |
|---|---|---|
| V / 400 validation | Parse array entries on the first `": "`; match nested paths to controls, else form-level. Localize known constraints (required, shape, range, length); identify the field in UI language. Invalid path/filter gives a contextual view/reset rather than a fake form field. | “Periksa isian yang ditandai.” / “Filter tidak valid. Hapus filter untuk melanjutkan.” |
| A / 401 private | Expire the matching session; sign in with safe `returnTo`; never auto-replay the write. | “Sesi berakhir. Silakan masuk lagi.” |
| Login 401 / 403 | Same sign-in feedback for bad credentials or a disabled account. | “Tidak bisa masuk. Periksa email dan kata sandi.” |
| O / 403 | No private content; use the contextual forbidden state and a dashboard link. | “Anda tidak memiliki akses ke data ini.” |
| M / 404 | Missing private target or reference; preserve safe navigation. Workspace and form-reference exceptions below. | “Data tidak ditemukan.” |
| I / 400 invalid state | Action-level error; reread the affected resource before making the next action available. | See endpoint variants below. |
| S / 400 stale proposal | Reload detail and history; require explicit re-review. Do not silently swap the version under an approval button. | “Proposal berubah. Tinjau versi terbaru.” |
| D / 409 | Reread conflicted record; surface known conflict at the form/action. | “Data sudah ada atau baru saja berubah. Perbarui sebelum melanjutkan.” |
| L / 404 | Same public not-found view for malformed or unknown token; do not prompt for workspace login. | “Tautan invoice tidak ditemukan.” |
| Q / 503 | Hide QR; offer status read, not automatic replacement. | “Petunjuk pembayaran belum tersedia.” |
| T / 429 | Preserve context; no automatic retry. | “Terlalu banyak percobaan. Coba lagi nanti.” |
| Unexpected 5xx, protocol failure or network | Retry reads explicitly. For mutations with uncertain outcome, prefer refreshing persisted state; never assume success or failure. | “Data belum bisa dimuat. Coba lagi.” / “Hasil tindakan belum bisa dipastikan. Periksa status terbaru.” |
| BFF same-origin rejection / 403 | Do not treat as a missing session; refresh from the configured app origin. | “Permintaan tidak dapat diproses dari halaman ini. Buka ulang Tagihin.” |

For applicable routes, also normalize shared Prisma filter responses: `P2003`/`P2014` (400) go to the action/form level as “Data terkait tidak dapat digunakan. Perbarui data lalu coba lagi.”; reread affected records or selectors. `P2025` (404) uses the missing-record mapping; `P2002` (409) uses the conflict mapping, preferring known action-specific copy. These are separate from field arrays and ownership checks; never show raw Prisma output.

| Endpoint or family | Context beyond default mappings |
|---|---|
| `GET /workspaces/current` | M: “Workspace belum tersedia.” Offer local exit, no onboarding. |
| `POST /auth/change-password` | Expected 400 `Incorrect current password` attaches to `currentPassword`: “Kata sandi saat ini tidak sesuai.” Separate from validation arrays. |
| `POST /auth/logout-all` | Network/5xx: “Belum bisa memastikan semua sesi berakhir.” Offer local exit separately. |
| `POST /clients/:clientId/projects`, `POST /invoices` | M on client: “Klien tidak ditemukan. Pilih ulang klien.” O uses generic forbidden; do not return private client details. |
| `POST /milestones/:milestoneId/confirm-progress` | I: “Progres tidak bisa dikonfirmasi untuk termin ini.” Refresh trigger/record. |
| `POST /milestones/:milestoneId/issue-invoice` | I: “Termin belum bisa ditagih. Periksa kesiapan dan jatuh tempo.” Show date at the field if applicable; D: “Termin sudah ditagih. Buka invoice yang ada.” |
| `POST /invoices/:invoiceId/record-transfer` | I: “Transfer belum bisa dicatat. Periksa status invoice dan nominal penuh.” Refresh invoice and payments before any retry. |
| `POST /public-invoices/:token/prepare-qr` | I: “Status invoice berubah. Perbarui status.” Clear QR and recheck; Q/L as above. |
| `POST /agent-checks` | Specific agent 503: “Cek agent belum bisa dijalankan.” Unknown transport outcome: “Hasil cek agent belum bisa dipastikan. Periksa proposal dan antrean terbaru.” Refresh the relevant reads before suggesting another check. Keep manual work available. M/O apply only when project IDs were supplied. |
| `POST /proposals/:proposalId/{revise,approve,skip}` | I: “Tindakan ini tidak tersedia untuk proposal saat ini.” Missing required invoice due date: “Isi dan simpan tanggal jatuh tempo sebelum menyetujui.” S as above. A 200 with `FAILED` or `UNCONFIRMED` is an action outcome, not an HTTP error or resend permission. |

## 4. Auth flow

```text
Login form -> POST Next /api/auth/login -> POST Nest /api/auth/login
  -> Next stores accessToken in tagihin_session, response omits token
  -> safe private returnTo, else /
  -> server GET Nest /api/auth/me + GET Nest /api/workspaces/current
  -> render FREELANCER workspace (role comes from profile, not JWT decoding)

Private route start / hard refresh -> server reads cookie -> same Nest checks
  -> no cookie: /login?returnTo=<safe path>
  -> private read 401: /login?returnTo=<safe path> with expired-session cleanup
  -> cleanup is a same-origin POST to Next /api/auth/session-expired;
     verify the current cookie is invalid before clearing, not a mutation in render
  -> private BFF write 401: handler expires rejected session, UI goes to login
  -> 403: forbidden; public invalid document: 404, independent of auth

POST Next /api/auth/change-password -> POST Nest /api/auth/change-password
  -> replace cookie with returned accessToken; prior credentials revoked by Nest
POST Next /api/auth/logout -> drop local cookie; no Nest call
POST Next /api/auth/logout-all -> POST Nest /api/auth/logout-all
  -> success confirms revocation; clear cookie and go to /login
```

Cookie: `HttpOnly`, `Secure` in deployed HTTPS, `SameSite=Lax`, `Path=/`, host-only, TTL at most upstream expiry (7-day pilot baseline). Clearing matches cookie scope. Treat cleanup as an idempotent local operation; transient upstream failure is not proof of invalidity, and a still-valid or newly established session must not be cleared by stale cleanup. Accept `returnTo` only for recognized same-origin workspace paths and safe query data, never an arbitrary destination. Auth/role is reread via `/auth/me`; one workspace, no resource roles. No register, OTP, password reset, Google sign-in, refresh token, or Nest endpoint for local logout.

## 5. Lists

Numbered pagination from `meta.totalPages`, with `page=1`, `limit=20`, max `100`. URL is the source for page/filters; reset page to 1 on filter/limit changes. Debounce client search around 300 ms and trim; omit empty optional keys and do not send `null`, arbitrary sort, or undeclared params. Show backend-selected stable order; default `createdAt DESC, id DESC` except queue priority then relevant date and stable ID. Empty and out-of-range pages use returned meta; provide a path to reset rather than treating a failed read as empty.

| List | Additional query DTO fields |
|---|---|
| Clients | `search` (max 100) |
| Projects | `clientId` |
| Invoices | `clientId`, `status`, `dueFrom`, `dueTo` (inclusive WIB; reject inverted range) |
| Payments | `invoiceId`, `status`, `source` |
| Proposals | `status`, `type`, `invoiceId`, `milestoneId`; dashboard preview fixed `status=PENDING&page=1&limit=5` |
| Audit | `proposalId` (fixed to current proposal for review history) |
| Queue | `kind`: `REVIEW_PROPOSAL`, `REVIEW_PAYMENT`, `RECONCILE_PAYMENT`, `BILL_MILESTONE` |

## 6. Endpoint → screen map

Read mode `R` = `request`, `P` = `requestPage` (projection is item type), `W` = mutation via `request`. All upstream calls use `no-store`. POST rows specify UI refresh/updates; provider-only callback never goes through the screen client. Error codes below exclude global **T** and transport/5xx, covered in §3. Response types expand to the exact projections following the table.

| Method / Nest path | Page IDs | Mode → type | Errors | Refresh / result |
|---|---|---|---|---|
| POST `/api/auth/login` | PG-AUTH-1 | W → `AccessTokenResult` | V, login 401/403 | Store privately; enter workspace and load shell. |
| GET `/api/auth/me` | PG-WS-1–11 shell | R → `Profile` | A | Private entry, refresh and after auth changes. |
| POST `/api/auth/change-password` | PG-WS-11 | W → `AccessTokenResult` | A, V, incorrect current password 400 | Replace cookie, refresh session. |
| POST `/api/auth/logout-all` | PG-WS-11 | W → `null` | A | End all sessions on success, clear local cookie and navigate. |
| GET `/api/workspaces/current` | PG-WS-1–11 shell | R → `Workspace` | A, M | Private entry/refresh. |
| GET `/api/clients` | PG-WS-2/3/5 | P → `Client` | A, V | List/search or client selector. |
| POST `/api/clients` | PG-WS-2 | W → `Client` | A, V | Refresh clients list. |
| GET `/api/projects` | PG-WS-3 | P → `Project` | A, V | List filters and page. |
| POST `/api/clients/:clientId/projects` | PG-WS-3 | W → `ProjectDetail` | A, V, M, O | Open new project or refresh list. |
| GET `/api/projects/:projectId` | PG-WS-4 | R → `ProjectDetail` | A, V, M, O | Persisted milestone readiness. |
| POST `/api/milestones/:milestoneId/confirm-progress` | PG-WS-4 | W → `Milestone` | A, V, M, O, I | Refresh project; no email/invoice action. |
| POST `/api/milestones/:milestoneId/issue-invoice` | PG-WS-4 | W → `IssuedInvoice` | A, V, M, O, I, D | Open returned invoice; repeat conflict rereads project. |
| GET `/api/invoices` | PG-WS-5 | P → `Invoice` | A, V | List filters and page. |
| POST `/api/invoices` | PG-WS-5 | W → `IssuedInvoice` | A, V, M, O | Open invoice; inspect list after ambiguous create. |
| GET `/api/invoices/:invoiceId` | PG-WS-6 | R → `InvoiceDetail` | A, V, M, O | Detail, read-only reconciliation and share link. |
| POST `/api/invoices/:invoiceId/payment-promises` | PG-WS-6 | W → `PaymentPromise` | A, V, M, O | Show returned confirmation; refresh associated proposal state when next read. |
| GET `/api/public-invoices/:token` | PG-PUB-1 | R → `PublicInvoice` | L | Entry, reload and explicit status refresh. |
| POST `/api/public-invoices/:token/prepare-qr` | PG-PUB-1 | W → `QrInstructions` | L, I, Q | Use returned QR only while eligible; hide on state change/expiry, reread status. |
| POST `/api/invoices/:invoiceId/record-transfer` | PG-WS-6 | W → `Payment` | A, V, M, O, I | Refresh invoice/payments; dashboard rereads on return. |
| GET `/api/payments` | PG-WS-6/9 | P → `Payment` | A, V | Invoice history or list with filters. |
| POST `/api/agent-checks` | PG-WS-1/6 | W → `AgentCheckResult` | A, V, M/O with IDs, agent 503 | Refresh dashboard totals/queue/preview or invoice settlement list. |
| GET `/api/proposals` | PG-WS-1/6/7 | P → `Proposal` | A, V | Preview, pending settlement, or filtered full list. |
| GET `/api/proposals/:proposalId` | PG-WS-8 | R → `Proposal` | A, V, M, O | Read/reload current version. |
| POST `/api/proposals/:proposalId/revise` | PG-WS-8 | W → `Proposal` | A, V, M, O, I, S | Show new version, refresh proposal and audit, re-review. |
| POST `/api/proposals/:proposalId/approve` | PG-WS-8 | W → `ProposalApprovalResult` | A, V, M, O, I, S | Show precise outcome, refresh proposal/audit; follow owned invoice link if known. |
| POST `/api/proposals/:proposalId/skip` | PG-WS-8 | W → `Proposal` | A, V, M, O, I, S | Refresh proposal/audit; settlement evidence remains. |
| GET `/api/audit-events` | PG-WS-8/10 | P → `Audit` | A, V | Refresh history; revisions only when proposal-scoped. |
| GET `/api/income-summaries/current` | PG-WS-1 | R → `IncomeSummary` | A | Refresh after workspace check, reload or return. |
| GET `/api/action-queues/current/items` | PG-WS-1 | P → `ActionQueueItem` | A, V | Filters/page and refreshed actionable records. |
| POST `/api/webhooks/xendit` | Provider only; impacts PG-PUB-1, PG-WS-1/6/8/9 on persisted read | Envelope → `null`; no frontend read mode | Provider 401, V, T, 500; no replay 409 | Direct Nest ingress. UI learns state through normal reads; no browser call. |

`?` in the following table marks a nullable response field unless explicitly described as optional. IDs are UUIDs, IDR is serialized as a string, dates keep the DTO's date-only or offset timestamp distinction. Shared projections are expanded by reference to earlier table rows; none represents a DB model.

| Type | Exact response projection (`data` or list item) |
|---|---|
| `AccessTokenResult` | `accessToken` (BFF only) |
| `Profile` | `id`, `email`, `role`, `emailVerifiedAt?`, `createdAt` |
| `Workspace` | `id`, `displayName` |
| `Client` | `id`, `displayName`, `email`, `createdAt` |
| `Project` | `id`, `clientId`, `title`, `createdAt` |
| `ProjectDetail` | `Project` fields + `milestones: Milestone[]` |
| `Milestone` | `id`, `label`, `amountIdr`, `trigger`, `readyOn?`, `progressCondition?`, `progressConfirmedAt?`, `agreedDueOn?`, `status`, `invoiceId?` |
| `Invoice` | `id`, `reference`, `clientId`, `milestoneId?`, `amountIdr`, `dueOn`, `status`, `createdAt` |
| `IssuedInvoice` | `Invoice` fields + `shareUrl` |
| `InvoiceDetail` | `IssuedInvoice` fields + `reconciliation?` with `eventId`, `createdAt`, `reconciliationStatus: NEEDS_REVIEW`, `reason` (safe reason; API_SPEC lifecycle section) |
| `PublicInvoice` | `reference`, `issuerName`, `clientName`, `amountIdr`, `currency: IDR`, `dueOn`, `status`, `statusLabel?`, `paymentOptions: {channel: QRIS, testMode: true, available: boolean}[]`; empty options in `PAYMENT_REVIEW` and `PAID` |
| `QrInstructions` | `channel: QRIS`, `testMode: true`, `qrString`, `expiresAt` |
| `PaymentPromise` | API_SPEC `Promise`: `id`, `invoiceId`, `promisedOn`, `note?`, `createdAt` |
| `Payment` | `id`, `invoiceId`, `source`, `status`, `amountIdr`, `paidAt`, `recordedAt?`, `recordedById?`, `bankReference?` |
| `Fact` | `kind`, `recordId`, `summary` |
| `Proposal` | `id`, `type`, `status`, `version`, `milestoneId?`, `invoiceId?`, `reason`, `facts: Fact[]`, `dueOn?`, `dueOnSource: AGREED/OWNER/MISSING/null`, `dueOnEditable: boolean`, `recipientEmail?`, `emailSubject?`, `emailBody?`, `canApprove`, `approvedById?`, `approvedAt?`, `createdAt` |
| `ProposalApprovalResult` | `proposal: Proposal`, optional `invoiceId`, `outcome: APPROVED/CANCELLED/EXECUTED/FAILED/UNCONFIRMED` |
| `Audit` | `id`, `proposalId?`, `actorKind`, `actorUserId?`, `action`, `version?`, `outcome?`, `createdAt`; optional proposal-scoped `revision: {version, reason, facts: Fact[], dueOn?, recipientEmail?, emailSubject?, emailBody?}` |
| `AgentCheckResult` | `proposalCount`, `discardedStaleCount`, `trace: {tool, durationMs, outcome: OK/ERROR, recordCount}[]` |
| `IncomeSummary` | `currency: IDR`, `recordedIdr`, `detectedIdr`, `outstandingIdr`, `readyUnbilledIdr`, `notReadyIdr` |
| `ActionQueueItem` | `kind`, `proposalId?`, `invoiceId?`, `eventId?`, `reconciliationStatus?`, `projectId?`, `milestoneId?`, `title`, `amountIdr?`, `dueOn?` |

For issuance, `dueOnEditable` is true only for a pending proposal without an agreed date. It permits both filling `MISSING` and replacing `OWNER`. `AGREED` and non-issuance date edits are rejected with 400 `Invalid state`. Editing the date changes revision eligibility, not the equivalence key. These fields guide display; backend validation remains authoritative. `Proposal.emailBody` and `Audit.revision.emailBody` retain the literal `{{shareUrl}}` for saved issuance revisions. A revise request that omits the marker from an edited body has it appended by Nest. Preview the returned saved body and version; only handoff after approval substitutes the linked invoice URL.

## 7. Other integration: sandbox payments

QR preparation takes no body and never accepts a browser amount. Encode only server-provided `qrString` locally; clear it when the invoice goes out of `OPEN`, the option is no longer usable, or local expiry is reached. Authoritative eligibility and replacement remain server-owned. No realtime, push or upload surface in P0. No client dependency on callback payloads or a client-accessible payment simulation endpoint. Use provider-mode confirmation only through persisted invoice/payment status.

## 8. Types strategy

Handwritten projections under `src/lib/api/`, keyed to API_SPEC. Use backend enum unions for documented states and check additional actor/outcome types against the backend projection before narrowing. Request contracts use DTO bounds, omit absent optional fields, and preserve whole-rupiah and dates without lossy numeric conversion. Swagger JSON generation was not required for this strategy and no running Swagger instance was used in this pass. Runtime integration should verify fixture envelopes against Nest actual responses.

## 9. Gaps in API and integration

| Item | Impact / handling |
|---|---|
| Proposal lacks `projectId` and a general approval-blocker reason; audit lacks actor display names | PG-WS-8 cannot invent project links, blocker explanations, or user lookups. Use the existing related record when known; “Anda” only when matched to `/auth/me`. |
| Payment promise has no read projection | PG-WS-6 confirms the POST result; do not promise persistent note visibility or derive a due-date change. |
| QR has availability, not a public failure reason or verified replacement timeline | PG-PUB-1 uses generic copy and status reads. Validate provider QR action, expiry, limits and callbacks separately. |
| Current frontend BFF has split helpers, some non-Nest error shapes, and no clear-via-handler `returnTo` flow for server reads | Adopt the target normalizer and session flow. Current `/api/auth/logout` attempts `logout-all` even for local exit and masks its failure; split semantics before exposing both actions. |
| Trusted forwarding and public link origin await deployment configuration | Confirm Next ingress and direct callback ingress; align `APP_ORIGIN`, `PUBLIC_APP_URL`, backend `FRONTEND_URL`, and `TRUST_PROXY_HOPS`. The local backend example for `PUBLIC_APP_URL` currently points at the Nest port, not Next. |

### Self-check

| Check | Result |
|---|---|
| Every UX Nest endpoint appears in §6; Next-only session calls are identified separately. | PASS |
| Every declared screen endpoint error is covered by §3 and the per-route code column. | PASS at specification level |
| Session ownership, expiry and local/global logout agree with FE_DECISIONS and UX. | PASS |
| Frontend env and cross-boundary deployment settings are named. | PASS; topology pending deployment |
| Every platform §4 decision is recorded in FE_DECISIONS. | PASS |
