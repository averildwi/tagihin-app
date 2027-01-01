# Tagihin — P0 UX

**Status: Approved by the owner (2026-12-31: "udah oke"); revision r2 (05-audit fixes, 2026-12-31; see `docs/STATUS.md`).** Rebuilt with the upgraded prompt-kit-frontend (track app 01–07) from `docs/FE_BRIEF.md`, the backend PRD, and `API_SPEC.md` at commit `325c75c`. The pre-rebuild UX is archived and used only as seed. Mode `code-first`; tier `standard`; first-build PG `PG-WS-1`. All 13 in-scope PGs are specced; this document is the approved UX input for 03–07.

## 1. Map + Role Matrix [A]

```text
Web routes
|-- (public)
|   `-- /invoices/[token]             PG-PUB-1   Public invoice
|-- (auth)
|   `-- /login                        PG-AUTH-1  Sign in
`-- (workspace)
    |-- /                             PG-WS-1    Freelancer dashboard
    |-- /clients                      PG-WS-2    Clients and add client
    |-- /projects                     PG-WS-3    Projects and add project
    |-- /projects/[projectId]          PG-WS-4    Project and milestones
    |-- /invoices                     PG-WS-5    Invoices and add one-off invoice
    |-- /invoices/manage/[invoiceId]  PG-WS-6    Private invoice and payments
    |-- /proposals                    PG-WS-7    Proposals
    |-- /proposals/[proposalId]        PG-WS-8    Proposal review
    |-- /payments                     PG-WS-9    Payments
    |-- /audit                        PG-WS-10   Audit history
    `-- /settings/security            PG-WS-11   Session and password
```

| Page ID | Page | Route | FREELANCER | PUBLIC |
|---|---|---|:---:|:---:|
| PG-PUB-1 | Public invoice | `/invoices/[token]` | o | o |
| PG-AUTH-1 | Sign in | `/login` | v | v |
| PG-WS-1 | Dashboard | `/` | o | x |
| PG-WS-2 | Clients | `/clients` | o | x |
| PG-WS-3 | Projects | `/projects` | o | x |
| PG-WS-4 | Project and milestones | `/projects/[projectId]` | o | x |
| PG-WS-5 | Invoices | `/invoices` | o | x |
| PG-WS-6 | Private invoice | `/invoices/manage/[invoiceId]` | o | x |
| PG-WS-7 | Proposals | `/proposals` | o | x |
| PG-WS-8 | Proposal review | `/proposals/[proposalId]` | o | x |
| PG-WS-9 | Payments | `/payments` | o | x |
| PG-WS-10 | Audit history | `/audit` | o | x |
| PG-WS-11 | Session and password | `/settings/security` | o | x |

- `v` allow, `o` conditional, `x` deny. Sign-in submission is public for either column; authenticated workspace reads happen on entering the workspace. `PG-PUB-1` requires a valid document token for exactly that invoice regardless of session; QR preparation additionally requires `OPEN` and available sandbox instructions. Invalid or unknown tokens share one 404 view with no private details or login redirect.
- All `PG-WS-*` reads, referenced records, and writes require the signed-in owner's workspace. There is no per-resource role or workspace switcher. The backend enforces ownership and action eligibility.
- **Landing and denial:** after sign-in `FREELANCER` lands on `/`, or on the safe `returnTo` path when it arrived from a deep link; `PUBLIC` has no account landing and opens only `/login` or a valid `/invoices/[token]` link. An unauthenticated or expired session goes to `/login?returnTo=<original safe workspace path and query>`; after sign-in that path reopens, otherwise `/`. External or unrecognized `returnTo` values fall back to `/`; a valid workspace route still must pass ownership checks. A private 403 shows a forbidden view on the requested route with "Kembali ke dashboard"; a missing private record shows a distinct 404. If the current workspace is missing, show "Workspace belum tersedia" and an exit action; there is no onboarding or switcher.
- Agent and Xendit are system actors with no UI role or matrix column. Customer links open the public page even when the viewer also has a freelancer session; no workspace information or private navigation appears there.

**Mode:** `code-first`. **Tier:** `standard`. **First-build PG (03A and first build):** `PG-WS-1`. The owner confirmed the first PG, the core set, and the flow priorities on 2026-12-31 (brief gate).

| PG | Assignment | Reference | Reason or reusable pattern |
|---|---|---|---|
| PG-WS-1 | core | lab | First core PG for 03A and first build: workspace shell, five-total summary, URL-paged action queue, agent check with trace, proposal preview. |
| PG-AUTH-1 | core | lab | Sign-in entry with its own centered, shell-free layout; neutral error copy and safe `returnTo`. |
| PG-WS-6 | core | lab | Private invoice detail: state-specific next action (settlement review, checked transfer, promise), share link, payment history, reconciliation notice. |
| PG-WS-8 | core | lab | Proposal review and decision: versioned revise, approve and skip, stale-state recovery, immutable history. |
| PG-PUB-1 | core | lab | Public invoice document without workspace chrome; token-scoped 404 and sandbox QR instructions per status. |
| PG-WS-2 | non-core | pattern | Workspace shell + URL-backed numbered list (`search`), inline create form, field validation, empty/error blocks. |
| PG-WS-3 | non-core | pattern | Workspace shell + URL-backed list filtered by client + project/milestone builder form; reuses field validation and client selector. |
| PG-WS-4 | non-core | pattern | Workspace shell + project detail with milestone rows, status badges, confirm-progress and issue-invoice confirm actions; reuses the confirm-material-action pattern. |
| PG-WS-5 | non-core | pattern | Workspace shell + URL-backed invoice list with filters + one-off invoice form; reuses list/filter/form patterns. |
| PG-WS-7 | non-core | pattern | Workspace shell + URL-backed proposal list (status/type filters) leading to PG-WS-8; reuses list + status badges. |
| PG-WS-9 | non-core | pattern | Workspace shell + URL-backed payment list (status/source filters) leading to PG-WS-6; reuses list + status badges. |
| PG-WS-10 | non-core | pattern | Workspace shell + URL-backed audit list with optional proposal context leading to PG-WS-8; reuses list + badges + pagination. |
| PG-WS-11 | non-core | pattern | Workspace shell + account identity, password form, logout-all confirm dialog and local sign-out; reuses field validation + confirm dialog patterns. |

Each `pattern` PG uses the shared workspace shell (sidebar/top bar, mobile disclosure), the shared states (loading skeleton, empty + CTA, error + retry, forbidden/404) and the shared patterns in section 6. No visual styling is prescribed here; DESIGN 7–8 will define it.

## 2. User flows per role [B]

Priority tags were confirmed by the owner at the brief gate on 2026-12-31: `primary` is `UF-FREELANCER-2` for FREELANCER and `UF-PUBLIC-1` for PUBLIC; `UF-FREELANCER-4` and `UF-FREELANCER-5` are `critical`; the rest are `secondary` or `supporting`. Every flow, including untagged steps, is exercised in 07.

The paths below name **NestJS API endpoints**. Browser navigation, local edits, and local sign-out have no NestJS call. Entry points are direct URL, a shared public link, a hard refresh on any route, and `returnTo` after sign-in. For any private entry or hard refresh, resolve the session/workspace with `GET /api/auth/me` and `GET /api/workspaces/current`; for any public entry or hard refresh, use only the linked invoice read, even when the viewer also has a freelancer session. On a private 401, resume the safe `returnTo` page after sign-in and never replay a pending write.

```text
UF-FREELANCER-1  [supporting]  Sign in, change password, and sign out
PG-AUTH-1  Open /login, or arrive from a private deep link or expired session (no API on entry)
  -> PG-AUTH-1  Submit provisioned email/password [POST /api/auth/login]
  -> PG-WS-1 or requested PG-WS-*  [GET /api/auth/me, GET /api/workspaces/current,
                                   then target page reads from this map]
  -> PG-WS-11  Change password [POST /api/auth/change-password]
       -> PG-WS-11  Continue with the replacement session; old sessions invalid
                     [GET /api/auth/me on next session check]
  -> PG-WS-*   "Keluar dari perangkat ini" (end local session; local-only action, no NestJS endpoint)
       -> PG-AUTH-1 [no API on entry]
  OR PG-WS-11  "Keluar dari semua perangkat" [POST /api/auth/logout-all]
       -> PG-AUTH-1 after confirmed revocation and local sign-out [no API on entry]
```

Sign-in 401 for invalid credentials and disabled-account 403 use the same copy: "Tidak bisa masuk. Periksa email dan kata sandi." Missing or malformed fields get validation on the form without account hints. Wrong current password (400) attaches to that field. A 401 during password change or logout-all returns to sign-in; a failed or unknown logout-all result must not claim all sessions ended, and local sign-out stays separate. No sign-up, OTP, forgot/reset, Google login, or refresh flow is enabled.

```text
UF-FREELANCER-2  [primary]  Track income and run an agent check
PG-WS-1  Open / or refresh [GET /api/income-summaries/current,
          GET /api/action-queues/current/items, GET /api/proposals?status=PENDING&limit=5]
  -> PG-WS-1  Filter/page queue [GET /api/action-queues/current/items]
  -> PG-WS-1  "Jalankan cek agent" [POST /api/agent-checks {}]
       -> PG-WS-1  See counts and observed trace; reread the three blocks above
       -> PG-WS-7  "Lihat saran agent" [GET /api/proposals?status=ADVISORY]
       -> PG-WS-8  Open the relevant advisory to see reason and facts
                    [GET /api/proposals/:proposalId, GET /api/audit-events?proposalId=:proposalId]
  -> PG-WS-8  Proposal from queue or preview [GET /api/proposals/:proposalId,
                                             GET /api/audit-events?proposalId=:proposalId]
  OR PG-WS-6  Payment or reconciliation without a direct review action
              [GET /api/invoices/:invoiceId, GET /api/payments?invoiceId=:invoiceId]
  OR PG-WS-4  Billable milestone [GET /api/projects/:projectId]
  OR PG-WS-7  "Lihat semua proposal" [GET /api/proposals]
```

Empty queue and empty preview are independent and leave the check action available. For a confirmed agent-unavailable 503, show "Cek agent belum bisa dijalankan". If the response is lost or the outcome is otherwise unknown, show "Hasil cek agent belum bisa dipastikan. Periksa proposal dan antrean terbaru." and refresh those reads before suggesting another check. Manual invoice and transfer paths stay available. A check proposes actions; it does not send anything.

