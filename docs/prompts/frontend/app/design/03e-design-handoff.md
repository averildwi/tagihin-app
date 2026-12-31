# 03E — Hand off an approved revision

## Objective
Deliver one traceable, owner-approved design revision for audit.

## Required inputs
Approved UX [A] and selected [B] flows, 03A–D decisions, current design and exports. Use project-relative paths outside the kit.

## Scope
Only 03 writes design artifacts. Keep prior decisions and export folders intact. After approval put implementation and retest results in the plan or 07 report.

## Procedure
1. Start the index in 03B. Update it by module in 03C and selected flow in 03D.
2. Save and reopen the named revision. Resolve each frame by page and content. Inspect PNG labels, dimensions, states and assets. Separate rejected alternatives.
3. Write `docs/DESIGN.md` per [03 Output](../03-prompt-design.md#output), including revision and index path.

## Validation
- Reconcile `frame` and `pattern` PGs against UX [A]: no overlap, omissions or unapproved changes. Resolve every condition unambiguously.
- Verify successful selected paths, module/prototype approvals and [03F](03f-design-rubric.md) decisions before handoff.

## Output
### Index template
`design/DESIGN_INDEX.md`:

```text
Project / mode / tier:
UX [A] coverage: <approved source, first PG and core IDs>
Revision / export date: <rNN> / <YYYY-MM-DD>
Editable source: design/<project>.figcraft
Screens: design/exports/<revision>/
Prototypes: design/prototype/<revision>/ or tested FigCraft page
Required viewports and themes: <platform section 3 + brief, actual dimensions>
03A comparison + choice / 03B component and token mapping: <evidence + owner decisions>
03F: <links to reviews, retests and approved exceptions by scope>
Handoff: <pending | approved> / <owner decision reference and date>
```

**Modules.** One row per module. Preserve UX [A] reference types; group identical mappings by explicit PG list.

- `frame`: resolve each required viewport to its page/frame and PNG by folder or naming rule. Keep stable IDs where available. Describe shared state, role and theme coverage once.
- `pattern` (`standard` non-core only): link UX [C]+[D] to approved shell, component and state references in 03B and DESIGN 7–8. No page export. For a pattern-only module mark the frame column not applicable.
- Keep `prototype-only` views with their UF evidence, never in the final frame set. No `pattern` substitution in `full` or for a core PG.

| Module / PGs | Frame PGs and exports | Pattern PGs / shared rules and examples | Revision / owner decision |
|---|---|---|---|
| `<module / IDs>` | `<page + frame refs / PNG pattern>` | `<roles, states, themes → examples>` | `<revision / pending or approval reference>` |

- Exceptions only: `PG + condition → distinct variant/export, redirect or shared override + reason`. Include any scoped 03F decision. A gap is not an exception.
- Prototype evidence for primary and critical flows only: `UF-ID + role | start → expected vs actual destination | return/recovery | surface + result | evidence`. Record one prototype approval. All UX flows still need app tests.

## Stop conditions
- Require explicit handoff approval before 05. On resume match source, revision, date, folder and owner records. Stop on manual edits, ambiguity or mismatch; reconcile with the owner. Never overwrite approved work.
- Changes require a new revision. Reconfirm changed tier or core list in 02. Refresh affected exports and tests, including shared dependents. Explicitly reference prior approvals for unchanged modules. Renew affected decisions, handoff and audit before building.
