# Tagihin — Frontend API contract (FE_CONTRACT)

**Status: Approved by the owner (2026-12-31: "oke boleh"; see `docs/STATUS.md`), with 05-audit corrections (2026-12-31).** Inputs: `docs/FE_BRIEF.md`, approved `docs/UX.md`, `docs/DESIGN.md`, `docs/FE_DECISIONS.md`, and the backend `API_SPEC.md` at `325c75c` in `../../tagihin-backend/docs/`. P0 only. Paths prefixed `/api` in the endpoint table are **NestJS** routes; Next BFF paths are identified separately. This document does not change code.

## 1. Envelope types

References: `nest-response-and-errors` rules 1–4, 6, 8–11; `nest-validation-and-config` rules 6 and 10; `nest-auth-and-security` rules 1, 5, 10, 12, 16 and 21, in `../../tagihin-backend/.opencode/skills/`. Types are a contract sketch, not installed source.

```ts
// NestJS wire envelope (every Nest endpoint, including the provider ack)
type Success<T> = { statusCode: number; message: string; data: T; timestamp: string };
type PageMeta = { total: number; page: number; limit: number; totalPages: number };
type PaginatedResponse<T> = Success<T[]> & { meta: PageMeta };
type ErrorResponse = {
  statusCode: number; message: string | string[]; data: null;
  error: string; timestamp: string;
};

// Next BFF failure envelope (returned by bffFailure in src/lib/server/origin.ts)
type ErrorIssue = { field?: string; message: string };
type BffFailure = {
  source: 'bff';
  kind: 'http' | 'network' | 'protocol';
  statusCode: number;
  message: string;
  data: null;
  issues: ErrorIssue[];
  code?: string;            // e.g. 'ORIGIN_REJECTED' or a Prisma code P####
};
```

- Nest endpoints are all enveloped, including `POST /api/webhooks/xendit`. `error` is the reason phrase or Prisma code, never an API_SPEC shorthand. `data: null` on a successful `logout-all` is valid; missing `data` or missing page `meta` is a protocol error. HTTP status governs; contradictory or malformed envelopes become `ProtocolError`, never cast into success.
- BFF-generated failures (`source: 'bff'`) are normalized separately from the Nest wire format (`requestEnvelope` in `src/lib/api/client.ts`): a gateway HTML page or non-JSON body is a protocol failure, never a valid error.
- `Cache-Control: private, no-store` is set on BFF JSON responses (success and failure); direct Nest reads use `cache: 'no-store'`.

## 2. API client

One transport-neutral module: `src/lib/api/client.ts` (`requestEnvelope`, `request`, `requestPage`) plus `src/lib/server/nest.ts` for the Nest transport (base URL, cookie, `nestEnvelope`, `nestData`, `nestPage`, `nestRequest`).

| Read mode | Contract |
|---|---|
| `request<T>(send, options?)` | Returns the validated envelope `data` for a non-paginated read or mutation, including legal `null`. |
| `requestPage<T>(send, options?)` | Returns `{ items: T[], meta: PageMeta }`; `meta` is required and validated (integers, `page ≥ 1`, `limit ≥ 1`, `total ≥ 0`, `totalPages ≥ 0`). |
| `requestRaw<T>(send, options?)` | Returns the full `Success<T>` envelope without unwrapping; reserved for API_SPEC `RawResponse` endpoints. No P0 caller (no P0 endpoint is `RawResponse`). Current code exposes this capability as `requestEnvelope`; 06 adds the `requestRaw` name as a thin alias so the mode names match this contract. |

Errors and transport rules:

