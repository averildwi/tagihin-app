# Tagihin: Design System

**Status: Soft Minimalism is the redesign direction, refined with the Lumbung template shell and Geist typography.** See [REDESIGN_PLAN.md](REDESIGN_PLAN.md) for what is taken from the Lumbung reference and what is left out. Screen behavior stays in [UX.md](UX.md).

## 1. Direction

**Meja Kerja Agent**, expressed through **Soft Minimalism**: white surfaces on a very light neutral canvas, near-black primary buttons, fine separators, and restrained status color. Group financial values for scanning and reserve the solid button for the next primary action. Use outline buttons or underlined links for secondary actions. Keep invoice backgrounds solid across states.

**Design dials: ENERGY 1 / RHYTHM 2 / MOTION 1.** Keep the workspace calm enough for financial decisions. Use repeatable rows, with breaks where the content changes from scanning to deciding or reading a document. Limit motion to interaction feedback and brief overlay transitions; no entrance choreography.

| Reference | Take | Do not take |
|---|---|---|
| Google Stitch: Dashboard Soft Minimalism, 1280 px and 360 px | Shared shell, white panels, black primary action, compact rows, and amounts grouped beside their labels. | Sample data or percentages as product requirements; desktop density copied directly to mobile. |

Three signature decisions:

1. Use an action queue with aligned rows and separators. Summary amounts sit in one composition, not five floating cards competing with the queue.
2. Put evidence and review version close to the decision. Align financial values with tabular numerals; reserve mono for versions, invoice references, and tool-trace metadata.
3. Reserve near-black fill for primary actions; retain a distinct blue focus outline and teal selected-navigation mark. Use semantic colors for statuses with readable labels. The public invoice uses plain language, prominent amount/status, and no workspace chrome.

**Shared visual motif:** Place the authoritative value beside its qualifier: the amount beside its category or status, and the saved proposal version beside its decision status. Keep the pair together when it wraps. Separate groups with whitespace and separators so readers can tell where one task ends and the next starts.

| Core screen | Primary focal point | Supporting hierarchy |
|---|---|---|
| Dashboard (`PG-WS-1`) | The action queue: its title and first actionable rows lead the workspace. | Keep all five totals in one summary group with individually labeled amounts. The check trace and pending preview support the queue without competing for attention. |
| Review Proposal (`PG-WS-8`) | The decision on the saved version. | Lead from version/status through evidence and the saved action preview to the decision. Keep any explanation about unsaved edits next to approval. History follows the decision in reading order. |
| Public invoice (`PG-PUB-1`) | The amount and its customer-facing status, as one visual group. | Keep due date and parties legible but secondary. Payment instructions sit below the document details when available. |

## 2. Color roles

Light only. The neutral values were aligned with the Lumbung reference template during the redesign and keep AA contrast. Use only the foreground/background pairs specified below.

| Role | Light | Use |
|---|---|---|
| `canvas` | `#FAFAFA` | Very light neutral page background |
| `surface` | `#FFFFFF` | Document, fields, panels, and print-safe QR quiet zone |
| `surface-muted` | `#F5F5F5` | Selected rows, status fills, neutral callouts and skeletons |
| `border` | `#71717A` | Control outline and meaningful separators |
| `divider` | `#E5E5E5` | Panel outlines and passive row separators |
| `control-soft` | `#85858D` | Softer control outline used by the Dashboard scope |
| `ink` | `#0A0A0A` | Headings, body, amounts, QR modules |
| `ink-muted` | `#52525B` | Supporting copy, placeholders and disabled-control labels |
| `primary` | `#171717` | Near-black primary action fill and underlined text links |
| `primary-fg` | `#FAFAFA` | Text on primary |
| `danger` | `#9C2637` | Error text, destructive action fill, error boundaries |
| `danger-fg` | `#FFFFFF` | Text on danger |
| `warning` | `#80500C` | Waiting or uncertain outcome text and outline |
| `success` | `#11634E` | Recorded, paid, or completed state text and outline |
| `info` | `#2458BD` | Information and review status text and outline |
| `focus` | `#2458BD` | Focus outline with a visible offset |
| `accent` | `#007B70` | Selected-navigation mark only; never used as text |

WCAG contrast (rounded). These are the permitted text pairs:

| Text | `surface` | `canvas` | `surface-muted` |
|---|---:|---:|---:|
| `ink` / `primary` | 19.80:1 | 18.97:1 | 18.16:1 |
| `ink-muted` | 7.73:1 | 7.41:1 | 7.09:1 |
| `info` | 6.55:1 | 6.28:1 | 6.01:1 |
| `danger` | 7.65:1 | 7.33:1 | 7.01:1 |
| `warning` | 6.84:1 | 6.55:1 | 6.27:1 |
| `success` | 7.20:1 | 6.89:1 | 6.60:1 |