```text
UF-FREELANCER-3  [secondary]  Set up a client and reach an invoice that can be shared
PG-WS-2  Open/search clients [GET /api/clients] -> add client [POST /api/clients]
  -> PG-WS-3  Select an owned client and enter project + at least one milestone
              [GET /api/projects, GET /api/clients, POST /api/clients/:clientId/projects]
  -> PG-WS-4  Inspect triggers [GET /api/projects/:projectId]
       -> Confirm progress if applicable [POST /api/milestones/:milestoneId/confirm-progress]
       -> For READY only, issue manually with agreed or explicitly entered due date
          [POST /api/milestones/:milestoneId/issue-invoice]
  OR PG-WS-5  Create a one-off invoice with owned client, amount, and due date
              [GET /api/invoices, GET /api/clients, POST /api/invoices]
  -> PG-WS-6  Open issued invoice and copy shareUrl [GET /api/invoices/:invoiceId,
               GET /api/payments?invoiceId=:invoiceId; copy has no API call]
```

Confirming progress does not issue or send anything. Manual issuance does not send email. A missing or conflicting due date is shown in context; a milestone already billed (409) leads to the refreshed project and its existing invoice. If one-off creation times out, inspect the invoice list before attempting a new creation. With no clients, link to add a client; with no eligible milestone, show its unmet trigger or existing invoice.

```text
UF-FREELANCER-4  [critical]  Review an agent recommendation or settle detected payment
PG-WS-1 / PG-WS-7 / PG-WS-6  Open owned review target
  [GET /api/action-queues/current/items OR GET /api/proposals
   OR GET /api/proposals?invoiceId=:invoiceId&status=PENDING&type=SETTLE_PAYMENT]
  -> PG-WS-8  Read reason, facts, current revision and history
              [GET /api/proposals/:proposalId, GET /api/audit-events?proposalId=:proposalId]
       -> Advisory: inspect related record (PG-WS-4: GET /api/projects/:projectId
          when project is known; PG-WS-6: GET /api/invoices/:invoiceId); no execution
       -> Pending issuance/reminder: edit allowed content/date, if needed
          [POST /api/proposals/:proposalId/revise] -> review returned version again
       -> Pending action: approve eligible reviewed version OR skip current version
          [POST /api/proposals/:proposalId/approve OR POST /api/proposals/:proposalId/skip]
       -> PG-WS-8  Show result and refresh current proposal and filtered audit
          [GET /api/proposals/:proposalId, GET /api/audit-events?proposalId=:proposalId]
       -> PG-WS-6 / PG-WS-1  View resulting invoice or updated totals
          [GET /api/invoices/:invoiceId OR GET /api/income-summaries/current]
```

An issuance missing a required due date cannot be approved; fill the date, save the revision and review it first. A stale version or changed facts (400, not 409) require a fresh read and explicit re-review. On approval timeout, reload current proposal and history; do not offer resend or assume failure. Skipping settlement leaves payment detected and keeps collection suppressed. If no pending settlement proposal remains, `PG-WS-6` offers a workspace re-check (`POST /api/agent-checks {}`), including for one-off invoices; read the pending settlement list again.

```text
UF-FREELANCER-5  [critical]  Record a checked transfer, note a promise, or inspect reconciliation
PG-WS-5 / PG-WS-9 / PG-WS-1  Find the owned invoice
  [GET /api/invoices OR GET /api/payments OR GET /api/action-queues/current/items]
  -> PG-WS-1  [GET /api/income-summaries/current, GET /api/action-queues/current/items]
  -> PG-WS-6  Open invoice and payment history
              [GET /api/invoices/:invoiceId, GET /api/payments?invoiceId=:invoiceId]
       -> OPEN: enter full externally checked transfer amount and time
          [POST /api/invoices/:invoiceId/record-transfer] -> PG-WS-6 refresh invoice/payments
       OR record a dated promise [POST /api/invoices/:invoiceId/payment-promises]
          -> PG-WS-6 show returned confirmation; the promise does not change due date or status
       OR inspect safe reconciliation reason [GET /api/invoices/:invoiceId] -> PG-WS-6
  -> PG-WS-1  Review updated totals/queue
              [GET /api/income-summaries/current, GET /api/action-queues/current/items]
```

For transfer errors, map amount/time/reference validation to fields. On invalid invoice state or unknown transfer outcome, reread invoice and payment history before allowing another attempt. No transfer entry on `PAYMENT_REVIEW` or `PAID`. Reconciliation has no owner-side resolution action in P0 and does not change totals. A promise suppresses reminders through the promised date in WIB but never verifies a payment. Empty payment history is not an error and gives no paid indicator.

```text
UF-FREELANCER-6  [secondary]  Inspect what the agent proposed and what happened
PG-WS-10  Open audit history [GET /api/audit-events]
  -> PG-WS-8  Open related proposal when present
              [GET /api/proposals/:proposalId, GET /api/audit-events?proposalId=:proposalId]
       -> PG-WS-8  Compare immutable reviewed revision, actor, and outcome
                     [same filtered audit endpoint on page change]
```

Empty history: "Belum ada riwayat tindakan." For email, distinguish provider acceptance, rejection and unknown outcome; acceptance is not proof of inbox delivery.

```text
UF-PUBLIC-1  [primary]  Open an invoice and view sandbox payment instructions
PG-PUB-1  Open shared URL or reload [GET /api/public-invoices/:token]
  -> OPEN + available: PG-PUB-1 "Tampilkan QRIS uji coba"
                        [POST /api/public-invoices/:token/prepare-qr, no body]
       -> PG-PUB-1  Scan in test flow (external; no browser call to /api/webhooks/xendit)
       -> PG-PUB-1  "Perbarui status" or reload [GET /api/public-invoices/:token]
  -> PAYMENT_REVIEW: PG-PUB-1 "Pembayaran terdeteksi, sedang ditinjau"; no payment actions
  -> PAID: PG-PUB-1 "Lunas"; no payment actions
```

Malformed or unknown token → identical "Tautan invoice tidak ditemukan" (404). A QR 400 state change triggers a fresh invoice read and removes old instructions; expiry removes the old QR and requires a fresh read for availability. On QR 503 or an uncertain network result, hide instructions and offer a status read; do not present a replacement QR unless the backend returns usable instructions. No realtime, and no claim that displaying or scanning a QR confirms payment.

**Common failure branches for the flows above:** Validation 400 → inline on named fields when provided, otherwise next to the action; never turn stale/invalid state into a field error. Private 401 → sign back in as in flow 1. Private 403 → "Anda tidak memiliki akses ke data ini". Private 404 → "Data tidak ditemukan" with a back link. Where the API returns 409, reread the affected record before offering any action. For 429, keep context, stop repeated attempts, and show "Terlalu banyak percobaan. Coba lagi nanti." For network/5xx, retry reads; after an ambiguous write, check persisted state before suggesting another action. Empty paginated results keep active filters visible and offer "Hapus filter" when applicable. Invalid public token is always the scoped 404; public invoice use never depends on workspace auth.

**Demo path across the flows:** Run an agent check, open "Lihat saran agent", then open the blocked milestone advisory to read the reason and facts. A separate invoice has a pending reminder. Confirm milestone progress, run another check, then review and approve the milestone invoice and its email. Verify one message in the dummy inbox. On the separate invoice, use a verified sandbox payment to show that the pending reminder is cancelled and the public QR disappears on refresh. Approve settlement and return to the dashboard to see the amount move from detected to recorded.

## 3. Page Specs [C]

```text
HALAMAN : Dashboard freelancer                     (PG-WS-1)
ROUTE   : /
ROLE    : FREELANCER; all reads, queue targets and agent checks scoped to own workspace.
FITUR   : F-SUM-1, F-AGENT-1
DATA    : GET /api/workspaces/current -> displayName; GET /api/auth/me -> email in workspace shell.
          GET /api/income-summaries/current -> currency (IDR), recordedIdr ("Tercatat"),
            detectedIdr ("Menunggu tinjauan pembayaran"), outstandingIdr ("Belum dibayar"),
            readyUnbilledIdr ("Siap ditagih"), notReadyIdr ("Belum siap ditagih").
          GET /api/action-queues/current/items -> kind, title, amountIdr?, dueOn?,
            reconciliationStatus?, proposalId?, invoiceId?, eventId?, projectId?, milestoneId?;
            target IDs only for navigation. URL page/limit/kind; page 1, limit 20 default
            (max 100); sort is server order: reconciliation, payment review, proposal review,
            milestone billing, then date/stable ID. Numbered pagination via meta.totalPages;
            changing kind resets page to 1.
          GET /api/proposals?status=PENDING&page=1&limit=5 -> type, version, reason,
            dueOn?; id for link. Fixed preview, newest first (createdAt DESC, id DESC).
          POST /api/agent-checks {} -> proposalCount, discardedStaleCount; trace tool,
            durationMs, outcome, recordCount. Tool metadata only, not raw inputs/records.
AKSI    : "Jalankan cek agent" -> evaluate workspace, show result and refresh three blocks.
          "Lihat saran agent" -> PG-WS-7 with status=ADVISORY; the preview remains PENDING only.
          REVIEW_PROPOSAL -> PG-WS-8; REVIEW_PAYMENT -> PG-WS-8 with pending settlement
          proposal when supplied, otherwise PG-WS-6; RECONCILE_PAYMENT -> PG-WS-6;
          BILL_MILESTONE -> PG-WS-4. "Lihat semua proposal" -> PG-WS-7.
PRIORITAS : fokus="Ringkasan nominal" (five totals); sekunder="Antrean tindakan", "Proposal
          menunggu"; tersier=primary action "Jalankan cek agent" and trace, queue filter,
          pagination, shell chrome.
STATE   : loading   -> skeletons in five summary slots, queue rows, and proposal preview.
          empty     -> zero totals only on a successful zero result; "Belum ada aksi yang
                       perlu ditinjau" + "Jalankan cek agent" or "Hapus filter";
                       "Belum ada proposal menunggu" + "Lihat semua proposal".
          error     -> "Bagian ini belum bisa dimuat" + retry the affected read; never substitute
                       zeros for a failed summary. No editable fields in the check action;
                       invalid queue filters get an inline reset, 429 gets a wait message.
          forbidden -> no private content; 401 goes to login with returnTo; 403 shows
                       forbidden with a link to sign out/re-enter if the dashboard itself is denied.
          submitting -> "Sedang mengevaluasi…"; disable duplicate check; keep manual routes usable.
          partial    -> keep successful blocks visible; failed block shows its own error and retry.
MOBILE  : Stack summary values, queue items (label/value plus open action), and preview without
          horizontal scrolling at 360 px. At laptop widths, queue and preview can sit side by side.
```

