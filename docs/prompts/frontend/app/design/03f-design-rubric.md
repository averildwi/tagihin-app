# 03F — Design rubric

Shared checks, not a new stage. Use the active row. Apply compact evidence to rendered reviews, not UX planning.

## Scope and decisions

| Review | Apply to | Checks |
|---|---|---|
| 02 | Page Specs, routes and wireframes, including one-page mode | H1–H3, N1–N5 as planning constraints only. Cite UX elements and destinations, not visual verdicts. |
| 03A | First core PG: rendered A/B/C at required viewports | V for the set; H, N, C, T per variant using proposed tokens. Recheck V3–V5 and H, N, C, T on a mix. |
| 03A after selection (`code-first`) | Required lab PGs only | H, N, C, T, K; reuse matching evidence. |
| 03B | Foundations and rendered masters | C, T, K2; inventory states for K3. |
| 03C | Final frames and shared examples | H, N, C, T, K. For `pattern` PGs check mapping only until 07. |
| 03D | Prototype diagrams and tested paths | P |
| 05 | Existing evidence only | Verify coverage, comparison, fixes and exceptions against the approved revision. |
| 07 | Every app PG including `pattern` and `code-first` | H, N, C, T, K plus interaction and platform checks. |

### Compact evidence

Record the case once: `stage / PG or UF / role + state / variant or revision / viewport + theme`. Reuse existing review links. Account for every in-scope ID; group only where evidence covers the entire group. Omission never means PASS.

```text
PASS: <IDs> → <capture or source>; <measured IDs> → <values or measurement log>
N/A: <IDs> → <shared reason>
FAIL <ID> | <element + observed mismatch + evidence> → <fix + retest or approved exception>
UNVERIFIED <ID> | <missing evidence> → <next check>
```

- Expand only FAIL and UNVERIFIED. Never infer measurements, component links or live behavior from appearance. Keep before/after evidence for fixes.
- **MUST**: fix and retest. **SHOULD**: fix or get explicit owner approval of `ID + scope + reason + trade-off + decision reference`. Keep exceptions as FAIL with that decision. Revisit changed scope.
- Applicable UNVERIFIED checks block acceptance. Defer runtime-only checks to 07, never mark them passed. Never waive platform, access, state or interaction requirements.
- Gate the A/B/C comparison and selected work, not unrelated defects in rejected experiments. Report unresolved items at round limits. Scores and silence never grant approval.
- **Geometry QA (03B, 03C).** Before approval, every control with text needs bounding-box assertions (containment, overflow, equal gaps, optical centre) and 3–4× zoom crops in the evidence. Structural existence alone is not a visual PASS; exploration coordinates never carry over as production geometry.

## Visual direction

03A only. Compare like-for-like renders at the same viewport. Count each dimension once; do not count changing the UX focus or one edit twice. Cite recordings for motion. A missing observation is not a difference.

| Dimension | A | B | C |
|---|---|---|---|
| Layout structure | … | … | … |
| How the same focus stands out | … | … | … |
| Typography | … | … | … |
| Shape, material and depth | … | … | … |
| Illustration or motion | … | … | … |
| Signature choice → user benefit | … | … | … |

The last row is evidence for V2–V3, not a sixth dimension.

| ID | Level | Test |
|---|---|---|
| V1 | MUST | A/B, A/C and B/C each differ meaningfully on at least 3 of 5 dimensions. Name the differences for each pair; never average scores. |
| V2 | MUST | Identify one visible decision unique to each direction. Point to its element and show how both others differ. |
| V3 | SHOULD | Connect a concrete visual choice in each direction to an audience need or product trait from the brief. A mood label alone is insufficient. |
| V4 | MUST | Ignore palette, radius, shadow and ornamental swaps. Reject a pair if the underlying treatment is otherwise identical. Do not count cosmetic tweaks toward V1. |
| V5 | MUST | Preserve the same `PRIORITAS` focus, task, content and primary path. Check that the visual choice does not obscure reading or actions. Cite H/C/T and the action test. Do not trade them for novelty. |

## H — Hierarchy and focus

