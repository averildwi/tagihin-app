# PG-PUB-1 Invoice publik — 07 review report

- **PG:** PG-PUB-1 Invoice publik (`/invoices/[token]`), core `lab` page. **Branch:** `feat/screen-public-invoice` (stacked on F1–F3 + S1–S4 + brand r2; local only).
- **Reference:** approved lab `design/lab/03a/b-pages.html?p=public` states `open/qr/unavailable/review/paid/notfound`, UX PG-PUB-1 [C] (PRIORITAS: fokus Header dokumen; sekunder Petunjuk pembayaran + Perbarui status; tersier sandbox note/parties/reference), DESIGN r2 (§7 public shell, §8.2 public document + QR box; brand indigo `#4F46E5`, navy ink, canvas `#F8FAFC`, Plus Jakarta Sans + Geist Mono).
- **Verification:** `node design/evidence/07/PG-PUB-1/verify.mjs` → **64/64 checks PASS**, 0 failures, 0 console/page errors, **23 captures** at 360×640, 768×1024, 1024×768, 1280×800 plus every state.
- **Fixture:** shared synthetic fixture `design/evidence/07/PG-WS-1/fixture.mjs` on `:3998` extended with public scenarios (`public_open`, `public_unavailable`, `public_no_options`, `public_review`, `public_paid`, `public_notfound`, `public_read_error`, `public_read_network`, `public_429`, `public_prepare_503`, `public_prepare_500`, `public_prepare_network`, `public_prepare_429`, `public_prepare_400`, `public_qr_expired`, `publicDelayMs`, `publicQrTtlMs`). App built with `npm run build`, served by `next start -p 3002` with `NEST_API_URL=http://127.0.0.1:3998`, `APP_ORIGIN=http://127.0.0.1:3002`.
- **Rerun:** start the fixture, start the built app on `:3002` with those env values, run the verify command.

## Captures

| File | Content |
|---|---|
| `public_open_{1280x800,1024x768,768x1024,360x640}.png` | OPEN document at four viewports: 672×436.9 pad 32 radius 20 at 1280; 328×425 pad 22/18 radius 20 at 360; no workspace chrome |
| `state_preparing_1280x800.png` | "Menyiapkan QRIS…" pending button with spinner + sr status, sandbox note visible |
| `state_qr_1280x800.png`, `state_qr_360x640.png` | QRIS test QR rendered from server `qrString` (qrcode modules + 4-module quiet zone), frame 180 desktop / 164 mobile, notes with WIB expiry, soft "Perbarui status" |
| `state_refreshed_1280x800.png` | "Perbarui status" read: QR cleared, note "Status diperbarui. Pembayaran belum diterima.", QR button back |
| `state_qr_expired_1280x800.png` | Short-TTL QR auto-expiry: old QR hidden, fresh status read performed, note "QRIS uji coba telah kedaluwarsa.", explicit prepare button back |
| `state_prepare503_*`, `state_prepareNetwork_*`, `state_prepare429_*`, `state_prepare_400_*` | Prepare failures: hide QR + unavailable state/refresh for 503/network, wait copy for 429, 400 rereads invoice to PAYMENT_REVIEW (header badge updates) |
| `state_unavailable_1280x800.png` | OPEN without available instructions: sandbox note + "Petunjuk pembayaran belum tersedia" + refresh |
| `state_review_1280x800.png`, `state_paid_1280x800.png`, `state_paid_360x640.png` | PAYMENT_REVIEW (lead + help + refresh, no QR/instructions) and PAID (lead + help only, no buttons/QR) |
| `state_readError_*`, `state_readNetwork_*`, `state_rateLimit_*` | Read failures "Invoice belum bisa dimuat" + Coba lagi; 429 wait copy |
| `state_notfound_1280x800.png`, `state_notfound_360x640.png` | Identical 404 for malformed, unknown 43-char and unknown valid-format tokens: "Tautan invoice tidak ditemukan" + "Minta tautan terbaru kepada penerbit invoice." |
| `state_loading_1280x800.png` | Suspense doc skeleton with "Sedang memuat invoice." |

## 03F rubric (H / N / C / T / K) — DESIGN r2

