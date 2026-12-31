# PG-AUTH-1 Login — 07 review report

- **PG:** PG-AUTH-1 Masuk ke Tagihin (`/login`), core `lab` page; includes the shared `ConfirmDialog` (DS `DialogApp`) and the root 404. **Branch:** `feat/screen-auth` (stacked on F1–F3 + S1 + brand r2; local only).
- **Reference:** approved lab `design/lab/03a/b-pages.html?p=auth` (`default|error|submitting|expired`; captures `design/evidence/03a-b/auth_*`), UX PG-AUTH-1, DESIGN r2 (brand indigo `#4F46E5`, navy ink, canvas `#F8FAFC`, Plus Jakarta Sans + Geist Mono, SVG brand lockup, auth card 424 px radius 20 `--shadow-panel`, padding 32 / 24 20).
- **Verification:** `node design/evidence/07/PG-AUTH-1/verify.mjs` → **55/55 checks PASS**, 0 failures, 0 console/page errors, **16 captures** at 360×640, 768×1024, 1024×768, 1280×800 plus every state.
- **Fixture:** shared synthetic fixture `design/evidence/07/PG-WS-1/fixture.mjs` on `:3998` (never shipped; auth scenarios `auth_invalid`, `auth_disabled`, `auth_429`, `auth_500`, `auth_network`, `auth_400`, `authDelayMs`, plus `POST /api/auth/session-expired`). App built with `npm run build`, served by `next start -p 3002` with `NEST_API_URL=http://127.0.0.1:3998`, `APP_ORIGIN=http://127.0.0.1:3002`.
- **Rerun:** start the fixture, start the built app on `:3002` with those env values, run the verify command.

## Captures

| File | Content |
|---|---|
| `login_default_{1280x800,1024x768,768x1024,360x640}.png` | Default sign-in at the four viewports (360×640: card 328×370, bottom **485.4 ≤ 640**) |
| `state_expired_1280x800.png` | Expired-session info alert "Sesi berakhir. Masuk lagi untuk melanjutkan." + one cleanup POST |
| `state_validation_1280x800.png` | Local required errors under Email and Kata sandi, aria-invalid + aria-describedby, focus on email |
| `state_submitting_1280x800.png` | Button "Memeriksa." disabled + aria-busy + spinner, inputs disabled |
| `state_invalid_1280x800.png`, `state_disabled_1280x800.png` | 401 and 403 neutral copy "Tidak bisa masuk. Periksa email dan kata sandi.", password cleared, email preserved, focus on password |
| `state_rateLimit_1280x800.png` | 429 copy "Terlalu banyak percobaan. Coba lagi nanti." |
| `state_serverError_1280x800.png`, `state_network_1280x800.png` | 5xx/network copy "Belum bisa masuk. Periksa koneksi lalu coba lagi." with the button re-enabled |
| `state_server_fields_1280x800.png` | 400 server issues mapped under the field (email copy) with focus |
| `after_login_returnTo_1280x800.png` | Successful login entering the safe `returnTo` (`/?limit=2`) |
| `state_notfound_1280x800.png`, `state_notfound_360x640.png` | Root 404 with brand lockup + `NotFoundState` + soft "Kembali ke Tagihin" (no workspace chrome) |

## 03F rubric (H / N / C / T / K) — DESIGN r2