```text
HALAMAN : Masuk ke Tagihin                          (PG-AUTH-1)
ROUTE   : /login
ROLE    : PUBLIC and FREELANCER before a session exists. Provisioned credentials only; no
          workspace content on this route. After success, enter the safe returnTo path or `/`.
FITUR   : F-AUTH-1
DATA    : POST /api/auth/login {email, password} -> accessToken. The same-origin BFF stores it in
          the httpOnly tagihin_session cookie and never returns it to browser JavaScript.
          Entry reads returnTo from the URL query (safe local workspace path with query; external
          or unrecognized values fall back to `/`). No workspace reads before sign-in.
          No sign-up, OTP, forgot/reset, Google login or refresh flow exists.
AKSI    : "Masuk" -> validate required email and password locally -> POST /api/auth/login ->
          on success go to the safe returnTo target or `/` and load the workspace shell.
          A deep link or hard refresh on a private route arrives here with returnTo; session
          expiry adds the same safe returnTo and the neutral notice.
PRIORITAS : fokus="Form masuk" (email, kata sandi, "Masuk"); sekunder=pesan galat atau
          pemberitahuan sesi berakhir; tersier="Judul dan deskripsi halaman".
STATE   : loading   -> no page-data read on entry; during submit the button shows "Memeriksa…"
                      and repeat submits are disabled; keep the email value.
          empty     -> n/a (no collection; two required fields).
          error     -> 401 invalid credentials and 403 disabled account share one neutral copy:
                       "Tidak bisa masuk. Periksa email dan kata sandi."; never reveal whether
                       the account exists. Local or 400 validation under the field: "Email wajib
                       diisi." / "Gunakan alamat email yang valid." / "Kata sandi wajib diisi." / "Kata sandi maksimal 128 karakter."; preserve
                       email, never echo or log the password. 429: "Terlalu banyak percobaan.
                       Coba lagi nanti." with no automatic retry. Network/5xx: "Belum bisa masuk.
                       Periksa koneksi lalu coba lagi." and allow resubmit.
          forbidden -> n/a as a separate view: disabled account (403) uses the same neutral sign-in
                       error; an already-authenticated visit goes to `/` or the safe returnTo.
          notice    -> when arriving from an expired session: "Sesi berakhir. Masuk lagi untuk
                       melanjutkan."; this notice never reveals private data.
MOBILE  : Single centered column at 360 px: wordmark, heading "Masuk ke Tagihin", short description,
          stacked fields and a full-width "Masuk" button; 44 px controls, no horizontal scroll.
          Same order at 768 and 1280 inside a narrow centered card.
```

```text
HALAMAN : Clients                                   (PG-WS-2)
ROUTE   : /clients
ROLE    : FREELANCER of the signed-in workspace. List, search and create clients in own
          workspace only; no edit or delete action (BR-19).
FITUR   : F-WORK-1
DATA    : GET /api/clients?search=&page=&limit= -> paginated Client[]: id, displayName, email,
            createdAt. search (max 100) matches name or email case-insensitively; default
            page 1, limit 20 (max 100); server order createdAt DESC, id DESC. URL holds search,
            page and limit; a changed search resets page to 1. Debounce typing about 300 ms.
          POST /api/clients {displayName, email} -> Client. displayName: required text 1..120;
            email: normalized valid address, max 254; not a unique key.
AKSI    : "Tambah client" -> opens the inline add-client form ("Nama", "Email", "Simpan client");
            POST /api/clients -> refresh the list, clear the form and show "Client ditambahkan.".
          "Cari nama atau email" -> filters via URL after debounce; "Hapus pencarian" clears it.
          Numbered pagination via meta.totalPages; changing search resets to page 1.
          No row navigation and no destructive action.
PRIORITAS : fokus="Daftar client" (name, email, created date, pagination); sekunder="Tambah
          client" form, "Cari nama atau email"; tersier=row metadata and helper text.
STATE   : loading   -> skeleton rows for the list and search field; the add form stays disabled
                      until the list read settles; pagination placeholder keeps height.
          empty     -> no clients: "Belum ada client" and the add-client form as the next action;
                       search returns nothing: "Client tidak ditemukan" + "Hapus pencarian",
                       keeping the typed search visible.
          error     -> list read: "Daftar client belum bisa dimuat" + "Coba lagi". Create 400:
                       "Nama wajib diisi." / "Nama maksimal 120 karakter." /
                       "Email tidak valid." / "Email maksimal 254 karakter." under the matching
                       field; keep valid input. 429: "Terlalu banyak percobaan. Coba lagi nanti."
                       5xx/network on create: "Client belum bisa dipastikan tersimpan. Periksa
                       daftar sebelum mencoba lagi." and reread the list before another attempt.
          forbidden -> 401 goes to PG-AUTH-1 with safe returnTo; 403 shows "Anda tidak memiliki
                       akses ke data ini" + "Kembali ke dashboard"; no private rows remain.
          submitting -> "Menyimpan client…", one in-flight submit, repeat disabled.
MOBILE  : Single column at 360 px: heading + "Tambah client" button, add form (opened inline),
          search field, client rows stacked (name, email, created date) and numbered pagination
          wrapping to a second line; 44 px controls and no horizontal scroll. At laptop widths
          the add form may sit beside the list in the same reading order.
```

```text
HALAMAN : Projects                                  (PG-WS-3)
ROUTE   : /projects
ROLE    : FREELANCER of the signed-in workspace. List owned projects, filter by owned client,
          and create a project with milestones for an owned client; backend enforces ownership.
FITUR   : F-WORK-2
DATA    : GET /api/projects?clientId=&page=&limit= -> paginated Project[]: id, clientId, title,
            createdAt (no milestones in the list). clientId filter is an owned UUID; an unowned
            filter returns an empty list. Defaults page 1, limit 20 (max 100); order createdAt
            DESC, id DESC. URL holds clientId, page and limit; a filter change resets page to 1.
          GET /api/clients?search=&page=&limit= -> client options and names for the filter and
            visible rows; load pages with limit 100 while more remain; never invent a name.
          POST /api/clients/:clientId/projects {title, milestones[1..50]} -> Project with
            milestones. title: text 1..120. Each milestone: label text 1..120; amountIdr positive
            whole-rupiah digit string; trigger DATE|PROGRESS; readyOn required date for DATE
            (YYYY-MM-DD); progressCondition required text 1..500 for PROGRESS; agreedDueOn
            optional date (YYYY-MM-DD).
AKSI    : "Tambah project" -> opens the inline form: "Client" (owned clients), "Judul project",
            milestone rows ("Termin", "Nominal", "Pemicu" = Tanggal/Progres, conditional
            "Tanggal siap" or "Syarat progres", optional "Jatuh tempo invoice"), "Tambah termin"
            (up to 50), "Hapus termin" (not below 1), "Simpan project" -> POST -> on success go to
            PG-WS-4 of the created project; the list rereads on return.
          Filter "Client" + "Terapkan" -> URL clientId and page=1; "Hapus filter" clears it.
          Row title/link -> PG-WS-4. Numbered pagination via meta.totalPages.
PRIORITAS : fokus="Daftar project" (title, client name, created date); sekunder="Tambah project"
          form, filter "Client"; tersier=row metadata, pagination, helper text.
STATE   : loading   -> skeleton list and filter; the add form is disabled until clients load.
          empty     -> no projects: "Belum ada project" + focus "Tambah project"; filtered empty:
                       "Belum ada project untuk client ini" + "Hapus filter"; no clients yet: the
                       form shows "Belum ada client" + link "Tambah client" (PG-WS-2) instead of
                       an empty selector.
          error     -> list read: "Daftar project belum bisa dimuat" + "Coba lagi". Create 400:
                       field copy on "Judul project" ("Judul wajib diisi." / "Judul maksimal
                       120 karakter."), per-milestone "Termin wajib diisi." / "Termin maksimal
                       120 karakter.", "Nominal harus berupa angka rupiah bulat lebih dari 0.",
                       "Tanggal siap wajib diisi." / "Tanggal siap tidak valid.", "Syarat progres
                       wajib diisi." / "Syarat progres maksimal 500 karakter.", "Jatuh tempo
                       invoice tidak valid."; keep valid inputs. 404/403 for the client target:
                       "Client tidak ditemukan." / "Anda tidak memiliki akses ke client ini." and
                       reread clients. 429 wait copy. 5xx/network on create: "Project belum bisa
                       dipastikan tersimpan. Periksa daftar sebelum mencoba lagi." and reread the
                       list before retrying.
          forbidden -> 401 goes to PG-AUTH-1 with safe returnTo; 403 shows "Anda tidak memiliki
                       akses ke data ini" + "Kembali ke dashboard"; no private rows remain.
          submitting -> "Menyimpan project…", one in-flight submit, repeat and milestone edits
                       disabled until it settles; keep the form open on error.
MOBILE  : Single column at 360 px: heading + "Tambah project" button, filter row, project rows
          stacked (title, client name, created date), pagination wraps. The add-project form
          stacks each milestone as a group (label, nominal, trigger, conditional field, agreed
          due date, remove) with 44 px controls and no horizontal scroll. At laptop widths the
          form may sit beside the list; reading order stays title → filter → list.
```