| Axis | Result | Evidence |
|---|---|---|
| **H — Hierarchy** | PASS | Public shell: brand lockup (26 px compact) + "Invoice publik" top row over a single document column (max 42 rem); one `h1` "Invoice" (30 desktop / 26 mobile) with mono reference and right status badge, `display` amount with fit, due date, 2-column Penerbit/Klien facts, then payment area (sandbox note + QR / status lead); paid/review hide payment tools. Matches lab geometry: doc 672 pad 32 radius 20 at 1280, 328 pad 22/18 radius 20 at 360, QR frame 180/164. |
| **N — Noise** | PASS | No workspace chrome, no login/workspace links, no charts or fake metrics, only API values; 0 nested shadowed cards; at most one filled primary per view (OPEN available 1 = "Tampilkan QRIS uji coba"; other states 0); sandbox note accent-soft; paid/review have no payment actions. |
| **C — Contrast** | PASS | Rendered text contrast audit minimum **6.29:1** at every viewport (normal text ≥ 4.5:1), 0 violations; sandbox note accent-ink on accent-soft 8.77:1; 404 minimum 7.58:1; token table locked by `globals.spec.ts`. |
| **T — Typography** | PASS | Plus Jakarta Sans + Geist Mono; minimum rendered font **12.5 px**, 0 text below 12 px; amount display 40/34 tabular, reference mono 13, labels 12.5, body 14–15; long reference/amounts wrap/shrink without clipping. |
| **K — Components** | PASS | New `public-invoice-parts.tsx` (`PublicShell`, `SandboxNote`, `PublicNotFoundCard`, `PublicInvoiceSkeleton`), `public-invoice-document.tsx` (server presentational doc header/amount/due/parties/paid block), `public-invoice-qr.tsx` (client island: prepare via BFF `/api/proxy/public-invoices/:token/prepare-qr`, qrcode module rendering, 4-module quiet zone, expiry timer + visibilitychange refresh, refresh read, 503/network/400/429/404 handling, `RetryInvoiceRead`); old `PrepareQrButton.tsx` retired. Uses `Brand`, `FitAmount`, `StatusBadge`, `ButtonApp`, `EmptyState`, `InlineNotice`, `Skeleton`. 0 undersized targets at every viewport; skip link 44 px; Enter activation; reduced-motion spinner 0.7 s infinite. |

## States and interactions exercised

- **OPEN available:** badge "Belum dibayar", amount `Rp 1.800.000`, due 5 Jan 2027, Penerbit Studio Averil / Klien Nadya Studio, sandbox note "Mode uji coba. Tidak ada pembayaran sungguhan.", single primary "Tampilkan QRIS uji coba" (no refresh button before QR, matching lab).
- **Prepare → QR:** pending "Menyiapkan QRIS…" disabled/aria-busy + spinner + sr status "Menyiapkan petunjuk pembayaran."; QR SVG from the returned `qrString` (server value only), viewBox modules + quiet zone, notes "QRIS uji coba · Berlaku sampai … WIB" and "Pindai kode untuk simulasi pembayaran uji coba.", soft "Perbarui status".
- **Refresh:** clears QR, rereads invoice, shows "Status diperbarui. Pembayaran belum diterima." and restores explicit prepare button; 360 px overflow 0 and QR frame 164.
- **Expiry:** short TTL auto-refresh on timer and visibility change hides old QR, performs a fresh read (request count increased), keeps prepare explicit ("QRIS uji coba telah kedaluwarsa."); prepare returning an already-expired timestamp shows the expired note and no QR.
- **Prepare failures:** 503/network hide QR and show "Petunjuk pembayaran belum tersedia" with "Perbarui status"; 429 shows wait copy and re-enables manual retry; 400 invalid state rereads the invoice and renders the updated PAYMENT_REVIEW state with header badge updated; 404 switches to the shared 404 card.
- **Unavailable / no options:** OPEN with unavailable QRIS option shows sandbox note + "Petunjuk pembayaran belum tersedia" + description + refresh; refresh keeps unavailable note; OPEN with no test-mode options omits the sandbox note but keeps the same unavailable block + refresh.
- **PAYMENT_REVIEW:** badge + lead "Pembayaran terdeteksi, sedang ditinjau." + help; no QR, no sandbox note, only soft "Perbarui status"; refresh note "Status diperbarui. Pembayaran masih menunggu tinjauan.".
- **PAID:** badge "Lunas", lead "Pembayaran sudah diterima dan invoice lunas." + help; no buttons, no QR, 0 primary.
- **Read errors / 404:** 5xx/network → "Invoice belum bisa dimuat" + Coba lagi (no invoice reference leaked); 429 wait copy; malformed token, unknown 43-char token and unknown valid token all produce byte-identical 404 copy inside the public shell (brand + "Invoice publik", no workspace chrome, URL unchanged, no buttons).
- **Loading / keyboard / reduced motion:** Suspense skeleton with "Sedang memuat invoice."; first Tab is "Lewati ke konten" (44 px) moving focus to `#public-invoice-main`; QR button 44 px with 2 px solid focus outline and Enter activation; spinner keeps 0.7 s infinite rotation under reduced motion.

## Known deviations / notes

- The QR island owns all OPEN/PAYMENT_REVIEW payment-area states so client refresh/expiry updates are immediate, then calls `router.refresh()` to keep the server document header badge/status in sync; PAID is also rendered server-side for direct loads.
- OPEN available shows only the primary prepare button (lab open state); "Perbarui status" appears once QR is shown, when instructions are unavailable, or in PAYMENT_REVIEW (lab qr/unavailable/review states); PAID has no refresh button.
- Identical 404 is implemented with the segment `not-found.tsx` plus `PublicNotFoundCard` reused by the island when a prepare/refresh read returns 404; old `PrepareQrButton.tsx` retired.
- All five core `lab` pages are now rebuilt on the r2 design system; remaining screens are the 8 `pattern` PGs.

## Owner review

Status: **awaiting owner approval** before S6 (PG-WS-2 Clients). Reply "READY" / "lanjut" to approve, or list what to change (round budget 5 for this PG).