| Axis | Result | Evidence |
|---|---|---|
| **H — Hierarchy** | PASS | One `h1` "Masuk ke Tagihin" (28 px, 650), brand lockup above the 424 px card, description 14.5 muted, then alerts, fields (Email, Kata sandi) and one full-width indigo primary "Masuk"; footer copy 12.5 muted below. Exactly one filled primary action per view; card radius 20, shadow panel, padding 32 desktop / 24×20 mobile (matches DESIGN §8.2 Auth card). |
| **N — Noise** | PASS | Single centred column, no workspace chrome, no extra links (no sign-up/OTP/forgot), no decoration, no charts/fake metrics. Alerts use the soft borderless `AlertApp` (info for expired, danger for errors). |
| **C — Contrast** | PASS | Rendered text contrast audit: minimum **6.29:1** at every viewport (normal text ≥ 4.5:1), 0 violations; 404 minimum 7.58:1; token table locked by `globals.spec.ts`. Input border `control #64748B` (4.76:1 on white), focus outline `#4338CA` 2 px offset 2 px. |
| **T — Typography** | PASS | Plus Jakarta Sans (brand sans) + Geist Mono; minimum rendered font **12.5 px** (footer/helper), 0 text below 12 px; h1 28/1.15, description 14.5, labels 13/550, inputs 14.5; password placeholder muted; no headings beyond the single h1. |
| **K — Components** | PASS | `Field` + `InputApp` (44 px, radius 12, control border, invalid border + ring), `ButtonApp` primary/soft, `AlertApp`, `Brand`/`BrandMark`, `NotFoundState`/`StateCard`; shared `ConfirmDialog` rewritten on `DialogApp` (Radix scrim, 420 px, radius 20, `--shadow-overlay`, danger confirm, busy state, focus trap/Esc/return focus, footer stacked mobile / right desktop) with SSR test `confirm-dialog.spec.ts`. 0 undersized targets on login and 404. |

## States and interactions exercised

- **Default / copy:** h1, description "Gunakan email dan kata sandi akun yang diberikan untuk workspace kamu.", footer "Tagihin · Workspace penagihan untuk freelancer Indonesia."; inputs empty, primary "Masuk".
- **Expired:** `/login?expired=1` shows the info notice and fires `POST /api/auth/session-expired` exactly once before any sign-in.
- **Local validation:** empty submit gives "Email wajib diisi." / "Kata sandi wajib diisi."; invalid email gives "Gunakan alamat email yang valid."; 129-char password gives "Kata sandi maksimal 128 karakter."; `aria-invalid`, `aria-describedby` and focus move to the first failing field.
- **Submitting / success:** "Memeriksa." with disabled button/inputs, `aria-busy`, spinner (`spin`, 0.7 s); on success navigates to the safe `returnTo` (or `/`), workspace loads with the Dashboard.
- **Already authenticated:** visiting `/login` redirects to `/`; `/login?returnTo=%2F%3Flimit%3D2` redirects to `/?limit=2` (server-side profile check via the session cookie).
- **Failure copy:** 401 and 403 share the neutral copy, clear only the password, keep email, return focus to password; 429 shows the wait copy; 5xx/network show "Belum bisa masuk. Periksa koneksi lalu coba lagi." and re-enable the button; 400 server issues localize under the matching field.
- **returnTo safety:** safe local returnTo `/?limit=2` is honored; external `https://evil.example` falls back to `/`.
- **Root 404:** `/halaman-tidak-ada` renders the new brand lockup + `NotFoundState` with a soft "Kembali ke Tagihin" link to `/`, no workspace chrome, 0 overflow at 1280 and 360.
- **Keyboard:** Tab order email → password → "Masuk"; focus-visible outline is solid 2 px; Enter inside the password field submits the form.
- **Reduced motion:** spinner keeps rotating at 0.7 s infinite while loading; input transitions are 0 s.

## Known deviations / notes

- Button pending copy is **"Memeriksa."** per UX PG-AUTH-1 STATE (DESIGN §8.1 lists "Memeriksa…" among examples); inputs stay disabled while busy.
- Added `AUTH_COPY.loginUnavailable = "Belum bisa masuk. Periksa koneksi lalu coba lagi."` for the FE_CONTRACT §3 network/5xx login row, locked by `auth.spec.ts`.
- `ConfirmDialog` keeps the legacy trigger prop shape so existing screens compile; all screens will use the DS `DialogApp` version as they migrate (S4/S13). `returnFocusRef` is accepted but focus returns via Radix to the trigger.
- Login, public invoice brand row and root 404 already use the new `Brand` lockup; the workspace screens remain the S1 implementation.

## Owner review

Status: **awaiting owner approval** before S3 (PG-WS-6 Invoice privat dan pembayaran). Reply "READY" / "lanjut" to approve, or list what to change (round budget 5 for this PG).
