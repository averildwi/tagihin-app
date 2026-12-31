# 04 — Technical decisions and frontend contract

> Track: **app** (01–07) — requires PRD and API_SPEC. For public pages (landing, portfolio, pricing, event) use [showcase/08-prompt-showcase.md](../showcase/08-prompt-showcase.md); this prompt never reads `SHOWCASE_*` files.

## Objective
Translate approved UX and the backend API into implementation decisions and an exact client contract. May run alongside 03.

## Required inputs
- `<BRIEF>` or `docs/FE_BRIEF.md`, approved `docs/UX.md`, backend API_SPEC.
- Selected platform sections 4–5, quality gate in 7 and version sources in 8.
- Backend skills: `nest-response-and-errors` (envelope/status), `nest-validation-and-config` (pagination/validation), `nest-auth-and-security` (rules 1, 5, 10, 12, 21). Cite names and rules instead of copying text.

## Scope
All UX endpoints, including non-core PGs. No design tooling, setup or production code.

## Procedure
Resolve applicable Ask-first items before drafting. For unresolved items, ask in one message (max 8 multiple-choice questions with consequences), then wait.

Never guess state management, routing, UI base, folders, auth storage or type strategy. Verify installed versions before naming APIs.

## Validation
Finish with PASS or a list of violations for each:
  - every endpoint in UX appears in B6
  - every endpoint error appears in B3
  - the session handling is consistent across both docs
  - every env or config name is named
  - every decision in platform file section 4 is answered

## Output
Write both documents in English. Prefer tables.

### Part A: `docs/FE_DECISIONS.md` (tech decisions)
Write one row per decision: `Decision | Choice | Why | Consequence for the code`. Cover every decision in section 4 of the platform file. Always include:
- **Reads and writes**: one pattern for reads and one for writes. Do not mix patterns inside one screen or feature.
- **Forms**: the validation rules mirror backend DTO limits (lengths, enums) without becoming a second source of business rules. Server field errors land on their field.
- **Global state**: none unless a UX flow needs it. Name the flow.
- **Folder structure and naming**: the full tree.
- **Environments and config**: the exact names. No production URL hardcoded as a fallback, and no secret in client code.
- **Access guarding on the client**: what is checked where, and a statement that the backend is the real gate.
- **Quality gate**: the commands from section 7 of the platform file, plus the minimum before a screen counts as done.

### Part B: `docs/FE_CONTRACT.md`
1. **Envelope types**: types (in the platform's language) for the success body, the paginated body (`meta: { total, page, limit, totalPages }`) and the error body (`message: string | string[]`), exactly as `nest-response-and-errors` builds them.
2. **API client**: one module with three explicit read modes:
   - `request`: returns `data`
   - `requestPage`: returns `{ items, meta }`
   - `requestRaw`: no unwrap; only for endpoints the API_SPEC marks `RawResponse`

   Errors become `ApiError { status, message, issues, code }` or `NetworkError`. Say where the token comes from (platform file section 5). Never swallow a failed read into empty data: it is an error or offline state.
3. **Error mapping table**, `status -> UI behaviour -> copy`:

   | Status | UI behaviour |
   |---|---|
   | 400 with an array | Each item is `"field.path: message"` (from the validation pipe). Split on the first `": "` and put it on its field; otherwise show it at form level. |
   | 401 | Clear the session and go to login. |
   | 403 | Show the forbidden state; never loop on redirects. |
   | 404 | Show the not-found state. |
   | 409 | Show a field or form message. |
   | 429 | "Try again later"; do not retry automatically. |
   | 5xx | Show the error state with retry. |
   | network | Show the error or offline state. |

   Use the platform file's specifics where they differ. Then, for every endpoint a screen calls, map each error in its API_SPEC "Errors" list to UI copy in the UI language. Backend English text is only a last-resort fallback.
4. **Auth flow**: an ASCII sequence covering:
   - login -> store token -> `GET /auth/me` -> role landing (from UX)
   - app start / hard refresh
   - a 401 anywhere
   - logout (the client drops the token) vs logout-all (`POST /auth/logout-all`)
   - register -> OTP
   - forgot / reset password
   - change-password, which returns a new token

   The role always comes from `/auth/me`; never decode it from the JWT. If the app has per-resource roles, state which endpoint gives the user's role in the current resource, and when it is reloaded.
5. **Lists**: how list state maps to the backend query DTO. Give param names, defaults (page 1, limit 20), max limit 100, search debounce, reset to page 1 when a filter changes, and the list form the platform file names.
6. **Endpoint -> screen map**: for every endpoint a screen calls, give the method, path, read mode, cache or refresh policy, the client type name, and the exact field list taken from the API_SPEC Response (never "the model").
7. **Realtime / upload / push / other**: only if the brief has them.
   - Connection or device registration, and its auth.
   - Which event updates what on screen.
   - Upload flow: limits, progress and failure.
8. **Types strategy**: either handwritten types that mirror API_SPEC names, or generated types. Generated only if the backend documents its responses: check the Swagger JSON and report what you found.
9. **Gaps in API**: contract problems you found (shape mismatch, missing field, `RawResponse` where an envelope is expected, wrong token key, a backend security setting the client depends on). Never work around them silently.

## Stop conditions
Pause for unresolved choices. Record API gaps instead of inventing behavior. Reconcile with 03 and request approval before 05.
