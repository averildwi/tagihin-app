# Tagihin — P0 UX

**Status: Ready for review.** Pilot source: [FE_BRIEF.md](FE_BRIEF.md) and the backend PRD/API, including the Review Proposal addendum at `325c75c`. The owner confirmed the PRD is ready for the pilot despite its stale Draft label. Routes below describe the target UX.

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

- `v` allow, `o` conditional, `x` deny. Sign-in submission is public for either column; authenticated workspace reads happen on entering the workspace. `PG-PUB-1` requires a valid token for exactly that invoice regardless of session. QR preparation additionally requires `OPEN` and available sandbox instructions. Invalid or unknown tokens share one 404 view with no private details or login redirect.
- All `PG-WS-*` reads, referenced records, and writes require the signed-in owner's workspace. There is no per-resource role or workspace switcher. The backend enforces ownership and action eligibility. An unauthenticated or expired session goes to `/login` with the original safe workspace path and query as `returnTo`; after sign-in, reopen it, otherwise land on `/`. An external or unrecognized destination falls back to `/`; a valid workspace route still must pass ownership checks. A private 403 shows a forbidden view on the requested route with “Kembali ke dashboard”; a missing record shows a distinct 404. If the current workspace is missing, show “Workspace belum tersedia” and an exit action; there is no onboarding or switcher.
- Agent and Xendit are system actors with no UI role or matrix column. Customer links open the public page even when the viewer also has a freelancer session; no workspace information or private navigation appears there.

## 2. User flows per role [B]

The paths below name **NestJS API endpoints**. Browser navigation, local edits, and local sign-out have no NestJS call. For any private entry or hard refresh, resolve the session/workspace with `GET /api/auth/me` and `GET /api/workspaces/current`; for any public entry or hard refresh, use only the linked invoice read. On private 401, resume the **page** after login, never replay a pending write.

```text
UF-FREELANCER-1  Sign in, change password, and sign out
PG-AUTH-1  Open /login, or arrive from a private deep link (no API on entry)
  -> PG-AUTH-1  Submit provisioned email/password [POST /api/auth/login]
  -> PG-WS-1 or requested PG-WS-*  [GET /api/auth/me, GET /api/workspaces/current,
                                   then target page reads from this map]
  -> PG-WS-11  Change password [POST /api/auth/change-password]
       -> PG-WS-11  Continue with the replacement session; old sessions invalid
                     [GET /api/auth/me on next session check]
  -> PG-WS-*   "Keluar dari perangkat ini" (end local session; no NestJS endpoint)
       -> PG-AUTH-1 [no API on entry]
  OR PG-WS-11  "Keluar dari semua perangkat" [POST /api/auth/logout-all]
       -> PG-AUTH-1 after confirmed revocation and local sign-out [no API on entry]
```

Sign-in 401 for invalid credentials and disabled-account 403 use the same copy: “Tidak bisa masuk. Periksa email dan kata sandi.” Missing/malformed fields get validation on the form, without account hints. Wrong current password (400) attaches to that field. A 401 during password change or logout-all returns to sign-in; a failed or unknown logout-all result must not claim all sessions ended. Offer local sign-out separately. No sign-up, OTP, forgot/reset, Google login, or refresh flow is enabled.

```text
UF-FREELANCER-2  Track income and run an agent check
PG-WS-1  Open / or refresh [GET /api/income-summaries/current,
          GET /api/action-queues/current/items, GET /api/proposals?status=PENDING&limit=5]
  -> PG-WS-1  Filter/page queue [GET /api/action-queues/current/items]
  -> PG-WS-1  "Jalankan cek agent" [POST /api/agent-checks {}]
       -> PG-WS-1  See counts and observed trace; reread the three data blocks above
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

Empty queue and empty preview are independent and leave the check action available. For a confirmed agent-unavailable 503, show “Cek agent belum bisa dijalankan”. If the response is lost or the outcome is otherwise unknown, show “Hasil cek agent belum bisa dipastikan. Periksa proposal dan antrean terbaru.” Refresh those reads before suggesting another check. Manual invoice and transfer paths stay available. A check proposes actions; it does not send anything.

```text
UF-FREELANCER-3  Set up a client and reach an invoice that can be shared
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

