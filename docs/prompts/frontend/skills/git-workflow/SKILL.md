---
name: git-workflow
description: Use whenever you change files in a git repository. Defines when and how the agent must branch, verify, stage and commit its own work on frontend apps (Next.js and Flutter).
---

# Git workflow (frontend)

## When to use

Always, as soon as you modify files in a git repository. This skill is mandatory, not advisory. It applies to the frontend app repository; a backend fix follows the backend repository's own `git-workflow` in its own branch and commit, never inside a frontend step.

## Rules

1. **Never work on `main` (or `development`).** Before the first edit, check the branch. If you are on `main`/`development`, create a branch:
   `feat/<topic>`, `fix/<topic>` or `chore/<topic>` (kebab-case, for example `feat/attendance-offline`).
2. **Commit after each finished unit of work**, the way a developer would: one screen, one flow, one feature, one fix, one refactor. Not one giant commit at the end, and not one commit per line.
3. **Atomic**: one commit = one complete change you can describe in one sentence. Code, types, copy, states, tests and any related generated file belong in the same commit. Unrelated cleanups get their own commit.
4. **Message format**: Conventional Commits, English, `type(scope): description`.
   - `type`: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `style`, `ci`. Nothing else.
   - `scope`: the module or folder name (`auth`, `attendance`, `screens`, `theme`, `api`). Omit it only for repo-wide changes.
   - `description`: lowercase, imperative ("add", not "added"/"adds"), no trailing period, max ~72 characters.
   - Add a body (after a blank line) only when the **why** is not obvious.
5. **Verify before every commit.** Run the gate for the selected platform (`platforms/<platform>.md` section 7, **Gate before every commit**) from the frontend app folder; in a monorepo, run it workspace-aware per the root `AGENTS.md`:
   - Next.js: `npx eslint .`, `npx tsc --noEmit`, and `npm run build` when config, `package.json` or the root layout changed.
   - Flutter: `dart format --output=none --set-exit-if-changed .`, `flutter analyze`, `flutter test`, and `flutter build apk --debug` when `pubspec.yaml`, `android/`, `ios/` or the env setup changed.
   - If the platform file does not define a gate for this app, use the scripts that exist in `package.json` / `pubspec.yaml`, and tell the user which commands were used.
   - If anything you are responsible for is red, fix it first. **Never commit red.** Never use `--no-verify`.
6. **Gate scope = the whole app, not only changed files.**
   - If errors sit in files you did not touch and were red before your change, do not hide them and do not fix them inside your feature commit. Tell the user once: "Pre-existing errors in `<files>` (not touched by this change)." Fix them in a separate `chore(<scope>)` or `refactor(<scope>)` commit when the user agrees.
   - If you edit such a file for your feature, it becomes yours: its errors must be fixed in that commit.
   - Never add lint/analysis-disable comments and never weaken the lint, analysis or TypeScript config (`eslint.config.*`, `analysis_options.yaml`, `tsconfig*.json`) to make the gate pass.
   - **Generator and codegen output** (files written by `create-next-app`, `shadcn init`, `flutter create`, `flutterfire configure`, `flutter pub add`, `dart run build_runner ...`) is committed **as generated**, one commit per tool or run, right after it runs, before any hand edit: `chore(web): scaffold next app with create-next-app`, `chore(ui): init shadcn`, `chore(flutter): scaffold app with flutter create`, `chore(deps): add <package> with flutter pub add`, `chore(firebase): configure flutterfire`. It passes the same gate; if it does not, that is a scaffold bug — report it to the user and commit as generated with the gate result in the body (`Generated code; gate: <result>`). Do not hand-fix or reformat generator output in that commit; the fix is a separate `refactor(<scope>)` commit.
   - Flutter extras: removing unused platform folders (`linux/`, `macos/`, `windows/`, `web/`) after `flutter create` is a separate `chore` commit after asking (`platforms/flutter.md` section 7). Packages added with `flutter pub add` belong to the step that first needs them; commit `pubspec.lock`. Codegen files (`*.g.dart`, `*.freezed.dart`) are committed only when the brief says so.
   - Build and tests have no exception at all. If they fail, find out whether your change caused it before committing; if they were already red before your change, stop and tell the user.
