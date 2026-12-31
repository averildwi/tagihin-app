# PG-WS-8 Tinjau proposal — 07 review report

- **PG:** PG-WS-8 Tinjau proposal (`/proposals/[proposalId]`), core `lab` page. **Branch:** `feat/screen-proposal-review` (stacked on F1–F3 + S1 + brand r2 + S2 + S3; local only).
- **Reference:** approved lab `design/lab/03a/b-pages.html?p=proposal&state=pending|filled|settlement|advisory|outcome|stale` (`design/evidence/03a-b/proposal_*`), UX PG-WS-8 [C] (PRIORITAS: fokus Alasan dan bukti; sekunder Pratinjau aksi + keputusan; tersier Riwayat/outcome banner/links), DESIGN r2 (brand indigo `#4F46E5`, navy ink, canvas `#F8FAFC`, Plus Jakarta Sans + Geist Mono, cards radius 18 `shadow-card`, decision rail sticky).
- **Verification:** `node design/evidence/07/PG-WS-8/verify.mjs` → **66/66 checks PASS**, 0 failures, 0 console/page errors, **25 captures** at 360×640, 768×1024, 1024×768, 1280×800 plus every state.
- **Fixture:** shared synthetic fixture `design/evidence/07/PG-WS-1/fixture.mjs` on `:3998` extended with proposal scenarios (`proposal_pending`, `proposal_filled`, `proposal_settlement`, `proposal_advisory`, `proposal_outcome`, `proposal_skip`, `proposal_history_empty`, `proposal_history_error`, `proposal_history_many`, `proposal_stale_revise`, `proposal_stale_approve`, `proposal_approve_exec`, `proposal_approve_delay`, `proposal_notfound`, `proposal_forbidden`, `proposal_read_error`, `proposalDelayMs`, plus revise/approve/skip/audit endpoints). App built with `npm run build`, served by `next start -p 3002` with `NEST_API_URL=http://127.0.0.1:3998`, `APP_ORIGIN=http://127.0.0.1:3002`.
- **Rerun:** start the fixture, start the built app on `:3002` with those env values, run the verify command.

## Captures

| File | Content |
|---|---|
| `proposal_pending_{1280x800,1024x768,768x1024,360x640}.png` | Pending v1 (missing due date) at four viewports; 360 order evidence → preview → decision → history |
| `state_pending_due_error_1280x800.png` | "Jatuh tempo invoice wajib diisi." under the due field, aria-invalid + focus |
| `state_filled_1280x800.png` | After "Simpan revisi" with date: v2 filled, banner "Revisi tersimpan sebagai versi 2…", approve enabled, history updated |
| `state_editing_email_1280x800.png` | Email editor open, dirty badge "Perubahan belum disimpan", approve disabled, save enabled |
| `state_approve_dialog_1280x800.png`, `state_approving_1280x800.png` | DS confirm dialog "Setujui versi 2?" with effect + recipient; confirming "Memproses." spinner state |
| `state_outcome_1280x800.png`, `state_outcome_360x640.png` | Outcome banner "Email diterima penyedia untuk dikirim" + "Buka invoice", decision actions gone, history outcome |
| `state_settlement_1280x800.png`, `state_settlement_outcome_1280x800.png` | Settlement pending (no editable fields, consequence copy) and approved outcome "Pembayaran tercatat" → invoice PAID |
| `state_skipped_1280x800.png` | Skip confirm (danger solid) and "Proposal dilewati." banner, badge "Dilewati", no actions |
| `state_advisory_1280x800.png` | Advisory: reason + facts + history only, no preview/decision/buttons |
| `state_outcome_initial_1280x800.png` | Persisted outcome (EXECUTED) on reload with 4 history rows and invoice link |
| `state_stale_1280x800.png`, `state_stale_reloaded_1280x800.png` | Stale banner "Proposal berubah. Tinjau versi terbaru." + "Muat ulang versi terbaru" → reloaded v2 filled with approve enabled |
| `state_history_revision_1280x800.png`, `state_history_pagination_1280x800.png`, `state_history_error_1280x800.png` | Expandable revision v2 (due, email with `{{shareUrl}}`), page 2 of 3 (`?limit=2`), history error + retry with detail intact |
| `state_notfound_1280x800.png`, `state_forbidden_1280x800.png`, `state_read_error_1280x800.png`, `state_loading_1280x800.png` | Missing proposal, 403 without data, read error + retry, Suspense skeleton |

## 03F rubric (H / N / C / T / K) — DESIGN r2