Confirming progress does not issue or send. Manual issuance does not send email. Missing or conflicting due date is shown in context; a milestone already billed (409) leads to the refreshed project and its existing invoice. If one-off creation times out, inspect the invoice list before attempting a new creation. With no clients, link to add a client; with no eligible milestone, show its unmet trigger or existing invoice.

```text
UF-FREELANCER-4  Review an agent recommendation or settle detected payment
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

An issuance missing a required due date cannot be approved; fill the date, save the revision and review it first. A stale version or changed facts (400, not 409) require a fresh read and explicit re-review. On approval timeout, reload current proposal/history; do not offer resend or assume failure. Skipping settlement leaves payment detected, and keeps collection suppressed. If no pending settlement proposal remains, `PG-WS-6` offers a workspace re-check (`POST /api/agent-checks {}`), including for one-off invoices; read the pending settlement list again.

```text
UF-FREELANCER-5  Record a checked transfer, note a promise, or inspect reconciliation
PG-WS-5 / PG-WS-9 / PG-WS-1  Find the owned invoice
  [GET /api/invoices OR GET /api/payments OR GET /api/action-queues/current/items]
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

For transfer errors, map amount/time/reference validation to fields. On invalid invoice state or unknown transfer outcome, reread invoice/payment history before allowing another attempt. No transfer entry on `PAYMENT_REVIEW` or `PAID`. Reconciliation has no owner-side resolution action in P0 and does not change totals. A promise suppresses reminders through the promised date in WIB but never verifies a payment. Empty payment history is not an error and gives no paid indicator.

```text
UF-FREELANCER-6  Inspect what the agent proposed and what happened
PG-WS-10  Open audit history [GET /api/audit-events]
  -> PG-WS-8  Open related proposal when present
              [GET /api/proposals/:proposalId, GET /api/audit-events?proposalId=:proposalId]
       -> PG-WS-8  Compare immutable reviewed revision, actor, and outcome
                     [same filtered audit endpoint on page change]
```

Empty history: “Belum ada riwayat tindakan.” For email, distinguish provider acceptance, rejection and unknown outcome; acceptance is not proof of inbox delivery.

```text
UF-PUBLIC-1  Open an invoice and view sandbox payment instructions
PG-PUB-1  Open shared URL or reload [GET /api/public-invoices/:token]
  -> OPEN + available: PG-PUB-1 "Tampilkan QRIS uji coba"
                        [POST /api/public-invoices/:token/prepare-qr, no body]
       -> PG-PUB-1  Scan in test flow (external; no browser call to /api/webhooks/xendit)
       -> PG-PUB-1  "Perbarui status" or reload [GET /api/public-invoices/:token]
  -> PAYMENT_REVIEW: PG-PUB-1 "Pembayaran terdeteksi, sedang ditinjau"; no payment actions
  -> PAID: PG-PUB-1 "Lunas"; no payment actions
```

Malformed/unknown token → identical “Tautan invoice tidak ditemukan” (404). A QR 400 state change triggers a fresh invoice read and removes old instructions; expiry removes the old QR and requires a fresh read for availability. On QR 503 or uncertain network result, hide instructions and offer a status read; do not present a replacement QR unless the backend returns usable instructions. No realtime or claim that displaying or scanning a QR confirms payment.

**Common failure branches for the flows above:** Validation 400 → inline on named fields when provided, otherwise next to the action; never turn stale/invalid state into a field error. Private 401 → sign back in as in flow 1; private 403 → “Anda tidak memiliki akses ke data ini”; private 404 → “Data tidak ditemukan” with a back link. Where the API returns 409, reread the affected record before offering any action. For 429, keep context, stop repeated attempts, and show “Terlalu banyak percobaan. Coba lagi nanti.” For network/5xx, retry reads; after an ambiguous write, check persisted state before suggesting another action. Empty paginated results keep active filters visible and offer “Hapus filter” when applicable. Invalid public token is always the scoped 404; public invoice use never depends on workspace auth.