```text
HALAMAN : Project dan milestone                     (PG-WS-4)
ROUTE   : /projects/[projectId]
ROLE    : FREELANCER of the project's workspace. Read project and milestones; confirm progress
          for an unconfirmed PROGRESS milestone; issue an invoice for a READY milestone with an
          explicit or agreed due date. Backend enforces eligibility and ownership.
FITUR   : F-WORK-2, F-INV-1
DATA    : GET /api/projects/:projectId -> Project (id, clientId, title, createdAt) +
            milestones[]: id, label, amountIdr, trigger DATE|PROGRESS, readyOn?, progressCondition?,
            progressConfirmedAt?, agreedDueOn?, status BLOCKED|READY|INVOICED, invoiceId?.
            Status is the backend's derivation for today's WIB date; the page never derives
            readiness itself. Client name comes from GET /api/clients (owned lookup).
          POST /api/milestones/:milestoneId/confirm-progress (no body) -> Milestone. Only for a
            PROGRESS milestone not yet confirmed; a repeat returns the existing state; never
            issues an invoice or sends email.
          POST /api/milestones/:milestoneId/issue-invoice {dueOn?} -> Invoice with shareUrl.
            When agreedDueOn exists the due date is fixed to that value and an override that
            disagrees is rejected; otherwise dueOn is required from the owner. Errors: not ready
            or missing/conflicting date (400), already billed (409), foreign/missing (403/404).
AKSI    : Milestone row (each):
            "Konfirmasi progres" (PROGRESS, not yet confirmed, not invoiced) -> confirm with
            consequence "Menandai progres selesai membuka kesiapan tagih. Tidak menerbitkan
            invoice atau mengirim email." -> POST; on success refresh the project and show
            "Progres dikonfirmasi."; the row then shows READY.
            "Terbitkan invoice" (READY) -> opens an inline confirm form: read-only "Jatuh tempo
            sesuai kesepakatan" when agreedDueOn exists, otherwise required "Jatuh tempo invoice"
            date; consequence "Invoice terbit dengan link publik. Email tidak dikirim otomatis."
            -> POST; on success go to PG-WS-6 of the returned invoice.
            INVOICED rows show "Buka invoice" -> PG-WS-6 (invoiceId).
            No milestone edit, delete or resend action.
          "Kembali ke projects" -> PG-WS-3.
PRIORITAS : fokus="Daftar milestone" (label, nominal, status, next action); sekunder="Terbitkan
          invoice" confirmation form, "Konfirmasi progres" confirmation; tersier=project title
          and metadata (client, created date), back link.
STATE   : loading   -> skeleton project header and milestone rows; no action while loading.
          empty     -> n/a for the absent project (404 view in forbidden line); a project with no
                       milestone rows shows "Project ini belum memiliki milestone." and no add
                       action here.
          error     -> read: "Project belum bisa dimuat" + "Coba lagi". Confirm-progress 400/404/
                       403 invalid trigger or changed state: "Status milestone berubah. Muat ulang."
                       and reread the project. Issue 400 missing/conflicting date: attach copy to
                       "Jatuh tempo invoice" ("Jatuh tempo invoice wajib diisi." / "Jatuh tempo
                       tidak sesuai kesepakatan."); 409: "Milestone ini sudah ditagih." + reread
                       and expose the existing invoice link. 429 wait copy. 5xx/network after an
                       ambiguous write: "Hasil tindakan belum bisa dipastikan. Periksa project
                       sebelum mencoba lagi." and reread before any retry.
          forbidden -> 401 goes to PG-AUTH-1 with safe returnTo; 403 shows "Anda tidak memiliki
                       akses ke project ini" + "Kembali ke dashboard"; missing project: "Project
                       tidak ditemukan" + "Kembali ke projects".
          submitting -> one in-flight action per milestone; labels "Mengonfirmasi…" and
                       "Menerbitkan…"; repeat and conflicting actions disabled; keep inline outcome.
MOBILE  : Single column at 360 px: project title, metadata, then milestone rows stacked (label,
          amount, status, trigger or ready date, progress condition, agreed due date, and the full-
          width action or inline confirm form); back link at top; 44 px controls and no horizontal
          scroll. At laptop widths the header spans the content and actions align to a trailing
          column without changing the reading order.
```

```text
HALAMAN : Invoices                                  (PG-WS-5)
ROUTE   : /invoices
ROLE    : FREELANCER of the signed-in workspace. List and filter owned invoices; create a
          one-off invoice for an owned client; open a private invoice. No delete action.
FITUR   : F-INV-1
DATA    : GET /api/invoices?clientId=&status=&dueFrom=&dueTo=&page=&limit= -> paginated Invoice[]:
            id, reference, clientId, milestoneId?, amountIdr, dueOn, status OPEN|PAYMENT_REVIEW|PAID,
            createdAt. No shareUrl in the list. clientId: owned UUID; status: enum; dueFrom/dueTo:
            real dates, inclusive WIB range, an inverted range is rejected (400 V). Defaults
            page 1, limit 20 (max 100); order createdAt DESC, id DESC. URL holds clientId,
            status, dueFrom, dueTo, page, limit; any filter change resets page to 1.
          GET /api/clients?search=&page=&limit= -> client options for the create form and names
            for visible rows (load pages with limit 100 while more remain); never invent a name.
          POST /api/invoices {clientId, amountIdr, dueOn} -> Invoice with shareUrl. clientId owned;
            amountIdr positive whole-rupiah digit string; dueOn real date YYYY-MM-DD.
AKSI    : "Buat invoice" -> opens the inline form "Client" (owned clients), "Nominal" (Rp),
            "Jatuh tempo" (date), "Simpan invoice" -> POST -> on success go to PG-WS-6 of the
            returned invoice (link publik available); after an ambiguous create reread the list.
          Filters: "Client", "Status" (Semua status / Belum dibayar / Pembayaran terdeteksi,
            sedang ditinjau / Lunas), "Jatuh tempo dari", "Jatuh tempo sampai", "Terapkan",
            "Hapus filter" -> URL params and page 1.
          Row "Buka invoice" or reference link -> PG-WS-6. Numbered pagination via meta.totalPages.
PRIORITAS : fokus="Daftar invoice" (reference, client, nominal, due date, status); sekunder="Buat
          invoice" form, filter bar; tersier=row metadata (created date), pagination, helper text.
STATE   : loading   -> skeleton rows, filter and create form; the form is disabled until clients
                      load; pagination placeholder keeps height.
          empty     -> no invoices: "Belum ada invoice" + focus "Buat invoice"; filtered empty:
                       "Tidak ada invoice yang cocok" + "Hapus filter", keeping active filters
                       visible; no clients yet: form shows "Belum ada client" + link to PG-WS-2.
          error     -> list read: "Daftar invoice belum bisa dimuat" + "Coba lagi". Invalid range:
                       "Rentang jatuh tempo tidak valid. Periksa tanggal dari dan sampai." beside
                       the filter, keeping the inputs. Create 400: under "Client" ("Client wajib
                       dipilih." / "Client tidak ditemukan."), "Nominal" ("Nominal harus berupa
                       angka rupiah bulat lebih dari 0."), "Jatuh tempo" ("Jatuh tempo wajib
                       diisi." / "Tanggal jatuh tempo tidak valid."); keep valid inputs. 429 wait
                       copy. 5xx/network on create: "Invoice belum bisa dipastikan tersimpan.
                       Periksa daftar sebelum mencoba lagi." and reread the list before retrying.
          forbidden -> 401 goes to PG-AUTH-1 with safe returnTo; 403 shows "Anda tidak memiliki
                       akses ke data ini" + "Kembali ke dashboard"; no private rows remain.
          submitting -> "Menyimpan invoice…", one in-flight submit, repeat disabled; keep the
                       form open on error.
MOBILE  : Single column at 360 px: heading + "Buat invoice" button, create form (opened inline),
          filter fields stacked, invoice rows stacked (reference, client, nominal, due date,
          status, "Buka invoice") and numbered pagination wrapping; 44 px controls, no horizontal
          scroll. At laptop widths the create form may sit beside the list; reading order stays
          heading → filters → list.
```

```text
HALAMAN : Invoice privat dan pembayaran             (PG-WS-6)
ROUTE   : /invoices/manage/[invoiceId]
ROLE    : FREELANCER of the invoice's workspace. Read the invoice, share link, payments and
          pending settlement proposals for this invoice; record a payment promise or a checked
          full transfer only while the invoice is OPEN; start a workspace agent re-check when a
          PAYMENT_REVIEW invoice has no pending settlement proposal. No reconciliation resolution
          and no delete action.
FITUR   : F-WORK-2, F-INV-1, F-INV-2, F-PAY-1, F-PAY-2, F-AGENT-1, F-AGENT-3
DATA    : GET /api/invoices/:invoiceId -> Invoice (id, reference, clientId, milestoneId?,
            amountIdr, dueOn, status, createdAt) + shareUrl + optional reconciliation {eventId,
            createdAt, reconciliationStatus: NEEDS_REVIEW, reason} (safe reason only; no raw
            provider fields). Client name comes from GET /api/clients (owned lookup).
          GET /api/payments?invoiceId=:invoiceId&page=&limit= -> paginated Payment[]: id, invoiceId,
            source XENDIT_TEST|MANUAL_TRANSFER, status DETECTED|RECORDED, amountIdr, paidAt,
            recordedAt?, recordedById?, bankReference?. Defaults page 1, limit 20 (max 100);
            order createdAt DESC, id DESC; URL holds page and limit.
          GET /api/proposals?invoiceId=:invoiceId&status=PENDING&type=SETTLE_PAYMENT&page=&limit=
            -> pending settlement proposal(s) for this invoice (link targets for PG-WS-8 only;
            page/limit in URL when listed).
          POST /api/invoices/:invoiceId/payment-promises {promisedOn, note?} -> Promise: id,
            invoiceId, promisedOn, note?, createdAt. promisedOn real date; note text 1..1000
            optional. The promise never changes dueOn or invoice status, and no read projection
            returns it on revisit.
          POST /api/invoices/:invoiceId/record-transfer {amountIdr, paidAt, bankReference?} ->
            Payment. amountIdr positive whole-rupiah digit string and must equal the full invoice
            amount; paidAt instant with offset (entered as WIB date and time); bankReference
            text 1..120 optional. Requires OPEN; success sets invoice PAID, payment RECORDED and
            cancels pending reminders.
          POST /api/agent-checks {} -> {proposalCount, discardedStaleCount, trace[]} for a
            PAYMENT_REVIEW invoice without a pending settlement proposal; reread the settlement
            list and payments afterwards.
          "Salin link publik" copies shareUrl in the browser; no API call.
AKSI    : "Salin link publik" -> copies shareUrl; feedback "Link publik disalin."; when the
            clipboard is unavailable, keep the URL visible and selectable.
          OPEN: "Janji pembayaran client" form ("Tanggal janji", "Catatan", "Simpan janji
            pembayaran") -> POST -> show returned confirmation "Janji pembayaran tercatat. Jatuh
            tempo invoice tidak berubah." Do not claim the note stays visible after reload.
            "Catat transfer manual" form ("Nominal transfer" prefilled with the invoice amount,
            "Tanggal dan waktu transfer (WIB)", "Referensi bank", "Catat transfer") with
            consequence "Invoice ditandai lunas dan pengingat dibatalkan. Catat hanya transfer
            yang sudah kamu periksa." -> POST -> refresh invoice and payments, show "Transfer
            tercatat. Invoice lunas.".
          PAYMENT_REVIEW: show "Pembayaran terdeteksi, sedang ditinjau" and "Pembayaran menunggu
            persetujuanmu sebelum tercatat."; "Tinjau pembayaran" -> PG-WS-8 for the pending
            settlement proposal; when none remains, "Jalankan cek agent" -> POST agent-checks,
            pending "Sedang mengevaluasi…", then reread settlement proposals, invoice and
            payments. No transfer form.
          PAID: show "Lunas" and the recorded payment; no promise, transfer or settlement action.
          Reconciliation block (when present): "Perlu rekonsiliasi" + createdAt + safe reason;
            explanation "Pembayaran yang sudah tercatat tidak berubah. Tidak ada tindakan
            penyelesaian di halaman ini."; no resolution action.
          "Semua invoice" -> PG-WS-5.
PRIORITAS : fokus=Header invoice (status, nominal, jatuh tempo, client) with its state-specific
          primary action; sekunder="Link publik" (shareUrl + "Salin link publik"), "Pembayaran"
          (detected/recorded history); tersier="Janji pembayaran client" form, "Catat transfer
          manual" form, reconciliation block, reference/created metadata, "Semua invoice" link.
STATE   : loading   -> skeletons for header, public-link block, payment history, settlement
                      block and forms; no action while loading.
          empty     -> absent invoice shows the 404 view in the forbidden line; payment history
                       empty: "Belum ada pembayaran" + "Pembayaran yang terdeteksi atau tercatat
                       akan muncul di sini." + CTA "Catat transfer manual" (in-page link to the
                       transfer form; OPEN only; not an error; no paid indicator).
          error     -> read: "Invoice belum bisa dimuat" + "Coba lagi"; payment-history failure
                       stays in its block with its own retry. Promise 400 under "Tanggal janji"
                       ("Tanggal janji wajib diisi." / "Tanggal janji tidak valid.") or "Catatan"
                       ("Catatan maksimal 1000 karakter."). Transfer 400 under "Nominal transfer"
                       ("Nominal harus berupa angka rupiah bulat lebih dari 0." / "Nominal transfer
                       harus sama dengan nominal invoice."), "Tanggal dan waktu transfer (WIB)"
                       ("Waktu transfer wajib diisi." / "Waktu transfer tidak valid.") or
                       "Referensi bank" ("Referensi bank maksimal 120 karakter."); invalid state or
                       amount conflict (400 I): "Invoice sudah berubah. Muat ulang sebelum mencatat
                       transfer." and reread. Unknown transfer outcome: "Hasil pencatatan transfer
                       belum bisa dipastikan. Periksa invoice dan riwayat pembayaran sebelum
                       mencoba lagi." and reread before another attempt. Agent 503: "Cek agent
                       belum bisa dijalankan" (manual paths stay usable); lost/uncertain result:
                       "Hasil cek agent belum bisa dipastikan. Periksa proposal dan antrean
                       terbaru." and reread. 429: "Terlalu banyak percobaan. Coba lagi nanti."
                       with no automatic retry.
          forbidden -> 401 goes to PG-AUTH-1 with safe returnTo; 403 shows "Anda tidak memiliki
                       akses ke invoice ini" + "Kembali ke dashboard"; missing invoice: "Invoice
                       tidak ditemukan" + "Semua invoice".
          submitting -> one in-flight write per block; labels "Menyimpan janji pembayaran…",
                       "Mencatat transfer…", "Sedang mengevaluasi…"; repeat and conflicting
                       actions disabled; keep the returned outcome inline.
          states    -> OPEN: "Belum dibayar"; show promise and transfer forms. PAYMENT_REVIEW:
                       "Pembayaran terdeteksi, sedang ditinjau"; show settlement link or re-check;
                       hide promise and transfer forms. PAID: "Lunas"; hide promise, transfer and
                       settlement actions.
MOBILE  : Single column at 360 px: header (status, amount, due date, client), public-link block
          with a full-width copy button and wrapped URL, payment history, then settlement/related
          proposal action and the OPEN forms stacked (promise, transfer), reconciliation note;
          44 px controls and no horizontal scroll. At laptop widths header and public link may sit
          beside payments and forms; reading order stays status → payments → actions.
```