`primary-fg` on `primary`: **17.18:1**. `danger-fg` on `danger`: **7.65:1**. For UI parts against `surface` / `canvas` / `surface-muted`, respectively: `border` **4.83 / 4.63 / 4.43:1**; `control-soft` **3.66 / 3.51 / 3.36:1**; `focus` **6.55 / 6.28 / 6.01:1**; `accent` **5.16 / 4.95 / 4.74:1**. A focus ring sits against the surrounding light surface via an offset, including around filled buttons. Do not lower text contrast with opacity on hover or disabled states.

## 3. Status mapping

Each entry gives **label → bg / text / border → optional icon**. Use Lucide (`lucide-react`, as selected in [FE_DECISIONS.md](FE_DECISIONS.md)), 16 px with 2 px stroke. Use a glyph when it helps distinguish nearby states or actions, for example a lock for a blocked milestone or a check for a recorded payment. Omit it when the text already scans clearly, and hide redundant icons from assistive technology. Status remains readable without icon or color. For sandbox invoice `PAYMENT_REVIEW`, the public label is exactly the full label below; the internal label may be shorter. P1 mappings are reference only, not P0 screens.

| Entity / status | Indonesian UI label | Tokens (bg / text / border) | Icon |
|---|---|---|---|
| Milestone `BLOCKED` | “Belum siap ditagih” | `surface-muted / warning / warning` | `Lock` |
| Milestone `READY` | “Siap ditagih” | `surface-muted / success / success` | `CircleCheck` |
| Milestone `INVOICED` | “Sudah ditagih” | `surface-muted / info / info` | `FileText` |
| Invoice `OPEN` | “Belum dibayar” | `surface-muted / ink-muted / border` | `Clock` |
| Invoice `PAYMENT_REVIEW` | “Pembayaran terdeteksi, sedang ditinjau” | `surface-muted / info / info` | `ScanSearch` |
| Invoice `PAID` | “Lunas” | `surface-muted / success / success` | `CircleCheck` |
| Payment `DETECTED` | “Terdeteksi” | `surface-muted / info / info` | `ScanSearch` |
| Payment `RECORDED` | “Tercatat” | `surface-muted / success / success` | `CircleCheck` |
| Proposal `ADVISORY` | “Saran” | `surface-muted / ink-muted / border` | `Info` |
| Proposal `PENDING` | “Menunggu tinjauan” | `surface-muted / warning / warning` | `Clock` |
| Proposal `SKIPPED` | “Dilewati” | `surface-muted / ink-muted / border` | `SkipForward` |
| Proposal `CANCELLED` | “Dibatalkan” | `surface-muted / ink-muted / border` | `Ban` |
| Proposal `APPROVED` | “Disetujui, sedang diproses” | `surface-muted / info / info` | `Clock` |
| Proposal `EXECUTED`, email | “Email diterima penyedia untuk dikirim” | `surface-muted / success / success` | `CircleCheck` |
| Proposal `EXECUTED`, settlement | “Pembayaran tercatat” | `surface-muted / success / success` | `CircleCheck` |
| Proposal `FAILED` | “Email gagal dikirim” | `surface-muted / danger / danger` | `CircleX` |
| Proposal `UNCONFIRMED` | “Hasil pengiriman email belum terkonfirmasi” | `surface-muted / warning / warning` | `CircleHelp` |
| Offer `PUBLISHED` (P1) | “Diterbitkan” | `surface-muted / info / info` | `FileText` |
| Offer `ACCEPTED` (P1) | “Diterima” | `surface-muted / success / success` | `CircleCheck` |
| Offer `SUPERSEDED` (P1) | “Diganti versi baru” | `surface-muted / ink-muted / border` | `History` |
| Cost `PLANNED` (P1) | “Direncanakan” | `surface-muted / ink-muted / border` | `Calendar` |
| Cost `PAID` (P1) | “Dibayar” | `surface-muted / success / success` | `CircleCheck` |

| Additional indicator | Indonesian UI label | Tokens (bg / text / border) | Icon |
|---|---|---|---|
| Computed overdue: `OPEN` and WIB date after `dueOn` | “Lewat jatuh tempo” | `surface-muted / warning / warning` | `ClockAlert` |
| Reconciliation `NEEDS_REVIEW` | “Perlu rekonsiliasi” | `surface-muted / warning / warning` | `ScanSearch` |
| Trace `OK` / `ERROR` | “Berhasil” / “Gagal” | `surface-muted / success / success` or `surface-muted / danger / danger` | `CircleCheck` / `CircleX` |
| Public sandbox payment | “Mode uji coba. Tidak ada pembayaran sungguhan.” | `surface-muted / info / info` | `Info` |

