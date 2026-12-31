# PG-WS-6 Invoice privat dan pembayaran — 07 review report

- **PG:** PG-WS-6 Invoice privat (`/invoices/manage/[invoiceId]`), core `lab` page. **Branch:** `feat/screen-invoice-detail` (stacked on F1–F3 + S1 + brand r2 + S2; local only).
- **Reference:** approved lab `design/lab/03a/b-pages.html?p=invoice&state=open|review|review-none|paid` (`design/evidence/03a-b/invoice_*`), UX PG-WS-6 [C] (PRIORITAS: header invoice; secondary Link publik + Pembayaran; tertiary forms/status/reconciliation), DESIGN r2 (brand indigo `#4F46E5`, navy ink, canvas `#F8FAFC`, Plus Jakarta Sans + Geist Mono, invoice panel 952×159.8-style radius 20 shadow-panel, card radius 18 shadow-card).
- **Verification:** `node design/evidence/07/PG-WS-6/verify.mjs` → **71/71 checks PASS**, 0 failures, 0 console/page errors, **32 captures** at 360×640, 768×1024, 1024×768, 1280×800 plus every state.
- **Fixture:** shared synthetic fixture `design/evidence/07/PG-WS-1/fixture.mjs` on `:3998` extended with invoice scenarios (`invoice_open`, `invoice_promise_{400,429,500}`, `invoice_transfer_{conflict,500,429,network}`, `invoice_review`, `invoice_review_none`, `invoice_agent_{success,503,uncertain,429}`, `invoice_paid`, `invoice_paid_recon`, `invoice_paid_multi`, `invoice_payments_error`, `invoice_settlement_error`, `invoice_read_error`, `invoice_forbidden`, `invoice_notfound`, `readsDelayMs`). App built with `npm run build`, served by `next start -p 3002` with `NEST_API_URL=http://127.0.0.1:3998`, `APP_ORIGIN=http://127.0.0.1:3002`.
- **Rerun:** start the fixture, start the built app on `:3002` with those env values, run the verify command.

## Captures

| File | Content |
|---|---|
| `invoice_open_{1280x800,1024x768,768x1024,360x640}.png` | OPEN state at four viewports (360: panel 328×348 radius 18 pad 20, single-column order panel → payments → promise → transfer → status) |
| `state_copied_1280x800.png`, `state_copy_fallback_1280x800.png` | "Link publik disalin." (clipboard) and fallback selection + neutral note when clipboard unavailable |
| `state_promise_saved_1280x800.png`, `state_promise_validation_1280x800.png`, `state_promise_server_fields_1280x800.png` | Promise success note, local required/note-max errors, server 400 field issue mapping |
| `state_transfer_mismatch_1280x800.png` | Nominal mismatch inline error (plus invalid amount/time/reference checks in report) |
| `state_transfer_success_1280x800.png`, `state_transfer_success_360x640.png` | Refresh to PAID with recorded payment, notice "Transfer tercatat. Invoice lunas." kept after refresh, forms hidden |
| `state_transferConflict_*`, `state_transferUnknown_*`, `state_transferRateLimit_*` | "Invoice sudah berubah…", unknown-outcome copy, 429 wait copy (network variant verified without capture) |
| `state_review_1280x800.png`, `state_review_360x640.png`, `state_recheck_submitting_1280x800.png`, `state_review_after_check_1280x800.png` | PAYMENT_REVIEW with "Tinjau pembayaran" link, review-none "Jalankan cek agent" pending state, transition to settlement link after re-check |
| `state_agent503_*`, `state_agentUncertain_*`, `state_agent429_*` | Agent check error copies and re-enabled button |
| `state_paid_1280x800.png`, `state_paid_360x640.png`, `state_reconciliation_1280x800.png` | PAID with recorded manual transfer; reconciliation note "Perlu rekonsiliasi · 31 Des 2026" with no resolution action |
| `state_payment_pagination_1280x800.png` | Payment history pagination (`?limit=1`, page 2 of 3) |
| `state_payments_error_*`, `state_settlement_error_*`, `state_read_error_*`, `state_forbidden_*`, `state_notfound_*` | Block-level, settlement, page read, 403 and missing-invoice views |
| `state_loading_1280x800.png` | Suspense skeleton (header/panel/cards) with "Memuat invoice." |

## 03F rubric (H / N / C / T / K) — DESIGN r2

| Axis | Result | Evidence |
|---|---|---|
| **H — Hierarchy** | PASS | One `h1` reference (`INV-2026-018`) with mono eyebrow "Invoice privat" and client line; invoice panel is the focal point (status badge, 44 px amount, due/client/created meta; public link side rail with copy button); payments card + settlement/forms stack left, status card sticky right ≥1100 px; header carries the single state-specific primary ("Tinjau pembayaran" or "Jalankan cek agent" for PAYMENT_REVIEW; copy "Salin link publik" for OPEN; none for PAID). Panel 952×165 padding 24/28 radius 20 at 1280, 328×348 radius 18 padding 20 at 360; matches lab geometry. |
| **N — Noise** | PASS | No charts/fake metrics; only API values (synthetic fixture mirrors the approved lab sample); 0 nested cards; at most one filled primary per view (OPEN 1, REVIEW 1, PAID 0); soft borderless badges/alerts; reconciliation note has no action. |
| **C — Contrast** | PASS | Rendered text contrast audit: minimum **6.15:1** at 1280/1024, **6.29:1** at 768/360 (normal-text ≥ 4.5:1), 0 violations; status/alert tones on soft tints, warning reconciliation, muted meta all pass; token table locked by `globals.spec.ts`. |
| **T — Typography** | PASS | Plus Jakarta Sans + Geist Mono; minimum rendered font **12 px** (eyebrow, captions), 0 text below 12 px; body/meta 13–14.5 px; tabular numerals on amounts/meta; h1 30/26 (1.12 line-height); reference/mono URL/version chips in Geist Mono. |
| **K — Components** | PASS | Shared `src/components/tagihin/` primitives (`FitAmount`, `StatusBadge`, `CardApp`, `EmptyState`, `ErrorState`, `ForbiddenState`, `NotFoundState`, `Skeleton`, `ListPagination`, `TextActionLink`, `Field`, `InputApp`, `ButtonApp`, `AlertApp`, `InlineNotice`) + new client leaves `invoice/share-link-button.tsx`, `payment-promise-form.tsx`, `record-transfer-form.tsx`, `settlement-recheck-button.tsx`, `invoice-activity.tsx`; old `InvoiceActions.tsx` retired. 0 undersized targets (all interactive ≥44 px) at every viewport; Enter/Tab/focus-visible verified. |