| Axis | Result | Evidence |
|---|---|---|
| **H — Hierarchy** | PASS | One `h1` "Tinjau proposal" with mono eyebrow, type · version · status line and right status badge; evidence card (reason 15/1.55 + facts with indigo dots) is the focal point; preview form and sticky decision rail (≥1100 px) secondary; history and banners tertiary. Valid: decision action order approve primary → ghost skip; pending approve disabled; advisory has no decision rail. Mobile order verified at 360: evidence → preview → decision → history. |
| **N — Noise** | PASS | No charts/fake metrics; only API values (fixture mirrors approved lab); 0 nested cards; exactly one filled primary in pending/filled/settlement states (approve; disabled still counts as the single primary control) and 0 in advisory/outcome/skipped; dialogs use scrim + white panel; destructive skip confirm is danger solid; no bordered pills. |
| **C — Contrast** | PASS | Rendered text contrast audit: minimum **5.99:1** at every viewport (normal text ≥ 4.5:1), 0 violations; warning/danger/success alerts and muted metadata pass; token table locked by `globals.spec.ts`. |
| **T — Typography** | PASS | Plus Jakarta Sans + Geist Mono; minimum rendered font **12 px** (eyebrow, version chips, captions), 0 text below 12 px; reason 15/1.55, facts 14/1.5, labels 13/550; reference/version chips mono; long email wraps (`pre-wrap`, `wrap-anywhere`). |
| **K — Components** | PASS | Split into `proposal-review-form.tsx` (client `Field`/`InputApp`/`TextareaApp`, recipient read-only, due/subject/body editor, save soft button), `proposal-decision-panel.tsx` (sticky `CardApp` + `ConfirmDialog` approve), `skip-button.tsx` (`ConfirmDialog` destructive + ghost trigger), `proposal-history.tsx` (server `CardApp`, rows with `StatusBadge`, version chips, `<details>` revision, `ListPagination`, retry), `proposal-review-content.tsx` (fact list, saved email preview), old `ProposalActions.tsx` rewritten to use them. 0 undersized targets (including dialog buttons) at every viewport; dialog focus trap/Esc/focus-return verified. |

## States and interactions exercised

- **Pending v1 missing due:** approve disabled; due field `aria-invalid=true`, helper shown; "Simpan revisi" clickable → "Jatuh tempo invoice wajib diisi." + focus due; editing email shows dirty badge, disables approve, enables save; one in-flight action label "Menyimpan revisi…" with disabled/aria-busy.
- **Revise → v2 filled:** POST revise with date returns v2; banner "Revisi tersimpan sebagai versi 2. Tinjau versi tersimpan sebelum menyetujui."; due value 2027-01-12; approve enabled; history refreshed with v2 revision.
- **Approve:** dialog shows exact version, effect and "Penerima: nadya@nadyastudio.id"; Escape closes and focus returns to trigger; confirm runs one in-flight action ("Memproses." + spinner) then outcome banner "Email diterima penyedia untuk dikirim" + description + "Buka invoice" → `/invoices/manage/…` (verified invoice page opens); decision actions removed; history records approval and dispatch outcome.
- **Settlement:** no editable fields; consequence copy; "Setujui pencatatan pembayaran" dialog → "Pembayaran tercatat" outcome with invoice link; invoice page shows "Lunas" and a "Tercatat" payment.
- **Skip:** confirm dialog "Lewati proposal versi 2?" with danger confirm; confirm → banner "Proposal dilewati." + description, badge "Dilewati", lead "Dilewati", no actions.
- **Advisory:** type SEND_REMINDER status ADVISORY shows reason/facts/history only; no preview card, no decision rail, no approve/skip controls.
- **Stale:** revise/approve conflict shows warning banner "Proposal berubah. Tinjau versi terbaru." with exact lab description + "Muat ulang versi terbaru"; after reload the latest v2 filled proposal loads, banner clears to "Versi 2 dimuat ulang. Menunggu tinjauan." and approve is enabled.
- **History:** expandable revision v2 reveals reason, facts, due date and email preview with literal `{{shareUrl}}`; `?limit=2` gives "Halaman 1 dari 3" then page 2 keeps limit; empty history shows "Belum ada riwayat" + "Semua proposal" without blocking detail; history failure stays in its card with "Coba lagi".
- **Access/errors/loading:** missing/invalid id → "Proposal tidak ditemukan" + "Semua proposal"; 403 → "Anda tidak memiliki akses ke proposal ini" + "Kembali ke dashboard" with no reason text; read error "Proposal belum bisa dimuat" + retry; Suspense skeleton with "Sedang memuat proposal.".
- **Keyboard / reduced motion:** dialog opened via Enter traps Tab inside and returns focus on Escape; edit toggle shows fields; page-enter animation none and confirm spinner 0.7 s infinite under reduced motion.

## Known deviations / notes

- `ConfirmDialog` (DS `DialogApp`) is now exercised in production on this screen; trigger variants added (approve primary, skip ghost) while confirm stays danger solid for destructive skip. Dialog shows busy label "Memproses.".
- Save is enabled when a due date is missing so the required-field error + focus can be reached (matching the lab pending flow and the S4 test "save with empty due → field error + focus"); after a due date exists, approval is enabled only on the saved version (not while editing/dirty).
- Layout: evidence + preview share the left column, decision rail is sticky in the right column ≥1100 px, history sits below the left column (DOM order keeps mobile reading order evidence → preview → decision → history).
- Header uses fixed eyebrow/h1 "Tinjau proposal" with type · version · status description (lab copy); advisory still uses the same heading because the contract route is the review page.

## Owner review

Status: **awaiting owner approval** before S5 (PG-PUB-1 Invoice publik). Reply "READY" / "lanjut" to approve, or list what to change (round budget 5 for this PG).