The overdue marker does not imply reminder eligibility; promises and current eligibility are separate. Do not expose internal QR lifecycle states or a per-resource role chip.

## 4. Typography

Use `next/font/google` in the root layout with CSS variables: Geist (`latin`, variable weight, `--font-geist-sans`) and Geist Mono (`latin`, weights 400/500, `--font-geist-mono`). Geist was selected by the owner from the Lumbung reference template because its tighter, more deliberate forms read well for this workspace. Use Geist for amounts and tabular numerals; mono is for compact technical metadata only. Keep paragraphs at or below `65ch`; long facts and email text wrap.

Geist keeps labels and aligned rupiah amounts easy to scan in dense billing lists. Geist Mono separates version numbers, invoice references, and trace metadata from prose so readers can recognize or compare exact values without making the entire workspace feel like a terminal.

| Style | Size / line height | Weight |
|---|---|---:|
| Display | 36 / 44 px | 700 |
| H1 | 28 / 36 px | 700 |
| H2 | 20 / 28 px | 600 |
| H3 | 16 / 24 px | 600 |
| Body | 16 / 24 px | 400 |
| Small | 14 / 20 px | 400 |
| Caption | 12 / 16 px | 500 |
| Numerals (summary) | 24 / 32 px | 600 |

Invoice hero amount uses Display with tabular numerals; list amounts use Small with tabular numerals, aligned to the end at table widths. Interactive labels use Small with weight 600. Use Body for inputs, including at 360 px.

## 5. Space, radius, elevation, motion

- Spacing units: 4, 8, 12, 16, 24, 32, 48, 64 px. Use 12 px between compact row items, 16 px mobile shell padding, and 24–32 px for separated content blocks. Default controls are at least 44 px high. Tap targets remain at least 44 × 44 px even when an icon is 16 px.
- Radii: 4 px compact indicator; 8 px control; 12 px panel/dialog; full radius only for pill badges. Use 1 px borders and no resting shadow; overlay dialog and toast only may use the overlay shadow. Focus outline: 2 px, 2 px offset.
- Motion: 120 ms control feedback, 180 ms overlays, one standard ease. Reduced-motion mode removes transitions and loading animation; static skeletons and text continue to show state. Avoid layout-shifting entrance animation.

## 6. Tokens file

Target: the `@theme` block in `src/app/globals.css`. The following is the exact design token source for implementation. Load the two font variables in the layout as described in section 4; set the root body to the resulting `font-sans`. No base-library remapping is needed for local UI primitives.

```css
@theme inline {
  --color-canvas: #FAFAFA;
  --color-surface: #FFFFFF;
  --color-surface-muted: #F5F5F5;
  --color-border: #71717A;
  --color-ink: #0A0A0A;
  --color-ink-muted: #52525B;
  --color-primary: #171717;
  --color-primary-fg: #FAFAFA;
  --color-danger: #9C2637;
  --color-danger-fg: #FFFFFF;
  --color-warning: #80500C;
  --color-success: #11634E;
  --color-info: #2458BD;
  --color-focus: #2458BD;
  --color-accent: #007B70;

  --font-sans: var(--font-geist-sans), system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;
}

@theme {
  --text-display: 2.25rem;
  --text-display--line-height: 2.75rem;
  --text-display--font-weight: 700;
  --text-h1: 1.75rem;
  --text-h1--line-height: 2.25rem;
  --text-h1--font-weight: 700;
  --text-h2: 1.25rem;
  --text-h2--line-height: 1.75rem;
  --text-h2--font-weight: 600;
  --text-h3: 1rem;
  --text-h3--line-height: 1.5rem;
  --text-h3--font-weight: 600;
  --text-body: 1rem;
  --text-body--line-height: 1.5rem;
  --text-body--font-weight: 400;
  --text-small: 0.875rem;
  --text-small--line-height: 1.25rem;
  --text-small--font-weight: 400;
  --text-caption: 0.75rem;
  --text-caption--line-height: 1rem;
  --text-caption--font-weight: 500;
  --text-numerals: 1.5rem;
  --text-numerals--line-height: 2rem;
  --text-numerals--font-weight: 600;
  --font-weight-control: 600;

  --spacing-unit: 0.25rem;
  --spacing-compact: 0.5rem;
  --spacing-row: 0.75rem;
  --spacing-gutter: 1rem;
  --spacing-section: 1.5rem;
  --spacing-block: 2rem;
  --spacing-region: 3rem;
  --spacing-page: 4rem;
  --spacing-target: 2.75rem;
  --spacing-icon: 1rem;
  --radius-indicator: 0.25rem;
  --radius-control: 0.5rem;
  --radius-panel: 0.75rem;
  --radius-pill: 9999px;
  --shadow-overlay: 0 8px 24px rgb(24 24 27 / 16%);
  --ease-ui: cubic-bezier(0.2, 0, 0, 1);
  --default-transition-duration: 120ms;
  --default-transition-timing-function: var(--ease-ui);

  --breakpoint-phone: 22.5rem;
  --breakpoint-tablet: 48rem;
  --breakpoint-laptop: 64rem;
  --breakpoint-wide: 80rem;
  --container-paper: 44rem;
  --container-sign-in: 28rem;
  --container-workspace: 80rem;
  --container-reading: 65ch;
}

:root {
  --outline-width: 2px;
  --outline-offset: 2px;
  --duration-overlay: 180ms;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --default-transition-duration: 0ms;
    --duration-overlay: 0ms;
  }
}
```