**Demo path across the flows:** Run an agent check, open “Lihat saran agent”, then open the blocked milestone advisory to read the reason and facts. A separate invoice has a pending reminder. Confirm milestone progress, run another check, then review and approve the milestone invoice and its email. Verify one message in the dummy inbox. On the separate invoice, use a verified sandbox payment to show that the pending reminder is cancelled and the public QR disappears on refresh. Approve settlement and return to the dashboard to see the amount move from detected to recorded.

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
            reconciliationStatus?; target IDs only for navigation. URL page/limit/kind;
            page 1, limit 20 default (max 100); sort is server order: reconciliation,
            payment review, proposal review, milestone billing, then date/stable ID.
            Numbered pagination via meta.totalPages; changing kind resets page to 1.
          GET /api/proposals?status=PENDING&page=1&limit=5 -> type, version, reason,
            dueOn?; id for link. Fixed preview, newest first (createdAt DESC, id DESC).
          POST /api/agent-checks {} -> proposalCount, discardedStaleCount; trace tool,
            durationMs, outcome, recordCount. Tool metadata only, not raw inputs/records.
AKSI    : "Jalankan cek agent" -> evaluate workspace, show result and refresh three blocks.
          "Lihat saran agent" -> PG-WS-7 with status=ADVISORY; the preview remains PENDING only.
          REVIEW_PROPOSAL -> PG-WS-8; REVIEW_PAYMENT -> PG-WS-8 with pending settlement
          proposal when supplied, otherwise PG-WS-6; RECONCILE_PAYMENT -> PG-WS-6;
          BILL_MILESTONE -> PG-WS-4. "Lihat semua proposal" -> PG-WS-7.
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
          POST /api/proposals/:proposalId/revise -> {version, allowed edited fields}; use returned Proposal.
          POST /api/proposals/:proposalId/approve -> {version}; show outcome, updated status/version,
            and link to private invoice when invoiceId is returned.
          POST /api/proposals/:proposalId/skip -> {version}; use returned Proposal status/version.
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
          POST /api/auth/logout -> local-only cookie clear; no Nest call. The workspace shell
            also exposes "Keluar dari perangkat ini".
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

Small-screen layouts first; each box represents content placement only.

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

**PG-WS-11 - session and password**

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

All listed private pages share the workspace session reads. Page-level details and wireframes are deferred until each page is built.

| Page ID | Route | Purpose | F-IDs | Endpoints |
|---|---|---|---|---|
| PG-AUTH-1 | `/login` | Sign in with provisioned credentials and return to intended private page. | F-AUTH-1 | `POST /api/auth/login` |
| PG-WS-2 | `/clients` | Search clients by name/email and add one. | F-WORK-1 | `GET /api/clients` (`search`), `POST /api/clients` |
| PG-WS-3 | `/projects` | List by client and set up project terms and milestones. | F-WORK-2 | `GET /api/projects` (`clientId`), `GET /api/clients`, `POST /api/clients/:clientId/projects` |
| PG-WS-4 | `/projects/[projectId]` | Show milestone triggers, confirm progress, manually issue a ready milestone invoice. | F-WORK-2, F-INV-1 | `GET /api/projects/:projectId`, `POST /api/milestones/:milestoneId/confirm-progress`, `POST /api/milestones/:milestoneId/issue-invoice` |
| PG-WS-5 | `/invoices` | Find invoices and add one-off invoices. | F-INV-1 | `GET /api/invoices` (`clientId`, `status`, `dueFrom`, `dueTo`), `GET /api/clients`, `POST /api/invoices` |
| PG-WS-6 | `/invoices/manage/[invoiceId]` | Share invoice, note a promise, record a checked transfer, inspect reconciliation or reopen settlement review. | F-WORK-2, F-INV-1, F-INV-2, F-PAY-1, F-PAY-2, F-AGENT-1, F-AGENT-3 | `GET /api/invoices/:invoiceId`, `POST /api/invoices/:invoiceId/payment-promises`, `POST /api/invoices/:invoiceId/record-transfer`, `GET /api/payments` (`invoiceId`), `GET /api/proposals` (`invoiceId`, `status`, `type`), `POST /api/agent-checks` |
| PG-WS-7 | `/proposals` | Browse owned proposals and open a review; the demo needs the `status=ADVISORY` entry and a link to the advisory detail. | F-AGENT-1, F-AGENT-2, F-AGENT-3 | `GET /api/proposals` (`status`, `type`, `invoiceId`, `milestoneId`) |
| PG-WS-9 | `/payments` | Inspect separate detected and recorded payments and open their invoices. | F-PAY-1, F-PAY-2, F-AGENT-3 | `GET /api/payments` (`invoiceId`, `status`, `source`) |
| PG-WS-10 | `/audit` | Browse audit events and open proposal-specific review history where relevant. | F-AGENT-4 | `GET /api/audit-events` (`proposalId` optional) |
| PG-WS-11 | `/settings/security` | Change password and sign out globally; local sign-out also available from workspace. | F-AUTH-1 | `GET /api/auth/me`, `POST /api/auth/change-password`, `POST /api/auth/logout-all`; no NestJS endpoint for local sign-out |

