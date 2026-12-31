# 03D — Prototype primary and critical flows

## Objective
Verify the main job of each role and every approved critical path.

## Required inputs
UX [B], approved instances and mappings from 03C, hybrid experiments if applicable. Local fake data only; never collect credentials or contact the backend.

## Scope
Prototype `primary` and `critical` UFs. Keep `secondary` and `supporting` UFs for 06/07 app tests, not prototype passes.

## Procedure
- Show each path separately: start, role-specific actions, destinations, back/close, safe cancellation, recovery and denial where specified.
- For a `standard` non-core step use a minimal `prototype-only` view from [D] and approved components. Test the actual transition. Never count it as a final frame, core PG or implementation reference.
- Replay in presentation mode. When supported, export local HTML per flow page and replay offline. Record warnings and lost interactions. Provide a tested FigCraft alternative when HTML falls short.

## Validation
Apply [03F](03f-design-rubric.md) P1–P2. Check dead ends, hidden hotspots and cross-role navigation. Compare all named hybrid experiments with frames. An inspector or simulation cannot prove real auth, persistence, input, device or accessibility behavior.

## Output
Record diagram, revision, path results and prototype-only steps in the [index](03e-design-handoff.md#index-template). List deferred device checks for 06/07.

## Stop conditions
Unclear or changed flows → 02. If a non-core step cannot demonstrate a required risk, request promotion via 02/03C. Never skip a step. Return design differences to 03B/C. Require passing paths and owner approval before 03E.
