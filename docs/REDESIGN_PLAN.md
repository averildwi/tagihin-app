# Tagihin - Redesign plan (Lumbung reference)

**Status: Phases 0 to 4 and Phase 5 batch 1 landed in code.** Reference is copied, plan drafted, font adopted, neutral tokens aligned, primitives and sidebar shell restyled, Dashboard pilot applied, and the list pages (Clients, Proposals, Invoices, Payments, Audit) moved to the new tokens, panels, and mobile-safe stacked rows. Remaining Phase 5 batches cover detail and form pages plus auth and public pages. The reference file is `docs/reference/lumbung-panel-toko.html` and is not shipped to the browser.

## 0. Reference file

- `docs/reference/lumbung-panel-toko.html` is a single-file export of **AdminCN Free** by shadcn/studio (MIT), localized as "Lumbung - Panel Toko".
- It bundles all pages with hash routes (`#dasbor`, `#pengguna`, `#tabel`, `#form-vertikal`, `#form-horizontal`, `#validasi-form`, `#pengaturan`, `#masuk`, `#galat`, `#tidak-ditemukan`, and more), inline Tailwind v4 CSS, Geist and Geist Mono fonts, a Lucide SVG sprite, vanilla JS interactions, and base64 assets.
- Markup uses class aliases (`~card-1`, `~button`) resolved by an inline `KELAS` script, so the file is a compiled snapshot, not clean React source. Treat it as a visual and interaction reference, not code to paste.
- License: MIT, Copyright (c) 2026 shadcn/studio. Keep this notice in the repository while reference code or tokens are adapted.

## 1. Decisions

| Topic | Decision | Notes |
|---|---|---|
| Font | **Adopt Geist and Geist Mono** | Approved by the owner. Load with `next/font/google` in `src/app/layout.tsx` using `--font-geist-sans` and `--font-geist-mono`. `docs/DESIGN.md` section 4 and token block are updated. |
| Color and status tokens | Keep Tagihin semantic names and status colors | Map template values into existing tokens. Never rename tokens to `--background` or `--muted`. Control border stays `#71717A` because the template's `#e5e5e5` fails control contrast. |
| Theme | Light only, no theme toggle | Template ships `.dark`; Tagihin remains single light theme until a dark mode is explicitly approved and verified. |
| Shell | One workspace shell adapted from the template sidebar and topbar | Keep the labeled disclosure below 1024 px and the sidebar at 1024 px and above. Keep the public invoice shell free of workspace chrome. |
| Interaction code | Rebuild in React | Do not port the inline vanilla JS, class alias map, or bundled font and image data. |
| Charts and illustrative metrics | Do not adopt | The contract has no chart series, trend deltas, or percentage bars. |
| Other layouts and pages | Do not adopt | No extra layout variants, Pro links, email, calendar, chat, kanban, roles, billing pages, or extra auth flows. |

## 2. Taken from the template

| Template area | What we take | Used for in Tagihin |
|---|---|---|
| Theme tokens | Neutral surface hierarchy, near-black primary, muted surfaces, radius scale, numeric scale | `@theme` in `src/app/globals.css`, mapped to existing semantic token names |
| Workspace shell | Sidebar and topbar structure, menu grouping, active state, collapse, mobile drawer | `src/components/workspace-navigation.tsx`, `src/app/(workspace)/layout.tsx` |
| Base components | Card, button, input, select, badge/status, avatar, dropdown, dialog/sheet, tooltip, tab, skeleton, toast pattern | `src/components/ui.tsx`, `confirm-dialog.tsx`, `data-state.tsx` |
| Data tables (`#pengguna`, `#tabel`) | Toolbar filters, table layout, sorting, pagination, row actions, empty state | Clients, Proposals, Invoices, Payments, Audit |
| Detail pages (`#detail-pengguna`) | Detail plus side panel plus activity history | Project detail, invoice detail, proposal review |
| Forms (`#form-vertikal`, `#form-horizontal`, `#validasi-form`) | Label and field composition, validation errors, busy and disabled states, action placement | Client, project, invoice creation; security forms |
| Settings (`#pengaturan`) | Settings tabs, section grouping, danger zone, confirmation pattern | `/settings/security` |
| Auth and error pages (`#masuk`, `#galat`, `#tidak-ditemukan`) | Login card layout, error and not-found composition | `/login`, error and not-found boundaries |
| Dashboard (`#dasbor`) | Summary card hierarchy and activity panel composition | Dashboard `/`, preserving the five totals and the action queue, without charts or illustrative metrics |
| Interaction patterns | Sidebar, tabs, modal, dropdown, form validation, table paging | Reimplemented with existing React state and accessibility rules |

