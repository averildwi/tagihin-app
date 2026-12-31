# 03A — Compare three directions

## Objective
Run A/B/C once on the first core PG. Explore composition, typography and motion, not three palette swaps.

## Required inputs
[03](../03-prompt-design.md) inputs, approved UX [A], [C]+[D] for the first PG and supplied references. Inspect references directly, never infer visuals from URLs.

## Scope
Keep `PRIORITAS`, role, task, content, fake data, primary action and return path identical. No production scaffold or backend calls.

## Procedure
- `code-first`: working variants with a switcher in an isolated browser or Flutter preview.
- FigCraft modes: editable exploration frames with clickable primary paths, never flattened screenshots. In `hybrid`, also isolate each named risky interaction in code.
- Capture every variant at each required viewport from platform section 3. Try the primary action and return. Watch motion live or recorded.

## Validation
- Apply [03F](03f-design-rubric.md#scope-and-decisions) for 03A. Compare all three pairs using [V1–V5](03f-design-rubric.md#visual-direction). Change emphasis techniques, never the UX focus.
- Check clipping, press/focus and loading. Distinguish simulations from deferred runtime tests including reduced motion.
- Make **at most 2 internal refinement rounds per variant**, separate from 07. Log `variant + viewport + ID/check → sign → change → retest`. Stop early when clean.

## Output
Show previews, switching instructions and captures. Fill the 03F comparison table with observed elements, then report `A/B, A/C, B/C → differences + count/5 + evidence`. Reuse across viewports only when supported. Recheck affected pairs after edits.

Use compact 03F results; link risks, fixes, reference takeaways and actual advisor use. Keep rejected work separate.

## Stop conditions
- Unknown screen, mood or reference? Ask once for clarification, missing files or permission to skip. Stop if required inspection is impossible.
- Resolve comparison blockers before asking for a winner. At the round limit report the blocker and stop. Do not silently drop a similar variant.
- Wait for owner selection. Render and retest any mix; it is not a fourth competitor. Require the 03F gate and explicit approval before advancing.
- `code-first` after selection: the winner is the first `lab`. Show one matching preview per additional `lab` PG, never `pattern` or `backlog`. Cover applicable roles, states and viewports, including the winner. Record evidence and owner approval in lab notes before DESIGN.