```text
HALAMAN : Proposals                                 (PG-WS-7)
ROUTE   : /proposals
ROLE    : FREELANCER of the signed-in workspace. Browse owned proposals with filters and open a
          review; the page has no write action. Backend scopes all rows to the owner.
FITUR   : F-AGENT-1, F-AGENT-2, F-AGENT-3 (F-AGENT-5 is observable here)
DATA    : GET /api/proposals?status=&type=&invoiceId=&milestoneId=&page=&limit= -> paginated
            Proposal[] (id, type ISSUE_INVOICE|SEND_REMINDER|SETTLE_PAYMENT|WAIT|NEEDS_CONTEXT,
            status ADVISORY|PENDING|APPROVED|SKIPPED|CANCELLED|EXECUTED|FAILED|UNCONFIRMED,
            version, milestoneId?, invoiceId?, reason, dueOn?, createdAt). Defaults page 1,
            limit 20 (max 100); order createdAt DESC, id DESC. URL holds status, type, invoiceId,
            milestoneId, page, limit; any filter change resets page to 1. status=ADVISORY is
            reachable from the Dashboard "Lihat saran agent" entry.
AKSI    : "Semua status" / "Semua jenis" ("Terbitkan invoice", "Kirim pengingat", "Pencatatan
            pembayaran", "Tunggu", "Butuh konteks") + "Terapkan" -> URL params; "Hapus filter"
            clears them. A context filter (invoiceId or milestoneId) arriving from another page
            is shown as "Untuk invoice ini" / "Untuk milestone ini" with "Hapus filter".
          Row "Tinjau" or title link -> PG-WS-8; empty-state CTA "Buka Dashboard" -> PG-WS-1;
          numbered pagination via meta.totalPages.
PRIORITAS : fokus="Daftar proposal" (type, status, reason, due date); sekunder=filter bar,
          context-filter notice; tersier=version/created metadata, pagination.
STATE   : loading   -> skeleton rows and filter controls; keep filter positions.
          empty     -> no proposals: "Belum ada proposal" + "Jalankan cek agent dari Dashboard
                       untuk membuat proposal baru." + CTA "Buka Dashboard" (-> PG-WS-1); filtered
                       empty: "Tidak ada proposal yang cocok" + "Hapus filter", keeping filters
                       visible.
          error     -> list read: "Daftar proposal belum bisa dimuat" + "Coba lagi"; invalid
                       filter values (400 V): "Filter tidak valid." + "Hapus filter"; 429 wait copy.
          forbidden -> 401 goes to PG-AUTH-1 with safe returnTo; 403 shows "Anda tidak memiliki
                       akses ke data ini" + "Kembali ke dashboard"; no private rows remain.
          submitting -> n/a (no write on this page).
MOBILE  : Single column at 360 px: heading and description, filter controls stacked, proposal
          rows stacked (type and status badges, version, reason wrapped, due date/created date,
          "Tinjau") and numbered pagination wrapping; 44 px controls, no horizontal scroll.
```

```text
HALAMAN : Tinjau proposal                          (PG-WS-8)
ROUTE   : /proposals/[proposalId]
ROLE    : FREELANCER of the proposal's workspace. Revise/skip only current pending proposal
          and permitted fields; approve only current executable, eligible version (canApprove).
FITUR   : F-AGENT-2, F-AGENT-3, F-AGENT-4
DATA    : GET /api/proposals/:proposalId -> type, status, version, reason, facts
            (kind, summary; recordId only when usable as a known owned target), dueOn?,
            dueOnSource (AGREED/OWNER/MISSING/null) and dueOnEditable (date edit gate),
            recipientEmail?, emailSubject?, emailBody?, canApprove (gating), approvedById?, approvedAt?.
          GET /api/audit-events?proposalId=:proposalId&page=1&limit=20 -> actorKind,
            actorUserId?, action, version?, outcome?, createdAt, revision? (version, reason,
            facts, dueOn?, recipientEmail?, emailSubject?, emailBody?). Fixed proposal filter;
            history page/limit in URL, numbered by meta.totalPages, max 100, newest first.
          POST /api/proposals/:proposalId/revise {version, dueOn?, emailSubject?, emailBody?}
            (at least one editable field) -> Proposal; use the returned saved version.
          POST /api/proposals/:proposalId/approve {version} -> {proposal, invoiceId?, outcome};
            show outcome, updated status/version, and link to private invoice when invoiceId is returned.
          POST /api/proposals/:proposalId/skip {version} -> Proposal; use returned status/version.
            Recipient is shown, not editable.
AKSI    : Read reason, supporting facts, and actionable impact before the controls.
          "Simpan revisi" -> revise email subject/body for issuance or reminder. Show a date
            input only if dueOnEditable is true: fill MISSING or replace an OWNER date.
            Show AGREED as a read-only agreed date. Preview the literal {{shareUrl}} in the saved
            issuance body and explain that it is replaced at email handoff after approval.
            Review the returned saved version before enabling approval; never approve unsaved edits.
          "Setujui penerbitan dan email" / "Setujui pengiriman pengingat" /
            "Setujui pencatatan pembayaran" -> confirm exact version and effect -> approve.
          "Lewati proposal" -> confirm effect -> skip. Settlement skip keeps detected evidence.
          "Buka invoice" -> PG-WS-6 when known; return to PG-WS-7 via "Semua proposal".
PRIORITAS : fokus="Alasan dan bukti"; sekunder="Pratinjau aksi" (effect, due date, recipient,
          email text) and decision actions ("Simpan revisi", "Setujui …", "Lewati proposal");
          tersier="Riwayat", outcome banner, "Semua proposal"/"Buka invoice" links.
STATE   : loading   -> skeletons for header, evidence, action preview and history; no action while loading.
          empty     -> the detail is a single record (absent = 404 with "Semua proposal"); no history
                       rows shows "Belum ada riwayat" + "Semua proposal", without blocking detail.
          error     -> failed read: "Proposal belum bisa dimuat" + retry; history errors stay in history.
                       API field errors attach to dueOn/emailSubject/emailBody as applicable.
                       Stale/invalid state: "Proposal berubah. Tinjau versi terbaru" + reload;
                       no auto-approve. After unknown submit outcome, check detail/history.
          forbidden -> 401 sign in with returnTo; 403 "Anda tidak memiliki akses ke proposal ini"
                       + "Kembali ke dashboard", with no proposal data.
          advisory  -> reason and facts only, no approve/skip/send control.
          pending    -> if due date is missing on issuance, highlight its field; no approval with
                       missing due date, unsaved changes, or canApprove=false.
          submitting -> one in-flight action; disable edit/approve/skip until it resolves.
          outcome    -> APPROVED: "Disetujui, sedang diproses"; CANCELLED: "Dibatalkan";
                       email EXECUTED: "Email diterima penyedia untuk dikirim";
                       settlement EXECUTED: "Pembayaran tercatat"; FAILED: "Email gagal dikirim";
                       UNCONFIRMED: "Hasil pengiriman email belum terkonfirmasi"; SKIPPED: "Dilewati".
                       Preserve access to an issued invoice even if email failed; no resend action.
MOBILE  : Single column: version/status, reason and facts, action preview and decision, then history.
          Wrap email text and allow controls to stack. On laptop, context and preview may sit side by side.
```

