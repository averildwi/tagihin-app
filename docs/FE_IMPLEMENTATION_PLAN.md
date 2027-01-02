# Tagihin — Frontend implementation plan (FE_IMPLEMENTATION_PLAN)

**Status: Approved by owner 2026-12-31 ("gas"); F1–F3 and S1 (07 ready) done; r2 brand rebrand approved 2026-12-31 ("B"), DESIGN r2 READY via affected re-audit r7 at `6fa13bd` and applied in R1 (tokens, Plus Jakarta Sans, SVG logo, PG-WS-1 evidence regenerated 75/75); S2 next.** Plan only — this document changes no code, adds no dependency and runs no generator. Inputs: `docs/FE_BRIEF.md`, approved `docs/UX.md` (r2), `docs/DESIGN.md` (r1 + 05-audit corrections), `docs/FE_DECISIONS.md`, `docs/FE_CONTRACT.md`, `docs/FE_AUDIT.md` (**READY**, r4), `docs/prompts/frontend/platforms/next.md` §3 and §7, `docs/prompts/frontend/app/07-prompt-polish.md` acceptance checks, `docs/prompts/frontend/app/design/03f-design-rubric.md`, `AGENTS.md`, and `docs/prompts/frontend/skills/git-workflow/SKILL.md`.

- **Audited revision:** `docs/FE_AUDIT.md` READY at HEAD `4ff6b99` (audit r4, 0 findings); plan based on `dff9768`.
- **Mode / tier:** `code-first` / `standard` · **First PG:** `PG-WS-1` Dashboard.
- **Coverage:** 13 PGs = 5 `lab` core (`PG-WS-1`, `PG-AUTH-1`, `PG-WS-6`, `PG-WS-8`, `PG-PUB-1`; approved references `design/lab/03a/index.html?v=b` and `design/lab/03a/b-pages.html`) + 8 `pattern` PGs (`PG-WS-2/3/4/5/7/9/10/11`; mapped in DESIGN §8.3). 7 UFs: `UF-FREELANCER-1…6`, `UF-PUBLIC-1` (primary `UF-FREELANCER-2` + `UF-PUBLIC-1`; critical `UF-FREELANCER-4`, `UF-FREELANCER-5`). Backend `API_SPEC.md` `325c75c` (read-only).
- **Audited UI base:** Tailwind CSS 4 + DS v1.0.0 components vendored in `src/components/tagihin/` + app-level components from DESIGN §8; the legacy `src/components/ui.tsx` / `data-state.tsx` primitives are retired screen by screen. No architecture change to `src/lib/api/**`, `src/app/api/**`, `src/proxy.ts`.
- **Base branch:** start from the approved docs/design branch tip `feat/design-03a-dashboard` (`dff9768`, contains docs, lab and evidence). Each step branch is stacked on the previous approved step; archived `feat/golden-screen-dashboard` is never merged; merges to `main` happen only with explicit owner approval and are not part of any step.

## Execution instructions (apply to every step)

- Read the approved specs for the step (brief, UX [A]–[D] for the PG, DESIGN §1–§9, FE_DECISIONS, FE_CONTRACT, FE_AUDIT). Check advisor permissions separately for 06/07 — the brief enables no advisor (`ui-ux-pro-max` no, `21st.dev` no, remote search no), so every step records `Advisors: None`.
- Follow `skills/git-workflow/SKILL.md`: branch before the first edit (never on `main`), stage specific files (`git add <path> …`, never `git add .`/`-A`), atomic commits, Conventional Commit message in lowercase imperative English (`type(scope): description`, ≤ ~72 chars), local commits only. Never push, merge, rebase, amend pushed commits, or change git config. Report each commit as `<hash> <subject>`. Commit `.env*` never (only `.env.example`).
- Gate before every commit: `npx eslint .`, `npx tsc --noEmit`, `npm run test`; add `npm run build` whenever `next.config.ts`, `package.json` or the root layout changes and on the final candidate. Never commit red; never weaken lint/TS config; split a step over ~8 files into ordered commits that each keep types, copy, states and tests together.
- Run **07** after every screen (including auth): capture 360×640, 768×1024, 1280×800 and the 1024×768 shell layout, exercise every STATE in UX [C], the mapped UF paths and interactions, check keyboard/reduced motion, measure 03F H/N/C/T/K, record `design/evidence/07/<PG>/` (captures + report) and wait for explicit owner approval before starting the next screen. Round budget: 5 per PG; silence and round limits are never approval.
- Never use a lab, prototype, experiment or generated snippet as production code; lab HTML/CSS/JS under `design/` is evidence only. Never bypass access checks; keep the backend as the real gate. No test/QA fixture route is added to production (use synthetic API fixtures/mocks outside the shipped UI or a test environment).

## Generators, dependencies and environment

