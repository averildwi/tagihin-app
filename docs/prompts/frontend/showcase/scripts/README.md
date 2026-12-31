# Showcase scripts (DNA + evidence)

Scripts that back the repeatable rows of `showcase/rubric.md` (D1, D2) and the L4 evidence
list of `showcase/08-prompt-showcase.md`. Python is stdlib only; Node is needed only for
`verify.mjs`, which uses the Playwright that the project already needs for L4.

They ship inside `showcase/` so the copy step in `00-README.md` brings them along
(`docs/prompts/frontend/showcase/scripts/` inside an app repo).

| File | Job |
|---|---|
| `dna.py` | Reference-DNA extractor and diff. `dna.py ref.html > dna.json`, `dna.py --md ref.html > dna.md`, `dna.py --diff ref.html page.html [--preview] [--free-layout]`. Reads hand-written CSS, Tailwind utility classes and JSX inside `<script type="text/babel">`; it does **not** run JS. |
| `audit.py` | Spec-vs-build gates on a rendered HTML snapshot: fidelity vs each `--ref` (floor via `--min`), real copy (no lorem/TODO), reduced-motion handled, unique ids, file complete, cards not monotonous, sections present. `--preview` (L2 partial), `--free-layout` (Mix/Stretch), `--min-sections N` (default 4, `0` disables). `--house` (or `--strict`) turns on the three start-template house rules: no off-page links, no monospace fonts, no lazy images. |
| `check_images.py` | Lists remote image URLs in a page and checks each one loads. For local / prerendered images the browser check in `verify.mjs` (`brokenImages`) is the evidence. |
| `verify.mjs` | Playwright evidence: per viewport (default 360×640, 768×1024, 1280×800) default + `prefers-reduced-motion` + JavaScript-disabled passes, plus one keyboard pass: console/page errors, failed requests, broken images, alt-missing count, horizontal overflow, h1/lang/title/meta, CTA count without JS, focus-visible check. Writes `verify-report.json` and `screens/*.png`. `--snapshot` also writes `snapshot.html` (no-JS HTML with same-origin stylesheets inlined) for `audit.py` / `dna.py`. |
| `tests/run_tests.py` | Self-tests + fixture tests + flag tests (+ optional KAWUNG regression). |
| `tests/fixtures/` | `ref.html`, `faithful.html`, `drifted.html` from start-template. |

## Windows note

On this machine `python3` is a broken store stub. Use `python` or `py -3`, for example
`py -3 -I audit.py page.html --ref ref.html --min 75`. `verify.mjs` runs with `node`.

## audit.py and the kit rubric — what wins

- **Fidelity (D1)** is the DNA gate. Threshold: brief's fidelity floor (default 75; 80 for a
  Faithful direction). Use `--free-layout` for recomposed directions (Mix/Stretch). L2 previews
  add `--preview`.
- **House gates are OFF by default** because the kit rubric governs those concerns instead:
  V2 allows real external CTA destinations, PF3 requires `loading="lazy"` below the fold, and
  monospace is legitimate in app surfaces. Add `--house` only when the brief explicitly asks
  for the start-template house rules.
- **Cards not monotonous** backs D2 (SHOULD). **Sections present** is a sanity check
  (`--min-sections 4`); set `--min-sections 0` for single-screen pages where the section
  count would be a false positive.
- `audit.py` and `dna.py` never approve anything. Scores and evidence support the owner's
  visual sign-off, which stays the gate before READY and before any design-system promotion.

## L4 commands (after the production build is served)

```bash
node docs/prompts/frontend/showcase/scripts/verify.mjs \
  --url http://localhost:4173/ --out design/showcase/evidence/polish --snapshot

python docs/prompts/frontend/showcase/scripts/audit.py \
  design/showcase/evidence/polish/snapshot.html \
  --ref design/showcase/evidence/reference-dna/ref.html --min 75

python docs/prompts/frontend/showcase/scripts/dna.py --diff \
  design/showcase/evidence/reference-dna/ref.html \
  design/showcase/evidence/polish/snapshot.html
```

For an L2 lab route use the same `verify.mjs --snapshot` with a temporary `--out`, then
`audit.py <snapshot.html> --ref <ref> --preview [--free-layout] --min <floor>` and record the
score and drift lines in `comparison.md`.

## Playwright resolution

`verify.mjs` loads `playwright` from the app's own dependencies (`node_modules`). If the app
has no Playwright yet, the script exits 2 with a clear message: mark the browser rows
`UNVERIFIED` and ask the owner before installing anything. A custom module path can be passed
with `--playwright <path>`.

## Snapshot and known blind spots

- `snapshot.html` is the no-JS document with same-origin `<link rel="stylesheet">` files
  inlined as `<style>`, so `dna.py` can read the built CSS. Cross-origin stylesheets are left
  as links (self-host fonts and CSS in the project; do not rely on CDNs).
- `dna.py` is heuristic: it does not read CSS-in-JS or runtime-assembled class names. If a
  fidelity diff cannot see a trait that is clearly present, report it as a tool blind spot
  (with the source location) instead of claiming a PASS or a drift.
- **JS-bundled motion (pilot finding, 2026-12-31):** `dna.py` reads only inline HTML/CSS/JS, so an
  `IntersectionObserver` that lives inside an external app bundle is reported as drift
  (`motion removed/changed: missing ['intersection_observer']`) even when the motion runs. Keep a
  small inline bootstrap in the HTML entry when the motion is part of the locked DNA, or record the
  line as a documented tool blind spot in `comparison.md` / `SHOWCASE_REPORT.md`. A mobile media
  query added during L4 can likewise show up as a `spacing rhythm changed` line (expected,
  explainable drift — not automatically a defect).

## Tests

```bash
python showcase/scripts/tests/run_tests.py --kawung <path-to-kawung-folder>
```

The `--kawung` part is optional; it runs `audit.py` on the Golden Sample (reference
`dna/ref-doom.html`) and expects exit 0 with fidelity ≥ 75.