- Normalize failures into `ApiError { status, message: string | string[], issues: ErrorIssue[], code?, source: 'nest' | 'bff' }` (`src/lib/api/errors.ts`), `NetworkError` (transport failure) and `ProtocolError` (invalid/malformed envelope). Preserve HTTP status and optional upstream `error` code/P#### code for translation. Never conflate upstream unreachability with QR-specific (`Q`, 503) or agent-specific 503.
- Never swallow a failed read into empty data (`[]`, zero, `null`); it is an error or offline state.
- Token source: httpOnly cookie `tagihin_session` (host-only, `SameSite=Lax`, `Secure` in production, `Path=/`, TTL `min(7 days, upstream exp)`), read only on the server (`getSessionToken` in `src/lib/server/nest.ts`). Browser JavaScript never sees the access token; dedicated auth handlers consume `accessToken` and strip it from browser-visible responses.
- Server transport (`nestEnvelope`): calls the configured Nest origin + `/api`; attaches `Authorization: Bearer <token>` for private routes; **omits** the token for `public-invoices/*` even when a viewer is signed in; enforces the 43-char base64url document-token shape before forwarding (invalid → 404 `L`); `cache: 'no-store'`, `redirect: 'manual'`.
- Browser writes go to same-origin Next BFF routes: dedicated `/api/auth/*` handlers and `/api/proxy/[...path]` with an explicit P0 method/path allowlist (`GET` and `POST` only; UUID and document-token patterns; unknown paths → 404, other methods → 405 with `Allow: GET, POST`). No browser route reaches the Xendit callback.
- Every state-changing handler (including auth and public QR writes) requires exact same-origin validation against `APP_ORIGIN` (`Origin` header equality via `rejectCrossOrigin`); rejection is `403` `BffFailure` with code `ORIGIN_REJECTED` and copy “Permintaan tidak dapat diproses dari halaman ini. Buka ulang Tagihin.” The public `prepare-qr` POST rejects any body (`400`).
- Forwarding headers: the BFF never trusts or forwards caller-supplied `X-Forwarded-For`; trusted forwarding is set only from a verified ingress once topology is confirmed (see §9). `TRUST_PROXY_HOPS=0` is provisional and makes forwarded traffic share the proxy bucket until then.
- Caching/logging: no shared caching for private content or document-token routes; never log document tokens/URLs, QR strings, passwords, message bodies, or session/provider secrets; use redacted route labels for diagnostics.

## 3. Error mapping

For each endpoint use the codes in §6 plus this table. Every screen endpoint can receive **T** (429), network failure or an unexpected 5xx. A BFF-origin rejection is separate from backend ownership **O**. **A** applies only to JWT routes. Invalid document credentials are **L**, never private **M/O**. Translate known cases before any safe generic fallback; never display raw provider, database or auth diagnostics.

| Code / status | Behavior | Indonesian copy |
|---|---|---|
| V / 400 validation | Parse array entries on the first `": "`; match nested paths to their controls, else form-level. Localize known constraints (required, shape, range, length) as safe Indonesian messages; identify the field. Invalid path/filter gives a contextual view/reset rather than a fake form field. | “Periksa isian yang ditandai.” / “Filter tidak valid.” + “Hapus filter” |
| A / 401 private | Expire the matching session; sign in with the safe `returnTo`; never auto-replay the write. | “Sesi berakhir. Masuk lagi untuk melanjutkan.” |
| Login 401 / 403 | Same neutral sign-in feedback for bad credentials or a disabled account; never reveal whether the account exists. | “Tidak bisa masuk. Periksa email dan kata sandi.” |
| O / 403 | No private content; contextual forbidden state + dashboard link. | “Anda tidak memiliki akses ke data ini.” |
| M / 404 | Missing private target or reference; preserve safe navigation. Endpoint-specific variants below. | “Data tidak ditemukan.” |
| I / 400 invalid state | Action-level error; reread the affected resource before making the next action available. | Endpoint variants below. |
| S / 400 stale proposal | Reload the proposal and history; require explicit re-review; never silently swap the version under an approval button. | “Proposal berubah. Tinjau versi terbaru.” |
| D / 409 | Reread the conflicted record; surface the known conflict at the form/action. | “Data sudah ada atau baru saja berubah. Perbarui sebelum melanjutkan.” |
| L / 404 | Same public not-found view for malformed or unknown token; never prompt for workspace login. | “Tautan invoice tidak ditemukan.” + “Minta tautan terbaru kepada penerbit invoice.” |
| Q / 503 | Hide QR instructions; offer a status read, never automatic replacement. | “Petunjuk pembayaran belum tersedia.” |
| T / 429 | Preserve context; no automatic retry. | “Terlalu banyak percobaan. Coba lagi nanti.” |
| Unexpected 5xx, protocol failure or network | Retry reads explicitly. For mutations with uncertain outcome, refresh persisted state; never assume success or failure. | Read: “Data belum bisa dimuat. Coba lagi.” / Write: “Hasil tindakan belum bisa dipastikan. Periksa status terbaru.” |
| BFF same-origin rejection / 403 | Not a missing session; ask to reopen from the configured app origin. | “Permintaan tidak dapat diproses dari halaman ini. Buka ulang Tagihin.” |

