# FigCraft — local design workspace

Required for `figcraft-first` and `hybrid` only. Independent of optional advisors. Read the brief's Design workflow first. No credentials or remote servers needed.

## Access boundary
- Only 03A–E with explicit write approval may edit the named project `design/` folder. Never grant the repository root, home directory, backend or kit. Use approved local assets and anonymized fixtures only.
- No publishing, uploading, server joins or global configuration changes. Do not change modes without approval.
- **05–07 stop here:** inspect approved evidence read-only; matching PNGs need no server. If evidence is missing or changed, return to 03. Compare only matched captures; changed-pixel percentages are not verdicts.
- **Read-only 03:** follow [document readiness](../03-prompt-design.md#readiness) only and stop. Unavailable checks are `TOOL UNVERIFIED`. Do not open a session or probe directories to establish permission.

## Setup for 03
Once per approved setup, use the project MCP client or authorized local stdio. Windows example tested with CLI 0.21.0; replace paths with actual existing roots. The client launches the process and speaks MCP over stdin/stdout.

```powershell
$design = 'C:\Workspace\my-app\design'
& 'C:\Program Files\ArtCraft\FigCraft\figcraft-cli.exe' mcp --headless --automation-read-root $design --automation-write-root $design
```

| Session | Required behavior |
|---|---|
| Headless | One session, no window or concurrent app edits. Save before exit. |
| Live | Explicit request only. Enable agent access, restrict folders to approved roots, omit `--headless` and use `--when-closed error` if supported. Verify the visible window, path and document ID. No silent fallback. |

## Preflight
Only after `DOCUMENT READY` and explicit execution permission. This is an operational check, not a document review.

1. Check `figcraft-cli --version`, `mcp --help`, MCP `tools/list`, `list_commands` and `agent_folders` when available. Use installed schemas, not remembered defaults. See [upstream](https://github.com/storytold/figcraft) for setup.
2. Match tools, paths, permissions and rendering to the brief. Report the exact blocker and stop if anything required is unavailable.
3. With write approval, test a unique scratch document under the authorized root in a separate headless session, never on the owner's canvas. Create an editable frame, `screenshot`, `save_file`; in a fresh session `open_file`, `inspect_document` and check the child survived.

Report `TOOL READY` only after all required checks pass. A failed check means `TOOL BLOCKED`. Untested without a demonstrated failure means `TOOL UNVERIFIED`. Cite evidence and next action. Only READY allows work on the actual design.

## Editing and delivery
- Inspect via `design_documents`, `inspect_document` and `get_node` where available. Target the verified document, not the front tab or selection. Back up existing work. Stop on unsaved, unexpected or ambiguous changes. Never force reload or overwrite approved revisions.
- Use `create_node` and `run_command` with `list_commands` parameters. Prefer abort-on-error `batch` if supported. After a timeout inspect both operation and document before retrying.
- Save and reopen the named revision in isolation. Recheck page and frame IDs, links, variables and flows. Resolve by page, PG, contents and variant, never order or title alone.
- Capture distinct designs and shared examples. Inspect fonts, assets, viewport and clipping. Record warnings per [03E](../design/03e-design-handoff.md#index-template).
- `file.exportPrototypeHtml` exports one page with possible losses. Keep linked frames together where possible; otherwise verify module exports and cross-module paths in FigCraft. Replay the delivered prototype.
