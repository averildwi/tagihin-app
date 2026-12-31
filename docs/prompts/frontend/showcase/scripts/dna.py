#!/usr/bin/env python
"""Template DNA extractor (stdlib only).

  python dna.py a.html [b.html ...] > dna.json   # JSON, one object per file
  python dna.py --md a.html [b.html ...]          # markdown report
  python dna.py --diff ref.html new.html [--preview] [--free-layout]  # --preview: partial page; --free-layout: composition may change (range balanced/wide)
  python dna.py --selftest

Heuristic by design: it reads hand-written CSS, Tailwind utility classes (CDN or
JS-built class strings) and JSX inside <script type="text/babel">. It does not run JS.
"""
import json, re, sys, colorsys, difflib
from collections import Counter
from html.parser import HTMLParser

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
        "source", "track", "wbr", "param", "keygen"}
HEAD_TAGS = ("h1", "h2", "h3", "h4")


# ---------------------------------------------------------------- DOM
class Node:
    __slots__ = ("tag", "attrs", "children", "parent", "text")

    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.parent = tag, attrs, parent
        self.children, self.text = [], []

    def cls(self):
        return (self.attrs.get("class") or self.attrs.get("classname") or "").split()

    def iter(self):
        yield self
        for c in self.children:
            yield from c.iter()

    def alltext(self, limit=400):
        out = []
        for n in self.iter():
            if n.tag in ("script", "style", "svg"):
                continue
            out.extend(n.text)
            if sum(len(t) for _, t in out) > limit:
                break
        return " ".join(" ".join(t for _, t in sorted(out)).split())[:limit]  # (seq, text) keeps DOM order

    def label(self):
        s = self.tag
        if self.attrs.get("id"):
            s += "#" + self.attrs["id"]
        c = [x for x in self.cls() if len(x) < 40][:3]
        if c:
            s += "." + ".".join(c)
        return s


class DomBuilder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("#root", {}, None)
        self.stack = [self.root]
        self.styles, self.scripts = [], []  # scripts: (attrs, text)
        self._raw = None
        self.seq = 0

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        n = Node(tag, a, self.stack[-1])
        self.stack[-1].children.append(n)
        if tag in ("style", "script"):
            self._raw = (tag, a, [])
        if tag not in VOID:
            self.stack.append(n)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID and self.stack[-1].tag == tag:
            self.stack.pop()

    def handle_endtag(self, tag):
        if self._raw and self._raw[0] == tag:
            t, a, buf = self._raw
            (self.styles if t == "style" else self.scripts).append(
                "".join(buf) if t == "style" else (a, "".join(buf)))
            self._raw = None
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, data):
        if self._raw:
            self._raw[2].append(data)
        elif data.strip():
            self.seq += 1
            self.stack[-1].text.append((self.seq, data.strip()))


def parse_dom(html):
    b = DomBuilder()
    b.feed(html)
    b.close()
    return b


# ---------------------------------------------------------------- CSS
def strip_comments(css):
    return re.sub(r"/\*.*?\*/", "", css, flags=re.S)


def css_blocks(css):
    """Yield (prelude, body) for top-level blocks using brace matching."""
    i, n = 0, len(css)
    while i < n:
        j = css.find("{", i)
        if j < 0:
            return
        depth, k = 1, j + 1
        while k < n and depth:
            if css[k] == "{":
                depth += 1
            elif css[k] == "}":
                depth -= 1
            k += 1
        prelude = css[i:j].strip()
        if ";" in prelude and prelude.startswith("@"):  # e.g. @import x; @media ...
            prelude = prelude.rsplit(";", 1)[1].strip()
        yield prelude, css[j + 1:k - 1]
        i = k


def walk_css(css, rules, keyframes, fontfaces):
    for pre, body in css_blocks(css):
        low = pre.lower()
        if re.match(r"@(-webkit-)?keyframes", low):
            keyframes.append((pre.split()[-1], body))
        elif low.startswith("@font-face"):
            fontfaces.append(body)
        elif low.startswith("@") and "{" in body:
            walk_css(body, rules, keyframes, fontfaces)
        elif "{" in body:  # native nesting: keep parent decls, recurse children
            rules.append((pre, re.sub(r"[^;{}]*\{[^{}]*\}", "", body)))
            walk_css(body, rules, keyframes, fontfaces)
        else:
            rules.append((pre, body))


def decls(body):
    for d in body.split(";"):
        if ":" in d:
            p, v = d.split(":", 1)
            p = p.strip().lower()
            if p and re.match(r"^-?-?[a-z][a-z0-9-]*$", p):
                yield p, v.strip()


# ---------------------------------------------------------------- colors
HEX = re.compile(r"#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b")
FUNC_COLOR = re.compile(r"\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\([^()]*(?:\([^()]*\)[^()]*)*\)", re.I)


def norm_hex(h):
    h = h.lower()
    if len(h) in (4, 5):
        h = "#" + "".join(c * 2 for c in h[1:])
    return h[:7] if len(h) == 9 and h.endswith("ff") else h


ANY_COLOR = re.compile(HEX.pattern + "|" + FUNC_COLOR.pattern, re.I)


def colors_in(v):
    return [norm_hex(c) if c.startswith("#") else re.sub(r"\s+", " ", c.lower()) for c in ANY_COLOR.findall(v)]


def hex_hls(h):
    try:
        r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
    except ValueError:
        return None
    return colorsys.rgb_to_hls(r, g, b)


def color_to_hex(c):
    if c.startswith("#"):
        return c[:7]
    m = re.match(r"rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)", c)
    if m:
        return "#%02x%02x%02x" % tuple(min(255, int(x)) for x in m.groups())
    return None


# Tailwind default palette approximations (500 shade) for role analysis only
TW_HUES = {"slate": "#64748b", "gray": "#6b7280", "zinc": "#71717a", "neutral": "#737373", "stone": "#78716c",
           "red": "#ef4444", "orange": "#f97316", "amber": "#f59e0b", "yellow": "#eab308", "lime": "#84cc16",
           "green": "#22c55e", "emerald": "#10b981", "teal": "#14b8a6", "cyan": "#06b6d4", "sky": "#0ea5e9",
           "blue": "#3b82f6", "indigo": "#6366f1", "violet": "#8b5cf6", "purple": "#a855f7", "fuchsia": "#d946ef",
           "pink": "#ec4899", "rose": "#f43f5e"}
TW_COLOR = re.compile(r"^(bg|text|border|from|via|to|ring|fill|stroke|outline|decoration|divide|shadow|accent)-"
                      r"(white|black|%s)(?:-(\d{2,3}))?(?:/\d+)?$" % "|".join(TW_HUES))


# ---------------------------------------------------------------- tailwind
def tw_base(tok):
    return tok.split(":")[-1].lstrip("!")


TW = {
    "type": re.compile(r"^text-(xs|sm|base|lg|xl|[2-9]xl|\[[\d.]+(?:px|rem|em|vw)\]|\[clamp\(.+\)\])$"),
    "radius": re.compile(r"^rounded(?:-[trblse]{1,2})?(?:-(?:none|sm|md|lg|xl|2xl|3xl|full|\[.+\]))?$"),
    "spacing": re.compile(r"^-?(?:p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y|space-x|space-y)-"
                          r"(?:\d+(?:\.\d+)?|px|\[.+\])$"),
    "shadow": re.compile(r"^shadow(?:-.+)?$"),
    "font": re.compile(r"^font-(sans|serif|mono|display|heading|body|\[.+\]|[a-z]+-?[a-z]*)$"),
    "anim": re.compile(r"^(animate-.+|transition(?:-.+)?|duration-\d+|ease-.+|delay-\d+)$"),
}
TW_WEIGHTS = {"thin", "extralight", "light", "normal", "medium", "semibold", "bold", "extrabold", "black"}


# ---------------------------------------------------------------- analysis helpers
def ranked(counter, n=12):
    return [[k, v] for k, v in counter.most_common(n)]


def first_family(v):
    f = v.split(",")[0].strip().strip("'\"")
    return f


def shorthand_family(v):
    v = v.strip()
    while re.search(r"\([^()]*\)", v):
        v = re.sub(r"\([^()]*\)", "", v)
    seg = v.split(",")[0].strip()
    m = re.search(r"['\"]([^'\"]+)['\"]", seg)
    return m.group(1) if m else (seg.split()[-1] if seg.split() else "")


def num_px(v):
    m = re.match(r"^(-?[\d.]+)(px|rem|em)?$", v.strip())
    if not m:
        return None
    x = float(m.group(1))
    return x * 16 if m.group(2) in ("rem", "em") else x