Shared Prisma filter responses (when the backend surfaces them): `P2003`/`P2014` (400) → action/form-level “Data terkait tidak dapat digunakan. Perbarui data lalu coba lagi.” and reread affected records/selectors; `P2025` (404) → missing-record mapping; `P2002` (409) → conflict mapping with known action copy preferred. These are separate from field arrays and ownership checks; never show raw Prisma output.

### Per-endpoint error copy (beyond the default mappings above)

| Endpoint / family | Context beyond default mappings |
|---|---|
| `GET /workspaces/current` (PG-WS-1–11 shell) | `M`: “Workspace belum tersedia.” + exit action; no onboarding or switcher. |
| `POST /auth/login` (PG-AUTH-1) | `V`: field errors “Email wajib diisi.” / “Gunakan alamat email yang valid.” / “Kata sandi wajib diisi.” / “Kata sandi maksimal 128 karakter.”; 401/403 neutral copy above; `T`: 429 copy; network/5xx: “Belum bisa masuk. Periksa koneksi lalu coba lagi.” |
| `POST /auth/change-password` (PG-WS-11) | Expected 400 `Incorrect current password` attaches to `currentPassword`: “Kata sandi saat ini tidak sesuai.” (separate from validation arrays). Local/length copy per UX: current required/max 128; new required/min 8/max 128. Network/5xx: “Hasil tindakan belum bisa dipastikan. Periksa status terbaru.” and reread; no auto-retry. |
| `POST /auth/logout-all` (PG-WS-11) | Network/5xx/protocol: “Belum bisa memastikan semua sesi berakhir.” beside the action; stay on page, keep the cookie, offer local sign-out separately; never claim revocation before confirmed success. |
| `POST /auth/logout` (BFF local-only; PG-WS-1–11 shell, PG-WS-11) | Local cookie clear, no Nest call; failure: “Gagal keluar dari perangkat ini. Coba lagi.” (existing copy) and stay signed in. |
| `GET /clients` (PG-WS-2, lookups in PG-WS-3/5/6) | `V` invalid search/page → filter copy + reset; otherwise generic. |
| `POST /clients` (PG-WS-2) | `V`: “Nama wajib diisi.” / “Nama maksimal 120 karakter.” / “Email tidak valid.” / “Email maksimal 254 karakter.”; ambiguous create: “Client belum bisa dipastikan tersimpan. Periksa daftar sebelum mencoba lagi.” and reread the list. |
| `GET /projects`, `GET /projects/:projectId` (PG-WS-3/4) | `V` filter; `M`: “Project tidak ditemukan.” + back to projects; `O`: “Anda tidak memiliki akses ke project ini.” + dashboard. |
| `POST /clients/:clientId/projects` (PG-WS-3) | `M` on client: “Client tidak ditemukan.”; `O` generic forbidden; `V` field errors: title, label, amount, readyOn, progressCondition, agreedDueOn (positive whole-rupiah, DATE requires `Tanggal siap`, PROGRESS requires `Syarat progres`, max lengths); ambiguous create: “Project belum bisa dipastikan tersimpan. Periksa daftar sebelum mencoba lagi.” |
| `POST /milestones/:milestoneId/confirm-progress` (PG-WS-4) | `I`: “Status milestone berubah. Muat ulang.” and reread the project; `M/O`: project not found/forbidden copies above. |
| `POST /milestones/:milestoneId/issue-invoice` (PG-WS-4) | `I`: “Termin belum bisa ditagih. Periksa kesiapan dan jatuh tempo.”; field copy “Jatuh tempo invoice wajib diisi.” / “Jatuh tempo tidak sesuai kesepakatan.”; `D` (409): “Milestone ini sudah ditagih.” + reread project and expose the existing invoice link; ambiguous outcome: “Hasil tindakan belum bisa dipastikan. Periksa project sebelum mencoba lagi.” |
| `GET /invoices`, `POST /invoices` (PG-WS-5) | `V` filter range: “Rentang jatuh tempo tidak valid. Periksa tanggal dari dan sampai.”; create `V`: “Client wajib dipilih.” / “Client tidak ditemukan.” / “Nominal harus berupa angka rupiah bulat lebih dari 0.” / “Jatuh tempo wajib diisi.” / “Tanggal jatuh tempo tidak valid.”; `M` client: “Client tidak ditemukan.”; ambiguous create: “Invoice belum bisa dipastikan tersimpan. Periksa daftar sebelum mencoba lagi.” |
| `GET /invoices/:invoiceId` (PG-WS-6) | `M`: “Invoice tidak ditemukan” + “Semua invoice”; `O`: “Anda tidak memiliki akses ke invoice ini” + dashboard. |
| `POST /invoices/:invoiceId/payment-promises` (PG-WS-6) | `V`: “Tanggal janji wajib diisi.” / “Tanggal janji tidak valid.” / “Catatan maksimal 1000 karakter.” |
| `POST /invoices/:invoiceId/record-transfer` (PG-WS-6) | `V`: “Nominal harus berupa angka rupiah bulat lebih dari 0.” / “Nominal transfer harus sama dengan nominal invoice.” / “Waktu transfer wajib diisi.” / “Waktu transfer tidak valid.” / “Referensi bank maksimal 120 karakter.”; `I` (not OPEN or amount conflict): “Invoice sudah berubah. Muat ulang sebelum mencatat transfer.” and reread; ambiguous outcome: “Hasil pencatatan transfer belum bisa dipastikan. Periksa invoice dan riwayat pembayaran sebelum mencoba lagi.” |
| `GET /public-invoices/:token` (PG-PUB-1) | `L`: identical 404 view and copy above; network/5xx: “Invoice belum bisa dimuat” + retry; `T`: 429 copy, no auto-retry. |
| `POST /public-invoices/:token/prepare-qr` (PG-PUB-1) | `I`: “Status invoice berubah. Perbarui status.” + clear QR and reread; `Q`: “Petunjuk pembayaran belum tersedia.” + hide QR, offer status read; `L`: 404 copy; `T`: 429 copy. |
| `GET /payments` (PG-WS-6/9) | `V` filter invalid: “Filter tidak valid.” + “Hapus filter”; otherwise generic. |
| `POST /agent-checks` (PG-WS-1/6) | Specific agent 503: “Cek agent belum bisa dijalankan.” (manual paths stay usable); lost/uncertain outcome: “Hasil cek agent belum bisa dipastikan. Periksa proposal dan antrean terbaru.” and reread proposals/queue/invoice before another check; `M/O` only when explicit `projectIds` are sent (default `{}` evaluates the workspace). |
| `GET /proposals`, `GET /proposals/:proposalId` (PG-WS-1/6/7/8) | `V` filter: “Filter tidak valid.” + reset; `M`: “Data tidak ditemukan.” + back; `O`: “Anda tidak memiliki akses ke proposal ini” + dashboard (detail). |
| `POST /proposals/:proposalId/revise` (PG-WS-8) | `V` field errors on `dueOn`/`emailSubject`/`emailBody`; `I`: “Tindakan ini tidak tersedia untuk proposal saat ini.”; `S`: stale copy above; missing due date locally blocked before sending: “Jatuh tempo invoice wajib diisi.” |
| `POST /proposals/:proposalId/approve` (PG-WS-8) | `V`; `I`: “Tindakan ini tidak tersedia untuk proposal saat ini.”; missing required due date: “Isi dan simpan tanggal jatuh tempo sebelum menyetujui.”; `S`: stale copy; a 200 with outcome `FAILED`/`UNCONFIRMED` is an action outcome (“Email gagal dikirim” / “Hasil pengiriman email belum terkonfirmasi”), not an HTTP error or resend permission; on timeout reread proposal and history, do not offer resend. |
| `POST /proposals/:proposalId/skip` (PG-WS-8) | `I`/`S` as above; `V` version error. |
| `GET /audit-events` (PG-WS-8/10) | `V` invalid `proposalId`/page: “Filter tidak valid.” + “Hapus filter”. |

