# Platform: Flutter (Android / iOS app)

Status: **SKELETON, UNTESTED.** There is no Flutter project yet to extract from; pilot = KelasKu.
Every default below is a starting proposal, not a standard:
- If it is listed in section 1, it is Ask first.
- During the pilot, every default that was confirmed, changed or found missing is written as one line in `docs/FE_NOTES.md`. After the pilot this file is rewritten from those notes (same method as the backend skills).

Read by prompts 01-07 when the brief says `Platform: flutter`. Section numbers are the same in every platform file.

## 1. Brief additions (Ask first)
- Targets: ? (Android only / Android + iOS). Building and testing iOS needs macOS + Xcode; push on iOS also needs an Apple Developer account and an APNs key. Web/desktop targets: no, unless asked.
- Layout targets: phone portrait. Add tablet, landscape or another phone size only if needed; specify width × height in logical pixels for each extra target (default: none).
- Flutter / Dart version: ? (from `flutter --version`; write it in the README so the whole team uses the same one)
- State management: ? (Riverpod / Bloc-Cubit / Provider)
- Routing: ? (go_router with a redirect guard / other)
- HTTP client: ? (dio with interceptors / package:http)
- Models: ? (freezed + json_serializable via build_runner / handwritten `fromJson`). If generated: are `*.g.dart` / `*.freezed.dart` committed? ?
- Push notifications: ? (none / firebase_messaging; needs a Firebase project and `flutterfire configure`)
- Offline: ? (online-only with an offline state / read cache for named screens)
- Environments: ? (dev/prod via `--dart-define-from-file` / flavors)
- Design base: ? (Material 3 re-themed / custom widgets on top of Material)
  - **Material imports**: check the installed Flutter version and template (section 8) before choosing `package:flutter/material.dart`, `package:material_ui/material_ui.dart` or `package:cupertino_ui`. Verify migrations before applying `dart fix`.
- Fonts: ? (bundled assets, which work offline / google_fonts package, which downloads at runtime unless the files are bundled)
- Localization: ? (Indonesian strings collected in one file / `flutter_localizations` + ARB with gen-l10n)
- Minimum Android SDK / iOS version: ?
- Lints: ? (flutter_lints / stricter set)
- Tests: ? (none in v1 / widget tests for core flows / integration_test)

## 2. UX adaptations (prompt 02)
- **Map form**: ASCII navigation tree with auth stack, main shell (bottom tabs per role), nested stacks and modals. Give each PG its route for deep links and push taps.
- **Role shells**: list which tabs each role sees. If the app works inside a resource (a class, a team), say how the current resource is chosen, switched and remembered.
- **Last Page Spec line**: `LAYOUT  : <phone portrait first; changes for any extra targets in the brief; what happens when the keyboard opens>` (replaces `MOBILE`).
- **Extra required STATE lines**:
  - `offline`: no connection; what is still shown and how retry works.
  - `permission`: only on screens that use the camera, gallery, notifications or location. Cover denied vs permanently denied (offer to open settings).
- **Lists**: infinite scroll driven by `page` / `limit` + `meta.totalPages`, plus pull-to-refresh. Filter state lives in the screen's state, not in a URL. Say whether scroll position survives going back.
- **Entry points**:
  - cold start with and without a stored token
  - tapping a push notification: which screen opens, and what happens if the user lost access
  - the Android back button on a root tab
  - returning from the background after a long time

## 3. Design output and verification (03, 05–07)
- **Required viewports**: phone portrait **360 × 640 logical pixels** (03F H4, default text scale), plus only the extra targets listed in the brief. No tablet, landscape or desktop capture by default.
  - If an extra target is requested without dimensions, ask before rendering. Honor existing explicit target commitments; clarify conflicts rather than dropping them.
- Use the same targets for exploration, screen exports and app comparisons. Size classes guide adaptive layout, not the number of required captures.
- **Tokens file**: the Dart theme in `lib/core/theme/`. It is the source of truth, and DESIGN sections 2-5 must match it 1:1.
  - `app_colors.dart`: an explicit `ColorScheme` for light (and dark if wanted). Do not use `fromSeed` unless the direction says so.
  - `app_tokens.dart`: a `ThemeExtension` for roles that `ColorScheme` lacks (success, warning, info, surface-muted, every status color).
  - `app_typography.dart`: the `TextTheme`.
  - `app_theme.dart`: builds `ThemeData(useMaterial3: true, ...)` and the component themes (buttons, inputs, cards, chips, dialogs, snackbars).