COMPONENT_RULES = [
    ("button", r"\b(btn|button|cta)\b"),
    ("card", r"\b(card|tile|panel|bento)"),
    ("chip/badge", r"\b(chip|badge|pill|tag|eyebrow|kicker|label-pill)"),
    ("tabs", r"\b(tabs?|tablist|segmented|seg)\b"),
    ("accordion/faq", r"\b(accordion|faq|collapse)"),
    ("carousel", r"\b(carousel|slider|swiper|slides?|coverflow|orbit)\b"),
    ("marquee", r"\b(marquee|ticker|logo-?strip|logos?-?track|scroller)"),
    ("counter/stat", r"\b(stat|stats|counter|count-?up|metric|kpi|number)"),
    ("pricing", r"\b(pricing|price|plan|tier)"),
    ("testimonial", r"\b(testimonial|review|quote|voice)"),
    ("avatar", r"\b(avatar)"),
    ("table", r"\b(table|datagrid)\b"),
    ("modal/drawer", r"\b(modal|dialog|drawer|sheet|popover)"),
    ("toggle/switch", r"\b(toggle|switch)\b"),
    ("progress", r"\b(progress|meter|bar-fill|ring)\b"),
    ("chart", r"\b(chart|spark|graph)"),
    ("timeline/steps", r"\b(timeline|steps?|journey|process)\b"),
    ("nav", r"\b(nav|navbar|menu)\b"),
]

ARCHETYPES = [  # (name, regex over id/class/heading text, en+id keywords)
    ("hero", r"\bhero|masthead|jumbotron|\bintro\b|beranda|banner"),
    ("logos/trust", r"logo|trusted|partner|mitra|dipercaya|clients|ticker|marquee"),
    ("about", r"\babout|tentang|profil|our story|kisah"),
    ("team", r"\bteam|\btim\b|tutor|guru|mentor|people|pengajar|staff|founder"),
    ("schedule/events", r"schedule|jadwal|agenda|\bevents?\b|acara|calendar|ekskul|mading"),
    ("proof/checks", r"\bcek\b|verif|guarantee|jaminan|prestasi|achievement|award|results\b|hasil"),
    ("locations", r"\bkota\b|cities|locations|\barea\b|cabang|branches"),
    ("stats", r"\bstats?\b|angka|numbers|metric|in numbers|dalam angka|capaian"),
    ("features", r"feature|fitur|benefit|keunggulan|why|kenapa|mengapa|value|layanan|services?\b|program"),
    ("bento", r"bento"),
    ("steps", r"step|how it works|cara|langkah|process|alur|journey|timeline|tahap"),
    ("gallery", r"gallery|galeri|portfolio|work|karya|showcase|kampus|campus"),
    ("listing", r"listing|propert|catalog|katalog|produk|products?\b|collection|courses?|kelas"),
    ("testimonials", r"testimon|review|ulasan|kata mereka|cerita|stories|voices|quote"),
    ("pricing", r"pricing|harga|paket|plans?\b|biaya|tarif"),
    ("faq", r"\bfaq|pertanyaan|questions|tanya"),
    ("contact", r"contact|kontak|hubungi|lokasi|visit us"),
    ("calculator/form", r"kalkulator|calculator|simulasi|\bkpr\b|daftar|register|signup|sign up|spmb|ppdb|form"),
    ("cta", r"\bcta\b|get started|mulai|start now|join|bergabung|ready|siap"),
    ("blog/news", r"blog|news|berita|artikel|article|insight|update"),
]