## 3. Not taken from the template

| Excluded | Reason |
|---|---|
| Raw HTML, compiled CSS, class alias map, inline vanilla JS, embedded SVG sprite | Conflicts with Tailwind v4 and Next.js, adds weight and a second styling pipeline |
| Base64 images, avatars, logo, favicon, embedded font data | Not Tagihin identity; fonts come from `next/font` |
| Sample content: people, store orders, emails, calendar events, dummy notifications | Violates `FE_CONTRACT` and antislop rules on fabricated data |
| Recharts visuals and statistic cards with deltas or trends | No chart data in the contract; Dashboard spec already omits illustrative percentages |
| Pages outside P0: email, calendar, chat, kanban, contacts, roles and permissions, profile or team pages, registration, forgot password, email verification, reset password, two-step auth, pricing, FAQ, onboarding | No such routes in Tagihin |
| All "Pro" links, upsell badges, GitHub buttons script | External or dead controls; must not be copied into navigation |
| Dark theme and toggle | `DESIGN.md` is light-only; a dark mode needs separate approval and verification |
| Extra shell layouts (full navbar, horizontal, split, icon menu, paper) | One workspace shell is enough for P0 |
| Components without real data or behavior: command search, notification panel, column pinning, toast library | Dead or placebo controls violate R-26; add later only with a real need |
| Template border `#e5e5e5`, muted foreground `#737373` on `#f5f5f5` | Too low contrast for control boundaries and secondary text in Tagihin surfaces |
| Initial implementation of the template's exact palette | Proposed for the pilot only after contrast and design checks; status tokens and control borders stay Tagihin |

## 4. Token mapping proposal

Current values stay unless the pilot row marks a change.

| Template token | Template value | Tagihin token | Proposal |
|---|---|---|---|
| `--background` | `#fff` | `--color-canvas`, `--color-surface` | Adopted `#FAFAFA` canvas and `#FFFFFF` surface. |
| `--foreground` | `#0a0a0a` | `--color-ink` | Adopted `#0A0A0A`; contrast measured in `DESIGN.md`. |
| `--primary` | `#171717` | `--color-primary` | Adopted `#171717` with `#FAFAFA` foreground. |
| `--primary-foreground` | `#fafafa` | `--color-primary-fg` | Adopted `#FAFAFA`. |
| `--muted` / `--sidebar` | `#f5f5f5` / `#fafafa` | `--color-surface-muted` | Adopted `#F5F5F5` for muted fills; sidebar uses white surface with divider border. |
| `--muted-foreground` | `#737373` | `--color-ink-muted` | Keep `#52525B` for text (AA on canvas and muted). |
| `--border` / `--input` | `#e5e5e5` | `--color-divider`, `--color-border` | Keep control border `#71717A`. Decorative dividers may use `#E5E7EB`. |
| `--ring` | `#a1a1a1` | `--color-focus` | Keep `#2458BD`. |
| `--destructive` | `#e40014` | `--color-danger` | Keep `#9C2637` for text and action contrast. |
| `--radius` | `0.625rem` (10 px) | `--radius-control`, `--radius-panel` | Keep 8 px control and 12 px panel unless pilot review decides 10 px reads better; then update both tokens and DESIGN. |
| Geist / Geist Mono | embedded | `--font-geist-sans`, `--font-geist-mono` | **Adopt**, replacing Inter and IBM Plex Mono. |