Use semantic utilities such as `bg-primary`, `text-ink`, and `rounded-control`. For explicitly timed animations, use a reduced-motion override as well; do not assume a transition token changes keyframe animations.

## 7. Layout shells

Breakpoints: 360 px minimum; 768 px tablet; 1024 px laptop; 1280 px wide. Keep a logical reading order when columns appear. Max widths below exclude external gutters.

| Shell | Max content width | Navigation and behavior |
|---|---|---|
| Public | 704 px (`paper`) | 360: one document column, no private nav. 768/1024/1280: keep the same order and centered document width; body text left-aligned. |
| Auth | 448 px (`sign-in`) | 360: wordmark and form in one column. 768/1024/1280: centered container, left-aligned form and explanations, no sidebar. |
| `FREELANCER` | 1280 px (`workspace`) inside content area | 360: labeled menu and one content column. 768: menu remains compact; use columns only where content fits. 1024: sidebar plus main area. 1280: stable sidebar and larger content gutters; use paired content where UX defines it. |

```text
PUBLIC (360+)      AUTH (360+)         WORKSPACE (360-1023)    WORKSPACE (1024+)
[wordmark]         [wordmark]          [workspace] [menu]    [nav] | [workspace/header]
[document header]  [sign-in heading]   [page heading]         [nav] | [page content]
[document body]    [form + feedback]   [page content]         [exit]| [page content]
```

## 8. Components

Use the local UI base. Unless unavailable or inapplicable, interactive states are: **hover** changes surface or underlines; **focus-visible** gets the offset outline; **active** gives immediate border/underline feedback; **disabled** uses `surface-muted` and `ink-muted` with no interactive affordance; **loading** keeps the control width, announces progress, and prevents repeat submit; **invalid** uses `danger` with text and associated field feedback. Static blocks do not receive fake interactive states. Keep text contrast across all variants.

Use native buttons for actions and native links with valid destinations for navigation. Give every control an accessible name. Associate each visible field label with its input and connect help or error text through `aria-describedby`; use `aria-invalid` for invalid entries. Keyboard focus follows reading order. Set pointer affordances consistently in the base style for enabled buttons and links, with a distinct disabled affordance for disabled controls.

| Component / shared pattern | Variants, sizing, and states |
|---|---|
| Button / link | Primary, neutral, destructive, and text link. Buttons use 44 px minimum height and 8 px radius. Primary/danger keep approved foreground pairs; use underline or border feedback without changing text opacity. Link visibly underlined on hover and focus, with a persistent underline in running text. |
| Text field / textarea | Default/password/date and multiline. At least 44 px, Body text; wrap multiline proof/email. Error helper below, visibly paired with its label. Placeholder uses `ink-muted`, never replaces a label. |
| Select / checkbox | Use named labels and standard keyboard operation; 44 px interactive target. Selected/checked has text plus a mark; invalid has helper text. Preserve the selection during a failed read. |
| Confirm dialog | Primary or destructive confirmation; the dialog is named by a title that states the action. Move focus into the dialog on open, keep keyboard focus within it while open, support Escape to dismiss, and return focus to the originating control (or the next logical control if it no longer exists). Inline result/error where possible. Use panel radius and overlay elevation. |
| Toast / inline feedback | Success, error, info; short result only, announce without taking focus. Keep outcomes needed for review in the page. A dismiss action has an accessible label and button states. |
| List / table | Single-line or stacked metadata. On narrow screens use stacked row content, no horizontal spill. Use proper table headers at table widths; align amounts to end. Only actual links/actions receive focus; selected rows carry a visible marker. |
| Card / section | Bordered panel or unboxed section. Panel radius only on true section containers; use separators inside a group. Static cards do not hover; an actionable summary uses an explicit link. |
| Badge / status | Pill with label and optional icon; follow section 3. Long labels wrap or move to a text line. Never use a badge as the only source of error or critical copy. |
| Pagination / URL filters | Numbered footer with active page and previous/next, compact window on phone. Active page has text indication and semantic current state. Busy state does not erase filters. |
| Skeleton | Match summary, queue, preview or invoice fields; `surface-muted` placeholders; no fake focus or click. Progress conveyed with an accessible status, still legible with motion off. |
| Empty / retry / forbidden | Block title, optional explanation and one clear action. On refresh failure keep previously successful independent blocks where appropriate; do not show zero as a substitute for inaccessible data. |
| Offline / unavailable | Inline with failed area if possible. Provide read retry/status check; unknown mutation outcome stays visible until reconciled from persisted state. |
| Financial formatting | Align IDR via tabular numerals; date/time or absent value never blends into a monetary zero. On public invoice, keep the QR quiet zone on `surface` with `ink` modules and visible test-mode copy. |