# ---------------------------------------------------------------- main analyzer
def analyze(html, name="inline"):
    html = re.sub(r"data:([a-z0-9/+.-]+);base64,[A-Za-z0-9+/=\s]{200,}", r"data:\1;base64,…", html, flags=re.I)
    b = parse_dom(html)
    root = b.root
    scripts_txt = "\n".join(t for _, t in b.scripts)
    script_srcs = [a.get("src", "") for a, _ in b.scripts if a.get("src")]
    # JSX inside babel scripts -> parse as extra DOM
    jsx_root, js_markup = None, False
    babel = [t for a, t in b.scripts if "babel" in a.get("type", "") or "jsx" in a.get("type", "")]
    body0 = next((n for n in root.iter() if n.tag == "body"), root)
    if not babel and sum(1 for _ in body0.iter()) < 25 and re.search(r"<(div|section|article|span)\b", scripts_txt):
        babel = [t for a, t in b.scripts if not a.get("src")]  # markup built in JS template strings
        js_markup = True
    if babel:
        jb = parse_dom("\n".join(re.sub(r"\{/\*.*?\*/\}", "", t, flags=re.S) for t in babel))
        jsx_root = jb.root
        b.styles.extend(jb.styles)

    nodes = list(root.iter())
    jsx_nodes = list(jsx_root.iter()) if jsx_root else []
    all_nodes = nodes + jsx_nodes

    def first(tag, among=nodes):
        return next((n for n in among if n.tag == tag), None)

    title_n = first("title")
    html_n = first("html")
    out = {"file": name, "title": title_n.alltext(200) if title_n else "",
           "lang": html_n.attrs.get("lang", "") if html_n else ""}
    md = next((n for n in nodes if n.tag == "meta" and n.attrs.get("name") == "description"), None)
    out["description"] = md.attrs.get("content", "")[:200] if md else ""

    # ---- CSS
    css = strip_comments("\n".join(b.styles))
    rules, kfs, ffs = [], [], []
    walk_css(css, rules, kfs, ffs)
    for n in all_nodes:
        st = n.attrs.get("style")
        if st and "{" not in st:
            rules.append(("[inline]", st))
    all_decls = [(sel, p, v) for sel, body in rules for p, v in decls(body)]

    # class tokens (DOM + JSX + JS-built strings)
    class_tokens = Counter()
    for n in all_nodes:
        class_tokens.update(n.cls())
    for m in re.finditer(r"(?:className|class|\bcls)\s*[=:+]\s*[\"'`]([^\"'`]{3,400})[\"'`]", scripts_txt):
        class_tokens.update(m.group(1).split())
    tw_cfg = brace_after(scripts_txt, r"tailwind\.config\s*=\s*")
    uses_tw = any("tailwind" in s for s in script_srcs) or bool(tw_cfg) or "@tailwind" in css or \
        'type="text/tailwindcss"' in html
    out["framework"] = [x for x, ok in [("tailwind", uses_tw), ("react", "react" in " ".join(script_srcs).lower()),
                                        ("babel-jsx", bool(babel) and not js_markup), ("js-template-markup", js_markup)] if ok] or ["vanilla"]
    tw = {k: Counter() for k in TW}
    tw_colors, tw_layout = Counter(), Counter()
    if uses_tw:
        for tok, c in class_tokens.items():
            base = tw_base(tok)
            for k, rx in TW.items():
                if rx.match(base) and not (k == "font" and base[5:] in TW_WEIGHTS):
                    tw[k][base] += c
            m = TW_COLOR.match(base)
            if m:
                tw_colors["%s-%s" % (m.group(2), m.group(3) or "")] += c
            if re.match(r"^(grid|flex|grid-cols-\d+|columns-\d+|flex-col|flex-row|flex-wrap)$", base):
                tw_layout[base] += c

    # ---- custom properties
    var_map = {}
    for sel, p, v in all_decls:
        if p.startswith("--") and p not in var_map:
            var_map[p] = v

    def resolve(v, depth=0):
        if depth > 5:
            return v
        return re.sub(r"var\((--[\w-]+)(?:\s*,\s*([^()]*))?\)",
                      lambda m: resolve(var_map.get(m.group(1), m.group(2) or ""), depth + 1), v)

    cats = {"color": {}, "radius": {}, "spacing": {}, "shadow": {}, "font": {}, "size": {}, "motion": {}, "other": {}}
    for k, v in var_map.items():
        lk = k.lower()
        rv = resolve(v)
        if "radius" in lk or re.search(r"(^--r\d|-r$|rounded|corner)", lk):
            c = "radius"
        elif "shadow" in lk or "elev" in lk:
            c = "shadow"
        elif "font" in lk or "family" in lk or lk in ("--sans", "--serif", "--mono", "--display", "--body"):
            c = "font"
        elif re.search(r"ease|dur|speed|transition|motion|spring", lk):
            c = "motion"
        elif colors_in(rv) and not re.search(r"\d(px|rem)", rv):
            c = "color"
        elif re.search(r"space|gap|pad|gutter|^--s-?\d|^--sp|section|container|max-w|inset|margin", lk):
            c = "spacing"
        elif re.search(r"fs|text|size|step|h\d|display|lead", lk):
            c = "size"
        else:
            c = "other"
        if len(cats[c]) < 40:
            cats[c][k] = v[:90]
    out["custom_properties"] = {k: v for k, v in cats.items() if v}

    # ---- fonts
    gf = []
    for n in nodes:
        href = n.attrs.get("href", "")
        if n.tag == "link" and "fonts.googleapis.com" in href:
            gf += [f.split(":")[0].replace("+", " ") for f in re.findall(r"family=([^&]+)", href.replace("&amp;", "&"))]
    for m in re.finditer(r"@import\s+url\(['\"]?([^)'\"]+)", css):
        if "fonts.googleapis" in m.group(1):
            gf += [f.split(":")[0].replace("+", " ") for f in re.findall(r"family=([^&]+)", m.group(1))]
    fam = Counter()
    for sel, p, v in all_decls:
        if p == "font-family" or (p == "font" and "," in v):
            f = first_family(resolve(v)) if p == "font-family" else shorthand_family(resolve(v))
            if f and not f.startswith("var("):
                fam[f] += 1
    if tw_cfg:
        for m in re.finditer(r"(\w+)\s*:\s*\[\s*['\"]([^'\"]+)['\"]", tw_cfg.group(1)):
            fam[m.group(2)] += 2
    for tok, c in tw["font"].items():
        m = re.match(r"font-\[['\"]?([^'\",\]]+)", tok)
        if m:
            fam[m.group(1).replace("_", " ")] += c
    out["fonts"] = {"google": list(dict.fromkeys(gf)),
                    "font_face": list(dict.fromkeys(re.search(r"font-family\s*:\s*['\"]?([^;'\"]+)", f).group(1)
                                                    for f in ffs if "font-family" in f)),
                    "families_ranked": ranked(fam, 8),
                    "tw_font_classes": ranked(tw["font"], 6)}
    gen = {"sans-serif", "serif", "monospace", "system-ui", "inherit", "-apple-system", "ui-sans-serif", "cursive"}
    body_font = [shorthand_family(resolve(v)) if p == "font" else first_family(resolve(v)) for sel, p, v in all_decls
                 if p in ("font-family", "font") and re.fullmatch(r"\s*(html|body|:root|html\s*,\s*body)\s*", sel)]
    primary = [f for f in body_font[-1:] + [f for f, _ in fam.most_common()] if f and f.lower() not in gen]
    icon_fonts = [f for f in primary + gf if re.search(r"symbol|icon|awesome", f, re.I)]
    out["fonts"]["primary"] = [f for f in dict.fromkeys(primary + gf) if f not in icon_fonts][:3] or \
        (["system-ui"] if any(f in gen for f in fam) else [])

    # ---- palette
    pal, bg_cols, ink_cols = Counter(), Counter(), Counter()
    for sel, p, v in all_decls:
        if p.startswith("--"):
            continue
        for c in colors_in(resolve(v)):
            pal[c] += 1
            if p in ("background", "background-color"):
                bg_cols[c] += 1
            elif p == "color":
                ink_cols[c] += 1
    for n in all_nodes:
        for a in ("fill", "stroke", "stop-color", "color"):
            for c in colors_in(n.attrs.get(a, "")):
                pal[c] += 1
    for tok, c in class_tokens.items():
        for h in HEX.findall(tok):
            pal[norm_hex(h)] += c
            (bg_cols if tw_base(tok).startswith("bg-") else ink_cols if tw_base(tok).startswith("text-") else Counter())[norm_hex(h)] += c
    if tw_cfg:
        for h in HEX.findall(tw_cfg.group(1)):
            pal[norm_hex(h)] += 1
    for k, v in cats["color"].items():
        for c in colors_in(resolve(v)):
            pal[c] += 1
    out["palette"] = ranked(pal, 16)
    out["tw_colors"] = ranked(tw_colors, 12)
    page_bg = page_ink = None
    for sel, p, v in all_decls:  # last body/html/:root background wins, like the cascade
        if re.fullmatch(r"\s*(html|body|:root|html\s*,\s*body|body\s*,\s*html)\s*", sel):
            cs = colors_in(resolve(v))
            if p in ("background", "background-color") and cs:
                page_bg = cs[-1]  # base color is the last background layer
            elif p == "color" and cs:
                page_ink = cs[0]
    bnode = next((n for n in root.iter() if n.tag == "body"), None)
    if not page_bg and bnode:
        for t in bnode.cls():
            m = re.match(r"bg-\[(#[0-9a-fA-F]{3,8})\]$", tw_base(t))
            if m:
                page_bg = norm_hex(m.group(1))
            elif TW_COLOR.match(tw_base(t)) and tw_base(t).startswith("bg-"):
                page_bg = "tw:" + tw_base(t)[3:]
            elif TW_COLOR.match(tw_base(t)) and tw_base(t).startswith("text-"):
                page_ink = "tw:" + tw_base(t)[5:]
    out["palette_roles"] = palette_roles(pal, bg_cols, ink_cols, tw_colors, page_bg, page_ink)

    # ---- type, spacing, radius, shadow
    fs, sp, rad, sh = Counter(), Counter(), Counter(), Counter()
    for sel, p, v in all_decls:
        v = resolve(v) if "var(" in v and p in ("font-size", "border-radius", "padding", "margin", "gap") else v
        if p == "font-size":
            fs[re.sub(r"\s+", "", v)[:48]] += 1
        elif p == "font" and re.search(r"\d", v):
            m = re.search(r"((?:clamp|min|max)\([^)]*\)|[\d.]+(?:px|rem|em|vw))(?:/[\d.a-z]+)?\s", v + " ")
            if m:
                fs[m.group(1).replace(" ", "")] += 1
        elif re.match(r"^(padding|margin|gap|row-gap|column-gap|padding-(block|inline)|margin-(block|inline))(-start|-end)?$|^(padding|margin)-(top|bottom|left|right)$", p):
            for t in re.findall(r"clamp\([^)]*\)|[\d.]+(?:px|rem|em|vw|vh|%)", v):
                if t not in ("0px", "0rem"):
                    sp[t.replace(" ", "")] += 1
        elif p.startswith("border") and "radius" in p:
            rad[v.replace(" / ", "/")] += 1
        elif p == "box-shadow" and v not in ("none", "0"):
            sh[v[:90]] += 1
    out["type_scale"] = ranked(fs, 14)
    out["type_scale_px"] = sorted({round(x) for x in (num_px(k) for k in fs) if x})[:20]
    out["clamp_count"] = sum(c for k, c in fs.items() if "clamp" in k)
    out["spacing"] = ranked(sp, 14)
    out["radius"] = ranked(rad, 10)
    out["shadows"] = ranked(sh, 5)
    if uses_tw:
        out["tw"] = {k: ranked(v, 10) for k, v in tw.items() if v and k != "font"}
        out["tw"]["layout"] = ranked(tw_layout, 8)

    # ---- class->layout map from CSS
    layout_of = {}
    for sel, p, v in all_decls:
        if sel == "[inline]":
            continue
        for s in sel.split(","):
            last = re.split(r"[\s>+~]+", s.strip())[-1] if s.strip() else ""
            for cl in re.findall(r"\.([\w-]+)", last):
                d = layout_of.setdefault(cl, {})
                if p == "display" and v.split()[0] in ("grid", "flex", "inline-flex", "inline-grid"):
                    d.setdefault("display", v.split()[0].replace("inline-", ""))
                elif p in ("grid-template-columns", "grid-template-areas", "flex-direction", "columns", "column-count"):
                    d.setdefault(p, re.sub(r"\s+", " ", v)[:60])

    def layout(node):
        best = None
        for depth, n in walk_depth(node, 4):
            if n.tag in ("svg", "script", "style") or len(n.children) < 2:
                continue
            info = {}
            for cl in n.cls():
                info.update({k: v for k, v in layout_of.get(cl, {}).items() if k not in info})
                base = tw_base(cl)
                if base in ("grid", "flex"):
                    info.setdefault("display", base)
                m = re.match(r"grid-cols-(\d+|\[.+\])", base)
                if m:
                    info["grid-template-columns"] = max(info.get("grid-template-columns", ""), m.group(1))
                if base == "flex-col" and ":" not in cl:
                    info["flex-direction"] = "column"
            st = n.attrs.get("style", "")
            mm = re.search(r"grid-template-columns\s*:\s*([^;]+)", st)
            if mm:
                info["display"], info["grid-template-columns"] = "grid", mm.group(1).strip()
            if "display" in info or "grid-template-columns" in info or "columns" in info:
                if "grid-template-columns" in info:
                    desc = "grid(%s)" % info["grid-template-columns"]
                elif info.get("display") == "flex":
                    desc = "flex-col" if info.get("flex-direction", "").startswith("column") else "flex-row"
                elif "columns" in info or "column-count" in info:
                    desc = "columns(%s)" % info.get("columns", info.get("column-count"))
                else:
                    desc = info.get("display", "block")
                score = (desc.startswith("grid(") * 2 + desc.startswith("flex-row"), -depth)
                if best is None or score > best[0]:
                    best = (score, desc + " >%d" % len(n.children))
        return best[1] if best else "block"

    # ---- sections
    body = first("body") or root
    if jsx_root and sum(1 for n in body.iter()) < 40:
        body = jsx_root
    secs = section_nodes(body)
    outline = []
    for n in secs:
        h = next((x for x in n.iter() if x.tag in HEAD_TAGS), None)
        htxt = h.alltext(90) if h else ""
        if not htxt:
            e = next((x for x in n.iter() if x.tag in ("strong", "b", "p", "span") and x.alltext(60)), None)
            htxt = "(" + e.alltext(60) + ")" if e else ""
        comp = component_counts([x for x in n.iter()])
        outline.append({"el": n.label()[:70], "heading": htxt, "children": len(n.children),
                        "layout": layout(n), "svg": sum(1 for x in n.iter() if x.tag == "svg"),
                        "img": sum(1 for x in n.iter() if x.tag == "img"),
                        "archetype": archetype(n, htxt, comp, len(outline), len(secs),
                                               not any(o["archetype"] not in ("header", "nav", "sidebar", "logos/trust") for o in outline)),
                        "components": sorted(k for k, v in comp.items() if v)})
    out["sections"] = outline
    out["section_count"] = sum(1 for s in outline if s["archetype"] not in ("header", "footer", "nav", "sidebar"))
    out["header"] = header_info(body, all_decls, class_tokens)
    out["footer"] = footer_info(body)

    # ---- components (whole page)
    comp = component_counts(all_nodes)
    for c, cnt in Counter({"carousel": len(re.findall(r"scroll-snap-type", css)),
                           "marquee": len(re.findall(r"marquee|translateX\(-50%\)", css))}).items():
        if cnt and not comp.get(c):
            comp[c] = cnt
    out["components"] = dict(sorted(comp.items(), key=lambda x: -x[1]))

    # ---- motion
    kf_out = []
    for nm, body_ in kfs[:60]:
        props = sorted({p for _, inner in css_blocks(body_) for p, _ in decls(inner)})
        tr = sorted(set(re.findall(r"(translate[XYZ3d]*|scale[XYZ]?|rotate[XYZ]?|skew[XY]?)\(", body_)))
        kf_out.append({"name": nm, "props": props, "transforms": tr})
    if tw_cfg:  # tailwind.config keyframes: {orbit:{'0%':{transform:"rotate(…)"}}}
        kb = brace_after(tw_cfg.group(1), r"keyframes\s*:\s*")
        for nm, body_ in brace_items(kb.group(1)[1:-1] if kb else ""):
            kf_out.append({"name": nm, "props": sorted(set(re.findall(r"(opacity|transform|filter|clip-path|width|height)", body_))),
                           "transforms": sorted(set(re.findall(r"(translate[XYZ3d]*|scale[XYZ]?|rotate[XYZ]?)\(", body_))), "source": "tailwind.config"})
    trans_d, eases, anim_use = Counter(), Counter(), Counter()
    for sel, p, v in all_decls:
        if p in ("transition", "transition-duration", "animation", "animation-duration"):
            for d in re.findall(r"(?<![\w.-])(\d*\.?\d+m?s)\b", v):
                trans_d[d] += 1
        if p in ("transition", "transition-timing-function", "animation", "animation-timing-function") or p.startswith("--ease"):
            for e in re.findall(r"cubic-bezier\([^)]*\)|\bease-in-out\b|\bease-out\b|\bease-in\b|\blinear\b|\bease\b|steps\([^)]*\)|linear\([^)]{0,40}", v):
                eases[e.replace(" ", "")] += 1
        if p in ("animation", "animation-name"):
            for nm, _ in kfs:
                if re.search(r"(?<![\w-])%s(?![\w-])" % re.escape(nm), v):
                    anim_use[nm] += 1
    js = scripts_txt
    libs = sorted({lib for lib, rx in [("gsap", r"gsap"), ("ScrollTrigger", r"ScrollTrigger"), ("lenis", r"lenis"),
                                       ("swiper", r"swiper"), ("aos", r"\baos\b|AOS\.init"), ("framer-motion", r"framer-motion"),
                                       ("anime.js", r"anime\.min|anime\("), ("three.js", r"three(\.module)?\.min|THREE\."),
                                       ("lottie", r"lottie"), ("motion-one", r"@motionone|motion\.dev|\binView\("),
                                       ("chart.js", r"chart\.js|new Chart\("), ("lucide", r"lucide"), ("alpine", r"alpinejs")]
                   if re.search(rx, js + " ".join(script_srcs), re.I)})
    out["motion"] = {
        "keyframes": kf_out,
        "keyframes_used": ranked(anim_use, 12),
        "durations": ranked(trans_d, 8),
        "easings": ranked(eases, 6),
        "intersection_observer": "IntersectionObserver" in js,
        "scroll_listener": bool(re.search(r"addEventListener\(\s*['\"]scroll|onscroll|ScrollTrigger|scroll-timeline|animation-timeline", js + css)),
        "raf": "requestAnimationFrame" in js,
        "view_transitions": "view-transition" in css or "startViewTransition" in js,
        "scroll_driven_css": "animation-timeline" in css,
        "reduced_motion": "prefers-reduced-motion" in css + js,
        "hover_transforms": sum(1 for sel, p, v in all_decls if ":hover" in sel and p in ("transform", "translate", "scale", "rotate")),
        "reveal_classes": sorted({t for t in class_tokens if re.match(r"^(reveal|fade|in-view|is-visible|animate-on-scroll|aos|show|appear|rise|up)(-[\w-]+)?$", t)})[:8],
        "libs": libs,
        "tw_motion": ranked(tw["anim"], 8) if uses_tw else [],
    }

    # ---- vector / illustration
    out["vector"] = vector_info(all_nodes, css, [(a, p, resolve(v)) for a, p, v in all_decls], class_tokens, html, gf + primary, script_srcs)

    # ---- imagery
    imgs = [n for n in all_nodes if n.tag == "img"]
    srcs = Counter(re.sub(r"^https?://([^/]+).*", r"\1", n.attrs.get("src", "")) if n.attrs.get("src", "").startswith("http")
                   else ("data-uri" if n.attrs.get("src", "").startswith("data:") else "local/other") for n in imgs)
    ar = Counter(v for sel, p, v in all_decls if p == "aspect-ratio")
    for tok, c in class_tokens.items():
        if tw_base(tok).startswith("aspect-"):
            ar[tw_base(tok)] += c
    bgimg = [v for sel, p, v in all_decls if p in ("background", "background-image") and "url(" in v]
    out["imagery"] = {"img": len(imgs), "picture": sum(1 for n in all_nodes if n.tag == "picture"),
                      "sources": ranked(srcs, 5), "lazy": sum(1 for n in imgs if n.attrs.get("loading") == "lazy"),
                      "figure": sum(1 for n in all_nodes if n.tag == "figure"),
                      "aspect_ratios": ranked(ar, 6),
                      "object_fit": ranked(Counter(v for sel, p, v in all_decls if p == "object-fit"), 3),
                      "background_image_urls": len(bgimg), "video": sum(1 for n in all_nodes if n.tag == "video"),
                      "canvas": sum(1 for n in all_nodes if n.tag == "canvas")}

    # ---- background treatments
    bgt = Counter()
    for sel, p, v in all_decls:
        if p in ("background", "background-image", "mask-image", "-webkit-mask-image", "border-image"):
            for g in re.findall(r"(repeating-(?:linear|radial|conic)-gradient|radial-gradient|linear-gradient|conic-gradient)", v):
                bgt[g] += 1
        if p in ("backdrop-filter", "-webkit-backdrop-filter"):
            bgt["backdrop-filter:" + v.split("(")[0]] += 1
        if p == "mix-blend-mode":
            bgt["blend:" + v] += 1
        if p == "clip-path":
            bgt["clip-path:" + v.split("(")[0]] += 1
        if p in ("mask-image", "-webkit-mask-image"):
            bgt["mask-image"] += 1
        if p == "filter" and "url(" in v:
            bgt["svg-filter"] += 1
    if "feTurbulence" in html:
        bgt["grain(feTurbulence)"] += html.count("feTurbulence")
    out["backgrounds"] = ranked(bgt, 10)

    # ---- interactivity
    ev = Counter(re.findall(r"addEventListener\(\s*['\"]([\w:-]+)", js))
    for n in all_nodes:
        for a in n.attrs:
            if a.startswith("on") and len(a) > 3:
                ev[a[2:]] += 1
    out["interactivity"] = {"events": ranked(ev, 12),
                            "theme_toggle": bool(re.search(r"localStorage[^;]{0,60}(theme|tema|dark|mode)|data-theme|dataset\.(theme|tema)|\.dark\b", js + css)),
                            "dialog": sum(1 for n in all_nodes if n.tag == "dialog"),
                            "details": sum(1 for n in all_nodes if n.tag == "details"),
                            "forms": sum(1 for n in all_nodes if n.tag == "form"),
                            "inputs": sum(1 for n in all_nodes if n.tag in ("input", "select", "textarea")),
                            "aria_expanded": sum(1 for n in all_nodes if "aria-expanded" in n.attrs),
                            "js_kb": round(len(js) / 1024, 1)}
    out["js_rendered"] = sum(1 for n in body.iter()) < 25 and bool(re.search(r"createElement|innerHTML|render\(", js))
    return out