## 4. Auth flow

```text
Login form (PG-AUTH-1) -> POST Next /api/auth/login (same-origin) -> POST Nest /api/auth/login
  -> Next stores accessToken in tagihin_session (httpOnly, Lax, Secure in prod, path=/, TTL <= 7d)
  -> Next verifies profile via GET Nest /api/auth/me, responds {profile} (no token to browser)
  -> go to safe returnTo (workspace path + query), else /

Private route start / hard refresh
  -> proxy.ts only adds x-pathname for returnTo
  -> server reads cookie -> GET Nest /api/auth/me + GET Nest /api/workspaces/current
       no cookie       -> /login?returnTo=<safe path>
       read 401 (token existed) -> /login?returnTo=<safe path>&expired=1
            cleanup: same-origin POST Next /api/auth/session-expired
              -> GET Nest /api/auth/me with the cookie token
              -> 401: clear cookie and report {cleared:true}; still-valid/newer session: keep cookie
       private read 403 -> forbidden view on the requested route + "Kembali ke dashboard"
       private read 404 -> not-found view on the requested route
       BFF write 401 -> handler expires the rejected cookie; UI goes to /login?returnTo=<safe>
       public invalid document -> 404 view, independent of auth (no login redirect)

POST Next /api/auth/change-password -> POST Nest /api/auth/change-password (Bearer)
  -> replace tagihin_session with the returned accessToken (Nest revokes prior sessions)
  -> stay on PG-WS-11 with success copy "Kata sandi diperbarui. Sesi lama tidak berlaku lagi."

POST Next /api/auth/logout (local-only; no Nest call)
  -> clear tagihin_session -> /login
POST Next /api/auth/logout-all -> POST Nest /api/auth/logout-all (Bearer)
  -> only confirmed success clears the cookie and goes to /login ("Semua sesi telah berakhir")
  -> failure/unknown: stay on the page, keep the cookie, show "Belum bisa memastikan semua sesi berakhir."
```