- **Role mapping**: map our roles onto `ColorScheme` (`primary` / `onPrimary`, `error` / `onError`, `surface` / `onSurface`, `outline`, ...). Everything else goes in the `ThemeExtension`.
- **Units and sizes**: logical pixels. Touch targets are at least 48x48. Text follows the system text scale; layouts must work at 1.3x and 2.0x. Respect safe areas.
- **Window widths** (Material size classes): compact < 600, medium 600-839, expanded >= 840. Phone first.
- **Interaction states** per component: pressed, focused, disabled, loading, error. Nothing may depend on hover.
- **Extra negative rules**:
  - no `Color(0x...)` / `Colors.*` outside `lib/core/theme/`
  - no `TextStyle(fontSize: ...)` outside the theme
  - no fixed heights that clip text at 2.0x scale
  - no `IconButton` without a `tooltip` or semantics label
  - no business logic inside `build()`

### FigCraft handoff (FigCraft modes only)
Treat frames as logical pixels. Match safe areas and scaling; use adaptive constraints, theme roles and semantics, never a scaled screenshot. Test navigation and touch on device per section 7. Preview code is not implementation.

### External patterns (only when using an advisor; UNTESTED)
Use approved inspiration only. No retrieved or generated 21st.dev code, JSX, CSS or web packages. Reject incompatible component mode. Translate inspected intent into native controls and verify SDK support, targets, semantics, motion and scaling on device.

### Interaction recipes (03, 07; UNTESTED)
Check APIs against the installed SDK and packages (section 8). Use the themed button's pressed and focus states; hover is optional for pointers, never required. Reserve room for both labels. Disable repeat taps while saving; show a retry on error.

```dart
final reduce = MediaQuery.disableAnimationsOf(context);
return FilledButton(
  onPressed: saving ? null : save,
  child: AnimatedSwitcher(
    duration: reduce ? Duration.zero : const Duration(milliseconds: 120),
    child: Text(saving ? 'Menyimpan...' : 'Simpan', key: ValueKey(saving)),
  ),
);
```

Use the keyed fade for entering / exiting labels, with timing from DESIGN 5. With reduced motion, swap immediately. Keep app lists visible as they scroll; reserve scroll reveals for landing / portfolio screens and skip them with reduced motion.

## 4. Tech decisions (prompt 04, Part A)
One row per decision: `Decision | Choice | Why | Consequence for the code`.
1. **Folder structure**: feature-first (`lib/features/<feature>/{data,presentation}` + `lib/core/{api,auth,router,theme,widgets}`) or layer-first. File names are `snake_case.dart`, classes PascalCase, one public widget per file.
2. **State management**: one pattern for reads (how loading / data / error is represented) and one for writes (mutation, then invalidate or refresh). Do not mix patterns inside a feature.
3. **Routing and guards**: router redirect driven by the auth state, one shell per role, and the deep-link setup. The backend is still the real gate.
4. **HTTP client**: base URL, timeouts, an auth interceptor (Bearer from secure storage) and an error interceptor (to `ApiError` / `NetworkError`).
5. **Models / serialization**: where models live, and how they are named after API_SPEC shapes.
6. **Forms**: `Form` + field validators that mirror backend DTO limits (lengths, enums) without becoming a second source of business rules. Server field errors land on their field.
7. **Session**: the token lives only in `flutter_secure_storage` (never `shared_preferences`, never in logs). On start: read the token, call `GET /auth/me`, then route to the role landing.
8. **Push** (if enabled):
   - ask for permission (Android 13+ `POST_NOTIFICATIONS`, iOS)
   - get the FCM token and register it with the backend device endpoint after login
   - register it again when it refreshes
   - remove it on logout before dropping the session token
   - decide how foreground messages are shown and where a tap navigates
9. **Environments**:
   - `--dart-define-from-file=env/<name>.json` with `API_BASE_URL` (or flavors). Commit `env/*.example.json` only.
   - Never put secrets in the app: everything in a binary is public.
   - Localhost from the Android emulator is `10.0.2.2`; a physical device needs the LAN IP.
   - Android and iOS block plain HTTP by default. Allow it only for the dev environment, and use HTTPS for staging and prod.