class _M:  # minimal match-like holder so callers can use .group(1)
    def __init__(self, t):
        self.t = t

    def group(self, i=0):
        return self.t


def brace_after(text, prefix_rx):
    """Return the balanced {...} block that follows prefix_rx (JS object literal), or None."""
    m = re.search(prefix_rx + r"\{", text)
    if not m:
        return None
    i, depth = m.end() - 1, 0
    for j in range(i, len(text)):
        depth += {"{": 1, "}": -1}.get(text[j], 0)
        if depth == 0:
            return _M(text[i:j + 1])
    return None


def brace_items(body):
    """Top-level `name: {...}` pairs of a JS object body."""
    out, i = [], 0
    for m in re.finditer(r"['\"]?([\w-]+)['\"]?\s*:\s*\{", body):
        if m.start() < i:
            continue
        blk = brace_after(body[m.start():], r"['\"]?[\w-]+['\"]?\s*:\s*")
        if blk:
            out.append((m.group(1), blk.group(1)))
            i = m.start() + len(blk.group(1))
    return out


def walk_depth(node, maxd, d=0):
    yield d, node
    if d < maxd:
        for c in node.children:
            yield from walk_depth(c, maxd, d + 1)


SKIP = {"script", "style", "noscript", "template", "link", "meta", "svg", "dialog", "button", "a", "span", "img"}