```text
HALAMAN : Payments                                  (PG-WS-9)
ROUTE   : /payments
ROLE    : FREELANCER of the signed-in workspace. Inspect detected and recorded payments in own
          workspace and open the related invoice; no write action on this page.
FITUR   : F-PAY-1, F-PAY-2, F-AGENT-3
DATA    : GET /api/payments?invoiceId=&status=&source=&page=&limit= -> paginated Payment[]:
            id, invoiceId, source XENDIT_TEST|MANUAL_TRANSFER, status DETECTED|RECORDED,
            amountIdr, paidAt, recordedAt?, recordedById?, bankReference?. invoiceId: owned UUID;
            status and source enums. Defaults page 1, limit 20 (max 100); order createdAt DESC,
            id DESC. URL holds invoiceId, status, source, page, limit; any filter change resets
            page to 1. A Payment carries no invoice reference or client name (section 8);
            rows use invoiceId only for the "Buka invoice" link.
AKSI    : Filters: "Status" (Semua status / Terdeteksi / Tercatat), "Sumber" (Semua sumber /
            QRIS uji coba / Transfer manual), and a context filter "Untuk invoice ini" when
            invoiceId arrives in the URL; "Terapkan" and "Hapus filter" update the URL.
          Row "Buka invoice" -> PG-WS-6 for invoiceId; empty-state CTA "Buka invoice" -> PG-WS-5.
          Numbered pagination via meta.totalPages.
PRIORITAS : fokus="Daftar pembayaran" (nominal, status, sumber, tanggal bayar, tautan invoice);
          sekunder=filter bar, context-filter notice; tersier=bank reference/recorded metadata,
          pagination.
STATE   : loading   -> skeleton rows and filter controls; keep filter positions.
          empty     -> no payments: "Belum ada pembayaran" + "Pembayaran yang terdeteksi atau
                       tercatat akan muncul di sini." + CTA "Buka invoice" (-> PG-WS-5);
                       filtered empty: "Tidak ada pembayaran yang cocok" + "Hapus filter",
                       keeping filters visible.
          error     -> list read: "Daftar pembayaran belum bisa dimuat" + "Coba lagi"; invalid
                       filter values (400 V): "Filter tidak valid." + "Hapus filter"; 429 wait copy.
          forbidden -> 401 goes to PG-AUTH-1 with safe returnTo; 403 shows "Anda tidak memiliki
                       akses ke data ini" + "Kembali ke dashboard"; no private rows remain.
          submitting -> n/a (no write on this page).
MOBILE  : Single column at 360 px: heading, filter controls stacked, payment rows stacked (status
          badge, amount, source, paid date, optional bank reference, "Buka invoice") and numbered
          pagination wrapping; 44 px controls, no horizontal scroll.
```

```text
HALAMAN : Audit                                     (PG-WS-10)
ROUTE   : /audit
ROLE    : FREELANCER of the signed-in workspace. Browse workspace audit events and open a
          related proposal; no write action.
FITUR   : F-AGENT-4
DATA    : GET /api/audit-events?proposalId=&page=&limit= -> paginated Audit[]: id, proposalId?,
            actorKind, actorUserId?, action, version?, outcome?, createdAt; when proposalId is
            given, each row may include revision {version, reason, facts[], dueOn?, recipientEmail?,
            emailSubject?, emailBody?} (immutable reviewed revision). proposalId is an optional
            owned UUID context filter. Defaults page 1, limit 20 (max 100); order createdAt DESC,
            id DESC. URL holds proposalId, page, limit.
AKSI    : Row "Buka proposal" -> PG-WS-8 when proposalId is present; rows without proposalId
            show no proposal link. A context filter from a proposal (proposalId in URL) is shown
            as "Untuk proposal ini" + "Hapus filter"; without it the full workspace history is
            shown. Empty-state CTA "Buka Dashboard" -> PG-WS-1. Numbered pagination via
            meta.totalPages. No edits or retries.
PRIORITAS : fokus="Daftar riwayat tindakan" (aksi, hasil, waktu); sekunder="Buka proposal"
          action, context-filter notice; tersier=actor/version metadata, pagination.
STATE   : loading   -> skeleton rows; context notice stays in place.
          empty     -> workspace history empty: "Belum ada riwayat tindakan." + CTA "Buka Dashboard"
                       (-> PG-WS-1, untuk menjalankan cek agent); filtered context empty: "Belum
                       ada riwayat untuk proposal ini." + "Hapus filter".
          error     -> list read: "Riwayat tindakan belum bisa dimuat" + "Coba lagi"; invalid
                       proposalId filter (400 V): "Filter tidak valid." + "Hapus filter"; 429 wait
                       copy.
          forbidden -> 401 goes to PG-AUTH-1 with safe returnTo; 403 shows "Anda tidak memiliki
                       akses ke data ini" + "Kembali ke dashboard"; no private rows remain.
          submitting -> n/a (no write on this page).
MOBILE  : Single column at 360 px: heading and description, context-filter notice, audit rows
          stacked (action, outcome badge, time, actor/version, "Buka proposal") and numbered
          pagination wrapping; 44 px targets, no horizontal scroll.
```

```text
HALAMAN : Invoice publik                           (PG-PUB-1)
ROUTE   : /invoices/[token]
ROLE    : PUBLIC or FREELANCER with valid document token, independent of sign-in. QR only for
          linked OPEN invoice when offered as available. Backend enforces token scope and state.
FITUR   : F-INV-2, F-PAY-1
DATA    : GET /api/public-invoices/:token -> reference, issuerName, clientName, amountIdr,
            currency, dueOn, status/statusLabel, paymentOptions (channel, testMode, available).
          POST /api/public-invoices/:token/prepare-qr (no body) -> channel, testMode, qrString
            presented as QR, expiresAt (WIB). No paging, filters or private fields.
AKSI    : "Tampilkan QRIS uji coba" -> prepare QR only while OPEN and available. Show
          "Mode uji coba. Tidak ada pembayaran sungguhan." next to instructions.
          "Perbarui status" -> fresh invoice read; clear obsolete QR when no longer eligible.
          No login, workspace links, manual transfer entry or public simulation action.
PRIORITAS : fokus=Header dokumen (status, nominal, jatuh tempo); sekunder="Petunjuk pembayaran"
          (QRIS uji coba) and "Perbarui status"; tersier=reference, penerbit/client identity rows,
          sandbox note.
STATE   : loading   -> skeleton for reference/status, amount/due date, and issuer/client;
                       inline spinner in QR area while preparing.
          empty     -> n/a for a valid invoice (single record); OPEN without available instructions
                       shows "Petunjuk pembayaran belum tersedia" + "Perbarui status".
          error     -> identical 404 for malformed/unknown token: "Tautan invoice tidak ditemukan"
                       + "Minta tautan terbaru kepada penerbit invoice"; no leaked details.
                       Network/5xx on read: "Invoice belum bisa dimuat" + retry.
                       QR 503/network: hide QR, offer status refresh; 400 invalid state: reread invoice.
                       429: wait message; no auto retries. No editable fields; no field errors.
          forbidden -> n/a as a separate view: invalid/unknown document credential uses the same 404.
          OPEN      -> "Belum dibayar"; show test QR only while usable. At local expiry hide old QR
                       and refresh status/availability; expiry alone cannot authorize a replacement.
          PAYMENT_REVIEW -> "Pembayaran terdeteksi, sedang ditinjau"; no QR, instructions or pay action.
          PAID      -> "Lunas"; no QR, instructions or pay action.
MOBILE  : Single document column, status above amount and due date, issuer/client then payment area.
          Keep QR and refresh control within 360 px; same reading order at wider widths.
```

```text
HALAMAN : Keamanan akun                             (PG-WS-11)
ROUTE   : /settings/security
ROLE    : FREELANCER of the signed-in workspace. Shows only the current account and its own
          session actions; no email, role or workspace switching.
FITUR   : F-AUTH-1
DATA    : GET /api/auth/me -> id, email, role, emailVerifiedAt, createdAt; show email and role
            as read-only account identity.
          POST /api/auth/change-password {currentPassword, newPassword} -> accessToken.
            currentPassword is required string, max 128; newPassword is required string,
            min 8, max 128. The same-origin BFF consumes accessToken, strips it from the
            browser response, replaces tagihin_session and keeps this page on the replacement
            session. Nest invalidates prior sessions on success. Never expose the token.
          POST /api/auth/logout-all (no body) -> successful envelope data: null; backend revokes
            all sessions including this one. Only confirmed backend success allows the BFF to
            clear tagihin_session and send the browser to PG-AUTH-1.
          POST /api/auth/logout -> local-only cookie clear (BFF route, no Nest call). The
            workspace shell also exposes "Keluar dari perangkat ini".
AKSI    : "Simpan kata sandi" -> validate required/max currentPassword and required/min 8/max 128
            newPassword, then POST /api/auth/change-password. Keep the consequence beside the
            action: "Mengganti kata sandi mengakhiri sesi lama di perangkat lain." On confirmed
            success, clear both password inputs and show "Kata sandi diperbarui. Sesi lama
            tidak berlaku lagi."
          "Keluar dari semua perangkat" -> show the consequence immediately beside the action:
            "Semua sesi, termasuk perangkat ini, akan berakhir." Open a confirmation dialog named
            by the action; confirm only once, then POST /api/auth/logout-all. On confirmed success,
            show "Semua sesi telah berakhir", clear the local cookie and go to /login. Never
            claim revocation before that confirmation.
          "Keluar dari perangkat ini" -> separate action, consequence "Hanya mengakhiri sesi di
            perangkat ini." POST /api/auth/logout, then go to /login. This action does not end
            other sessions.
PRIORITAS : fokus="Ganti kata sandi" form; sekunder="Akun" identity summary and "Keluar dari
          semua perangkat" block; tersier="Keluar dari perangkat ini" block and helper/consequence
          text.
STATE   : loading   -> skeletons for account summary, password fields and session actions;
                       no action while loading.
          empty     -> n/a for the single signed-in account; absence of the account is a read error.
          error     -> failed account read: "Data belum bisa dimuat. Coba lagi." with retry.
                       Password validation 400 attaches to currentPassword/newPassword; local
                       required/length errors appear under the matching field with aria-invalid
                       and aria-describedby, focusing the first invalid field. Preserve the
                       account identity and usable non-secret input; mask both password fields.
                       Expected 400 "Incorrect current password" attaches only to currentPassword:
                       "Kata sandi saat ini tidak sesuai." Separate from validation arrays.
                       Network/5xx/protocol on password change: "Hasil tindakan belum bisa
                       dipastikan. Periksa status terbaru."; reread before offering another
                       attempt and do not auto-retry.
          forbidden -> 401 during either action or the page read goes to PG-AUTH-1 with safe
                       returnTo=/settings/security and expired-session cleanup; never replay the
                       failed write. 403 shows "Anda tidak memiliki akses ke data ini." with
                       "Kembali ke dashboard" and no private content.
          logout-all -> network/5xx/protocol or unknown outcome: "Belum bisa memastikan semua
                       sesi berakhir." next to the action; stay on the page, keep other content,
                       do not clear the cookie or claim revocation, and offer "Keluar dari
                       perangkat ini" separately. 429: "Terlalu banyak percobaan. Coba lagi
                       nanti." with no automatic retry.
          submitting -> one in-flight account action; disable repeat submit and conflicting
                       account actions, announce progress with accessible status text, keep
                       control widths stable, and show inline outcome without stealing focus.
          success   -> password change stays on the page with the success message and new
                       cookie; logout-all and local exit leave for /login only after their own
                       confirmed outcome.
MOBILE  : One column: account identity, password form with consequence and feedback, then
          global sign-out (with adjacent consequence) and local sign-out as a separate block.
          Controls stack at 360 px and remain at least 44 px high. At tablet/laptop/wide widths,
          keep the same reading order in the centered workspace content width; no sidebar
          inside the page and no horizontal overflow.
```

