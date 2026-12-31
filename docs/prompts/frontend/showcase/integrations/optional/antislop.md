# antislop | local skill

Apply [integration rules](../00-integrations.md) first. ID: `antislop`. Upstream and setup: https://github.com/miqdadbadjuber/anti-slop (MIT). Setup is separate from running the kit; never auto-install or update the skill, and never edit the owner's global antislop settings.

## Check the project copy

- Resolve the approved local copy by ID or `SKILL.md` and record its version/ref. Prefer the project copy when one exists; a global copy may be used only if the brief names it.
- Antislop is a filter, not a style guide: it does not choose colors, fonts or layouts. The direction comes from the approved brief, references and `docs/SHOWCASE_DESIGN.md`; in L2, from each direction's concept and Design Read.
- `DESIGN.md` in antislop maps to `docs/SHOWCASE_DESIGN.md` from L3 onward. Never create a parallel `DESIGN.md` or `MASTER.md`.
- Follow the mode selected for the project or session (`during` or `after`). Resolve it as the skill instructs before the first UI, copy or comment action. Ask only if neither the brief nor the session chooses a mode, then stop until answered.

## Use by stage

- **L2 Direction:** before or while building each lab direction, write one Design Read line and the three dials (`ENERGY / RHYTHM / MOTION`) from that direction's concept. Apply the rules as a filter while coding and reviewing the lab route; record the Design Read, dials, fixes and a scoped Delivery Gate for the L2 preview. Do not turn the three directions into one house style and do not add nav, footer or content outside the brief to satisfy a whole-page checklist; mark those items out of L2 scope and defer to L3.
- **L3 System:** use the rule set to write DESIGN 10 negative rules and the purpose line for every retained technique (gradient, glow, shadow, grid texture, motion). The 11-section `SHOWCASE_DESIGN.md` is the design direction antislop needs; a direction-less draft is never approved.
- **L3 Build:** apply the approved negative rules and Delivery Gate checks while building each section. Keep a reason for every major visual decision in DESIGN; do not invent one in code comments after the fact.
- **L4 Polish:** run the Delivery Gate on the production build with the full report for the finished page: concrete evidence per item, zero open Hard Gate failures. Record the compact result or a repository-relative link in `design/showcase/evidence/integrations.md`; keep the full report in evidence when one is produced.

## Conflict and scope notes

- Hard Gate rules are blockers. Map them to showcase rubric rows where they overlap (for example R-02 copy to content checks, R-03/R-32/R-39 to A1-A4 and M3, R-17/R-18/R-36/R-38 to V3, R-23 to asset rows, R-25/R-07/R-01 to C1-C3/A4, R-40 to PF3 and the hero image rule). Fix and retest before delivery.
- Purpose-Gate items may stay only with a written reason and the approved role they serve; a technique without a reason is removed.
- The brief's fixed theme is an owner direction: a light-only showcase with dark mode explicitly out of scope is recorded as an owner decision, not treated as a missing toggle.
- UI copy written under `during` mode must follow the skill's copy rules, including its em dash ban. Do not retrofit approved owner text silently; if owner-supplied text conflicts, name the rule and ask.
- Keep the antislop report compact in the kit evidence. Raw tool transcripts or copied skill content are not deliverables.