## 5. Screen mapping

| Tagihin screen | Template reference | Notes |
|---|---|---|
| `/login` | `#masuk` | Keep neutral login copy, field validation, returnTo, session expiry behavior. |
| `/` Dashboard | `#dasbor` | Take card hierarchy and activity panel; keep five totals, action queue, pending preview, agent check, without charts or deltas. |
| `/clients` | `#pengguna`, `#tabel` | Search, page, add-client form. |
| `/projects`, `/projects/[projectId]` | `#pengguna`, `#detail-pengguna`, forms | Readiness versus invoice due date; milestone actions. |
| `/invoices`, `/invoices/manage/[invoiceId]` | `#tabel`, `#detail-pengguna`, forms | Share, manual transfer, payment promises, review states. |
| `/proposals`, `/proposals/[proposalId]` | `#tabel`, `#detail-pengguna` | Saved version precedes approval; history paging and states. |
| `/payments`, `/audit` | `#tabel` | Filters, paging, detected versus recorded distinction, audit links. |
| `/settings/security` | `#pengaturan`, forms, dialog | Password change, logout all, danger zone wording. |
| `/invoices/[token]` (public) | No equivalent | Keep public paper-width shell without workspace chrome. |
| Error and not-found boundaries | `#galat`, `#tidak-ditemukan` | Match typography and hierarchy only. |

## 6. Start flow

### Phase 0 - Preparation

1. Preserve existing uncommitted work and pick the base branch after 5b and 5c are merged or rebased.
2. Keep `docs/reference/lumbung-panel-toko.html` out of `public/`.
3. Create a working branch such as `feat/p0-redesign`.

### Phase 1 - Plan and direction (this document)

1. Approve this breakdown and token proposals.
2. Update `docs/DESIGN.md` for approved direction changes. Font is already updated to Geist and Geist Mono.
3. Record every new reusable pattern in `docs/FE_NOTES.md` as units land.

### Phase 2 - Font and tokens

1. Replace Inter and IBM Plex Mono in `src/app/layout.tsx` with Geist and Geist Mono using `next/font/google`.
2. Update `src/app/globals.css` `@theme` font variables to `--font-geist-sans` and `--font-geist-mono`.
3. Apply any approved color or radius changes while keeping semantic token names.
4. Check contrast, focus outline, reduced motion, and that no page depends on old font metrics.

### Phase 3 - Primitives and shell

1. Restyle `src/components/ui.tsx`, `data-state.tsx`, `confirm-dialog.tsx`, and `list-pagination.tsx` without changing their behavior contracts.
2. Adapt `src/components/workspace-navigation.tsx` and `src/app/(workspace)/layout.tsx` to the template sidebar and topbar structure.
3. Keep every destination real; remove any template link or control that has no Tagihin route.
4. Verify 360, 768, 1024, and 1280 px, keyboard focus, Escape, and current section state.

### Phase 4 - Dashboard pilot

1. Apply the template dashboard composition to `src/app/(workspace)/page.tsx`.
2. Keep loading, empty, partial failure, 401/403, check pending, 429, and uncertain-result states.
3. No charts, percentage bars, or invented trend copy.
4. Verify with a synthetic API fixture before rollout.

### Phase 5 - Rollout batches

1. Lists and tables: Clients, Proposals, Invoices, Payments, Audit.
2. Detail and forms: Project detail, Invoice detail, Proposal review, Settings security.
3. Auth and public: Login, public invoice, error and not-found boundaries.
4. After each batch run `npm run lint`, `npm run test`, `npm run build`, and visual checks across 360, 768, 1024, and 1280 px.

### Phase 6 - Closure

1. Run the antislop Delivery Gate and record evidence.
2. Update the checklist in `docs/FE_IMPLEMENTATION_PLAN.md` and notes in `docs/FE_NOTES.md`.
3. Keep the MIT license notice for template-derived code or tokens.