## 4. Wireframes [D]

Small-screen layouts first; each box represents content placement only. Focus comes first, secondary blocks next, tertiary chrome last.

**Workspace shell note (r3, 2027-01-02):** in every workspace wireframe below, the top row `Tagihin | ["Menu"]` is schematic for the shared workspace top bar: a 44 px sidebar trigger + `BreadcrumbApp` (current item only below tablet) on the left and the account avatar on the right (DESIGN §7). Content placement, states and flows below are unchanged.

**PG-WS-1 — dashboard**

```text
+----------------------------------+
| Tagihin | ["Menu"]               |
| <workspace>  "Dashboard"         |
| ["Jalankan cek agent"]            |
| <check result and trace>         |
|----------------------------------|
| "Tercatat"                 <Rp> |
| "Menunggu tinjauan pembayaran"   |
|                            <Rp> |
| "Belum dibayar"            <Rp> |
| "Siap ditagih"             <Rp> |
| "Belum siap ditagih"       <Rp> |
|----------------------------------|
| "Antrean tindakan"  ["Jenis"]   |
| <kind/title, amount, date>       |
| ["Buka"]             <pages>    |
|----------------------------------|
| "Proposal menunggu"              |
| <type, version, reason, due date>|
| ["Lihat semua proposal"]         |
+----------------------------------+
```

**PG-AUTH-1 — sign in**

```text
+----------------------------------+
| Tagihin                          |
| "Masuk ke Tagihin"               |
| <short description>              |
| "Email"                          |
| [ nama@studio.id               ] |
| "Kata sandi"                     |
| [ ....................         ] |
| <field error / session notice>   |
| ["Masuk"]                        |
| <neutral sign-in error>          |
+----------------------------------+
```

**PG-WS-2 — clients**

```text
+----------------------------------+
| Tagihin | ["Menu"]               |
| <workspace>  "Clients"           |
| ["Tambah client"]                |
|----------------------------------|
| "Tambah client"   (if opened)    |
| "Nama"  [.....................]  |
| "Email" [.....................]  |
| <field errors>                   |
| ["Simpan client"]                |
|----------------------------------|
| "Cari nama atau email" [......]  |
| "Daftar client"                  |
| <Nama>          <Dibuat>         |
| <email>                          |
| <...>                            |
| <pages>                          |
+----------------------------------+
```

**PG-WS-3 — projects**

```text
+----------------------------------+
| <workspace>  "Projects"          |
| ["Tambah project"]               |
|----------------------------------|
| "Tambah project"  (if opened)    |
| "Client" [pilih client    v]     |
| "Judul project" [............]   |
| "Termin 1"                       |
|  "Termin" [.............]        |
|  "Nominal" [............]        |
|  "Pemicu" [Tanggal v]            |
|  "Tanggal siap" [..........]     |
|  "Jatuh tempo invoice" (opsional)|
| ["Hapus termin"]                 |
| ["Tambah termin"]                |
| ["Simpan project"]               |
|----------------------------------|
| Filter "Client" [semua   v]      |
| [Terapkan] ["Hapus filter"]      |
| "Daftar project"                 |
| <Judul>  <client>  <Dibuat>      |
| <...>                            |
| <pages>                          |
+----------------------------------+
```

For `Pemicu = Progres`, "Tanggal siap" is replaced by "Syarat progres" (text area).

**PG-WS-4 — project and milestones**

```text
+----------------------------------+
| ["Kembali ke projects"]          |
| <project title>                  |
| <client>  <Dibuat>               |
|----------------------------------|
| "Milestones"                     |
| <label>  <nominal>  <status>     |
| <trigger: date / progress>       |
| <condition or ready date>        |
| <agreed due date if any>         |
| ["Konfirmasi progres"] or        |
| "Jatuh tempo invoice" [......]   |
| ["Terbitkan invoice"] or         |
| ["Buka invoice"]                 |
|----------------------------------|
| <inline confirm / outcome / error>|
| <...>                            |
+----------------------------------+
```

**PG-WS-5 — invoices**

```text
+----------------------------------+
| <workspace>  "Invoices"          |
| ["Buat invoice"]                 |
|----------------------------------|
| "Buat invoice"  (if opened)      |
| "Client" [pilih client    v]     |
| "Nominal" [................]     |
| "Jatuh tempo" [............]     |
| ["Simpan invoice"]               |
|----------------------------------|
| Filter "Client" [semua    v]     |
| "Status" [semua status    v]     |
| "Jatuh tempo dari" [....]        |
| "Jatuh tempo sampai" [....]      |
| [Terapkan] ["Hapus filter"]      |
|----------------------------------|
| "Daftar invoice"                 |
| <reference>  <status badge>      |
| <client>  <due date>  <amount>   |
| ["Buka invoice"]                 |
| <pages>                          |
+----------------------------------+
```

**PG-WS-6 — private invoice and payments**

```text
+----------------------------------+
| ["Semua invoice"]                |
| <reference>        <status>      |
| <amount>  "Jatuh tempo" <date>   |
| "Client" <client>                |
| <state-specific primary action:  |
|  "Tinjau pembayaran" /           |
|  "Jalankan cek agent" /          |
|  "Catat transfer manual">        |
|----------------------------------|
| "Link publik"                    |
| <shareUrl wrapped>               |
| ["Salin link publik"]            |
|----------------------------------|
| "Pembayaran"                     |
| <source> <status> <amount>       |
| <paidAt> <bankRef?>              |
| <"Belum ada pembayaran">         |
| <pages>                          |
|----------------------------------|
| OPEN only:                       |
| "Janji pembayaran client"        |
| "Tanggal janji" [.........]      |
| "Catatan" [...............]      |
| ["Simpan janji pembayaran"]      |
| "Catat transfer manual"          |
| "Nominal transfer" [amount]      |
| "Tanggal dan waktu transfer (WIB)"|
| [.......................]        |
| "Referensi bank" [........]      |
| ["Catat transfer"]               |
|----------------------------------|
| Reconciliation (if present)      |
| "Perlu rekonsiliasi" <date>      |
| <safe reason> + note             |
+----------------------------------+
```

For `PAYMENT_REVIEW`, the settlement action (link "Tinjau pembayaran" or "Jalankan cek agent") replaces the OPEN forms; for `PAID`, no forms or settlement action remain.

**PG-WS-7 — proposals**

```text
+----------------------------------+
| <workspace>  "Proposals"         |
| <description>                    |
|----------------------------------|
| "Status" [semua status     v]    |
| "Jenis"  [semua jenis      v]    |
| [Terapkan] ["Hapus filter"]      |
| <context notice: "Untuk invoice  |
|  ini"  ["Hapus filter"]>         |
|----------------------------------|
| "Daftar proposal"                |
| <type> <status>  <version>       |
| <reason wrapped>                 |
| <due date / created>             |
| ["Tinjau"]                       |
| <pages>                          |
+----------------------------------+
```

**PG-WS-8 — proposal review**

```text
+----------------------------------+
| ["Semua proposal"]               |
| "Tinjau proposal" <version>      |
| <type, status>                   |
| "Alasan"     <reason>             |
| "Bukti"      <facts>              |
|----------------------------------|
| <effect, due date if applicable> |
| <recipient, subject, email text> |
| <reviewed link placement>        |
| ["Simpan revisi"]  (if editable) |
| ["Setujui …"] ["Lewati proposal"]|
| <outcome / "Buka invoice">       |
|----------------------------------|
| "Riwayat" <actor, time, outcome> |
| <reviewed revision>     <pages> |
+----------------------------------+
```

**PG-WS-9 — payments**

```text
+----------------------------------+
| <workspace>  "Payments"          |
|----------------------------------|
| "Status" [semua status     v]    |
| "Sumber" [semua sumber     v]    |
| <context "Untuk invoice ini">    |
| [Terapkan] ["Hapus filter"]      |
|----------------------------------|
| "Daftar pembayaran"              |
| <status>  <amount>               |
| <source>  <paidAt>               |
| <bankRef?>                       |
| ["Buka invoice"]                 |
| <pages>                          |
+----------------------------------+
```

**PG-WS-10 — audit**

```text
+----------------------------------+
| <workspace>  "Audit"             |
|----------------------------------|
| <context: "Untuk proposal ini"   |
|  ["Hapus filter"]>               |
| "Riwayat tindakan"               |
| <action>  <outcome badging>      |
| <time>  <actor>  <version?>      |
| ["Buka proposal"]                |
| <pages>                          |
+----------------------------------+
```

**PG-PUB-1 — public invoice (OPEN example)**

```text
+----------------------------------+
| "Invoice" <reference>            |
| "Belum dibayar"                  |
| <amount>                         |
| "Jatuh tempo" <date>             |
| "Penerbit" <issuer>              |
| "Klien" <client>                 |
|----------------------------------|
| ["Tampilkan QRIS uji coba"]      |
| <sandbox label, QR, expiry>      |
| ["Perbarui status"]              |
+----------------------------------+
```

For `PAYMENT_REVIEW` and `PAID`, the payment block is absent; the status remains in the document header. Status refresh is a read only.

**PG-WS-11 — session and password**

```text
+----------------------------------+
| Tagihin | ["Menu"]               |
| <workspace>  "Keamanan akun"     |
|----------------------------------|
| "Akun"                           |
| <email>                          |
| "Peran" <Freelancer>             |
|----------------------------------|
| "Ganti kata sandi"               |
| "Kata sandi saat ini" [......]   |
| "Kata sandi baru" [......]       |
| <field helper / error>           |
| "Mengganti kata sandi mengakhiri |
|  sesi lama di perangkat lain."   |
| ["Simpan kata sandi"]            |
| <success / error>                |
|----------------------------------|
| "Keluar dari semua perangkat"    |
| "Semua sesi, termasuk perangkat  |
|  ini, akan berakhir."            |
| ["Keluar dari semua perangkat"]  |
| <uncertain error; local exit     |
|  remains available separately>   |
|----------------------------------|
| "Keluar dari perangkat ini"      |
| "Hanya mengakhiri sesi di        |
|  perangkat ini."                 |
| ["Keluar dari perangkat ini"]    |
| <local exit error>               |
+----------------------------------+
```