def section_nodes(body):
    """Landmarks in DOM order: header/section/footer/nav/aside or block children of body/main wrappers."""
    out = []

    def visit(n, depth):
        kids = [c for c in n.children if c.tag not in SKIP]
        for c in kids:
            if c.tag in ("header", "section", "footer", "article", "aside") or (c.tag == "nav" and depth <= 2):
                out.append(c)
            elif c.tag in ("main", "div", "form") and depth < 6:
                sub = [x for x in c.children if x.tag not in SKIP]
                landmark = any(x.tag in ("header", "section", "footer", "main", "nav", "article", "aside") for x in c.iter() if x is not c)
                if landmark or (len(sub) == 1 and sub[0].tag in ("div", "main")):
                    visit(c, depth + 1)
                elif depth <= 1 and len(list(c.iter())) > 6:
                    out.append(c)

    visit(body, 0)
    if len(out) < 2:  # dashboards/app shells: drill into the biggest wrapper
        n = body
        for _ in range(6):
            kids = [c for c in n.children if c.tag not in SKIP]
            if len(kids) >= 2:
                break
            if not kids:
                break
            n = kids[0]
        cand = [c for c in n.children if c.tag not in SKIP and len(list(c.iter())) > 3]
        if len(cand) >= len(out):
            out = cand
    return out[:40]


def component_counts(ns):
    comp = Counter()
    for n in ns:
        if n.tag in ("svg", "path", "script", "style"):
            continue
        cl = " ".join(n.cls()).lower() + " " + n.attrs.get("id", "").lower()
        role = n.attrs.get("role", "")
        if n.tag == "button" or role == "button":
            comp["button"] += 1
        elif n.tag == "a" and re.search(r"\b(btn|button|cta)", cl):
            comp["button"] += 1
        if n.tag == "details" or "aria-expanded" in n.attrs and n.tag == "button" and re.search(r"faq|acc|q", cl):
            comp["accordion/faq"] += 1
        if role == "tab":
            comp["tabs"] += 1
        if n.tag == "form":
            comp["form"] += 1
        if n.tag == "table":
            comp["table"] += 1
        if n.tag == "blockquote":
            comp["testimonial"] += 1
        if n.tag in ("input",) and n.attrs.get("type") in ("checkbox", "radio", "range"):
            comp["input:" + n.attrs["type"]] += 1
        if n.tag == "dialog":
            comp["modal/drawer"] += 1
        if "data-count" in n.attrs or "data-target" in n.attrs and n.attrs.get("data-target", "").isdigit():
            comp["counter/stat"] += 1
        if not cl.strip() or n.tag in ("section", "header", "footer", "main", "body", "html"):
            continue
        for name, rx in COMPONENT_RULES:
            if name in ("button",) or (name == "nav" and n.tag in ("nav",)):
                continue
            # class tokens only, avoid matching utility prefixes like "tag-" inside other words
            if any(re.search(rx, tok) and not tok.startswith(("bg-", "text-", "border-", "from-", "to-")) for tok in cl.split()):
                if name == "card" and n.tag in ("span", "i", "b"):
                    continue
                comp[name] += 1
                break
    return comp


def archetype(n, htxt, comp, idx, total, first_content=False):
    if n.tag == "header" or (idx == 0 and n.tag == "nav"):
        return "header"
    if n.tag == "nav":
        return "nav"
    if n.tag == "aside" and idx <= 1:
        return "sidebar"
    if n.tag == "footer" or (idx == total - 1 and re.search(r"footer|kaki", " ".join(n.cls()) + n.attrs.get("id", ""))):
        return "footer"
    key = (" ".join(n.cls()) + " " + n.attrs.get("id", "")).lower()
    for name, rx in ARCHETYPES:
        if re.search(rx, key):
            return name
    if first_content and any(x.tag == "h1" for x in n.iter()):
        return "hero"
    if comp.get("pricing", 0) >= 2:
        return "pricing"
    if comp.get("accordion/faq", 0) >= 2:
        return "faq"
    if comp.get("testimonial", 0) >= 2:
        return "testimonials"
    if comp.get("form"):
        return "calculator/form"
    for name, rx in ARCHETYPES:
        if re.search(rx, htxt.lower()):
            return name
    if comp.get("counter/stat", 0) >= 3:
        return "stats"
    if comp.get("card", 0) >= 3:
        return "features"
    return "content"


def header_info(body, all_decls, class_tokens):
    h = next((n for n in body.iter() if n.tag == "header"), None) or \
        next((n for n in body.iter() if n.tag == "nav"), None)
    if not h:
        return {}
    links = [n for n in h.iter() if n.tag == "a"]
    sel_tokens = set(h.cls()) | {h.tag}
    pos = ""
    for sel, p, v in all_decls:
        if p == "position" and v in ("sticky", "fixed") and any(re.search(r"(^|[\s.>])%s\b" % re.escape(t), sel) for t in sel_tokens):
            pos = v
    pos = pos or next((tw_base(t) for t in h.cls() if tw_base(t) in ("sticky", "fixed")), "")
    burger = any(n.tag == "button" and re.search(r"menu|burger|nav|toggle", (n.attrs.get("aria-label", "") + " ".join(n.cls()) + n.attrs.get("aria-controls", "")).lower()) for n in h.iter())
    ctas = [n for n in h.iter() if (n.tag in ("a", "button")) and re.search(r"btn|button|cta|pill", " ".join(n.cls()).lower())]
    first_link = links[0] if links else None
    logo = "svg" if first_link and any(x.tag == "svg" for x in first_link.iter()) else \
           "img" if first_link and any(x.tag == "img" for x in first_link.iter()) else "text"
    return {"el": h.label()[:60], "position": pos or "static", "nav_links": len(links), "cta_buttons": len(ctas),
            "cta_text": [c.alltext(30) for c in ctas[:3]], "burger": burger, "logo": logo,
            "backdrop_blur": any("backdrop" in t or "blur" in t for t in h.cls()) or
            any(p.endswith("backdrop-filter") and any(t in sel for t in sel_tokens) for sel, p, v in all_decls),
            "theme_toggle": any(re.search(r"theme|tema|dark|mode", (n.attrs.get("aria-label", "") + " ".join(n.cls()) + n.attrs.get("id", "")).lower()) for n in h.iter() if n.tag == "button")}


def footer_info(body):
    fs = [n for n in body.iter() if n.tag == "footer"]
    f = max(fs, key=lambda n: sum(1 for _ in n.iter())) if fs else None
    if not f:
        return {}
    cols = max([len([c for c in n.children if c.tag not in SKIP]) for _, n in walk_depth(f, 3)] or [0])
    return {"el": f.label()[:60], "links": sum(1 for n in f.iter() if n.tag == "a"),
            "link_groups": sum(1 for n in f.iter() if n.tag == "ul"), "max_columns": cols,
            "headings": [x.alltext(30) for x in f.iter() if x.tag in HEAD_TAGS + ("h5", "h6")][:6],
            "form": any(n.tag == "form" or n.tag == "input" for n in f.iter()),
            "svg": sum(1 for n in f.iter() if n.tag == "svg"),
            "legal": next((x.alltext(80) for x in f.iter() if re.search(r"©|&copy;|hak cipta|copyright", " ".join(t for _, t in x.text), re.I)), "")}