Cookie rules: `HttpOnly`, `Secure` in deployed HTTPS, `SameSite=Lax`, `Path=/`, host-only, TTL `min(7 days, upstream exp)`. Clearing matches the cookie scope. `returnTo` accepts only recognized same-origin workspace paths with safe query keys (`safeReturnTo`: static workspace paths, `/projects/:id`, `/proposals/:id`, `/invoices/manage/:id`; external, encoded, control characters, hashes, unknown paths → `/`). Role always comes from `/auth/me` (never JWT decoding); one workspace, no resource roles. No register, OTP, forgot/reset password, Google sign-in or refresh token exists; local logout has no Nest endpoint.

## 5. Lists

Numbered pagination from `meta.totalPages`: `page=1`, `limit=20`, max `limit=100`; URL is the source for page/filters; reset page to 1 on filter/limit changes; debounce client search ~300 ms and trim; omit empty optional keys; never send `null`, arbitrary `sort` or undeclared params. Show the backend order (`createdAt DESC, id DESC`, except queue priority → relevant date → stable ID). Empty and out-of-range pages use the returned meta; provide a reset path rather than treating a failed read as empty.

| List / page | Query DTO fields (beyond `page`, `limit`) |
|---|---|
| Queue, PG-WS-1 | `kind`: `REVIEW_PROPOSAL`, `REVIEW_PAYMENT`, `RECONCILE_PAYMENT`, `BILL_MILESTONE`; fixed preview `GET /proposals?status=PENDING&page=1&limit=5` |
| Clients, PG-WS-2 (lookups in PG-WS-3/4/5/6) | `search` (max 100; name/email, case-insensitive) |
| Projects, PG-WS-3 | `clientId` |
| Invoices, PG-WS-5 | `clientId`, `status`, `dueFrom`, `dueTo` (inclusive WIB; inverted range rejected) |
| Payments, PG-WS-6 (history) | `invoiceId`, `page`, `limit` |
| Payments, PG-WS-9 | `invoiceId`, `status`, `source` |
| Proposals, PG-WS-1/6/7 | `status`, `type`, `invoiceId`, `milestoneId`; PG-WS-6 pending settlement: `invoiceId` + `status=PENDING` + `type=SETTLE_PAYMENT` |
| Audit, PG-WS-8 (history) | `proposalId` fixed to the current proposal |
| Audit, PG-WS-10 | `proposalId` optional context filter |

## 6. Endpoint → screen map

Read mode `R` = `request`, `P` = `requestPage`, `W` = mutation via `request` (server) or the same-origin BFF (browser), `Raw` = `requestRaw` (none in P0). All upstream calls use `no-store`. POST rows state the UI refresh/result. The provider-only callback never goes through a screen client.