10. **Logging**: never log a token, OTP or password. Debug output only in debug builds.
11. **Quality gate**: the commands in section 7, plus the minimum before a screen counts as done: all STATE lines seen on a device, works at 2.0x text scale, and every control has a semantics label.

## 5. Contract specifics (prompt 04, Part B)
- **Auth mode is fixed**: bearer only (`nest-auth-and-security` rule 1). There is no cookie or CSRF question. CORS and `FRONTEND_URL` do not apply to native apps.
- **Language and location**: Dart in `lib/core/api/`:
  - `ApiResponse<T>`, `Page<T> { items, meta }`, `PageMeta`
  - `ApiError { status, message, issues, code }`, and `NetworkError` (no connection or timeout)
  - read modes with the same names as on web: `request`, `requestPage`, `requestRaw`
- **Error mapping**:
  - 401: clear secure storage and send the router to login (optionally remember the last route).
  - 403: forbidden state.
  - 404: inline not-found screen.
  - `NetworkError`: offline state.
- **Uploads**: multipart through the HTTP client.
  - Picker and permission flow.
  - Optional client-side compression (Ask first).
  - Check the size and type limits before sending, using the backend limits.
  - Show progress, and cover cancel and failure.
- **Dates**: the backend sends UTC ISO strings. Display them in the brief's timezone and format (for example WIB with `intl`, `id_ID`).

## 6. Audit checks (prompt 05)
- The token is read and written only through secure storage, and no token, OTP or password is logged.
- No colors or font sizes outside `lib/core/theme/`, and every status color is in the `ThemeExtension`.
- Every networked screen has `offline`. Every camera, gallery or notification screen has `permission`.
- Push: the device token is registered after login, re-registered on refresh, and removed on logout.
- The router redirect guards every role shell, and a deep link or push tap to a screen the role cannot use has a destination.
- No production URL is hardcoded as a fallback, and no secret is in the dart-define files.

## 7. Generators, gate, verification (04, 06, 07)
- **Generators** (as generated, one commit each — [git-workflow](../skills/git-workflow/SKILL.md) rule 6):
  - `flutter create --org <reverse.domain> --platforms <targets> <app_name>`. If the project was created with all platforms, ask whether to remove the unused platform folders (`linux/`, `macos/`, `windows/`, `web/`) in a separate `chore` commit.
  - `flutterfire configure` if push is enabled: ask whether the generated Firebase files are committed
  - add packages with `flutter pub add` inside the step that first needs them, and commit `pubspec.lock`
- **Codegen** (if used): `dart run build_runner build --delete-conflicting-outputs` after model changes. Commit the generated files or not, according to the brief.
- **Foundation step**:
  - the theme files
  - `MaterialApp.router` with the theme, the locale and the router
  - environment loading, the `analysis_options.yaml` lints
  - a dev-only styleguide screen (optional, excluded from release)
- **Gate before every commit** ([git-workflow](../skills/git-workflow/SKILL.md) rule 5):
  - `dart format --output=none --set-exit-if-changed .`
  - `flutter analyze`
  - `flutter test`
  - `flutter build apk --debug` when `pubspec.yaml`, `android/`, `ios/` or the env setup changed
- **Verify each screen**:
  - on an Android emulator and at least one real device
  - all required viewports from section 3; include safe areas and keyboard behavior
  - default text scale, 1.3x and 2.0x, plus a quick TalkBack pass
  - each STATE triggered: airplane mode for `offline`, deny the permission, empty database, an account with the wrong role, backend stopped
- **Final greps**: `Color(0x` / `Colors.` outside the theme folder, `dynamic`, `print(`, and empty `catch` blocks.

## 8. Version truth
Flutter does not bundle docs inside the project the way Next does. Before using an API:
- read `flutter --version`, `pubspec.yaml` (`environment.sdk`) and `pubspec.lock` for the versions actually installed
- read that version's source or docs: the framework in `<flutter-sdk>/packages/flutter/lib/` and packages in `%LOCALAPPDATA%\Pub\Cache\hosted\pub.dev\<pkg>-<version>\` (README + CHANGELOG), or pub.dev for that exact version
- check the deprecation notice at the top of a library file before importing it

Memory of fast-moving packages (go_router, Riverpod, firebase_messaging) and of the framework itself is often outdated. Confirm Material import changes against the installed SDK and generated template.
