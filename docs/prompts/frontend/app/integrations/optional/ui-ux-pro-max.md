# UI UX Pro Max | local skill

Apply [integration rules](../00-integrations.md) first. ID: `ui-ux-pro-max`. [Upstream and setup](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). Setup is separate from running the kit.

## Check the project copy
- Resolve the approved project skill by ID or local `SKILL.md`. Verify version/ref, instructions, data and script location.
- Only reviewed, local read-only operations. If the script is missing, use approved written guidance and report the limitation. Never claim a search ran.

Example for a verified Python 3 install. Replace `<scripts>` with the resolved directory. Check `--help` before using flags; use the installed stack name for Next.js or Flutter, not a web default for Flutter.

```text
python "<scripts>/search.py" --help
python "<scripts>/search.py" "student home next lesson hierarchy" --design-system
python "<scripts>/search.py" "unread notice retry feedback" --domain ux
python "<scripts>/search.py" "schedule row large text" --stack flutter
```

## Use by phase
- **02:** check task order, labels, failure recovery and accessible alternatives. Keep visual advice out of UX.
- **03:** treat design-system output as candidates. Compare type, contrast, density and motion against the brief. Let each direction solve the same task differently; retain or reject suggestions based on the actual render.
- **05:** check existing specs locally for contradictions or missing states. A recommendation alone is not an audit failure.
- **06 execution / 07:** check platform-specific controls and feedback against the selected design. Verify APIs via platform section 8, not the skill's examples.

Do not use `--persist`, generate a parallel `MASTER.md`, export tokens or replace the selected design workflow with a generated preview. Only approved design decisions feed `docs/DESIGN.md`; its platform token file stays authoritative.
