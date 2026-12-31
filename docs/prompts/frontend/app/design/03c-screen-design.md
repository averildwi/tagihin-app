# 03C — Review one module at a time

## Objective
Cover every in-scope PG by its approved reference, not by whatever PNGs exist.

## Required inputs
UX [A]–[D] for this module, both applicable role matrices, approved 03B system, platform section 3 and [index template](03e-design-handoff.md#index-template).

## Scope
Include auth, onboarding, settings and secondary routes. Resolve roles, ownership, data, actions, overlays, entry/exit, denial destinations and applicable states. Retain `n/a` reasons.

## Procedure
| UX [A] reference | Deliverable |
|---|---|
| `frame` | Editable base plus distinct variants for all applicable roles and states. Render at every required viewport. |
| `pattern` | Map [C]+[D] and `PRIORITAS` to approved shells, components, responsive behavior and states. No standalone frame or PNG. Review the app in 07. |

Name frames `PG / role or shared / state / viewport / theme`. Use instances, editable text and responsive constraints. Record shared defaults once and exceptions by PG and condition.

Before a module is presented for approval, run geometry QA on every new frame and review 3–4× zoom crops of dense controls: minimum text size, no clipping or overflow, spacing on the approved scale, labels contained in their controls, and consistent gaps. Keep the QA output and crops with the module evidence; fix shared defects at the master, never one frame at a time.

| Difference | Required evidence |
|---|---|
| Same UI across roles | One base naming covered conditions. Never map a denied role to privileged UI. |
| Shared state | One rendered pattern plus a PG/state rule. Map redirects to actual destinations. |
| Theme tokens only | Representative render and contrast for each affected pattern and required theme. |
| Different actions, navigation, layout, overlay or recovery on framed pages | Distinct variants at affected targets. |

## Validation
Apply [03F](03f-design-rubric.md) for 03C. Test long copy, counts, overflow, accessibility and input. Compare focus and headers. Fix shared drift at the master and recheck affected uses. A mapping is not a visual pass.

## Output
Show frame captures, pattern mappings, exceptions, evidence links and gaps. Record one owner decision per module and revision, including pattern-only modules.

## Stop conditions
Missing specs or invalid references → 02. Unsupported pattern → 03B or owner-approved core change. Resume at the first unapproved module. No 03D until all modules meet the gate and have approval.
