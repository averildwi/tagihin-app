# 03B — Build the design system

## Objective
Turn the approved direction into reusable FigCraft foundations and masters.

## Required inputs
03A decision, UX [A] and 6, [03](../03-prompt-design.md) component requirements (DESIGN 8), platform section 3 and [FigCraft permissions](../integrations/figcraft.md).

## Scope
Use the authorized design document only. Include patterns needed by non-core PGs.

## Procedure
- Map semantic colors and modes, typography, spacing, radii, elevation, icons and motion including reduced motion to platform tokens.
- Build reusable masters for shared patterns and base controls. Bind variables. Use Auto Layout for reflow and variants for applicable interaction states.
- Before presenting masters for approval, run geometry QA and review 3–4× zoom crops of every interactive control: bounding-box assertions that text stays inside its control, no overlap or clipping, equal gaps, and optical centre for icons and badges. Exploration coordinates from 03A are not production geometry — rebuild masters from tokens and layout constraints (Auto Layout / hug / fill), never copied numbers. Keep the QA output and crops as evidence.
- Model shared empty, error, forbidden and platform states once. Map `pattern` groups to shells, masters and state treatments. Replace repeats in the chosen design with instances.

## Validation
Apply [03F](03f-design-rubric.md) for 03B to rendered examples, including fonts, color mappings and badge contrast. Inspect links and overrides. In a scratch copy, change a token or master and verify propagation. Never alter approved alternatives. A structural PASS (masters exist, variables bound, instances point to masters) without geometry QA and zoom crops is not evidence.

## Output
Save, inspect and show foundations, component sheet and deviations from the winner. Log evidence and revision in the [03E index](03e-design-handoff.md#index-template).

## Stop conditions
Return to 02 for unresolved composition or scope. Require explicit system approval before 03C.
