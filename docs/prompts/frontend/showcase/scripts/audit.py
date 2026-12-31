#!/usr/bin/env python
"""Automated gates for the showcase track (spec-vs-build quality gates, stdlib only).

Ported from start-template's audit.py for the prompt kit. In the kit, the rubric
(V / D / M / PF / A in showcase/rubric.md) stays the authority; this script is the
repeatable, machine-checkable evidence behind the DNA and content rows.

  python audit.py page.html --ref ref.html [--ref ref2.html] [--min 75]
                  [--preview] [--free-layout] [--house] [--min-sections 4] [--json]

  --ref REF            design reference template (repeatable). Required.
  --min N              fidelity floor, default 75 (use 80 for a Faithful direction).
  --preview            partial page (L2 direction preview): whole-page traits are not scored.
  --free-layout        composition may differ from the reference (Mix / Stretch directions).
  --house              opt-in house rules from start-template: no off-page links,
                       no monospace fonts, no lazy images. OFF by default because the kit
                       rubric governs them instead (V2 allows real external CTAs, PF3
                       requires lazy images below the fold). Use only when the brief asks.
  --strict             alias of --house (kept for start-template compatibility).
  --min-sections N     minimum section/header/footer count, default 4; 0 disables the gate.
  --json               machine-readable output (array of gate objects).
  --selftest           run the built-in fixture test and exit.

Exit 0 = all automatic gates pass, 1 = a gate failed, 2 = usage/IO error.
Visual, motion-feel and screenshot gates stay manual (see showcase/scripts/verify.mjs + L4).
"""
import json, os, re, subprocess, sys
from html.parser import HTMLParser

HERE = os.path.dirname(os.path.abspath(__file__))
DNA = os.path.join(HERE, "dna.py")
MONO = re.compile(r"font-family\s*:[^;{}]*\b(monospace|mono\b|JetBrains Mono|Fira Code|IBM Plex Mono|Space Mono|Roboto Mono|Courier)", re.I)
FILLER = re.compile(r"lorem ipsum|dolor sit amet|\bTODO\b|\bFIXME\b|\bplaceholder text\b|your (company|brand) here|\[insert", re.I)