## 6. Shared UI patterns

| Pattern | Use |
|---|---|
| URL-backed numbered lists | Queue on PG-WS-1; audit history on PG-WS-8; collections on PG-WS-2/3/5/6/7/9/10. Use `page`, `limit` and only declared API filters. Defaults 1/20 (max 100), except fixed preview on PG-WS-1. Use `meta.totalPages`; reset page on filter changes and preserve list context on back/reload. Use API sort, no invented sort parameter. |
| Status labels with contextual meaning | PG-WS-1/4/5/6/7/8/9/10 and PG-PUB-1. Keep “Terdeteksi” distinct from “Tercatat”, and email acceptance distinct from delivery. Public status stays customer-facing and contains no evidence. |
| Empty, retry, and access blocks | PG-WS-1/2/3/4/5/6/7/8/9/10/11 and PG-PUB-1. Preserve successful independent content where possible; keep 403 private and invalid-link 404 public copy separate. |
| Confirm material actions and show the result | PG-WS-4/6/8/11: name the action and consequence, prevent duplicate submits while waiting, report the known persisted outcome and distinguish uncertainty. |
| Field validation | PG-AUTH-1, PG-WS-2/3/4/5/6/8/11: map named errors to fields, preserve non-secret valid input where usable, report stale or invalid business state at the action. |
| Indonesian financial formatting | PG-WS-1/4/5/6/8/9 and PG-PUB-1: `id-ID`, whole Rupiah, WIB, date-only due dates separate from instants. An absent value is not zero. |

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
| F-AGENT-5 | Deferred P1; scheduled trigger is backend-only, proposals observable in PG-WS-7 | Internal scheduled evaluation; `GET /proposals` for observation |

Every P0 page has a feature ID. Callback ingestion, QR reconciliation workers and email handoff have no screens; owners see the scoped payment, queue and audit results.

## 8. Gaps in API

| Screen | Gap or contract limit | P0 UX handling |
|---|---|---|
| PG-WS-8 | Proposal has `milestoneId` but no `projectId` for direct project navigation; no milestone detail lookup is declared. A fact summary may identify the milestone but does not guarantee a project target. | Show facts as text. Link to a project only where the caller already knows the owned project target; do not infer a route from the milestone ID. |
| PG-WS-8 | `canApprove` is a boolean; no general machine-readable approval blocker reason. | Explain a missing issuance due date when evident from the proposal; otherwise use a neutral unavailable/reload message. |
| PG-WS-8 | Audit has IDs, actor kind and approval time, not display names for arbitrary actors. | Show actor kind/time and “Anda” only when the ID matches the signed-in profile. Do not invent an identity lookup. |
| PG-WS-6 | Creation returns the saved payment promise, but no read/list route or invoice projection returns the latest promise on revisit. | Confirm the successful submission without claiming the note will remain visible after reload; do not infer a due-date change. |
| PG-PUB-1 | `paymentOptions` exposes availability, but no public reason for an unavailable option, authoritative replacement timeline, or push/status stream. | Show generic unavailability, use refresh for persisted status, and let the existing prepare endpoint decide whether instructions may be returned. |

### Open questions

- Before the sandbox demo, verify QR action/expiry/amount range and callback behavior in the Xendit test account. If callback coverage is unavailable, use the agreed labeled, isolated fixture outside the public UI.
- Before deployment, confirm the customer-link origin and trusted ingress for BFF and direct provider callbacks. These are deployment decisions, not blockers for UX review.

### Assumptions

- Existing linked workspace paths are retained; `/settings/security` is a proposed UI home for existing account actions. Existing code is baseline evidence, not a claim that all UX states are implemented.
- Review history lives on the proposal page while the standalone audit list remains in backlog. Client/project and invoice setup use their respective backlog pages without adding separate creation routes.
- Mobile-first at 360 px; prioritize laptop for freelancer demo and phone for invoice recipients. Persisted status is authoritative on reload, including after a sandbox callback or settlement approval.