- **Generators:** none required — the Next.js `16.5.3` app already exists (no `create-next-app`); UI base is vendored DS components, not `shadcn init`. Every existing config stays; `src/app/globals.css` gets the DESIGN §6 token block in F1.
- **Dependencies:** no new runtime dependency is needed (`radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `qrcode` are installed). **Owner approval required** at step E1 to add the dev dependency `@playwright/test` (with its browser install) for the committed e2e smoke; until then 07 browser evidence uses the existing local Playwright tooling outside `package.json` (as the 03A labs did).
- **Fixtures:** state verification uses synthetic API fixtures outside the shipped UI (existing `tagihin-4a` mock scripts or a local test fixture); no public simulation endpoint and no fake data in production responses.

## Step map

| Step | Branch | Scope (PG / flow) | Commit subject(s) |
|---|---|---|---|
| F1 | `feat/foundation-tokens` | DESIGN §6 tokens + legacy bridge | `chore(theme): apply direction B tokens and legacy bridge` |
| F2 | `feat/ds-foundation` | DS v1.0.0 vendored primitives + DESIGN §8 adapters | `feat(ui): vendor DS v1.0.0 primitives with direction B overrides`; `feat(ui): add app-level components and states` |
| F3 | `feat/contract-align` | Contract read-mode alias + session copy alignment | `refactor(api): add requestRaw alias and align auth copy` |
| S1 | `feat/screen-dashboard` | **PG-WS-1** Dashboard (first core PG) — 07 gate | `feat(dashboard): rebuild PG-WS-1 on the design system` |
| S2 | `feat/screen-auth` | **PG-AUTH-1** Login + shared shell/dialog/404 — 07 gate | `feat(auth): rebuild sign-in and shared account dialogs` |
| S3 | `feat/screen-invoice-detail` | **PG-WS-6** Invoice privat — 07 gate | `feat(invoices): rebuild private invoice and payment actions` |
| S4 | `feat/screen-proposal-review` | **PG-WS-8** Tinjau proposal — 07 gate | `feat(proposals): rebuild proposal review on the design system` |
| S5 | `feat/screen-public-invoice` | **PG-PUB-1** Invoice publik — 07 gate | `feat(invoices): rebuild public invoice document` |
| S6 | `feat/screen-clients` | PG-WS-2 Clients — 07 gate | `feat(clients): rebuild client list and create form` |
| S7 | `feat/screen-projects` | PG-WS-3 Projects — 07 gate | `feat(projects): rebuild project list and builder form` |
| S8 | `feat/screen-project-detail` | PG-WS-4 Project & milestones — 07 gate | `feat(projects): rebuild project detail and milestone actions` |
| S9 | `feat/screen-invoices` | PG-WS-5 Invoices — 07 gate | `feat(invoices): rebuild invoice list and creation form` |
| S10 | `feat/screen-proposals` | PG-WS-7 Proposals — 07 gate | `feat(proposals): rebuild proposal list and filters` |
| S11 | `feat/screen-payments` | PG-WS-9 Payments — 07 gate | `feat(payments): rebuild payments list and filters` |
| S12 | `feat/screen-audit` | PG-WS-10 Audit — 07 gate | `feat(audit): rebuild audit history` |
| S13 | `feat/screen-security` | PG-WS-11 Security — 07 gate | `feat(settings): rebuild account security actions` |
| E1 | `feat/e2e-playwright` | Playwright smoke (auth + core flows) — dependency approval | `chore(test): add playwright smoke for auth and core flows` |
| S14 | `feat/p0-final-pass` | Full UF replay, final gates, release | `chore(release): complete P0 final pass and verification notes` |

## Step details

### F1 — Foundation: tokens and legacy bridge (branch `feat/foundation-tokens`)

| Field | Detail |
|---|---|
| Change | `src/app/globals.css` — replace the old `@theme` colour/type/spacing/radius block with the DESIGN §6 block (28 colour roles + DS/shadcn alias layer, 10 type steps, 12 spacing tokens, 5 radii, 6 shadows, 4 breakpoints, 4 containers); keep `@custom-variant dark` inert (light only). `src/components/ui.tsx` — legacy bridge: old control borders (`inputClass`, `buttonClass`, shared control class) read the `control` token so unmigrated screens stay AA while `border` now aliases the decorative `divider`. Verify `src/app/layout.tsx` (Geist/Geist Mono variables, `lang="id"`, metadata) — no change expected. `docs/FE_NOTES.md` — record the token bridge pattern. |
| Design | DESIGN §2 (colour roles), §4 (typography), §5 (space/radius/elevation/motion), §6 (token block), §9 rules 1–2, 6–7; FE_DECISIONS #5, #9; platform §3 tokens file (`@theme` in `src/app/globals.css` is the source of truth), §6 checks. 03F: C1–C3, T1–T2 (token level). |
| Tests | Gate: `npx eslint .`, `npx tsc --noEmit`, `npm run test`, `npm run build` (config/token change). Grep: no `bg-[--x]`; raw colours only in `globals.css`; legacy token names still resolve (old screens render without missing-utility errors); contrast spot-check of `control`/`focus`/`ink-muted` on new values against DESIGN §2. |
| Flow results | Not applicable (foundation) — record “foundation only”. |
| Advisors | None (brief: no advisor enabled). |
| Open items | Unmigrated screens temporarily mix old primitives with the new tokens (teal primary, warm canvas) until their step; legacy `ui.tsx` control borders must be updated in the same commit to preserve AA. |

### F2 — Shared DS components and app adapters (branch `feat/ds-foundation`)

| Field | Detail |
|---|---|
| Change | `src/components/tagihin/` — vendor from the frozen DS v1.0.0 repo (`C:\Users\LOQ 31\Project\tagihin-design-system`, read-only) with direction B tokens/overrides: `ButtonApp`, `InputApp`, `TextareaApp`, `SelectApp` (+ Radix select), `AlertApp`, `CardApp`, `BadgeApp`, `AvatarApp`, `PageHeaderApp` (h1 30/26 override), `HeaderApp`, `NavItemApp` (next/link), plus app-level components from DESIGN §8: `Field`, `StatusBadge`, `MoneyPanel`, `InvoicePanel`, `RowCard`, list rows (`PaymentRow`, `HistoryRow`, `ProposalRow`, `FactList`), `FilterBar`, `ListPagination`, `AuthCard`, `PublicDocument`/`QrBox`, `DialogApp` (Radix), and states (`Skeleton`, `EmptyState`, `ErrorState`, `ForbiddenState`, `NotFoundState`). Specs: `src/components/tagihin/status-badge.spec.ts` (17 status mappings + unknown fallback), `src/components/tagihin/*.spec.ts` for pure helpers. |
| Design | DESIGN §3 (status mapping), §8.1 primitives (variants, 44 px heights, radius 12, no outline variant, soft pills, no nested cards), §8.2–8.4 composite patterns and DS gap list; FE_DECISIONS #5; 03F K2 (single shared source per repeated control/card/chip; geometry QA inputs from `design/evidence/03a-b/geometry-qa.json`). |
| Tests | Gate (incl. `npm run build`). Unit tests: `statusLabel`/badge tone mapping, state components render with role/status semantics, 44 px/radius classes present on primitives. 07 will verify geometry per screen; no screen consumes these yet except through S1. |
| Flow results | Not applicable (shared UI foundation). |
| Advisors | None. |
| Open items | DS v1.0.0 stays frozen; app overrides live in the app layer. DS v1.1.0 candidates (DESIGN §8.4) are not built here. |

### F3 — Contract alignment (branch `feat/contract-align`)

| Field | Detail |
|---|---|
| Change | `src/lib/api/client.ts` — export `requestRaw<T>` as the documented third read mode (thin alias over `requestEnvelope`, returns the full `Success<T>` envelope; no P0 caller); keep `request`/`requestPage` behaviour. `src/lib/api/auth.ts` — align `AUTH_COPY.sessionExpired` to UX copy “Sesi berakhir. Masuk lagi untuk melanjutkan.”; tests `src/lib/api/client.spec.ts` (add `requestRaw` returns full envelope), `src/lib/api/auth.spec.ts` (copy + `validateLoginInput` messages match FE_CONTRACT §3: “Email wajib diisi.”, “Gunakan alamat email yang valid.”, “Kata sandi wajib diisi.”, “Kata sandi maksimal 128 karakter.”). |
| Design | FE_CONTRACT §2 (read modes, BFF error normalization), §3 login row, §4 auth flow, §8 types; FE_DECISIONS #2, #4, #7; UX PG-AUTH-1 STATE lines. |
| Tests | Gate + `npm run test`; existing 85 tests stay green; new unit tests above. |
| Flow results | UF-FREELANCER-1 (contract part) — pending. |
| Advisors | None. |
| Open items | None (BFF/session code untouched). |

### S1 — PG-WS-1 Dashboard (first core PG; branch `feat/screen-dashboard`)

| Field | Detail |
|---|---|
| Change | `src/app/(workspace)/layout.tsx` (workspace shell: 256 px sidebar + 64 px top bar, mobile drawer, skip link “Lewati ke konten”); `src/components/workspace-navigation.tsx` (DS `NavItemApp` 8 items + `AvatarApp` + `LogoutButton`); `src/app/(workspace)/page.tsx` (PageHeader, check action, result banner, five-total MoneyPanel, queue RowCards with SelectApp filter + pagination, pending proposals card with hairline rows, states); `src/components/agent-check-button.tsx` (ButtonApp loading/result/AlertApp error/uncertain); `src/components/queue-filter.tsx` (SelectApp trigger 44 px + soft “Terapkan” + ghost/reset, hidden `kind` in GET form, resets page); `src/components/list-pagination.tsx` (44 px items, active = soft tint + underline, Next links); `src/components/LogoutButton.tsx`; `src/app/(workspace)/error.tsx` (DS error state). Remove `@/components/ui` imports from these files. |
| Design | Reference: `design/lab/03a/index.html?v=b` (approved direction B Dashboard; captures `design/evidence/03a/b_*`). DESIGN §1, §4–§8.2 (PageHeader 30/26, MoneyPanel 44 px key + 2×2 grid, queue RowCards 16 px + 12 px gaps, result banner, filter/pagination, empty/error/partial states), §9 rules 11–21, §10 copy; PRIORITAS: fokus “Ringkasan nominal”, sekunder “Antrean tindakan” + “Proposal menunggu”, tersier check action/trace/filter/pagination/shell. 03F: H1–H5, N1–N5, C1–C3, T1–T5, K1–K3, V5 (focus preserved). F-IDs F-SUM-1, F-AGENT-1. |
| Tests | Fixture-driven: loading skeletons (five slots, rows, preview); empty queue/preview; error + partial block failures (no zeros for failed summary); filter `kind=REVIEW_PROPOSAL` (1 row, reset visible, page 1), page 2 (2 rows), reset; check pending (“Sedang mengevaluasi…”, disabled repeats) → result + live region + trace; check 503 copy, uncertain copy; 429 copy; 360×640 fold summary bottom ≤ 640; 360/768/1024/1280 screenshots in `design/evidence/07/PG-WS-1/`; keyboard skip link + filter + pagination; reduced motion. Gate + build. **Run 07 and wait for owner approval before S2.** |
| Flow results | `UF-FREELANCER-2` (primary) + entry branches of `UF-FREELANCER-4/5` — pending (fill expected vs actual, evidence, result). |
| Advisors | None. |
| Open items | Synthetic API fixture for the five totals / 5 queue rows / 3 previews / agent check (mock on port 3999 or a local test fixture outside production); existing legacy pages inside the new shell remain old-looking until their steps. |

### S2 — PG-AUTH-1 Login + shared shell/dialog/404 (branch `feat/screen-auth`)

| Field | Detail |
|---|---|
| Change | `src/app/login/page.tsx` (shell-free centred auth column); `src/components/LoginForm.tsx` (client island: `Field`/`InputApp`, full-width primary “Masuk” with spinner “Memeriksa…”, neutral error AlertApp, expired info notice, safe `returnTo`, no sign-up/OTP/reset links); `src/components/confirm-dialog.tsx` (DS `DialogApp`, logout-all dialog with danger confirm); `src/app/not-found.tsx` (root 404 state) and any shared forbidden/404 primitives consumed later. |
| Design | Reference: `design/lab/03a/b-pages.html?p=auth` (states `default/error/submitting/expired`; `design/evidence/03a-b/auth_*`). DESIGN §7 auth shell, §8.1 Field/Button/Alert, §8.2 Auth card + Dialog + Forbidden/404, §10 copy; UX PG-AUTH-1 [C]. 03F H/N/C/T/K vs the lab. F-ID F-AUTH-1. |
| Tests | States: default; error (401/403 neutral “Tidak bisa masuk. Periksa email dan kata sandi.”); local/400 field copy (aligned in F3); submitting; expired notice `expired=1`; 429 copy; network/5xx copy; `returnTo` safe target and external fallback `/`; already-authenticated redirect. 07 captures + keyboard + reduced motion; gate + build. Wait owner approval. |
| Flow results | `UF-FREELANCER-1` (supporting) — pending. |
| Advisors | None. |
| Open items | Login 5/min throttle message path uses 429 copy; no OTP/forgot flows exist. |

### S3 — PG-WS-6 Invoice privat dan pembayaran (core lab; branch `feat/screen-invoice-detail`)

| Field | Detail |
|---|---|
| Change | `src/app/(workspace)/invoices/manage/[invoiceId]/page.tsx` (server read: invoice + payments + pending settlement proposals + owned client name lookup); client leaves under `src/components/invoice/`: `share-link-button.tsx` (copy + note), `payment-promise-form.tsx`, `record-transfer-form.tsx` (Rp prefix, WIB datetime, inline amount mismatch error), `settlement-recheck-button.tsx`; rewrite `src/components/InvoiceActions.tsx` or retire it. Uses `InvoicePanel`, `PaymentRow`, `StatusBadge`, `RowCard`/cards, `AlertApp` (reconciliation), `Field`, `ButtonApp`. |
| Design | Reference: `b-pages.html?p=invoice` (states `open/review/review-none/paid`; evidence `invoice_*`). DESIGN §8.1–8.2 (Invoice panel, payment row, status card, forms), §3 statuses, §10 copy; UX PG-WS-6 [C] PRIORITAS (header + state primary; link publik + pembayaran secondary; forms/notes tertiary); 03F all. F-IDs F-WORK-2, F-INV-1/2, F-PAY-1/2, F-AGENT-1/3. |
| Tests | States: loading skeletons; absent invoice 404; forbidden 403; OPEN (empty payment history + CTA “Catat transfer manual”, promise submit note, transfer wrong amount error + aria-invalid/focus, valid → PAID, copy note); PAYMENT_REVIEW (settlement link to PG-WS-8, no transfer/promise forms); PAYMENT_REVIEW without proposal (“Jalankan cek agent” pending → review); PAID (recorded payment, reconciliation alert no action); 429/uncertain copies; 360/768/1024/1280 captures; keyboard; reduced motion. 07 + owner approval. |
| Flow results | `UF-FREELANCER-3`, `UF-FREELANCER-4`, `UF-FREELANCER-5` (critical) — pending. |
| Advisors | None. |
| Open items | Settlement proposals are read via `GET /proposals?invoiceId=…&status=PENDING&type=SETTLE_PAYMENT`; S4 (PG-WS-8) must exist for the “Tinjau pembayaran” destination (link is valid before S4 ships). |

### S4 — PG-WS-8 Tinjau proposal (core lab; branch `feat/screen-proposal-review`)

| Field | Detail |
|---|---|
| Change | `src/app/(workspace)/proposals/[proposalId]/page.tsx` (+ `not-found.tsx`), rewrite/split `src/components/proposal-review-content.tsx` and `ProposalActions.tsx` into server content + client leaves (`proposal-review-form.tsx` for due/subject/body, `proposal-decision-panel.tsx` sticky rail, `proposal-history.tsx`, `skip-button.tsx`); uses `CardApp`, `BadgeApp`, `StatusBadge`, `FactList`, `HistoryRow`, `Field`/`InputApp`/`TextareaApp`, `AlertApp`, `ButtonApp`, `DialogApp` for approvals. |
| Design | Reference: `b-pages.html?p=proposal` (states `pending/filled/settlement/advisory/outcome/stale`; evidence `proposal_*`). DESIGN §8.2 (decision rail, action preview, history, banners), §3, §10; UX PG-WS-8 [C] (PRIORITAS: Alasan dan bukti; secondary Pratinjau aksi + decisions; tertiary Riwayat). F-IDs F-AGENT-2/3/4. |
| Tests | States: pending (approve disabled; save with empty due → field error + focus; save with date → v2 filled, approve enabled); filled approve → pending → outcome banner + “Buka invoice” → PG-WS-6; settlement approve → invoice PAID; skip note; advisory no buttons; stale banner + “Muat ulang versi terbaru” → filled; 404/403; history pagination; 429/stale copy; 07 captures + keyboard + reduced motion; owner approval. |
| Flow results | `UF-FREELANCER-4` (critical), `UF-FREELANCER-6` — pending. |
| Advisors | None. |
| Open items | Recipient is read-only; email body keeps literal `{{shareUrl}}`; approve outcomes FAILED/UNCONFIRMED are outcomes, not errors; no resend action. |

### S5 — PG-PUB-1 Invoice publik (core lab; branch `feat/screen-public-invoice`)

| Field | Detail |
|---|---|
| Change | `src/app/(public)/invoices/[token]/page.tsx`, `src/app/(public)/invoices/[token]/not-found.tsx`; new `src/components/public-invoice-document.tsx` (server presentational: doc header, display amount, parties, status blocks) and `src/components/public-invoice-qr.tsx` (client island: prepare QR via BFF `/api/proxy/public-invoices/:token/prepare-qr`, local `qrcode` render of `qrString`, expiry/visibility, refresh read, notice texts); uses `PublicDocument`, `BadgeApp`, `AlertApp`/notes, `ButtonApp`. No workspace chrome, no Bearer token. |
| Design | Reference: `b-pages.html?p=public` (states `open/qr/unavailable/review/paid/notfound`; evidence `public_*`). DESIGN §7 public shell, §8.2 public document + QR box, §10; UX PG-PUB-1 [C] (PRIORITAS: header dokumen; secondary Petunjuk pembayaran + Perbarui status; tertiary sandbox note/parties). F-IDs F-INV-2, F-PAY-1; `UF-PUBLIC-1` (primary). |
| Tests | States: open (+ prepare pending → qr); unavailable (503/`Q`, refresh); review (no QR/actions); paid (no QR/actions); notfound identical 404 for malformed/unknown token, no workspace chrome/login redirect; QR cleared on state change/expiry; 429 copy; network/5xx read copy; 07 captures + keyboard + reduced motion; owner approval. |
| Flow results | `UF-PUBLIC-1` (primary) — pending. |
| Advisors | None. |
| Open items | Production QR uses only server `qrString`; live Xendit test-account checks remain a deploy gate. |

### S6 — PG-WS-2 Clients (pattern; branch `feat/screen-clients`)

| Field | Detail |
|---|---|
| Change | `src/app/(workspace)/clients/page.tsx`, rewrite `src/components/ClientsManager.tsx` into server list + client leaves (`client-create-form.tsx`, `client-search.tsx` if needed) using `CardApp`, `Field`/`InputApp`, `ButtonApp` soft/primary, `ListPagination`, `EmptyState`/`ErrorState`; retire `@/components/ui` from these files. |
| Design | UX PG-WS-2 [C]+[D]; DESIGN §8.3 (Clients row: header + primary “Tambah client” inline form, search, hairline rows, pagination) and §8.1–8.2; PRIORITAS: Daftar client; secondary add form + search. F-ID F-WORK-1. |
| Tests | Loading skeleton rows; empty “Belum ada client” (form as next action) / miss “Client tidak ditemukan” + “Hapus pencarian”; error + retry; 400 field copy (Nama/Email) + preserve input; ambiguous create copy + re-read; search URL `search` reset page 1; pagination; 07 at 4 viewports; owner approval. |
| Flow results | `UF-FREELANCER-3` — pending. |
| Advisors | None. |
| Open items | None. |

### S7 — PG-WS-3 Projects (pattern; branch `feat/screen-projects`)

| Field | Detail |
|---|---|
| Change | `src/app/(workspace)/projects/page.tsx`, rewrite `src/components/ProjectsManager.tsx` (server list + client form leaves: project form with milestone builder rows, conditional date/textarea, add/remove termin) using `SelectApp`, `Field`, `InputApp`, `TextareaApp`, `CardApp`, `RowCard`/rows, `ListPagination`, states. |
| Design | UX PG-WS-3 [C]+[D]; DESIGN §8.3 (Projects row); PRIORITAS: Daftar project; secondary add form + client filter. F-ID F-WORK-2. |
| Tests | States: loading; empty / filtered-empty / no-clients (form shows “Belum ada client” + link PG-WS-2); create 400 field copy per field + preserve input; 404/403 client; ambiguous create copy; add/remove milestone (min 1, max 50); filters + pagination; success navigates PG-WS-4; 07 + owner approval. |
| Flow results | `UF-FREELANCER-3` — pending. |
| Advisors | None. |
| Open items | Client name lookup via `GET /api/clients` (omit when unresolved). |

### S8 — PG-WS-4 Project & milestones (pattern; branch `feat/screen-project-detail`)

| Field | Detail |
|---|---|
| Change | `src/app/(workspace)/projects/[projectId]/page.tsx`, rewrite `src/components/MilestoneAction.tsx` as `milestone-actions.tsx` (ghost confirm-progress with consequence; inline due-date form + “Terbitkan invoice” confirm; “Buka invoice”; back row) using `CardApp`, `StatusBadge` (Milestone tones), `Field`/`InputApp`, `ButtonApp`. |
| Design | UX PG-WS-4 [C]+[D]; DESIGN §8.3 (Project & milestones row), §3 milestone statuses; PRIORITAS: Daftar milestone; secondary issue/confirm; tertiary project meta/back. F-IDs F-WORK-2, F-INV-1. |
| Tests | States: loading; absent 404 card; empty milestones text; confirm-progress success + repeat idempotent; invalid trigger/state copy “Status milestone berubah. Muat ulang.”; issue READY: agreed date read-only vs required date; missing/conflicting due copy; 409 “Milestone ini sudah ditagih.” + reread + existing invoice link; ambiguous write copy; NEVER email/invoice from confirm; 429; 07 + owner approval. |
| Flow results | `UF-FREELANCER-3`, `UF-FREELANCER-4` — pending. |
| Advisors | None. |
| Open items | None. |

### S9 — PG-WS-5 Invoices (pattern; branch `feat/screen-invoices`)

| Field | Detail |
|---|---|
| Change | `src/app/(workspace)/invoices/page.tsx`, `src/lib/api/invoices.ts`, `src/components/invoices-screen.tsx` (header toggle + inline form context), `invoice-create-form.tsx` (client form: SelectApp client, Rp nominal, date, soft submit), `invoice-filter.tsx` (client, status, due from/to, soft Terapkan, ghost reset), `invoices-list.tsx` (rows + StatusBadge + ListPagination); old `InvoiceCreateForm.tsx` retired. |
| Design | UX PG-WS-5 [C]+[D]; DESIGN §8.3 (Invoices row), §3 invoice badges; PRIORITAS: Daftar invoice; secondary form + filters. F-ID F-INV-1. |
| Tests | States: loading; empty / filtered-empty / no clients; invalid date range copy; create 400 field copy; ambiguous create copy; 404/403 client; filters URL + page reset; row → PG-WS-6; 07 + owner approval. |
| Flow results | `UF-FREELANCER-3` — pending. |
| Advisors | None. |
| Open items | None. |

### S10 — PG-WS-7 Proposals (pattern; branch `feat/screen-proposals`)

| Field | Detail |
|---|---|
| Change | `src/app/(workspace)/proposals/page.tsx`, `src/lib/api/proposals.ts` (list parse/query/guard), `src/components/proposal-filter.tsx` (SelectApp status/jenis, soft Terapkan, ghost reset, context notice + reset), `proposals-list.tsx` (rows with type/version chip/badge/reason clamp/due/“Tinjau”, empty/filtered-empty/error/invalid/out-of-range states, `ListPagination`). |
| Design | UX PG-WS-7 [C]+[D]; DESIGN §8.3 (Proposals row), §3 proposal types/statuses; PRIORITAS: Daftar proposal; secondary filters + context notice. F-IDs F-AGENT-1/2/3. |
| Tests | States: loading; empty “Belum ada proposal” + CTA “Buka Dashboard” → PG-WS-1; filtered-empty “Hapus filter”; 400 filter; 403; `status=ADVISORY` entry from Dashboard; context filters invoiceId/milestoneId + reset; row → PG-WS-8; 07 + owner approval. |
| Flow results | `UF-FREELANCER-4`, `UF-FREELANCER-6` — pending. |
| Advisors | None. |
| Open items | No write action on this page. |

### S11 — PG-WS-9 Payments (pattern; branch `feat/screen-payments`)

| Field | Detail |
|---|---|
| Change | `src/app/(workspace)/payments/page.tsx`, `src/lib/api/payments.ts` (list parse/query/guard/labels), `src/components/payment-filter.tsx` (SelectApp status/sumber, soft Terapkan, ghost reset, context notice + reset), `payments-list.tsx` (Payment row + “Buka invoice” link, empty/filtered-empty/error/invalid/out-of-range states, `ListPagination`). |
| Design | UX PG-WS-9 [C]+[D]; DESIGN §8.3 (Payments row), §3 payment status/source; PRIORITAS: Daftar pembayaran; secondary filters/context. F-IDs F-PAY-1/2, F-AGENT-3. |
| Tests | States: loading; empty “Belum ada pembayaran” + CTA “Buka invoice” → PG-WS-5; filtered-empty; 400 filter; 403; row “Buka invoice” → PG-WS-6; no fabricated invoice labels; 07 + owner approval. |
| Flow results | `UF-FREELANCER-5`, `UF-FREELANCER-6` — pending. |
| Advisors | None. |
| Open items | Payments lack invoice reference/description (FE_CONTRACT §9, PG-WS-9). |

### S12 — PG-WS-10 Audit (pattern; branch `feat/screen-audit`)

| Field | Detail |
|---|---|
| Change | `src/app/(workspace)/audit/page.tsx`, `src/lib/api/audit-events{,.spec}.ts` (audit list parse/query/guard/labels), `src/components/audit-list.tsx` (History rows + “Buka proposal” link only when `proposalId` exists, context-empty / empty + CTA “Buka Dashboard” → PG-WS-1, out-of-range/error/invalid states, `ListPagination`), `src/components/proposal-history.tsx` (reuses shared `auditActorLabel`). |
| Design | UX PG-WS-10 [C]+[D]; DESIGN §8.3 (Audit row); PRIORITAS: Daftar riwayat tindakan; secondary “Buka proposal”/context; tertiary actor/version. F-ID F-AGENT-4. |
| Tests | States: loading; empty “Belum ada riwayat tindakan.” + CTA “Buka Dashboard” → PG-WS-1; context-empty + “Hapus filter”; 400 filter; 403; “Buka proposal” → PG-WS-8 only when proposalId exists; outcome labels accepted vs failed vs unconfirmed; 07 + owner approval. |
| Flow results | `UF-FREELANCER-6` — pending. |
| Advisors | None. |
| Open items | None. |

### S13 — PG-WS-11 Security (pattern; branch `feat/screen-security`)

| Field | Detail |
|---|---|
| Change | `src/app/(workspace)/settings/security/page.tsx`, `src/components/security-form.tsx` (identity / password / session `CardApp`s, `Field`+`InputApp`, `AlertApp`, `ButtonApp`, shared `ConfirmDialog` destructive dialog, local logout ghost block) on the r2 DS; no legacy `ui.tsx`/`data-state.tsx` on the route. |
| Design | UX PG-WS-11 [C]+[D]; DESIGN §8.2 (Dialog/confirm copy, Alert, Field), §10; PRIORITAS: Ganti kata sandi; secondary identity + logout-all; tertiary local sign-out. F-ID F-AUTH-1. |
| Tests | States: loading; error + retry; password 400 field errors / “Kata sandi saat ini tidak sesuai.”; success clears inputs + message; logout-all dialog focus trap/Esc/return focus; unknown outcome → Alert “Belum bisa memastikan semua sesi berakhir.” stay on page + local sign-out separate; local logout clears cookie; 429; 07 + owner approval. |
| Flow results | `UF-FREELANCER-1` — pending. |
| Advisors | None. |
| Open items | None. |

### FIX-L — Loading entrance motion (post-S13; branch `fix/loading-double-enter`)

| Field | Detail |
|---|---|
| Change | Remove `page-enter` from the 11 workspace Suspense loading fallback wrappers (`src/app/(workspace)/**/page.tsx`) so only resolved content/error states animate; add `src/app/enter-motion.spec.ts`; update 8 loading-state selectors in 7 PG `verify.mjs`; add `design/evidence/07/enter-motion/**` (cross-route 07 probe). Follow-up FIX-L2 (owner: "animasi double nya masih ada"): `@keyframes skeleton-pulse` starts at `opacity: 1` → `0.55` and `Skeleton` adds `motion-safe:opacity-100` so the loading skeleton no longer fades in before the content entrance. |
| Design | DESIGN §5/§9 motion: entrance plays once on resolved content; the loading skeleton keeps its `skeleton-pulse` only; reduced motion skips the entrance. No token/scope/flow/endpoint/dependency change, so no 05 re-audit. |
| Tests | `enter-motion` 07 probe: 11 workspace routes + `skeleton.pulseStartsFull` + reduced motion, 13/13 PASS; unit `enter-motion.spec.ts` 3 tests (vitest 204); all 13 PG suites re-run green; gates eslint/tsc/vitest/build. |
| Flow results | n/a (presentation fix, no flow change). |
| Advisors | None. |
| Open items | Owner review before it folds into S14. |

### FIX-S — Workspace shell kit (post-S13; branch `feat/app-shell-navigation`)

| Field | Detail |
|---|---|
| Change | Apply the DS kit shell to the workspace: vendor/adapt `AppShellApp`, `SidebarApp`, `HeaderApp`, `BreadcrumbApp` (+ `SeparatorApp`, app-owned sidebar/sheet/tooltip primitives) under `src/components/tagihin/`; wire `(workspace)/layout.tsx` + `workspace-navigation.tsx`: sticky 56 px header with breadcrumb, 256 px sidebar collapsible to a 48 px rail (tooltips, `Ctrl/Cmd+B`, cookie `sidebar_state`), 288 px mobile sheet below 1024 px; keep skip link, focus trap, 44 px targets and `LogoutButton`. |
| Design | Owner request approved 2027-01-02 ("lanjut shell"); DESIGN r3 §5/§7/§8 + UX shell note. No token/scope/flow/endpoint/dependency change; affected 05 re-audit r8 required before coding. |
| Tests | Done: PG-WS-1 shell/geometry/mobile/keyboard checks updated (81/81, 26 captures incl. collapsed rail, rail tooltip, sticky scrolled header, mobile sheet); pattern PGs activeNav check desktop-only + empty at 768/360 (closed sheet); WS-2/WS-4 date checks use today's WIB date; unit `shell.spec.ts` (5 tests); all 13 suites + `enter-motion` (12/12) green; gates green. |
| Flow results | n/a (presentation/navigation shell; flows unchanged). |
| Advisors | None. |
| Open items | Owner review before S14. |

### FIX-P — Page transition (post-S13; branch `feat/app-shell-navigation`)

| Field | Detail |
|---|---|
| Change | Move the `page-enter` entrance from resolved page/component roots to a pathname-keyed page-region wrapper inside `<main>` (`workspace-navigation.tsx`); remove `page-enter` from the 12 workspace content roots; keep the skeleton pulse starting at full strength; update `enter-motion` unit/07 checks and PG `verify.mjs` header selectors. |
| Design | Owner feedback 2027-01-02 (loading→loaded transition still awkward); DESIGN r4 §5/§7/§8.2: entrance plays once per route change on the page region (skeleton included); the skeleton→content swap is instant inside it with no second animation. No token/scope/flow/endpoint/dependency change; affected 05 re-audit r9 required before coding. |
| Tests | Done: `enter-motion` 07 14/14 (11 routes: one region `page-enter`, same DOM node before/after swap, only the region animates `page-enter`, loading wrapper inside region with no own entrance, skeleton pulse 0.997–1; `queryNavigation.keepsRegion` 0 new starts on same-pathname pagination; `reducedMotion.noEntrance`); unit `enter-motion.spec.ts` 3 tests (vitest 204); 40 header selectors updated to `main .page-enter header` in 7 suites + 7 loading selectors `main > [aria-busy="true"]` → `main [aria-busy="true"]` in 6 suites; all 13 suites re-run green; gates green. |
| Flow results | n/a (presentation only). |
| Advisors | None. |
| Open items | Owner review before S14. |

### FIX-T — Sidebar/breadcrumb label clipping (post-S13; branch `feat/app-shell-navigation`)

| Field | Detail |
|---|---|
| Change | Fix clipped descenders in the workspace shell: `SidebarMenuButton` labels `text-[0.875rem] leading-none` → `leading-5` (14/20 px), remove `leading-none` from `BreadcrumbApp` items (13/18 px token line-height); add unit lock + PG-WS-1 `shell.labels.descenders` check. |
| Design | Bug fix against DESIGN r3 shell typography (owner report 2027-01-02: sidebar text cut at the bottom). No token, layout, flow, endpoint or dependency change; no DESIGN revision or re-audit required. |
| Tests | Done: PG-WS-1 82/82 (`shell.labels.descenders`: 8 labels 14/20, breadcrumb 13/18, box ≥ 1.25× font, overflow hidden) + 26 captures; unit `shell.spec.ts` 6 tests (vitest 205); all 13 PG suites + `enter-motion` 14/14 re-run green; gates green. |
| Flow results | n/a (presentation only). |
| Advisors | None. |
| Open items | Owner review before S14. |

### FIX-R — Sidebar rail motion (post-S13; branch `feat/app-shell-navigation`)

| Field | Detail |
|---|---|
| Change | Tween the desktop sidebar rail collapse/expand: width 256↔48 px on the sidebar and its layout gap (200 ms `cubic-bezier(.2,.8,.2,1)`, `overflow: hidden`), labels fade out 100 ms / fade in 150 ms after a 75 ms delay, brand lockup cross-fades to the compact mark, icons stay 44×44, tooltips/mobile sheet unchanged, reduced motion instant; add PG-WS-1 + unit checks. |
| Design | Owner approved option B (2027-01-02: "boleh opsi b"); DESIGN r5 §5/§7/§8.2/§9 rule 25 scoped exception/§11 (commit `450a269`). No token/scope/flow/endpoint/dependency change; affected 05 re-audit r10 READY at `f2fb06f` (0 findings) before coding. |
| Tests | Done: PG-WS-1 85/85, 0 console errors, 28 captures — adds `shell.rail.motion` (only `sidebar-container` + `sidebar-gap` transition `width` at 200 ms `cubic-bezier(0.2,0.8,0.2,1)`; mid-tween width strictly between 48 and 256 with equal gap; label/expanded-brand opacity mid-values; compact brand hidden until its 150 ms fade after the 75 ms delay; −14 px header/group/footer translate; fluid buttons 44 px tall; no layout-property transitions outside the scoped pair; final 48/256 px + 44×44 items; tooltip/cookie/Ctrl+B unchanged), `reducedMotion.rail` (instant 256→48→256 swap, 0 running transitions, computed 0s durations and delays) and `shell.rail.logoutNotice` (failed rail logout via intercepted 500 → `role=alert` notice portaled to `body`, `position: fixed` at left 54 px beside the 48 px aside, 240 px wide, within the viewport and hit-testable while the sidebar stays `overflow: hidden`), plus new captures `state_sidebar_rail_tween_1280x800.png` and `state_sidebar_rail_logout_error_1280x800.png` and updated collapse check (labels faded to opacity 0, still in DOM); unit `shell.spec.ts` 7 tests (vitest 206); all 13 PG suites + `enter-motion` 14/14 re-run green with regenerated artifacts (WS-1 85/85, AUTH-1 55/55, WS-6 71/71, WS-8 66/66, PUB-1 64/64, WS-2 115/115, WS-3 132/132, WS-4 114/114, WS-5 144/144, WS-7 121/121, WS-9 125/125, WS-10 110/110, WS-11 112/112); gates green. |
| Flow results | n/a (presentation only). |
| Advisors | None. |
| Open items | Owner review before S14. |

### FIX-A — AvatarApp kit parity (post-S13; branch `feat/avatar-kit`, stacked on `feat/app-shell-navigation`)

| Field | Detail |
|---|---|
| Change | Adapt `AvatarApp` at full DS kit v1.0.0 API parity into `src/components/tagihin/avatar-app.tsx`: `type` initials/image/icon (`UserRound` icon fallback), sizes `xs` 24 · `sm` 32 · `md` 36 · `lg` 40 · `xl` 100 + aliases `default`/`sm-ui`/`lg-ui`, optional `status` dot (online/offline/busy/away), explicit `fallback` + name-derived initials default, hairline ring, `forwardRef`, `data-ui-id`/`data-type`/`data-size`; migrate the 3 workspace call sites (header `sm`, sidebar + rail `md`); restore `--radius-pill: 999px` in `src/app/globals.css` `@theme` so the already-used `rounded-pill` utility resolves (DESIGN §5 pill radius, currently 0 px across badges/chips/avatars); add unit + PG-WS-1 checks. |
| Design | Owner approved option A (2027-01-02: "opsi A, sekarang aja"); DESIGN r6 §6 token block (`--radius-pill: 999px`, 6 radii), §8.1 Avatar row, §8.4 overrides, §11 (commits `8a0232e` + `d0843db`). No colour/type/spacing/shadow, flow, endpoint or dependency change (Lucide + Radix already declared); affected 05 re-audit r11 READY at `8a0232e` and r12 READY at `025e3cc` (0 findings) before coding. |
| Tests | Done: new `avatar-app.spec.ts` 8 tests (default pill/ring/tokens, fallback precedence, full size ladder + aliases + 12 px floor, icon `UserRound`, image-only-with-src + source class lock, status tones/labels/sizes, forwardRef/displayName/rest props, no "KW"/dark) + `globals.spec.ts` radius-pill lock (`999px`) → vitest 214. PG-WS-1 86/86, 0 console errors, 28 captures — adds `shell.avatars` (expanded header 32 px `sm` + sidebar 36 px `md`, collapsed header + rail 36 px `md`, restored profile; initials `SA`, 12 px/500 `ink-secondary` on `surface-muted-2`, radius 999 px on root/fallback/ring, 1 px `divider` hairline ring, workspace chip radius 999 px, rail/profile exclusivity). All 13 PG suites + `enter-motion` 14/14 re-run green with regenerated artifacts (WS-1 86/86, AUTH-1 55/55, WS-6 71/71, WS-8 66/66, PUB-1 64/64, WS-2 115/115, WS-3 132/132, WS-4 114/114, WS-5 144/144, WS-7 121/121, WS-9 125/125, WS-10 110/110, WS-11 112/112); gates green. |
| Flow results | n/a (presentation only). |
| Advisors | None. |
| Open items | Owner review before S14. |

### FIX-C — cn text-token merge fix (post-S13; branch `fix/cn-text-tokens`, stacked on `feat/avatar-kit`)

| Field | Detail |
|---|---|
| Change | Register the 10 DESIGN §3 text roles (`display`, `stat-xl`, `stat-md`, `h1`, `h2`, `h3`, `body`, `body-strong`, `small`, `caption`) as font-size values in `extendTailwindMerge` inside `src/components/tagihin/cn.ts`, so `text-*` size roles and `text-*` colours no longer collide in `cn`; add `cn.spec.ts` unit locks + PG-WS-1 `typography.badge` check (BadgeApp 12/600 caption). |
| Design | Bug fix against DESIGN §3 typography and §8.1 component specs (badges 12/600, captions 12/16); owner approved follow-up ("oke boleh" 2027-01-02) after FIX-A reported it. No DESIGN/token/API/flow/dependency change; no DESIGN revision or re-audit required (same class as FIX-T). |
| Tests | Done: new `cn.spec.ts` 4 tests (vitest 218); PG-WS-1 87/87, 0 console errors, 28 captures — `typography.badge` (dashboard version chip 12 px / 12 px / 600 `ink-secondary` on `surface-muted` radius 999 px); all 13 PG suites + `enter-motion` 14/14 re-run green with regenerated artifacts (WS-1 87/87, AUTH-1 55/55, WS-6 71/71, WS-8 66/66, PUB-1 64/64, WS-2 115/115, WS-3 132/132, WS-4 114/114, WS-5 144/144, WS-7 121/121, WS-9 125/125, WS-10 110/110, WS-11 112/112); gates green. |
| Flow results | n/a (presentation only). |
| Advisors | None. |
| Open items | Owner review before S14. |

### E1 — Playwright smoke (branch `feat/e2e-playwright`) — dependency approval

| Field | Detail |
|---|---|
| Change | **Ask the owner first**, then add dev dependency `@playwright/test` (`package.json`, `package-lock.json`) + `playwright.config.ts`; `tests/e2e/auth.spec.ts` (login, neutral error, logout, logout-all, expired-session redirect), `dashboard.spec.ts` (totals, queue filter/page, agent check), `proposal-review.spec.ts` (revise/approve/skip, stale), `public-invoice.spec.ts` (valid, invalid token, review/paid states). Deterministic synthetic records; no live Xendit/Resend; no public simulation endpoint. |
| Design | UX [B] UFs; FE_CONTRACT §6; platform §7 tests; FE_DECISIONS #11 gate. |
| Tests | `npx playwright test` in the test environment; gate commands + `npm run build`. |
| Flow results | `UF-FREELANCER-1/2/3/4` + `UF-PUBLIC-1` smoke — pending. |
| Advisors | None. |
| Open items | Dependency install + browser download require explicit owner approval (kit rule). |

### S14 — Final pass and release (branch `feat/p0-final-pass`)

| Field | Detail |
|---|---|
| Change | `README.md` (env/config + local backend start `../tagihin-backend`, demo notes, 07 fixture/rerun pattern, deployment/trusted-ingress/Xendit notes); `docs/FE_NOTES.md` (6z final pass + kit feedback section); dead legacy files removed (`src/components/ui.tsx`, `data-state.tsx`, `AgentCheckButton.tsx`, root `list-pagination.tsx` — zero remaining imports); final evidence `design/evidence/07/final/**`; `docs/STATUS.md` gate log. No new features, no app source fixes needed by the final replay. |
| Design | All approved specs; 03F full pass per PG (final captures in `design/evidence/07/<PG>/`, all 13 PGs H/N/C/T/K PASS); DESIGN §9 negative rules 1–27 and §11 self-check re-verified against the running app (tables in `design/evidence/07/final/REPORT.md`). |
| Tests | Done: gates green — eslint 0 errors (1 pre-existing warning in `docs/prompts/frontend/showcase/scripts/verify.mjs`), `tsc --noEmit` OK, vitest 218 (20 files), `next build` OK. All 13 PG suites + `enter-motion` re-run on the final build with regenerated artifacts (WS-1 87/87, AUTH-1 55/55, WS-6 71/71, WS-8 66/66, PUB-1 64/64, WS-2 115/115, WS-3 132/132, WS-4 114/114, WS-5 144/144, WS-7 121/121, WS-9 125/125, WS-10 110/110, WS-11 112/112, enter-motion 14/14; 0 console errors). Final `design/evidence/07/final/verify.mjs`: 78/78 — 7/7 UF end-to-end replays incl. denial, recovery, 360 px mobile sheet; 52/52 viewport matrix cells (13 PG × 360×640, 768×1024, 1024×768, 1280×800; one h1, overflow ≤0, 0 targets <44 px, min font ≥12 px, 0 tiny text). Final greps: raw colours outside `globals.css` 0, legacy imports 0, 41 `"use client"` modules with per-route islands recorded, `any` 0, `.catch(() =>` 3 reviewed safe JSON-body/cleanup parses, `bg-[--x]` 0, inline colour styles 0; no real secrets tracked (`.env` ignored); all 13 `docs/UX.md` STATE loading lines exercised. E1 e2e not run — `@playwright/test` dependency deferred without explicit approval. |
| Flow results | All 7 UFs PASS on the final build (expected vs actual, evidence, result per UF in `design/evidence/07/final/REPORT.md`; checks `uf.freelancer1..6` + `uf.public1`): **UF-FREELANCER-1** PASS (6 checks — neutral denial copy, valid sign-in, wrong current field copy + change-password success, local sign-out, `/login?returnTo=/payments` recovery); **UF-FREELANCER-2** PASS (5 — dashboard totals/queue/preview, kind filter + reset, agent check result + trace + advice href, ADVISORY list 5 rows, 360 mobile sheet open/Escape); **UF-FREELANCER-3** PASS (3 — add client, create project + milestone → project detail, create one-off invoice → manage page + share URL/copy action); **UF-FREELANCER-4** PASS (3 — review reason/facts/history, revise to v2, approve dialog → outcome + invoice link); **UF-FREELANCER-5** PASS (3 — open invoice, dated promise unchanged due, manual transfer → Lunas + payment history); **UF-FREELANCER-6** PASS (2 — audit list + email outcomes, row → proposal review with history); **UF-PUBLIC-1** PASS (4 — public document without workspace chrome, QRIS test QR, refresh status, unknown token identical 404). |
| Advisors | None. |
| Open items | Owner signed off 2027-01-02 ("oke gas lulus, siap rilis ya?"); `feat/p0-final-pass` (9cb1d65 + sign-off docs commit) is merged into local `main` by fast-forward; with explicit owner permission ("oke boleh aku izinin", 2027-01-02) `main` was pushed to origin/main (`eadbfea`) and annotated tag `v1.0.0` created/pushed on `eadbfea`; hosting deploy + production gates remain ops/owner actions. Release/deploy gates (ops/owner): production `APP_ORIGIN`/`PUBLIC_APP_URL`/`FRONTEND_URL` alignment; trusted ingress + `TRUST_PROXY_HOPS`; Xendit test-account QR/callback verification. E1 Playwright dependency install deferred without explicit approval. Legacy bridge tokens now unused (cleanup needs DESIGN token amendment + 05 re-audit). Remote branch `wildan-tagihin` was not fetched, merged or touched (work stays stacked on `main` 80a2a5c). |

## Final-pass acceptance checks (07 + 03F)

- Every PG resolves per 07 scope: `lab` PGs vs their approved lab captures (`03a`/`03a-b`) at matching viewports/states; `pattern` PGs against their own `[C]+[D]` + `PRIORITAS` + DESIGN §7–8 (no page PNG required, app screenshots mandatory).
- 03F H/N/C/T/K PASS for every rendered PG (including `pattern`); C3 ratios use the DESIGN §2 values; T1 ≥ 12 px text and ≥ 14 px body; 44 px targets; no nested cards; at most one filled primary; focus visible everywhere; reduced motion honoured.
- Every `STATE` from `docs/UX.md` [C] observed in the app (loading, empty with CTA, error + retry, forbidden/404, submitting, notices, partial, outcomes); every UF step incl. recovery and denial exercised; results recorded in this plan's Flow results column or the 07 report.
- AUDIT consistency: any scope/flow/endpoint/dependency/design-token change after READY goes back through owner approval and an affected re-audit (05) before coding.

## Step → status checklist (initially `todo`)

```text
F1 tokens + legacy bridge ......... done
F2 DS primitives + adapters ....... done
F3 contract alignment ............. done
R1 brand rebrand r2 ................ done
S1 PG-WS-1 Dashboard (+07) ........ review
S2 PG-AUTH-1 Login (+07) .......... review
S3 PG-WS-6 Invoice privat (+07) ... review
S4 PG-WS-8 Tinjau proposal (+07) ... review
S5 PG-PUB-1 Invoice publik (+07) ... review
S6 PG-WS-2 Clients (+07) .......... review
S7 PG-WS-3 Projects (+07) ......... review
S8 PG-WS-4 Project detail (+07) ... review
S9 PG-WS-5 Invoices (+07) ......... review
S10 PG-WS-7 Proposals (+07) ....... review
S11 PG-WS-9 Payments (+07) ........ review
S12 PG-WS-10 Audit (+07) .......... review
S13 PG-WS-11 Security (+07) ....... review
FIX-L loading entrance motion ....... review
FIX-L2 skeleton pulse start phase .... review
FIX-P page transition ............... review
FIX-S workspace shell kit .......... review
FIX-T sidebar text clip ............ review
FIX-R sidebar rail motion ........... review
FIX-A AvatarApp kit parity .......... review
FIX-C cn text tokens ................. review
E1 Playwright smoke (approval) .... todo
S14 Final pass + release .......... done
```