def vector_info(nodes, css, all_decls, class_tokens, html, fonts, srcs):
    svgs, nested = [], set()
    for n in nodes:
        if n.tag == "svg":
            p = n.parent
            while p is not None and p.tag != "svg":
                p = p.parent
            if p is None:
                svgs.append(n)
    # SVG paint set from CSS: ".icon{fill:none;stroke:currentColor}" or ".dock svg{stroke-width:1.9}"
    PAINT = ("fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin")
    by_cls, svg_under = {}, {}
    for sel, p, v in all_decls:
        if p not in PAINT or sel == "[inline]":
            continue
        for part in sel.split(","):
            last = (re.split(r"[\s>+~]+", part.strip()) or [""])[-1]
            if re.match(r"^svg\b", last):
                for c in re.findall(r"\.([\w-]+)", part.strip()[:-len(last)] or "") + re.findall(r"\.([\w-]+)", last):
                    svg_under.setdefault(c, {}).setdefault(p, v)
            else:
                for c in re.findall(r"\.([\w-]+)", last):
                    by_cls.setdefault(c, {}).setdefault(p, v)

    def paint(x, prop, root_svg=None):
        if x.attrs.get(prop):
            return re.sub(r"var\(--[\w-]+\s*,\s*([^()]+)\)", r"\1", x.attrs[prop])
        for c in x.cls():
            if prop in by_cls.get(c, {}):
                return by_cls[c][prop]
        if root_svg is x:  # inherit from ".parent svg" rules
            a = x.parent
            for _ in range(4):
                if a is None:
                    break
                for c in a.cls():
                    if prop in svg_under.get(c, {}):
                        return svg_under[c][prop]
                a = a.parent
        return ""

    vb, sw, cap, join, mode, size = Counter(), Counter(), Counter(), Counter(), Counter(), Counter()
    big, blob, mascot, doodle, sprite_use = 0, 0, 0, 0, 0
    for s in svgs:
        elems = [x for x in s.iter() if x is not s]
        v = s.attrs.get("viewbox", "")
        if v:
            vb[v] += 1
        dims = [float(x) for x in re.findall(r"[\d.]+", v)[2:4]] if v else []
        w = max(dims) if dims else 0
        size["icon(<=48)" if w and w <= 48 else "medium(<=200)" if w and w <= 200 else "large(>200)" if w else "no-viewBox"] += 1
        shapes = [x for x in elems if x.tag in ("path", "circle", "rect", "line", "polyline", "polygon", "ellipse", "use")]
        root_stroke, root_fill = paint(s, "stroke", s), paint(s, "fill", s)
        stroked = root_stroke not in ("", "none") or any(paint(x, "stroke") not in ("", "none") for x in shapes)
        fill_none = root_fill == "none" or "lucide" in " ".join(s.cls())
        filled = any(paint(x, "fill") not in ("", "none") for x in shapes)
        mode["line" if stroked and (fill_none or not filled) else "duotone" if stroked and filled else "fill"] += 1
        for x in [s] + elems:
            for prop, ctr in (("stroke-width", sw), ("stroke-linecap", cap), ("stroke-linejoin", join)):
                val = paint(x, prop, s)
                if val:
                    ctr[val] += 1
            if x.tag == "use":
                sprite_use += 1
        if len(elems) > 15 or w > 200:
            big += 1
        d_all = " ".join(x.attrs.get("d", "") for x in elems if x.tag == "path")
        if w > 100 and len(re.findall(r"[Cc]", d_all)) >= 6 and len(elems) <= 4:
            blob += 1
        circles = [x for x in elems if x.tag in ("circle", "ellipse")]
        key = (" ".join(s.cls()) + s.attrs.get("id", "") + s.attrs.get("aria-label", "")).lower()
        if re.search(r"mascot|character|buddy|maskot|owl|robot|avatar-illus|face", key) or (len(elems) > 12 and len(circles) >= 3 and w > 60):
            mascot += 1
        if re.search(r"doodle|squiggle|scribble|underline|sketch|coret|arsir|hatch", key) or \
           (w > 60 and stroked and not filled and len(re.findall(r"[Cc]", d_all)) >= 3 and cap.get("round")):
            doodle += 1
    for sel, p, v in all_decls:
        if p == "border-radius" and re.search(r"\d+%\s+\d+%\s+\d+%", v):
            blob += 1
    lib = []
    for name, rx in [("lucide", r"data-lucide|lucide"), ("material-symbols", r"Material\+Symbols|material-symbols|Material Symbols"),
                     ("phosphor", r"phosphor|\bph-"), ("font-awesome", r"font-?awesome|\bfa-solid|\bfa-"), ("heroicons", r"heroicons"),
                     ("iconify", r"iconify"), ("bootstrap-icons", r"bootstrap-icons|\bbi-"), ("remixicon", r"remixicon|\bri-")]:
        if re.search(rx, " ".join(srcs) + " ".join(fonts) + " " + " ".join(class_tokens)[:200000]):
            lib.append(name)
    lucide_n = sum(1 for n in nodes if "data-lucide" in n.attrs) + len(re.findall(r"<\s*(?:[A-Z][a-zA-Z]+Icon|Lucide)\b", html))
    sym = [n for n in nodes if n.tag == "symbol"]
    return {"inline_svg": len(svgs), "symbols": len(sym), "use_refs": sprite_use,
            "data_lucide": lucide_n, "icon_library": lib or (["inline-sprite"] if sym else ["inline"] if svgs else []),
            "sizes": ranked(size, 4), "viewboxes": ranked(vb, 6), "mode": ranked(mode, 3),
            "stroke_width": ranked(sw, 5), "linecap": ranked(cap, 3), "linejoin": ranked(join, 3),
            "gradients": html.count("<linearGradient") + html.count("<radialGradient"),
            "patterns": html.count("<pattern"), "filters": html.count("<filter"),
            "grain": "feTurbulence" in html, "masks_clips": html.count("<mask") + html.count("<clipPath"),
            "illustrations": big, "blobs": blob, "mascot_like": mascot, "doodle_like": doodle,
            "svg_text": sum(1 for n in nodes if n.tag == "text")}


def tw_to_hex(name, shade):
    h = {"white": "#ffffff", "black": "#000000"}.get(name) or TW_HUES.get(name)
    l = {"50": .97, "100": .94, "200": .88, "300": .8, "400": .68, "500": .55, "600": .45, "700": .37, "800": .27,
         "900": .18, "950": .1}.get(shade)
    if h and l and name in TW_HUES:  # crude lightness shift by shade
        hh = hex_hls(h)
        r, g, b = colorsys.hls_to_rgb(hh[0], l, hh[2])
        h = "#%02x%02x%02x" % (int(r * 255), int(g * 255), int(b * 255))
    return h


def palette_roles(pal, bg_cols, ink_cols, tw_colors, page_bg, page_ink=None):
    def hexes(counter):
        return [(color_to_hex(c), n) for c, n in counter.most_common() if color_to_hex(c)]

    tw_hex = Counter()
    for k, n in tw_colors.items():
        h = tw_to_hex(*(k.split("-") + [""])[:2])
        if h:
            tw_hex[h] += n
    allh = hexes(pal) + list(tw_hex.items())
    bgs = hexes(bg_cols) or [(h, n) for h, n in allh if (hex_hls(h) or (0, 0, 0))[1] > .9 or (hex_hls(h) or (0, 1, 0))[1] < .12]
    if page_bg and page_bg.startswith("tw:"):
        page_bg = tw_to_hex(*(page_bg[3:].split("-") + [""])[:2])
    neutral = [h for h, n in bgs if (hex_hls(h) or (0, 0, 1))[2] < .3 or not .15 < (hex_hls(h) or (0, .5, 0))[1] < .9]
    bg = color_to_hex(page_bg) if page_bg and color_to_hex(page_bg) else (neutral or [h for h, _ in bgs] or [None])[0]
    accents = []
    for h, n in allh:
        hls = hex_hls(h)
        if hls and hls[2] > .35 and .18 < hls[1] < .85:
            hue = round(hls[0] * 360)
            if all(min(abs(hue - a), 360 - abs(hue - a)) > 25 for a, _ in accents):
                accents.append((hue, h))
    bl = hex_hls(bg)[1] if bg and hex_hls(bg) else None
    if page_ink and page_ink.startswith("tw:"):
        page_ink = tw_to_hex(*(page_ink[3:].split("-") + [""])[:2])
    ink = color_to_hex(page_ink) if page_ink and color_to_hex(page_ink) else (hexes(ink_cols) or [(None, 0)])[0][0]
    return {"bg": bg, "bg_mode": None if bl is None else ("dark" if bl < .35 else "light"), "ink": ink,
            "accents": [h for _, h in accents[:5]], "accent_hues": [a for a, _ in accents[:5]]}


