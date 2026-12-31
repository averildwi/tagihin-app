# 01 — Frontend brief

> Track: **app** (01–07) — requires PRD and API_SPEC. For public pages (landing, portfolio, pricing, event) use [showcase/08-prompt-showcase.md](../showcase/08-prompt-showcase.md); this prompt never reads `SHOWCASE_*` files.

Save as `docs/FE_BRIEF.md`. Keep it short. Anything applicable you leave as `?` the AI must ask about, not guess.
Fill this after the backend PRD and API_SPEC are approved. This brief never adds features, roles or endpoints.

## Platform
- Platform: ? (`next` / `flutter`) — read only the requested sections of `platforms/<platform>.md`.
- Platform file path: ? (e.g. `docs/prompts/frontend/platforms/flutter.md`)
- After choosing, copy section 1 ("Brief additions") of the platform file to the end of this brief and fill it in.

## Inputs
- Repo layout: ? (`monorepo` / `separate repos`)
- Backend PRD: ? (path; for separate repos, for example `../kelasku-backend/docs/PRD.md`)
- Backend API spec: ? (path)
- Backend skills folder: ? (for example `../kelasku-backend/.opencode/skills`)   <- the contract points here
- Backend commit the specs were read at: ? (`git -C <backend> log -1 --format=%h`; for separate repos, so drift can be seen)
- Swagger in dev: ? (for example `http://localhost:3000/docs`)
- Frontend app folder: ? (for example `apps/web` or `.`)

## Product surface
- Main users and their device: ? (for example students on Android phones, teachers on phones or laptops)
- Role layers: ? (one app-wide role / app-wide + per-resource role, for example `GlobalRole` + `ClassRole` on a membership)
- Public screens (no login): ? (none / which)
- Core screens: ? (names now, confirm PG-IDs in 02; include the A/B/C screen, key role tasks, distinct layouts and high-risk interactions)
- UI language: ? (default Indonesian; API messages stay English and are mapped to UI copy)
- Date / time / number / currency format: ? (for example WIB, `id-ID`, Rupiah)

## Decisions to settle (Ask first, every platform)
- Refresh tokens on the backend: ? (default no: 7d token, a 401 means "log in again")
- API types: ? (handwritten from API_SPEC / generated). Generated only helps if the backend documents responses with `@ApiOkResponse`; most current backends do not.
- Global client state: ? (default none; the current user lives in one place)
- Dark mode: ? (none / follow system / toggle)
- Realtime: ? (none / from backend: namespace, events)
- File upload: ? (none / from backend: endpoint, types, max size)
- Push notifications: ? (none / from backend: device endpoint, events)
- Heavy libraries (map, charts, rich text, date picker): ?

## Design direction (used by prompt 03)
- Mood in 3-5 words: ?
- Core screen for A/B/C and first build: ? (one of the core screens above)
- References: ? (attach 3-5 screenshots or screen recordings, or write `none`). For each: file + timestamp if relevant -> what to take (e.g. headline contrast, list density, button press) -> what to avoid.
- Brand assets that already exist (logo, colors, fonts): ?
- Things you dislike and never want to see: ?
- Existing design doc to reuse: ? (for example `docs/design.md`)

## Design workflow (choose before 02)
- Mode: `figcraft-first` (editable FigCraft designs; `hybrid` adds isolated code experiments; `code-first` uses a coded lab without FigCraft).
- Project tier: `standard` (new MVP default; alternatives: `small` or `full`). Confirm compatibility and coverage in the kit README (`../00-README.md` → Mode dan tier). Never infer write permission.
- All modes: use the required viewports from platform section 3. List any extra targets in the platform additions.
- Critical flows beyond the main job of each role: `none` or list the jobs and risks. Confirm the UF-IDs in UX [B]. Other flows still require app tests.

### FigCraft only (skip for `code-first`)
- Confirmed in-scope modules and exceptions: ? (match the PRD and Out of scope). Approve designs by module. Cover all applicable roles, states and themes.
- FigCraft MCP project alias or local CLI path: ?; session: `headless` (or explicitly choose `live`). Project output folder: `design/` (separate from the kit); document: ? (e.g. `design/MyApp.figcraft`); approved local assets: `none` or list.
- Authorize phase 03 to create/edit this design, index, backups, captures and prototypes inside that folder: `no` (set `yes` explicitly). 05-07 read only. No remote sharing or publishing.
- Hybrid only: interactions to prove in an isolated coded sample: ?

## Design integrations (optional)

Blank or disabled = off. FigCraft is independent. Only for enabled advisors, follow `integrations/00-integrations.md`. Use one row per skill or MCP; `Phases` are 02, 03, 05, 06 execution or 07. Source is not installation permission.

| ID | Kind | Enabled | Platform | Phases | Scope / mode | Source / ref |
|---|---|---|---|---|---|---|
| ui-ux-pro-max | skill | no | all | 02,03,05,07 | usability, type, visual review | project skill path + version if known |
| 21st.dev | mcp | no | all | 03 | inspiration-only: layout patterns | configured server alias |

- `Enabled`: `yes` / `no`; platform: `next` / `flutter` / `all`. Use a separate `next` row for `inspiration-and-components`. Flutter is `inspiration-only`. Replace example sources with actual IDs, paths or aliases, never credentials.
- Remote reference search: `no` (`yes` allows generic queries only).
- Retrieve component source: `ask`. Hosted generation: `ask`. Spend credits: `ask`. Add a dependency for an integration: `ask`. Each may be tightened to `no`, never pre-approved.
- Share project files, screenshots or private data: `no`. Publish: `no`.

## Deploy / constraints
- Distribution: ? (web: hosting + origins in the backend `FRONTEND_URL` / app: APK, Play Store internal testing, TestFlight)
- Deadline: ? (for example lomba, demo date)

## Out of scope (frontend v1)
- ?

## Platform additions
<paste section 1 of the platform file here and fill it in>