| Method / Nest path | Page IDs | Mode → type | Errors | Refresh / result |
|---|---|---|---|---|
| POST `/api/auth/login` | PG-AUTH-1 | W → `AccessTokenResult` (BFF strips token, returns `{profile}`) | V, login 401/403, T | Store cookie privately; enter safe `returnTo` or `/`; load shell. |
| GET `/api/auth/me` | PG-AUTH-1, PG-WS-1–11 shell, PG-WS-11 | R → `Profile` | A | Private entry, refresh and after auth changes. |
| POST `/api/auth/change-password` | PG-WS-11 | W → `AccessTokenResult` | A, V, 400 incorrect current password, T | Replace cookie; refresh session; stay on page. |
| POST `/api/auth/logout-all` | PG-WS-11 | W → `null` | A, T | Confirmed revocation only: clear cookie and go to login. |
| GET `/api/workspaces/current` | PG-WS-1–11 shell | R → `Workspace` | A, M | Private entry/refresh. |
| GET `/api/clients` | PG-WS-2, lookups PG-WS-3/4/5/6 | P → `Client` | A, V | List/search, client selector and name lookup. |
| POST `/api/clients` | PG-WS-2 | W → `Client` | A, V, T | Refresh the clients list; clear form on success. |
| GET `/api/projects` | PG-WS-3 | P → `Project` | A, V | List filters and page. |
| POST `/api/clients/:clientId/projects` | PG-WS-3 | W → `ProjectDetail` | A, V, M, O, T | Open the new project (PG-WS-4) or refresh the list. |
| GET `/api/projects/:projectId` | PG-WS-4 | R → `ProjectDetail` | A, V, M, O | Persisted milestone readiness. |
| POST `/api/milestones/:milestoneId/confirm-progress` | PG-WS-4 | W → `Milestone` | A, V, M, O, I, T | Refresh project; never issues an invoice or sends email. |
| POST `/api/milestones/:milestoneId/issue-invoice` | PG-WS-4 | W → `IssuedInvoice` | A, V, M, O, I, D, T | Open the returned invoice (PG-WS-6); a repeat conflict rereads the project. |
| GET `/api/invoices` | PG-WS-5 | P → `Invoice` | A, V | List filters and page. |
| POST `/api/invoices` | PG-WS-5 | W → `IssuedInvoice` | A, V, M, O, T | Open the created invoice (PG-WS-6); inspect the list after an ambiguous create. |
| GET `/api/invoices/:invoiceId` | PG-WS-6 | R → `InvoiceDetail` | A, V, M, O | Detail, read-only reconciliation and share link. |
| POST `/api/invoices/:invoiceId/payment-promises` | PG-WS-6 | W → `PaymentPromise` | A, V, M, O, T | Show the returned confirmation; do not claim persistence on reload. |
| POST `/api/invoices/:invoiceId/record-transfer` | PG-WS-6 | W → `Payment` | A, V, M, O, I, T | Refresh invoice and payments; the invoice becomes PAID/recorded. |
| GET `/api/public-invoices/:token` | PG-PUB-1 | R → `PublicInvoice` | L, T | Entry, reload, explicit status refresh; no Bearer token. |
| POST `/api/public-invoices/:token/prepare-qr` | PG-PUB-1 | W → `QrInstructions` | L, I, Q, T | Use the returned QR only while eligible; hide on state change/expiry; reread status. |
| GET `/api/payments` | PG-WS-6/9 | P → `Payment` | A, V | Invoice payment history and the full payments list. |
| POST `/api/agent-checks` | PG-WS-1/6 | W → `AgentCheckResult` | A, V, M/O with project IDs, agent 503, T | Refresh dashboard totals/queue/preview (PG-WS-1) or settlement proposals + invoice (PG-WS-6). |
| GET `/api/proposals` | PG-WS-1/6/7 | P → `Proposal` | A, V | Fixed preview, pending settlement list or filtered full list. |
| GET `/api/proposals/:proposalId` | PG-WS-8 | R → `Proposal` | A, V, M, O | Read/reload the current version. |
| POST `/api/proposals/:proposalId/revise` | PG-WS-8 | W → `Proposal` | A, V, M, O, I, S, T | Show the new version, refresh proposal and audit; re-review. |
| POST `/api/proposals/:proposalId/approve` | PG-WS-8 | W → `ProposalApprovalResult` | A, V, M, O, I, S, T | Show the precise outcome, refresh proposal/audit; follow the owned invoice link when `invoiceId` is returned. |
| POST `/api/proposals/:proposalId/skip` | PG-WS-8 | W → `Proposal` | A, V, M, O, I, S, T | Refresh proposal/audit; settlement evidence remains. |
| GET `/api/audit-events` | PG-WS-8/10 | P → `Audit` | A, V | Refresh history; `revision` only when proposal-scoped. |
| GET `/api/income-summaries/current` | PG-WS-1 | R → `IncomeSummary` | A | Refresh after a check, reload or return. |
| GET `/api/action-queues/current/items` | PG-WS-1 | P → `ActionQueueItem` | A, V | Filters/page and refreshed actionable records. |
| POST `/api/webhooks/xendit` | Provider only; affects PG-PUB-1, PG-WS-1/6/8/9 through persisted reads | Envelope → `null`; no frontend read mode | Provider 401, V, T, 500; no replay 409 | Direct Nest ingress. The UI learns state through normal reads; never called from the browser. |