class Outline(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links, self.imgs, self.ids, self.sections = [], [], [], []
        self.stack, self.closed_html = [], False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "a" and a.get("href") is not None:
            self.links.append(a["href"].strip())
        if tag == "img":
            self.imgs.append(a.get("src") or "")
        if a.get("id"):
            self.ids.append(a["id"])
        if tag in ("section", "footer", "header"):
            self.sections.append({"tag": tag, "id": a.get("id", ""), "kids": []})
            self.stack.append(len(self.sections) - 1)
            self.depth = 0
        elif self.stack and tag in ("article", "li", "div", "a", "figure"):
            cls = " ".join(sorted((a.get("class") or "").split()))
            if cls:
                self.sections[self.stack[-1]]["kids"].append(cls)

    def handle_endtag(self, tag):
        if tag in ("section", "footer", "header") and self.stack:
            self.stack.pop()
        if tag == "html":
            self.closed_html = True


def card_signature(kids):
    """Most repeated child class in a section if it repeats >=3 times: the card pattern."""
    counts = {}
    for k in kids:
        counts[k] = counts.get(k, 0) + 1
    best = max(counts.items(), key=lambda kv: kv[1], default=(None, 0))
    return best[0] if best[1] >= 3 else None


def fidelity(ref, page, preview=False, free=False):
    try:
        out = subprocess.run([sys.executable, DNA, "--diff", ref, page] + (["--preview"] if preview else []) + (["--free-layout"] if free else []), capture_output=True, text=True, encoding="utf-8", timeout=120).stdout
    except Exception as e:  # dna.py missing or crashed: report, don't hide
        return None, [f"dna.py failed: {e}"]
    m = re.search(r"fidelity:\s*(\d+)", out)
    drift = [l[2:] for l in out.splitlines() if l.startswith("- ")]
    return (int(m.group(1)) if m else None), drift


HOUSE = {"no off-page links", "no monospace fonts", "images load (no blank/lazy)"}


def audit(page, refs, min_score=75, house=False, preview=False, free=False, min_sections=4):
    src = open(page, encoding="utf-8", errors="replace").read()
    o = Outline()
    o.feed(src)
    gates = []

    def gate(name, ok, evidence, fix=""):
        gates.append({"gate": name, "pass": bool(ok), "evidence": evidence, "fix": "" if ok else fix})

    for r in refs:
        s, drift = fidelity(r, page, preview, free)
        gate(f"fidelity vs {os.path.basename(r)}", s is not None and s >= min_score,
             f"{s}/100 (min {min_score})" + ("; drift: " + " | ".join(drift[:8]) if drift else ""),
             "fix the drifted LOCKED traits from the reference's own code, or record an owner decision (showcase/rubric.md D1)")
    if not refs:
        gate("fidelity", False, "no --ref given", "pass the design reference with --ref <ref.html>")

    # compare real copy with script/style bodies stripped, comments are fine
    hits = sorted(set(m.group(0) for m in FILLER.finditer(re.sub(r"<script.*?</script>", "", src, flags=re.S))))
    gate("real copy (no lorem/TODO)", not hits, ", ".join(hits[:5]) or "none", "write real copy from the brief's content spec")
    gate("reduced-motion handled", "prefers-reduced-motion" in src, "found" if "prefers-reduced-motion" in src else "missing",
         "add @media (prefers-reduced-motion: reduce) that stops scroll/loop motion (M3/M7)")
    dup = sorted(set(i for i in o.ids if o.ids.count(i) > 1))
    gate("unique ids", not dup, ", ".join(dup[:5]) or "ok", "rename duplicate ids (A2)")
    gate("file complete", o.closed_html and src.rstrip().endswith("</html>"), "ends with </html>" if o.closed_html else "no </html>",
         "the page/snapshot was cut off: finish the build or the snapshot")
    sigs = [(s["id"] or s["tag"], card_signature(s["kids"])) for s in o.sections]
    same = [f"{a[0]}+{b[0]}" for a, b in zip(sigs, sigs[1:]) if a[1] and a[1] == b[1]]
    gate("cards not monotonous", not same, ("adjacent same card layout: " + ", ".join(same)) if same else f"{sum(1 for s in sigs if s[1])} card sections, varied",
         "vary span/content type/emphasis per section (showcase/rubric.md D2, showcase/patterns.md)")
    if min_sections <= 0:
        gate("sections present", True, "disabled (--min-sections 0)", "")
    else:
        gate("sections present", preview or len(o.sections) >= min_sections, f"{len(o.sections)} section/header/footer (min {min_sections})",
             "build every section from the brief's content spec")

    if house:
        ext = [l for l in o.links if re.match(r"(https?:|mailto:|tel:|//)", l, re.I)]
        gate("no off-page links", not ext, ", ".join(ext[:5]) or "only #anchors", "use #anchors; copy-to-clipboard for email/phone (house rule)")
        mono = sorted(set(m.group(1) for m in MONO.finditer(src)))
        gate("no monospace fonts", not mono, ", ".join(mono) or "none", "use the body font with tabular-nums (house rule)")
        lazy = len(re.findall(r'loading\s*=\s*["\']lazy', src))
        blank = sum(1 for s in o.imgs if not s.strip())
        gate("images load (no blank/lazy)", blank == 0 and lazy == 0, f"{len(o.imgs)} img, {blank} empty src, {lazy} lazy",
             "give every img a src; drop loading=lazy on visible imagery (house rule)")
    return gates


def report(gates, as_json, house):
    if as_json:
        print(json.dumps(gates, indent=2))
    else:
        for g in gates:
            print(f"{'PASS' if g['pass'] else 'FAIL'}  {g['gate']}: {g['evidence']}" + (f"\n      fix: {g['fix']}" if g["fix"] else ""))
        print(f"\n{sum(g['pass'] for g in gates)}/{len(gates)} automatic gates passed."
              + ("" if house else " House gates skipped (add --house only if the brief asks).")
              + " Manual: visual craft, screenshots, keyboard, motion feel (verify.mjs + owner).")


def selftest():
    import tempfile
    good = """<!DOCTYPE html><html><head><style>body{font-family:Inter}@media (prefers-reduced-motion: reduce){*{animation:none}}</style></head><body>
<header id=h><a href="#a">A</a></header><section id=a><div class="card">1</div><div class="card">2</div><div class="card">3</div></section>
<section id=b><article class="tile big">x</article><article class="tile">y</article><article class="tile">z</article></section><section id=c><p>Real words.</p></section><footer id=f></footer></body></html>"""
    bad = good.replace('class="tile big"', 'class="card"').replace('class="tile"', 'class="card"').replace("#a", "https://x.com").replace("Real words.", "Lorem ipsum").replace("</html>", "")
    d = tempfile.mkdtemp()
    g, b = os.path.join(d, "g.html"), os.path.join(d, "b.html")
    open(g, "w", encoding="utf-8").write(good)
    open(b, "w", encoding="utf-8").write(bad)
    # house gates ON: good still passes everything, bad fails the house + content gates
    rg = {x["gate"]: x["pass"] for x in audit(g, [g], house=True)}
    assert all(rg.values()), rg
    rb = {x["gate"]: x["pass"] for x in audit(b, [g], house=True)}
    for k in ("real copy (no lorem/TODO)", "no off-page links", "cards not monotonous", "file complete"):
        assert rb[k] is False, (k, rb)
    # kit default: house gates are absent, the rubric covers links/lazy/mono instead
    rk = {x["gate"] for x in audit(b, [g])}
    assert not (rk & HOUSE), rk & HOUSE
    assert "real copy (no lorem/TODO)" in rk and "fidelity vs g.html" in rk
    # --min-sections 0 disables the section-count gate
    small = good.replace("<section id=b>", "<div id=b>").replace("<section id=c>", "<div id=c>").replace("</section>\n<footer", "</div>\n<footer")
    g2 = os.path.join(d, "g2.html")
    open(g2, "w", encoding="utf-8").write(small)
    assert {x["gate"]: x["pass"] for x in audit(g2, [g2])}["sections present"] is False
    assert {x["gate"]: x["pass"] for x in audit(g2, [g2], min_sections=0)}["sections present"] is True
    print("selftest ok")


def main(argv):
    if "--selftest" in argv:
        selftest()
        return 0
    refs, page, mn, js, house, pv, fl, ms, i = [], None, 75, "--json" in argv, ("--house" in argv or "--strict" in argv), "--preview" in argv, "--free-layout" in argv, 4, 0
    while i < len(argv):
        a = argv[i]
        if a == "--ref":
            if i + 1 >= len(argv):
                print(__doc__); return 2
            refs.append(argv[i + 1]); i += 2; continue
        if a == "--min":
            mn = int(argv[i + 1]); i += 2; continue
        if a == "--min-sections":
            ms = int(argv[i + 1]); i += 2; continue
        if a in ("--json", "--strict", "--house", "--preview", "--free-layout"):
            i += 1; continue
        page = a; i += 1
    if not page or not os.path.exists(page) or any(not os.path.exists(r) for r in refs):
        print(__doc__); return 2
    gates = audit(page, refs, mn, house, pv, fl, ms)
    report(gates, js, house)
    return 0 if all(g["pass"] for g in gates) else 1


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # Windows defaults to cp1252
    except Exception:
        pass
    sys.exit(main(sys.argv[1:]))