7. **Stage specific files**: `git add <path> <path>`. Never `git add .`, `git add -A` or `git commit -a`. Run `git status` and `git diff --staged` before committing and check that only intended files are staged.
8. **Never commit**: `.env*` (except `.env.example` and `env/*.example.json`), keys, tokens, credentials, `node_modules/`, `.next/`, `out/`, `build/`, `dist/`, `.dart_tool/`, `coverage/`, or local editor/OS files. Flutter generated files (`*.g.dart`, `*.freezed.dart`) only when the brief says to commit them. If one is staged, unstage it (`git restore --staged <file>`) and make sure `.gitignore` covers it.
9. **Do only local commits.** Never `push`, `merge`, `rebase`, `reset --hard`, `commit --amend` of pushed commits, or `push --force` unless the user explicitly asks in this conversation.
10. **Report after each commit**: one line with the short hash and the subject, for example
    `Committed a1b2c3d feat(auth): add login screen`.
11. If a hook or check fails, fix the cause and create a **new** commit. Do not amend or bypass.
12. Do not change git config (user, email, hooks).

## Procedure (follow exactly)

```bash
# 0. once, before the first edit
git status
git branch --show-current            # if main/development:
git switch -c feat/<topic>

# 1. ... implement one unit of work ...

# 2. verify (platform section 7 gate)
# Next.js:
npx eslint .
npx tsc --noEmit
# Flutter:
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
# build step from platform section 7, only when rule 5 requires it
# Next.js:
npm run build
# Flutter:
flutter build apk --debug

# 3. stage precisely and review
git status
git add lib/api/attendance.ts lib/features/attendance/attendance-screen.tsx lib/features/attendance/attendance-screen.test.tsx
git diff --staged

# 4. commit
git commit -m "feat(attendance): add offline attendance screen"

# 5. report
git log -1 --format="%h %s"
```

## Good example

```text
feat(auth): add login screen
fix(attendance): map 403 to forbidden state
refactor(theme): move status colors into theme extension
test(attendance): cover offline state
chore(web): scaffold app with create-next-app
chore(ui): init shadcn
chore(flutter): scaffold app with flutter create
chore(deps): add go_router with flutter pub add
docs(readme): document required environment variables
```

A feature with contract types, screen and tests, in one commit:

```bash
git add lib/api/attendance.ts lib/features/attendance/
git commit -m "feat(attendance): add offline attendance screen"
```

## Bad example

```text
update                                         # BAD: no type, no meaning
Added new feature for attendance.              # BAD: no type, past tense, capitalised, trailing period
feat: lots of changes                          # BAD: not atomic, no scope
security(theme): enable csp                    # BAD: "security" is not an allowed type -> fix(theme): ...
feat(attendance): Tambah layar absensi          # BAD: not English
chore(web): commit .next build output          # BAD: build output is never committed
```

```bash
git add .                                      # BAD: stages .env, build output, stray files
git commit -am "wip"                           # BAD: blind staging + meaningless message
git commit --no-verify -m "fix: tests"         # BAD: bypasses checks
git push --force                               # BAD: never without an explicit user request
```

## Checklist before finishing

- [ ] You are on a `feat/`, `fix/` or `chore/` branch, not `main`.
- [ ] Each logical unit is its own commit, with code, types, copy, states and tests together.
- [ ] The platform section 7 gate passed right before each commit. Pre-existing errors in untouched files were reported, not hidden.
- [ ] Only intended files were staged, with no `.env`, secrets, build output or generated files the brief does not approve.
- [ ] Messages follow `type(scope): imperative lowercase description` in English.
- [ ] Nothing was pushed, merged or rebased without an explicit request.
- [ ] You reported each commit's hash and subject to the user.