Logout-all confirmation dialog: title "Keluar dari semua perangkat?", consequence "Semua sesi, termasuk perangkat ini, akan berakhir. Kamu perlu masuk lagi.", actions "Batal" and "Keluar dari semua perangkat". Move focus into the dialog, trap it while open, close on Escape and return focus to the opener. On failure or uncertainty the dialog closes and the page shows "Belum bisa memastikan semua sesi berakhir." next to the logout-all action, with local exit separate.

## 5. Page backlog

**No in-scope PG is in the backlog.** The `standard` tier specs all 13 in-scope PGs: 5 `lab` core PGs and 8 `pattern` non-core PGs.

Deferred or excluded pages (no P0 screen; listed for traceability):

| Item | P1 / excluded | Reason |
|---|---|---|
| Public offer and acceptance (`F-OFFER-1`) | Deferred P1 | Backend offer routes are P1 and must not gate the P0 demo. |
| Project costs and cost summary (`F-COST-1`) | Deferred P1 | P1 routes; no P0 screen. |
| Scheduled agent check setup (`F-AGENT-5`) | Deferred P1 / backend-only | P1 scheduler is an internal trigger; P0 observes proposals in PG-WS-7 and runs checks from PG-WS-1/6. |
| Sign-up, OTP, forgot/reset password, Google sign-in, email verification | Excluded | Not in the backend contract; accounts are provisioned (BR-1). |
| Onboarding, workspace switcher, team/admin, profile page | Excluded | One provisioned workspace per owner; no alternate role or switcher (BR-2). |
| Dedicated create routes for clients, projects, invoices, proposals or audit | Excluded | Creation lives inline on PG-WS-2/3/5; the others are read-only lists. |
| Standalone reconciliation resolution screen | Excluded | No owner-side resolution action exists in P0 (BR-9); reconciliation is a notice on PG-WS-6. |

## 6. Shared UI patterns

| Pattern | Use |
|---|---|
| URL-backed numbered lists | Queue on PG-WS-1; audit history on PG-WS-8; collections on PG-WS-2/3/5/6/7/9/10. Use `page`, `limit` and only declared API filters. Defaults 1/20 (max 100), except the fixed preview on PG-WS-1. Use `meta.totalPages`; reset page on filter changes and preserve list context on back/reload. Use API sort, no invented sort parameter. |
| Status labels with contextual meaning | PG-WS-1/4/5/6/7/8/9/10 and PG-PUB-1. Keep "Terdeteksi" distinct from "Tercatat", and email acceptance distinct from delivery. Public status stays customer-facing and contains no evidence. |
| Empty, retry, and access blocks | PG-WS-1/2/3/4/5/6/7/8/9/10/11 and PG-PUB-1. Preserve successful independent content where possible; keep 403 private and invalid-link 404 public copy separate. |
| Confirm material actions and show the result | PG-WS-4/6/8/11: name the action and consequence, prevent duplicate submits while waiting, report the known persisted outcome and distinguish uncertainty. |
| Field validation | PG-AUTH-1, PG-WS-2/3/4/5/6/8/11: map named errors to fields, preserve non-secret valid input where usable, report stale or invalid business state at the action. |
| Indonesian financial formatting | PG-WS-1/3/4/5/6/8/9 and PG-PUB-1: `id-ID`, whole Rupiah, WIB, date-only due dates separate from instants. An absent value is not zero. |
| Safe session and account actions | PG-AUTH-1 and PG-WS-11: one neutral sign-in error for unknown account, wrong password, and disabled account; safe `returnTo`; sign-out-all and local sign-out are separate actions with their own consequences. |
| Read-only reconciliation notice | PG-WS-6 and PG-WS-1 queue row: show "Perlu rekonsiliasi" with the safe reason and date; never expose provider fields or offer a resolution action. |
| Sandbox payment instructions | PG-PUB-1: label test mode, prepare QR only while OPEN and available, clear obsolete instructions, never claim payment from QR display or scan. |
| Public document shell without workspace chrome | PG-PUB-1: no login, sidebar, workspace links, or private identifiers; same 404 for an invalid or unknown token. |

## 7. Traceability

Paths in this table are relative to `/api`. Shared workspace shell reads are attributed to F-AUTH-1.

| F-ID | Page IDs | Endpoints or system trigger |
|---|---|---|
| F-AUTH-1 | PG-AUTH-1, PG-WS-1–11 (shared shell), PG-WS-11 (account actions) | `POST /auth/login`, `GET /auth/me`, `GET /workspaces/current`, `POST /auth/change-password`, `POST /auth/logout-all`; local sign-out has no NestJS endpoint |
| F-WORK-1 | PG-WS-2/3/5 | `GET /clients`, `POST /clients` |
| F-WORK-2 | PG-WS-3/4/6 | `GET /projects`, `GET /projects/:projectId`, `POST /clients/:clientId/projects`, `POST /milestones/:milestoneId/confirm-progress`, `POST /invoices/:invoiceId/payment-promises` |
| F-INV-1 | PG-WS-4/5/6 | `GET /invoices`, `POST /invoices`, `GET /invoices/:invoiceId`, `POST /milestones/:milestoneId/issue-invoice` |
| F-INV-2 | PG-WS-6 (share), PG-PUB-1 | `GET /invoices/:invoiceId` (`shareUrl`), `GET /public-invoices/:token`, `POST /public-invoices/:token/prepare-qr` |
| F-PAY-1 | PG-PUB-1, PG-WS-6/9; PG-WS-1 reflects payment/reconciliation | `POST /public-invoices/:token/prepare-qr`, `GET /public-invoices/:token`, `GET /payments`, `GET /invoices/:invoiceId`, `GET /income-summaries/current`, `GET /action-queues/current/items`; `POST /webhooks/xendit` is provider-only |
| F-PAY-2 | PG-WS-6/9 | `POST /invoices/:invoiceId/record-transfer`, `GET /payments` |
| F-AGENT-1 | PG-WS-1/6/7 | `POST /agent-checks`, `GET /proposals` |
| F-AGENT-2 | PG-WS-7/8 | `GET /proposals`, `GET /proposals/:proposalId`, `POST /proposals/:proposalId/revise`, `POST /proposals/:proposalId/approve`, `POST /proposals/:proposalId/skip` |
| F-AGENT-3 | PG-WS-6/7/8/9 | `GET /proposals`, `GET /proposals/:proposalId`, `POST /proposals/:proposalId/approve`, `POST /proposals/:proposalId/skip`, `GET /payments` |
| F-AGENT-4 | PG-WS-8/10 | `GET /audit-events` (filtered by `proposalId` for immutable review history) |
| F-SUM-1 | PG-WS-1 | `GET /income-summaries/current`, `GET /action-queues/current/items` |
| F-OFFER-1 | Deferred P1; no P0 screen | `GET/POST /offers`, `POST /offers/:offerId/supersede`, `GET /public-offers/:token`, `POST /public-offers/:token/accept` |
| F-COST-1 | Deferred P1; no P0 screen | `GET/POST /projects/:projectId/costs`, `GET /projects/:projectId/cost-summary`, `POST /project-costs/:costId/mark-paid` |
| F-AGENT-5 | Deferred P1; observable in PG-WS-7 | Internal scheduled evaluation; `GET /proposals` for observation |

Every P0 page has a feature ID and every P0 feature maps to at least one page, except the explicitly deferred P1 features. Callback ingestion, QR reconciliation workers and email handoff have no screens; owners see the scoped payment, queue and audit results.

## 8. Gaps in API

| Screen | Gap or contract limit | P0 UX handling |
|---|---|---|
| PG-WS-8 | Proposal has `milestoneId` but no `projectId` for direct project navigation; no milestone detail lookup is declared. A fact summary may identify the milestone but does not guarantee a project target. | Show facts as text. Link to a project only where the caller already knows the owned project target; do not infer a route from the milestone ID. |
| PG-WS-8 | `canApprove` is a boolean; no general machine-readable approval blocker reason. | Explain a missing issuance due date when evident from the proposal; otherwise use a neutral unavailable/reload message. |
| PG-WS-8, PG-WS-10 | Audit has IDs, actor kind and approval time, not display names for arbitrary actors. | Show actor kind/time and "Anda" only when the ID matches the signed-in profile. Do not invent an identity lookup. |
| PG-WS-6 | Creation returns the saved payment promise, but no read/list route or invoice projection returns the latest promise on revisit. | Confirm the successful submission without claiming the note will remain visible after reload; do not infer a due-date change. |
| PG-WS-6 | Invoice detail exposes `milestoneId` but no `projectId` or project title. | Do not show a project link from a milestone invoice; show only invoice facts. |
| PG-WS-9 | Payment rows expose `invoiceId` but no invoice reference, client name, or amount description. | Rows link to PG-WS-6 by `invoiceId` and show only payment facts; no fabricated invoice label. |
| PG-WS-3, PG-WS-5, PG-WS-6, PG-WS-4 | List and invoice projections carry `clientId` but no client display name; the milestone row has no client field. | Resolve names through `GET /api/clients` (owned pages, limit 100); omit the name when the client is not returned, never show a raw ID as a name. |
| PG-PUB-1 | `paymentOptions` exposes availability, but no public reason for an unavailable option, authoritative replacement timeline, or push/status stream. | Show generic unavailability, use refresh for persisted status, and let the existing prepare endpoint decide whether instructions may be returned. |

### Open questions

- Before the sandbox demo, verify QR action/expiry/amount range and callback behavior in the Xendit test account. If callback coverage is unavailable, use the agreed labeled, isolated fixture outside the public UI.
- Before deployment, confirm the customer-link origin and trusted ingress for BFF and direct provider callbacks. These are deployment decisions, not blockers for UX review.

### Assumptions

- All 13 in-scope PGs are specced (`standard` tier); creation of clients, projects, one-off invoices and payment records lives inline on its page without separate create routes.
- Existing linked workspace paths are retained; `/settings/security` is the UI home for account security actions. The existing implementation is baseline evidence, not a claim that every UX state is implemented.
- Review history lives on the proposal page, and the standalone audit list is PG-WS-10. Client, project and invoice lists resolve client names through the owned clients endpoint rather than deriving them from IDs.
- Mobile-first at 360 px; prioritize laptop for the freelancer demo and phone for invoice recipients. Persisted status is authoritative on reload, including after a sandbox callback or settlement approval.