# ---------------------------------------------------------------- markdown
def to_md(d):
    L = ["## %s" % (d["title"] or d["file"]), "", "`%s` lang=%s framework=%s%s" % (
        d["file"], d["lang"] or "?", ",".join(d["framework"]), " **JS-rendered**" if d.get("js_rendered") else "")]
    f = d["fonts"]
    L += ["", "**Fonts**: primary %s; google %s; ranked %s" % (f["primary"], f["google"], f["families_ranked"][:5])]
    r = d["palette_roles"]
    L += ["**Palette roles**: bg %s (%s), ink %s, accents %s" % (r["bg"], r["bg_mode"], r["ink"], r["accents"]),
          "**Palette top**: " + ", ".join("%s×%d" % (c, n) for c, n in d["palette"][:10])]
    if d["tw_colors"]:
        L.append("**Tailwind colors**: " + ", ".join("%s×%d" % (c, n) for c, n in d["tw_colors"][:8]))
    L += ["**Type scale**: " + ", ".join(k for k, _ in d["type_scale"][:12]) + " (clamp×%d)" % d["clamp_count"],
          "**Spacing**: " + ", ".join(k for k, _ in d["spacing"][:12]),
          "**Radius**: " + ", ".join(k for k, _ in d["radius"][:8])]
    if d.get("tw"):
        for k, v in d["tw"].items():
            L.append("**tw %s**: %s" % (k, ", ".join("%s×%d" % (a, b) for a, b in v[:8])))
    cp = d["custom_properties"]
    if cp:
        L.append("**Custom props**: " + "; ".join("%s: %s" % (k, ", ".join(list(v)[:8])) for k, v in cp.items()))
    L += ["", "| # | element | archetype | heading | layout | kids | svg | img | components |", "|---|---|---|---|---|---|---|---|---|"]
    for i, s in enumerate(d["sections"]):
        L.append("| %d | `%s` | %s | %s | %s | %d | %d | %d | %s |" % (
            i, s["el"], s["archetype"], s["heading"][:50].replace("|", "/"), s["layout"], s["children"], s["svg"], s["img"], ", ".join(s["components"][:5])))
    L += ["", "**Header**: %s" % json.dumps(d["header"], ensure_ascii=False), "**Footer**: %s" % json.dumps(d["footer"], ensure_ascii=False),
          "**Components**: %s" % ", ".join("%s×%d" % kv for kv in d["components"].items())]
    m = d["motion"]
    L += ["**Motion**: keyframes %s; durations %s; easings %s; IO=%s scroll=%s raf=%s css-scroll-timeline=%s view-transitions=%s reduced-motion=%s libs=%s hover-transforms=%d" % (
        [(k["name"], k["props"] + k["transforms"]) for k in m["keyframes"][:16]] + (["+%d more" % (len(m["keyframes"]) - 16)] if len(m["keyframes"]) > 16 else []), [k for k, _ in m["durations"][:5]],
        [k for k, _ in m["easings"][:4]], m["intersection_observer"], m["scroll_listener"], m["raf"], m["scroll_driven_css"], m["view_transitions"], m["reduced_motion"], m["libs"], m["hover_transforms"])]
    if m["tw_motion"]:
        L.append("**tw motion**: " + ", ".join(k for k, _ in m["tw_motion"]))
    v = d["vector"]
    L += ["**Vector**: inline %d (sizes %s), mode %s, stroke-width %s, cap %s, viewBox %s, lib %s, symbols %d/use %d, gradients %d, patterns %d, filters %d, grain %s, illus %d, blobs %d, mascot-like %d, doodle-like %d" % (
        v["inline_svg"], v["sizes"], v["mode"], v["stroke_width"][:3], v["linecap"][:2], v["viewboxes"][:3], v["icon_library"], v["symbols"], v["use_refs"],
        v["gradients"], v["patterns"], v["filters"], v["grain"], v["illustrations"], v["blobs"], v["mascot_like"], v["doodle_like"])]
    im = d["imagery"]
    L += ["**Imagery**: %s" % json.dumps(im), "**Backgrounds**: %s" % d["backgrounds"],
          "**Interactivity**: %s" % json.dumps(d["interactivity"]), ""]
    return "\n".join(L)


# ---------------------------------------------------------------- diff
def jacc(a, b):
    a, b = set(a), set(b)
    return 1.0 if not a and not b else len(a & b) / len(a | b)


PREVIEW_SKIP = {"section count/order changed", "section layouts changed", "component inventory changed"}


def diff(ref, new, preview=False, free_layout=False):
    """preview=True: the new page is a partial preview (hero + a few sections), so whole-page
    traits (section count/order/layouts, component inventory) are not scored; the rest is rescaled to 100."""
    drift, score, skipped = [], 0.0, 0.0

    def part(name, w, sim, msg):
        nonlocal score, skipped
        if (preview and name in PREVIEW_SKIP) or (free_layout and name == "section layouts changed"):
            skipped += w
            return
        score += w * max(0.0, min(1.0, sim))
        if sim < .85:  # anything below 85% similar is worth a look
            drift.append("%s (%.0f%% kept): %s" % (name, sim * 100, msg))

    fr = [f.lower() for f in ref["fonts"]["primary"]]
    fn = [f.lower() for f in new["fonts"]["primary"]]
    part("fonts changed", 14, jacc(fr[:2], fn[:2]), "%s -> %s" % (ref["fonts"]["primary"], new["fonts"]["primary"]))

    def toks(d, key, twkey, n):
        t = [k for k, _ in d[key][:n]]
        return t + [k for k, _ in d.get("tw", {}).get(twkey, [])[:n]]

    part("type scale changed", 10, jacc(toks(ref, "type_scale", "type", 10), toks(new, "type_scale", "type", 10)),
         "%s -> %s" % (toks(ref, "type_scale", "type", 6), toks(new, "type_scale", "type", 6)))
    part("radius scale changed", 10, jacc(toks(ref, "radius", "radius", 6), toks(new, "radius", "radius", 6)),
         "%s -> %s" % (toks(ref, "radius", "radius", 5), toks(new, "radius", "radius", 5)))
    part("spacing rhythm changed", 8, jacc(toks(ref, "spacing", "spacing", 10), toks(new, "spacing", "spacing", 10)),
         "%s -> %s" % (toks(ref, "spacing", "spacing", 6), toks(new, "spacing", "spacing", 6)))

    ar = [s["archetype"] for s in ref["sections"]]
    an = [s["archetype"] for s in new["sections"]]
    seq = difflib.SequenceMatcher(None, ar, an).ratio()
    cnt = 1 - min(1, abs(len(ar) - len(an)) / max(len(ar), 1) * 1.5) if abs(len(ar) - len(an)) > 1 else 1
    lost = [a for a in dict.fromkeys(ar) if a not in an]
    part("section count/order changed", 18, (seq + cnt) / 2 - .1 * len(lost),
         "%d -> %d sections; lost %s; %s -> %s" % (len(ar), len(an), lost, ar, an))
    lr = [re.sub(r" >\d+", "", s["layout"]).split("(")[0] for s in ref["sections"]]
    ln = [re.sub(r" >\d+", "", s["layout"]).split("(")[0] for s in new["sections"]]
    part("section layouts changed", 8, difflib.SequenceMatcher(None, lr, ln).ratio(), "%s -> %s" % (lr, ln))

    mr, mn = ref["motion"], new["motion"]
    def feats(m):
        f = {k for k in ("intersection_observer", "scroll_listener", "raf", "reduced_motion", "view_transitions") if m[k]}
        f |= {k for k, ok in (("keyframes", m["keyframes"]), ("hover", m["hover_transforms"]), ("tw-anim", m["tw_motion"])) if ok}
        return f | (set(m["libs"]) - {"lucide", "chart.js"})
    fr_, fn_ = feats(mr), feats(mn)
    tr = lambda m: {t for k in m["keyframes"] for t in k["props"] + k["transforms"]}
    msim = (jacc(fr_, fn_) * 2 + jacc(tr(mr), tr(mn))) / 3 if fr_ or fn_ else 1
    msim -= .15 * len(fr_ - fn_)  # each removed motion mechanism hurts
    missing = sorted(fr_ - fn_)
    part("motion removed/changed", 12, msim, "missing %s; keyframes %d -> %d" % (missing, len(mr["keyframes"]), len(mn["keyframes"])))

    vr, vn = ref["vector"], new["vector"]
    top = lambda r: r[0][0] if r else None
    checks = [top(vr["mode"]) == top(vn["mode"]), top(vr["stroke_width"]) == top(vn["stroke_width"]),
              top(vr["linecap"]) == top(vn["linecap"]), set(vr["icon_library"]) == set(vn["icon_library"]),
              bool(vr["gradients"]) == bool(vn["gradients"]), vr["grain"] == vn["grain"],
              bool(vr["illustrations"]) == bool(vn["illustrations"]), bool(vr["patterns"]) == bool(vn["patterns"]),
              (vn["inline_svg"] >= vr["inline_svg"] * .5) if vr["inline_svg"] else True]
    part("SVG/vector style changed", 10, sum(checks) / len(checks),
         "mode %s->%s, stroke %s->%s, cap %s->%s, lib %s->%s, svg %d->%d, illus %d->%d" % (
             top(vr["mode"]), top(vn["mode"]), top(vr["stroke_width"]), top(vn["stroke_width"]), top(vr["linecap"]), top(vn["linecap"]),
             vr["icon_library"], vn["icon_library"], vr["inline_svg"], vn["inline_svg"], vr["illustrations"], vn["illustrations"]))

    part("component inventory changed", 5, jacc(ref["components"], new["components"]),
         "lost %s, added %s" % (sorted(set(ref["components"]) - set(new["components"])), sorted(set(new["components"]) - set(ref["components"]))))
    rr, rn = ref["palette_roles"], new["palette_roles"]
    psim = (rr["bg_mode"] == rn["bg_mode"]) * .6 + (abs(len(rr["accents"]) - len(rn["accents"])) <= 1) * .4
    part("palette roles changed", 5, psim, "bg %s(%s)->%s(%s), accents %d->%d" % (
        rr["bg"], rr["bg_mode"], rn["bg"], rn["bg_mode"], len(rr["accents"]), len(rn["accents"])))
    if rr["accent_hues"] and rn["accent_hues"] and rr["accent_hues"][0] != rn["accent_hues"][0]:
        drift.append("info: accent hue %s -> %s (FLEX, fine if roles/contrast kept)" % (rr["accent_hues"][0], rn["accent_hues"][0]))
    return round(score * 100 / (100 - skipped)) if skipped else round(score), drift


