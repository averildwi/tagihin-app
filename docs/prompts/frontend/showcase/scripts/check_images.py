#!/usr/bin/env python
"""Check that every image URL in a page really loads (stdlib only).

  python check_images.py page.html          # list each remote image: OK / BROKEN
  python check_images.py --selftest

Exit 0 = all remote images load, 1 = at least one is broken.
"""
import html as H, re, sys, urllib.parse, urllib.request
try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace'); sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

URL = re.compile(r"""(?:src|href|srcset)\s*=\s*["']([^"' ]+)|url\(\s*["']?([^"')]+)""", re.I)
IMG = re.compile(r"\.(jpe?g|png|webp|avif|gif|svg)(\?|$)|images\.unsplash\.com|plus\.unsplash\.com", re.I)


def image_urls(html):
    found = []
    for a, b in URL.findall(html):
        u = H.unescape((a or b).strip())
        if u.startswith("//"):
            u = "https:" + u
        if urllib.parse.urlsplit(u).path in ("", "/"):  # preconnect/dns-prefetch to a host, not an image
            continue
        if u.startswith("http") and IMG.search(u) and u not in found:
            found.append(u)
    return found


def loads(u):
    req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (template-image-check)"})
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            return r.status == 200 and r.headers.get("Content-Type", "").startswith("image/")
    except Exception:
        return False


def selftest():
    html = '<link rel="preconnect" href="https://images.unsplash.com"><img src="https://images.unsplash.com/photo-1?w=800"><a href="https://x.com/page">x</a><div style="background:url(\'//cdn.x/a.webp\')">'
    assert image_urls(html) == ["https://images.unsplash.com/photo-1?w=800", "https://cdn.x/a.webp"], image_urls(html)
    print("selftest ok")


def main(argv):
    if "--selftest" in argv:
        selftest(); return 0
    if not argv:
        print(__doc__); return 2
    urls = image_urls(open(argv[0], encoding="utf-8", errors="replace").read())
    bad = 0
    for u in urls:
        ok = loads(u)
        bad += not ok
        print(("OK      " if ok else "BROKEN  ") + u)
    print(f"\n{len(urls) - bad}/{len(urls)} remote images load.")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