| ID | Level | Test |
|---|---|---|
| H1 | SHOULD | Name the first element noticed before reading details. Its size, contrast or placement must lead to the one `fokus` for this role and state, not a competing decoration. |
| H2 | SHOULD | Count high-emphasis blocks after the focus: at most two, both listed as `sekunder`. Name any tertiary block competing by size or color. |
| H3 | SHOULD | At most one filled primary action in the active view, including a FAB. Compare action and target, not labels: a tile and FAB that compose the same post are duplicates only if visible together, not on different pages. |
| H4 | SHOULD | Inspect the required phone viewport (platform section 3) at default text scale, including bars and safe areas. Without scrolling, show the full focus or summary. For long forms, lists or calendars show the first usable field, item or interval. |
| H5 | SHOULD | On task screens measure both: illustration ≤20% of viewport height; H4 focus within the top 60% when illustrated. Mascots only in one approved header, onboarding or empty states. Illustration-led onboarding and empty states skip size limits, not H1. |

## N — Navigation and shortcuts

| ID | Level | Test |
|---|---|---|
| N1 | SHOULD | Compare target PGs and parameters across tabs and tiles, including differently named links. A matching label alone is not proof. One primary route per destination per screen; a repeated destination needs an approved `shortcut` reason in `AKSI`. |
| N2 | SHOULD | Count dashboard shortcuts across groups: at most six. Use existing approved destinations for overflow. Do not cap catalogs, content lists or dedicated directories. |
| N3 | SHOULD | At each width, avoid a lone tile in the last row of a multi-column shortcut grid. Five in three columns is fine; seven in three leaves one. Reflow or use a list, never invent filler. |
| N4 | SHOULD | Compare the first and most prominent shortcut with the role's primary UF or owner-confirmed usage order. Cite the source; do not infer frequency from a sitemap. |
| N5 | SHOULD | Count bottom tabs (at most five); verify visible labels and an unambiguous active tab at each width. |

## C — Color

| ID | Level | Test |
|---|---|---|
| C1 | MUST | Map each functional color to a documented role, status or category. Compare like icons and states across the screen; the same meaning uses the same semantic role. |
| C2 | SHOULD | Use one dominant action accent and a common shortcut treatment. Additional status, category and data colors need a named mapping, not a different hue per tile. |
| C3 | MUST | Record composited contrast: normal or uncertain text ≥4.5:1, large text and essential indicators/boundaries ≥3:1. Check badge text vs fill and fill vs surroundings per theme. Report faint decorative fills without requiring a boundary ratio. |

## T — Typography and density

| ID | Level | Test |
|---|---|---|
| T1 | MUST | Inspect resolved type at default scale: ≥12 CSS/logical px for all text, ≥14 for body copy. Never shrink text to meet H4 or override user scaling. |
| T2 | MUST | Check the actual date, author and other metadata against C3, including muted opacity. Record size, weight and ratio; a passing title does not cover its caption. |
| T3 | SHOULD | Count distinct heading sizes in the rendered view: at most three. |
| T4 | SHOULD | Avoid a card inside another card. Identify any second independent surface, border or elevation and the grouping it serves. |
| T5 | MUST | Compare measured inter-block gaps with the spacing scale (DESIGN 5 once available). Distinguish token gaps from flexible space and system insets. |

## K — Consistency

| ID | Level | Test |
|---|---|---|
| K1 | MUST | Compare equivalent headers side by side at matching widths across pages and roles. Check title origin, type, height and action slots against the shell. Allow specified role actions and insets, not unexplained shifts. |
| K2 | MUST | Trace repeated cards, chips and controls to the same master and variants in FigCraft or shared component in code. Cite the link or source location and inspect the render. For controls with text, the master must also pass geometry QA (text contained, no overflow or clipping, equal gaps, optical centre), evidenced by bounding-box assertions and 3–4× zoom crops. |
| K3 | MUST | Map each applicable `STATE`, including platform states, to a lab preview, frame, variant or shared treatment per UX [A]. In 07 test every state in the app, including `pattern` PGs. Check denial destinations and `n/a` reasons. |

## P — Prototype

| ID | Level | Test |
|---|---|---|
| P1 | SHOULD | Inspect the presentation diagram: at most three outgoing connections per displayed frame and no crossing lines. Split views if needed, not product functionality. |
| P2 | MUST | Trace each role's primary UF and any critical UFs in focused presentations with start, destination and return/recovery. Leave secondary and supporting UFs for app verification. A tidy diagram is not evidence of a working path. |