# ---------------------------------------------------------------- selftest
SELF = """<!doctype html><html lang="id"><head><title>Kopi Senja</title>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@600&family=Inter:wght@400&display=swap" rel="stylesheet">
<style>:root{--ink:#1a1a1a;--paper:#fffaf0;--accent:#e85d2a;--radius-lg:24px;--space-3:24px}
body{font-family:'Inter',sans-serif;background:var(--paper);color:var(--ink)}
h1,h2{font-family:"Fraunces",serif;font-size:clamp(2rem,5vw,4rem)}
.site-header{position:sticky;top:0;backdrop-filter:blur(8px)}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.card{border-radius:var(--radius-lg);padding:24px;box-shadow:0 2px 0 #1a1a1a}
.btn{border-radius:999px;padding:12px 20px;transition:transform .2s cubic-bezier(.2,.8,.2,1)}
.btn:hover{transform:translateY(-2px)}
@keyframes float{0%{transform:translateY(0)}50%{transform:translateY(-8px);opacity:.8}}
@media (min-width:800px){.hero{padding:96px 0}}
.blob{animation:float 6s ease-in-out infinite}</style></head>
<body><header class="site-header"><a href="/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 4h16"/></svg>Kopi</a>
<nav><a href="#menu">Menu</a><a href="#faq">FAQ</a></nav><a class="btn" href="#order">Pesan</a><button aria-label="Buka menu">=</button></header>
<main><section class="hero"><h1>Kopi sore</h1><p>Sangrai tiap Kamis.</p><a class="btn">Pesan</a></section>
<section id="fitur"><h2>Kenapa kami</h2><div class="grid"><div class="card">A</div><div class="card">B</div><div class="card">C</div></div></section>
<section id="faq"><h2>Pertanyaan</h2><details><summary>Q</summary>A</details><details><summary>Q2</summary>A</details></section></main>
<footer><ul><li><a>x</a></li></ul><p>© 2026 Kopi Senja</p></footer>
<script>new IntersectionObserver(()=>{});document.addEventListener('click',()=>{})</script></body></html>"""


def selftest():
    d = analyze(SELF, "self")
    assert d["lang"] == "id" and d["title"] == "Kopi Senja", d["title"]
    assert d["fonts"]["google"] == ["Fraunces", "Inter"], d["fonts"]
    assert d["fonts"]["primary"][:2] in (["Inter", "Fraunces"], ["Fraunces", "Inter"]), d["fonts"]["primary"]
    assert "--radius-lg" in d["custom_properties"]["radius"] and "--accent" in d["custom_properties"]["color"]
    assert d["palette_roles"]["bg_mode"] == "light" and "#e85d2a" in d["palette_roles"]["accents"], d["palette_roles"]
    assert any("clamp" in k for k, _ in d["type_scale"]) and d["clamp_count"] == 1
    assert ["24px", 4] in d["spacing"] or d["spacing"][0][0] == "24px", d["spacing"]
    arch = [s["archetype"] for s in d["sections"]]
    assert arch == ["header", "hero", "features", "faq", "footer"], arch
    assert d["sections"][2]["layout"].startswith("grid(repeat(3,1fr))"), d["sections"][2]["layout"]
    assert d["header"]["position"] == "sticky" and d["header"]["burger"] and d["header"]["backdrop_blur"], d["header"]
    assert d["components"]["card"] == 3 and d["components"]["accordion/faq"] == 2, d["components"]
    assert d["motion"]["keyframes"][0]["name"] == "float" and "translateY" in d["motion"]["keyframes"][0]["transforms"]
    assert d["motion"]["intersection_observer"] and d["motion"]["hover_transforms"] == 1
    assert d["vector"]["inline_svg"] == 1 and d["vector"]["mode"][0][0] == "line" and d["vector"]["linecap"][0][0] == "round"
    assert d["footer"]["legal"].startswith("©")
    assert ["click", 1] in d["interactivity"]["events"]
    s, dr = diff(d, d)
    assert s == 100 and not dr, (s, dr)
    mutated = SELF.replace("Fraunces", "Roboto").replace("Inter", "Lato").replace("@keyframes float", "@keyframes x") \
        .replace("IntersectionObserver", "Foo").replace('<section id="faq">', '<div id="x">').replace("</section></main>", "</div></main>")
    s2, dr2 = diff(d, analyze(mutated, "mut"))
    assert s2 < 90 and any(x.startswith("fonts changed") for x in dr2), (s2, dr2)
    tw = analyze('<html><head><script src="https://cdn.tailwindcss.com"></script><script>tailwind.config = {theme:{extend:'
                 '{fontFamily:{display:["Fraunces","serif"]},keyframes:{floaty:{"0%":{transform:"translateY(0)"},'
                 '"50%":{transform:"translateY(-6px)"}}},animation:{floaty:"floaty 3s ease-in-out infinite"}}}}</script></head>'
                 '<body class="bg-[#fffaf0]"><section class="grid md:grid-cols-3 gap-6"><h1 class="text-5xl rounded-2xl">x</h1>'
                 '<div class="p-6 animate-floaty">a</div><div>b</div></section></body></html>', "tw")
    assert tw["framework"] == ["tailwind"] and tw["fonts"]["primary"][0] == "Fraunces", tw["fonts"]
    assert [k["name"] for k in tw["motion"]["keyframes"]] == ["floaty"] and tw["palette_roles"]["bg"] == "#fffaf0"
    assert tw["sections"][0]["layout"].startswith("grid(3)") and ["rounded-2xl", 1] in tw["tw"]["radius"], tw["sections"]
    md = to_md(d)
    assert "| 2 |" in md and "Fonts" in md
    print("selftest ok (diff self=100, mutated=%d)" % s2)


# ---------------------------------------------------------------- cli
def load(path):
    with open(path, encoding="utf-8", errors="replace") as fh:
        return analyze(fh.read(), path.rsplit("/", 1)[-1])


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    if argv[0] == "--selftest":
        selftest()
        return 0
    if argv[0] == "--diff":
        pv, fl = "--preview" in argv, "--free-layout" in argv
        argv = [a for a in argv if a not in ("--preview", "--free-layout")]
        if len(argv) != 3:
            print("usage: dna.py --diff ref.html new.html [--preview]", file=sys.stderr)
            return 2
        s, dr = diff(load(argv[1]), load(argv[2]), preview=pv, free_layout=fl)
        print("fidelity: %d/100%s" % (s, (" (preview mode: section count/layout/inventory not scored)" if pv else "") + (" (free layout: composition not scored)" if fl else "")))
        for x in dr:
            print("- " + x)
        if not dr:
            print("- no drift detected")
        return 0
    md = "--md" in argv
    files = [a for a in argv if a != "--md"]
    res = []
    for f in files:
        try:
            res.append(load(f))
        except Exception as e:  # keep going; report the file that broke
            res.append({"file": f, "error": "%s: %s" % (type(e).__name__, e)})
    if md:
        print("\n".join(to_md(d) if "error" not in d else "## %s\nERROR %s\n" % (d["file"], d["error"]) for d in res))
    else:
        print(json.dumps(res if len(res) > 1 else res[0], ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")  # Windows defaults to cp1252
    sys.exit(main(sys.argv[1:]))