P1 routes (`/offers*`, `/public-offers*`, `/projects/:projectId/costs*`, `/project-costs/:costId/mark-paid`) are out of scope and have no screen.

### Exact response projections

`?` marks a nullable response field. IDs are UUIDs; IDR values are digit strings; dates keep the DTO's date-only (`YYYY-MM-DD`) or offset instant distinction. Shared projections are expanded by reference; none is a DB model.

| Type | Exact projection (`data` or list item) |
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
| `InvoiceDetail` | `IssuedInvoice` fields + `reconciliation?` `{ eventId, createdAt, reconciliationStatus: 'NEEDS_REVIEW', reason }` (safe reason; no raw provider fields) |
| `PublicInvoice` | `reference`, `issuerName`, `clientName`, `amountIdr`, `currency: 'IDR'`, `dueOn`, `status`, `statusLabel?`, `paymentOptions: { channel: 'QRIS', testMode: true, available: boolean }[]`; options empty for `PAYMENT_REVIEW` and `PAID` |
| `QrInstructions` | `channel`, `testMode`, `qrString`, `expiresAt` |
| `PaymentPromise` (API: `Promise`) | `id`, `invoiceId`, `promisedOn`, `note?`, `createdAt` |
| `Payment` | `id`, `invoiceId`, `source`, `status`, `amountIdr`, `paidAt`, `recordedAt?`, `recordedById?`, `bankReference?` |
| `Fact` | `kind`, `recordId`, `summary` |
| `Proposal` | `id`, `type`, `status`, `version`, `milestoneId?`, `invoiceId?`, `reason`, `facts: Fact[]`, `dueOn?`, `dueOnSource: 'AGREED' \| 'OWNER' \| 'MISSING' \| null`, `dueOnEditable: boolean`, `recipientEmail?`, `emailSubject?`, `emailBody?`, `canApprove`, `approvedById?`, `approvedAt?`, `createdAt` |
| `ProposalApprovalResult` | `proposal: Proposal`, optional `invoiceId`, `outcome: 'APPROVED' \| 'CANCELLED' \| 'EXECUTED' \| 'FAILED' \| 'UNCONFIRMED'` |
| `Audit` | `id`, `proposalId?`, `actorKind`, `actorUserId?`, `action`, `version?`, `outcome?`, `createdAt`; optional proposal-scoped `revision: { version, reason, facts: Fact[], dueOn?, recipientEmail?, emailSubject?, emailBody? }` |
| `AgentCheckResult` | `proposalCount`, `discardedStaleCount`, `trace: { tool, durationMs, outcome: 'OK' \| 'ERROR', recordCount }[]` |
| `IncomeSummary` | `currency: 'IDR'`, `recordedIdr`, `detectedIdr`, `outstandingIdr`, `readyUnbilledIdr`, `notReadyIdr` |
| `ActionQueueItem` | `kind`, `proposalId?`, `invoiceId?`, `eventId?`, `reconciliationStatus?`, `projectId?`, `milestoneId?`, `title`, `amountIdr?`, `dueOn?` |

Proposal notes: for issuance, `dueOnEditable` is true only for a pending `ISSUE_INVOICE` proposal without an agreed date (it permits filling `MISSING` and replacing `OWNER`); `AGREED` and non-issuance date edits are rejected with 400 `Invalid state`. `Proposal.emailBody` and `Audit.revision.emailBody` keep the literal `{{shareUrl}}`; Nest appends it when an edited issuance body omits it; only approval handoff substitutes the linked invoice’s share URL. `canApprove` gates the button; the backend remains authoritative.

## 7. Sandbox payments integration, realtime, upload, push

- **Sandbox payments (P0):** QR preparation (`POST /api/public-invoices/:token/prepare-qr`, empty body) takes no browser amount. Encode only the server-provided `qrString` locally (`qrcode`); clear it when the invoice leaves `OPEN`, the option is unusable or local expiry is reached. Authoritative eligibility and replacement stay server-owned (no blind re-create on timeout/`Q`). Xendit calls Nest directly at `POST /api/webhooks/xendit`; there is no browser call and no public simulation endpoint. Status is learned only through persisted public/payment reads.
- **Realtime:** none in P0 (no WebSocket/SSE); explicit refresh/reload.
- **Upload:** none in P0.
- **Push:** none in P0.

## 8. Types strategy

