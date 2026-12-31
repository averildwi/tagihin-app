# UI UX Pro Max | local skill

Apply [integration rules](../00-integrations.md) first. ID: `ui-ux-pro-max`. Upstream and setup: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill. Setup is separate from running the kit.

## Check the project copy

- Resolve the approved project skill by ID or local `SKILL.md`. Verify version/ref, instructions, data and script location.
- Only reviewed, local read-only operations. If the script is missing, use approved written guidance and report the limitation. Never claim a search ran.
- Check `--help` before using flags; use the installed stack name from the skill for `react-vite` or `next`, never a web default when the stack differs.

```text
python "<scripts>/search.py" --help
python "<scripts>/search.py" "cultural editorial landing hero typography" --design-system
python "<scripts>/search.py" "mask collection grid contrast focus" --domain ux
python "<scripts>/search.py" "scroll reveal reduced motion" --stack <verified stack name>
```

## Use by stage

- **L2 Direction:** use search output as candidates for type scale, contrast, density, responsive behavior and motion; compare per direction against the brief. Never let the same recommendation collapse A, B and C into one look; record which candidate was kept or rejected and why.
- **L3 System:** check DESIGN token roles, type scale, spacing, motion table and effect x mode matrix for gaps. Candidates only; `docs/SHOWCASE_DESIGN.md` stays authoritative.
- **L3 Build / L4 Polish:** check observed problems on this render (hierarchy, contrast, focus, density, responsive behavior, feedback) against the approved design. Recommendations alone are not FAIL; map real issues to rubric IDs and retest. Do not start a redesign from a generic recommendation.

## Do not

- Do not use `--persist`, generate a parallel `MASTER.md`, export tokens or replace the selected design workflow with a generated preview.
- Do not use remote services, send project files or screenshots, or install dependencies as part of an advice run.
- Only approved design decisions feed `docs/SHOWCASE_DESIGN.md`; the token file named in the brief stays authoritative.