## 9. Negative rules

1. No purple/indigo gradients or decorative gradient backgrounds.
2. No nested cards; separate sections with headings, spacing, or rules.
3. No emoji as icons and no mixing icon sets.
4. No raw color values or palette-step utilities in components; color literals live in the tokens file only.
5. No text below WCAG AA; no opacity hacks that reduce approved contrast.
6. No centered body paragraphs on app screens.
7. No icon-only control without an accessible label and visible focus state.
8. No full-screen spinner where the content shape is known; use a shaped skeleton.
9. No Tailwind v3 variable form such as `bg-[--x]`; use a semantic utility or `bg-(--x)`.
10. No inline `style={{ color: ... }}`.
11. No layout or page-level horizontal scrolling at 360 px.
12. No status expressed only by color, icon, or animation.
13. No desktop command-bar density on mobile and no workspace navigation or agent vocabulary on public invoices.
14. No generic “Terkirim” for email when the provider has only accepted it for sending.

## 10. Content and voice

Bahasa Indonesia, concise and neutral. Use verb-first action labels (“Tinjau proposal”, “Simpan revisi”, “Perbarui status”). Describe state and what the user can do next; avoid internal enum labels and vague success copy. Use `id-ID`, whole Rupiah (e.g. “Rp 1.800.000”), date-only business dates (e.g. “5 Jan 2027”), and WIB for displayed instants (e.g. “5 Jan 2027, 14.12 WIB”). Map English messages to user copy in `docs/FE_CONTRACT.md` when prompt 04 is approved; for known states use UX copy in the meantime.

## 11. Self-check

### Document checks

| Check | Result |
|---|---|
| Every PRD state-machine status has a mapping. | PASS; P1 explicitly marked. |
| Every specified text pair meets AA. | PASS for the documented pairs; rendered contrast still needs verification after implementation. |
| Section 6 matches the roles, type scale, and geometry in sections 2–5. | PASS; loading and interaction requirements are specified alongside tokens. |
| Negative rules are checkable in code or rendered states. | PASS; 360 px overflow and keyboard/state behavior also require rendered checks. |
| No component spec uses a raw color. | PASS. |

### Redesign acceptance on the rendered app

Run these checks alongside steps 5a–5c and 6 in [FE_IMPLEMENTATION_PLAN.md](FE_IMPLEMENTATION_PLAN.md). Record checks at 360, 768, and 1280 px, plus 1024 px for shell changes. These checks are pending implementation and browser verification.

| Screen | Observable acceptance |
|---|---|
| Dashboard (`PG-WS-1`) | The action queue is the focal point and all five totals remain distinct at 360 px, including with long Rp values. Queue entries stack without page overflow. A failed summary read shows an error instead of zero. |
| Review Proposal (`PG-WS-8`) | A long saved email, including an unbroken reference or link, wraps at 360 px. Unsaved edits keep approval unavailable and the reason visible beside it. With keyboard only, reach each labeled revision field and read its associated error; open confirmation, dismiss with Escape, and verify focus returns to the trigger. A failed history read offers retry and is visually distinct from an empty history. |
| Public invoice (`PG-PUB-1`) | Amount and status remain the main group at phone and wide widths, with no workspace navigation. When QRIS is available, the sandbox label is next to the instructions. Refresh from `OPEN` to `PAYMENT_REVIEW` and verify the QR and all payment instructions/actions disappear while the exact API status label remains visible. |