Handwritten TypeScript projections under `src/lib/api/` and `src/lib/types.ts`, keyed to API_SPEC names (FE_DECISIONS #7). Use documented enum unions for `InvoiceStatus`, `PaymentStatus`, `PaymentSource`, `ProposalStatus`, `ProposalType`, milestone `trigger`/`status`, `dueOnSource`, and verify actor/outcome values against the backend projection before narrowing. Request contracts use DTO bounds; omissions are omitted (never `null` unless documented); IDR and dates stay lossless strings. Swagger JSON response generation is not configured in the backend, so no generator is used; `requestEnvelope` validates every envelope at runtime (status equality, `data` presence, `meta` shape on page requests, error body shape).

## 9. Gaps in API and integration

| Affected PG(s) | Gap or contract limit | Impact / handling |
|---|---|---|
| PG-WS-8, PG-WS-10 | Proposal lacks `projectId` (has `milestoneId`) and a general approval-blocker reason; audit lacks actor display names | PG-WS-8 never invents project links or blocker explanations; show facts as text and use a neutral unavailable/reload message when `canApprove` is false without a visible cause. PG-WS-8 and PG-WS-10 show actor kind/time and “Anda” only when the actor ID matches `/auth/me`. |
| PG-WS-6 | Invoice detail exposes `milestoneId` but no `projectId` or project title | PG-WS-6 shows invoice facts only; no project link from a milestone invoice. |
| PG-WS-9 | Payment rows expose `invoiceId` but no invoice reference, client name or description | PG-WS-9 rows link to PG-WS-6 by `invoiceId` and show payment facts only; no fabricated invoice label. |
| PG-WS-3, PG-WS-4, PG-WS-5, PG-WS-6 | List and invoice projections carry `clientId` but no client display name (projects, invoices, invoice detail; the milestone row has no client field) | Resolve names through `GET /api/clients` (owned pages, `limit=100`); omit the name when the client is not returned; never render a raw UUID as a name. |
| PG-WS-6 | Payment promise creation returns the saved promise, but no read/list route or invoice projection returns the latest promise on revisit | PG-WS-6 confirms the submission without claiming the note remains visible after reload; do not infer a due-date change. |
| PG-PUB-1 | `paymentOptions` exposes availability, but no public reason for unavailability, authoritative replacement timeline, or push/status stream | PG-PUB-1 shows generic unavailability, uses refresh for persisted status, and lets `prepare-qr` decide whether instructions may be returned. |
| PG-WS-1–11 (all private screens; deployment) | BFF trusted-forwarding topology and the public origin are not confirmed (`TRUST_PROXY_HOPS=0` provisional) | BFF does not trust/forward caller-supplied `X-Forwarded-For`; forwarded traffic shares the proxy rate-limit bucket until the ingress is verified; `PUBLIC_APP_URL`/`FRONTEND_URL` must be aligned to the real Next origin before deploy. Deployment gate, not a UX blocker. |
| All PGs (06 refactor/copy alignment) | Contract-layer naming/copy drift from the rebuilt docs | `requestRaw` alias to be added in 06 (currently `requestEnvelope`); `AUTH_COPY.sessionExpired` copy to be aligned to “Sesi berakhir. Masuk lagi untuk melanjutkan.”; old UI primitives to be retired as screens migrate. |

### Validation (04 checklist)

| Check | Result |
|---|---|
| Every endpoint in UX appears in §6 | PASS — all 30 P0 Nest endpoints (29 screen-referenced + the provider-only webhook) and the five BFF auth handlers are listed; P1 offers/costs are explicitly excluded. |
| Every endpoint error appears in §3 | PASS — each endpoint row in §6 carries its codes (`A`, `V`, `M`, `O`, `I`, `D`, `S`, `L`, `Q`, `T`, network/5xx) and §3 maps them to copy, with endpoint-specific copy table. |
| Session handling consistent across both docs | PASS — cookie flags, `returnTo` safety, 401 cleanup via `/api/auth/session-expired`, local vs logout-all semantics, public token independence, role from `/auth/me`. |
| Every env/config name named | PASS — `NEST_API_URL`, `APP_ORIGIN`, `NODE_ENV` (frontend); `PUBLIC_APP_URL`, `FRONTEND_URL`, `JWT_EXPIRES_IN`, `TRUST_PROXY_HOPS`, `JWT_SECRET`, `DATABASE_URL`, provider/agent/seed variables (backend) in FE_DECISIONS config table. |
| Every decision in platform §4 answered | PASS — render location, reads, writes, forms, UI base/icons/QR, client state, folder structure, env vars, route protection (`proxy.ts` optimistic only) and quality gate are rows 1–11 of FE_DECISIONS. |