## States and interactions exercised

- **OPEN:** status "Belum dibayar", amount `Rp 1.800.000`, meta "Jatuh tempo 5 Jan 2027 · Client Nadya Studio · Dibuat 28 Des 2026", public URL visible/selectable, payments empty state "Belum ada pembayaran" + "Catat transfer manual" anchor; promise and transfer forms visible.
- **Copy:** clipboard success shows "Link publik disalin." and copies the exact `shareUrl`; unavailable clipboard selects the URL and shows the neutral manual-copy note while keeping the URL visible.
- **Promise:** date + optional note; success note "Janji pembayaran tercatat. Jatuh tempo invoice tidak berubah." keeps due date unchanged; local errors "Tanggal janji wajib diisi." / "Catatan maksimal 1000 karakter."; server 400 issue maps under Catatan with aria-invalid; one in-flight write; busy label "Menyimpan janji pembayaran…".
- **Transfer:** prefilled formatted amount with Rp prefix and helper; local errors for invalid/mismatch amount, missing/invalid WIB datetime, reference >120; unknown-capable WIB datetime conversion to `+07:00`; success note "Transfer tercatat. Invoice lunas." persists after refresh, invoice becomes PAID, recorded payment shows "Transfer manual", "Tercatat", amount, "Transfer 31 Des 2026, 10.05 WIB · Referensi BANK-DEMO-01", forms disappear; conflict → "Invoice sudah berubah. Muat ulang sebelum mencatat transfer." + reread; 5xx/network → "Hasil pencatatan transfer belum bisa dipastikan. Periksa invoice dan riwayat pembayaran sebelum mencoba lagi." + reread; 429 wait copy.
- **PAYMENT_REVIEW:** badge "Pembayaran terdeteksi, sedang ditinjau", detected QRIS payment row, no forms; with pending settlement proposal header primary "Tinjau pembayaran" → `/proposals/2222…`; without proposal header "Jalankan cek agent" → pending "Sedang mengevaluasi…" → refresh creates proposal and switches to "Tinjau pembayaran"; agent 503/uncertain/429 copies verified with the button re-enabled.
- **PAID / reconciliation:** badge "Lunas", recorded payment only, no promise/transfer/review actions, 0 filled primary; reconciliation note shows "Perlu rekonsiliasi · 31 Des 2026", reason and "Pembayaran yang sudah tercatat tidak berubah. Tidak ada tindakan penyelesaian di halaman ini." without action.
- **Pagination:** `?limit=1` on a 3-payment invoice shows "Halaman 1 dari 3", next link → `?limit=1&page=2` showing the detected QRIS payment.
- **Errors / access:** payments failure keeps the rest of the page with block retry; settlement failure shows block error in the status card without a false "no proposal" CTA; invoice read error "Invoice belum bisa dimuat" + retry; 403 "Anda tidak memiliki akses ke invoice ini" + "Kembali ke dashboard" with no invoice data; missing invoice boundary "Invoice tidak ditemukan" + "Semua invoice".
- **Loading:** Suspense skeleton for header, invoice panel, payments and forms with `aria-busy` + "Memuat invoice." while reads are delayed.
- **Keyboard / reduced motion:** transfer input focus outline 2 px, 44 px height, Tab to next field; Enter on "Salin link publik" copies; empty-state CTA jumps to `#invoice-transfer` in view; `.page-enter` animation none and spinner 0.7 s infinite under reduced motion.

## Known deviations / notes

- OPEN state's filled primary is "Salin link publik" and both form submits are soft, matching the approved lab and keeping exactly one filled primary per view; PAYMENT_REVIEW uses the header button as primary; PAID has none.
- Header subtitle uses "Untuk {clientName}" because the contract has no project title; the client name comes from `GET /api/clients` pagination lookup (omitted gracefully if unavailable). Payment history pagination keeps an explicit `limit` in the URL when it is not 20.
- Reconciliation block is rendered in the status card (as lab) with `role="note"`, no resolution action; promise success stays inline in the forms area, transfer success is kept in the client `InvoiceActivity` parent so it survives the PAID refresh.
- Missing invoice uses the segment `not-found.tsx` (custom "Invoice tidak ditemukan" view inside the workspace shell). Other legacy screens (invoices list, proposals, etc.) remain until their own screen steps.

## Owner review

Status: **awaiting owner approval** before S4 (PG-WS-8 Tinjau proposal). Reply "READY" / "lanjut" to approve, or list what to change (round budget 5 for this PG).
