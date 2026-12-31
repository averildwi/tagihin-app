#!/usr/bin/env python
"""Tests for showcase/scripts (stdlib only).

  python tests/run_tests.py [--kawung <path-to-kawung-folder>]

Runs:
  1. dna.py --selftest, audit.py --selftest, check_images.py --selftest
  2. fixtures: faithful passes (house rules on), drifted fails fidelity + house gates
  3. kit default: house gates are absent; --house turns them on; --min-sections 0 disables the count gate
  4. verify.mjs --help (when node is available)
  5. optional KAWUNG regression: audit.py on the Golden Sample (expects fidelity >= 75 and exit 0)
"""
import os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPTS = os.path.dirname(HERE)
FIX = os.path.join(HERE, "fixtures")
PY = sys.executable
results = []


def run(args, cwd=None):
    p = subprocess.run(args, cwd=cwd or SCRIPTS, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return p.returncode, (p.stdout or "") + (p.stderr or "")


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS  " if ok else "FAIL  ") + name + (f"  [{detail}]" if detail else ""))


def main(argv):
    # 1. self-tests
    for script in ("dna.py", "audit.py", "check_images.py"):
        code, out = run([PY, "-I", script, "--selftest"])
        check(f"{script} --selftest", code == 0 and "selftest ok" in out, out.strip().splitlines()[-1] if out.strip() else f"exit {code}")

    # 2. fixtures
    ref, faithful, drifted = (os.path.join(FIX, f) for f in ("ref.html", "faithful.html", "drifted.html"))
    code, out = run([PY, "-I", "audit.py", faithful, "--ref", ref, "--strict", "--min", "75"])
    check("fixture faithful passes (house on)", code == 0 and "PASS  fidelity" in out, out.strip().splitlines()[0] if out.strip() else f"exit {code}")
    code, out = run([PY, "-I", "audit.py", drifted, "--ref", ref, "--strict", "--min", "80"])
    check("fixture drifted fails fidelity (house on)", code == 1 and "FAIL  fidelity" in out, out.strip().splitlines()[0] if out.strip() else f"exit {code}")

    # 3. kit flags on a small synthetic page
    good = """<!DOCTYPE html><html lang="en"><head><style>body{font-family:Inter}
@media (prefers-reduced-motion: reduce){*{animation:none}}</style></head><body>
<header id="h"><a href="#a">A</a></header>
<section id="a"><div class="card">1</div><div class="card">2</div><div class="card">3</div></section>
<section id="b"><article class="tile big">x</article><article class="tile">y</article><article class="tile">z</article></section>
<section id="c"><p>Real words.</p></section><footer id="f"></footer></body></html>"""
    house_bad = good.replace('<a href="#a">A</a>', '<a href="https://example.com">A</a>').replace(
        '<p>Real words.</p>', '<p style="font-family:monospace">Real words.</p><img src="x.png" loading="lazy" alt="x">'
    ).replace("body{font-family:Inter}", "body{font-family:Inter;font-family:monospace}")
    d = tempfile.mkdtemp(prefix="kit-audit-")
    # a lazy image would be broken in a browser, but audit.py only reads HTML text (fine for the flag test)
    gpath, bpath = os.path.join(d, "g.html"), os.path.join(d, "b.html")
    open(gpath, "w", encoding="utf-8").write(good)
    open(bpath, "w", encoding="utf-8").write(house_bad)

    code, out = run([PY, "-I", "audit.py", bpath, "--ref", gpath])
    check("kit default skips house gates", code == 0 and "no off-page links" not in out and "no monospace fonts" not in out, f"exit {code}")
    code, out = run([PY, "-I", "audit.py", bpath, "--ref", gpath, "--house"])
    check("--house turns house gates on (FAIL)", code == 1 and "FAIL  no off-page links" in out and "FAIL  no monospace fonts" in out and "FAIL  images load" in out, f"exit {code}")
    code, out = run([PY, "-I", "audit.py", gpath, "--ref", gpath, "--house"])
    check("good page passes with --house", code == 0 and "PASS  no off-page links" in out, f"exit {code}")

    small = good.replace('<section id="b">', '<div id="b">').replace('<section id="c">', '<div id="c">')
    spath = os.path.join(d, "small.html")
    open(spath, "w", encoding="utf-8").write(small)
    code, out = run([PY, "-I", "audit.py", spath, "--ref", spath])
    check("sections present gate works (default 4)", code == 1 and "FAIL  sections present" in out, f"exit {code}")
    code, out = run([PY, "-I", "audit.py", spath, "--ref", spath, "--min-sections", "0"])
    check("--min-sections 0 disables the gate", code == 0 and "disabled" in out, f"exit {code}")

    # 4. verify.mjs --help (node optional)
    try:
        code, out = run(["node", os.path.join(SCRIPTS, "verify.mjs"), "--help"])
        check("verify.mjs --help", code == 0 and "Usage: node verify.mjs" in out, f"exit {code}")
    except FileNotFoundError:
        check("verify.mjs --help (node not found)", False, "node missing on PATH")

    # 5. optional KAWUNG regression
    if "--kawung" in argv:
        kw = argv[argv.index("--kawung") + 1]
        page = os.path.join(kw, "build", "index.html")
        refd = os.path.join(kw, "dna", "ref-doom.html")
        code, out = run([PY, "-I", "audit.py", page, "--ref", refd, "--min", "75"])
        m = re.search(r"fidelity vs ref-doom\.html:\s*(\d+)/100", out)
        score = int(m.group(1)) if m else None
        passed = len(re.findall(r"^PASS  ", out, re.M))
        total = passed + len(re.findall(r"^FAIL  ", out, re.M))
        check("KAWUNG regression: audit.py passes", code == 0 and score is not None and score >= 75, f"fidelity {score}/100, {passed}/{total} gates")
        print("      " + "\n      ".join(out.strip().splitlines()[:1]))

    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)}/{len(results)} tests passed.")
    return 1 if failed else 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    sys.exit(main(sys.argv[1:]))
