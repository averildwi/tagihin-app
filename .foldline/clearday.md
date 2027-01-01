Build a landing page for Clearday, a fictional service that reads every review and support message an online brand gets and sends one email each Monday with the complaints that came up most. The sample brand is Oakmere, a made-up outdoor-gear shop. The page opens on a blue sky panel with an arched bottom edge: a centred headline over a fine square grid that lights up and bends toward the pointer, and three stacks of glass-rimmed cards rising out of the arc that show the product working. Below it come How It Works (six sources flowing into Clearday), a Sample Week (the Monday email playing through three weeks), Features (six small live windows into the product), Pricing with a plan picker, an FAQ, a closing card on the same blue, and a footer that ends on the word "Clearday" filled with the sky. Near-white ground, one cobalt blue, Figtree headlines, Inter for text and every number. Reference frame: 1440×900.

## Output
- One self-contained `index.html`: the head below, one `<style>` in the `<head>`, the markup below as the `<body>` content, and one `<script>` at the end of `<body>`. No frameworks or libraries. The only external requests are Google Fonts and the images in Assets. It needs a current browser (container queries, subgrid, `svh` and `inert`: Chrome and Edge 117, Firefox 112, Safari 16 or later).
- The code blocks below are long (about 213,000 characters together). Write them out whole and unchanged, in several parts if you need to; never shorten, summarise, reformat or "clean up" them.
- The head, line for line, up to the font stylesheet (the `<style>` follows it):

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Clearday: Every Review Read, One Answer on Monday</title>
<meta name="description" content="Clearday reads every review and support message your brand gets, then sends one Monday email with the complaints that came up most.">
<meta name="theme-color" content="#1552C8">
<link rel="icon" href="data:,">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@500;600&family=Inter:wght@400;500;600&display=swap">
```

- Because this file is the whole page, the stylesheet's first block holds the only three rules outside the design's root: `html` (text-size-adjust and smooth scrolling), `body { margin: 0; background: #FCFCFE; }`, and a reduced-motion rule that turns smooth scrolling off. They are the one exception to the Integration rule about global styles; inside an existing project, leave those three rules out and copy the rest of the stylesheet as it is (anchor links then jump instead of gliding unless the host scrolls smoothly; if the host's body keeps the browser's default margin, set `margin: 0` on the body of this route only, so the sky reaches the edges). Every other rule starts with `.cd`, and the keyframe names start with `cd-`.
- The root `<div class="cd" id="top">` is its own stacking context (`isolation: isolate`), with the fixed header (`z-index: 20`) and the phone menu (`z-index: 50`) inside it. While the menu is open, the script sets `overflow: hidden` inline on `<html>` so the page behind does not scroll, makes the rest of the design `inert`, and on close removes `inert` and puts back the overflow value `<html>` had before.

## Design tokens
The stylesheet declares every token on the root `.cd`:
- `--primary: #1257E3` (hover `#0E46BD`, pressed `#0B3A9E`): the blue button, the blue headline phrase, links, icon tiles, bars and comets. `--tint: #DCEBFD`: washes, initials discs, highlights.
- `--surface: #FCFCFE` page, `--surface-card: #FFFFFF` card faces, `--surface-tray: #EEF2F8` trays, wells, pill labels and tags; text `--on-surface: #0B1220`, secondary text `--on-surface-variant: #5A6475`.
- Sky: `--sky-top: #1552C8`, `--sky: #1B63D6`, `--sky-low: #4A90EA` (the hero gradient at 0, 60% and 100%; the Pro card and the closing card run `--sky-top` → `--sky`), white text with `--on-sky-variant: #EDF4FF` for intros, `--sky-glass` under pill labels, `--scrim-sky` over the photograph.
- `--inverse-surface: #0B1220` (hover `#1B2740`): the ink pill, used for the main button on blue grounds, the Menu button and Send Reply.
- `--hairline` (ink at 8%), `--hairline-strong` (16%), `--hairline-on-sky` (white at 32%). Status: `--success: #176B39` on `#DFF5E4`, `--error: #C5221F` on `#FDE7E5`; more complaints are red, fewer are green.
- Depth is rare: `--float` only on the hero's glass cards and the skip link, `--glow-sh` under the blue button and the ring node, the floating header's own soft shadow, and in How It Works the ports' flash and the comet heads' glow. Backdrop blur only on the hero card rims (16px), the navigation group on the sky (12px) and the floating header (20px). Cards are flat: a white face (radius 20px, 1px hairline edge) in an 8px `--surface-tray` tray (radius 28px).
- `--ease: cubic-bezier(.22,1,.36,1)` for the transitions and entrances (only the two grid canvases fade in with `ease-out`), with `--t-fast` 160ms, `--t-mid` 320ms and `--t-slow` 640ms.
- Steps (under 768px / from 768px / from 1024px): `--hdr` 64 / 80px, `--section` 64 / 80 / 96px, `--margin` 20 / 32px, `--pad` 24 / 32px, `--arc` 40 / 72 / 96px with `--arc-x` 168 / 132 / 117%. The container `.wrap` is `min(1200px, 100% − 2 × --margin)`.

Font: the head's last three `<link>` tags (write the `&` in the URL as it is) load Figtree 500 and 600 and Inter 400, 500 and 600 in one request.
- `--ff-head` (Figtree first) for headlines and titles, weight 500 (small titles 600) with tight letter-spacing; `--ff-text` (Inter first) for everything else, all figures and counts included (tabular, lining figures). Body text is 16px/1.55.
- Sizes are fluid from 390 to 1440px wide and stop there: `--fs-display` 36 → 60px, `--fs-headline` 28 → 40px, `--fs-title` 20 → 24px, `--fs-title-sm` 18 → 20px, `--fs-figure` 30 → 40px, `--fs-body-lg` 16 → 18px.
- Each section headline on a light ground sets one phrase (`<em>`) upright in `--primary`, never broken across lines; on the sky and the closing card headlines are all white. Each heading block (centred, at most 760px wide, 16px between its parts, 48px above the content, 40px in the closing card) starts with a pill label.

## Assets
19 WebP images on the Foldline CDN under `https://cdn.foldline.co/assets/clearday/`:

| Files | Size | Shows |
|---|---|---|
| `sky-wide.webp` | 2752×1536 | A clear cobalt sky with a bank of white cumulus along the bottom: the hero from 768px, and the letters of the footer word at every width |
| `sky-tall.webp` | 1200×2150 | A tall crop of the same kind of sky: the hero under 768px |
| `foto/orang-*.webp` (9 files) | 512×512 | Customer portraits, collar up on a pale blue-grey backdrop, drawn as 28 to 32px circles |
| `foto/tim-*.webp` (5 files) | 512×512 | Team portraits on the same backdrop, 30 to 36px circles in the seat row of "Answer as a Team" |
| `foto/produk-*.webp` (3 files) | 512×512 | The shop's day pack, hip pack and bottle on the same backdrop, 32 to 48px rounded squares |

- The stylesheet holds the sky URLs (as backgrounds) and the markup holds the photos shown at load, each with its `width` and `height`. The script holds the photos of the other weeks and customers, and the hero script also builds portrait URLs at run time from the same folder. Do not download, re-encode, crop or recolor the files, and keep these URLs while building. To serve them from your own hosting later, copy the files unchanged and change only the folder in the URLs.
- Each photo lies over its initials at the same size, with a 1px hairline ring; one that fails to load is hidden by the script and the initials show.
- The photographs are sample content like the text. When you finish, tell the user to swap in their own (same square crops) before the page goes live.
- Do not add any other image, icon set or illustration; the icons are the line symbols in the SVG sprite at the top of the markup.

## Layout and content
Use this markup verbatim as the page's `<body>` content, before the script:

```html
<div class="cd" id="top">
<a class="skip" href="#main">Skip to Content</a>

<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
  <symbol id="i-menu" viewBox="0 0 24 24"><path d="M5 9h14M5 15h14"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
  <symbol id="i-bag" viewBox="0 0 24 24"><path d="M5.5 8h13l-1 12h-11z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></symbol>
  <symbol id="i-shop" viewBox="0 0 24 24"><path d="M4.5 9.5L6 4.5h12l1.5 5"/><path d="M4.5 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0"/><path d="M6 12v7.5h12V12"/><path d="M10 19.5v-4h4v4"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/></symbol>
  <symbol id="i-tablet" viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M9.5 6h5"/><path d="M11 17.5h2"/></symbol>
  <symbol id="i-inbox" viewBox="0 0 24 24"><path d="M4 13l2.5-7h11L20 13v5.5H4z"/><path d="M4 13h4.5l1 2h5l1-2H20"/></symbol>
  <symbol id="i-survey" viewBox="0 0 24 24"><rect x="5.5" y="5" width="13" height="16" rx="2"/><path d="M9 3.5h6v3H9z"/><path d="M9 11h6M9 15h4"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/></symbol>
  <symbol id="i-bell" viewBox="0 0 24 24"><path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></symbol>
  <symbol id="i-reply" viewBox="0 0 24 24"><path d="M10 7.5L5 12l5 4.5"/><path d="M5.5 12h8.5a5 5 0 0 1 5 5v1.5"/></symbol>
  <symbol id="i-cal" viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></symbol>
  <symbol id="i-history" viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v3.7h3.7"/><path d="M12 8v4.2l2.8 1.8"/></symbol>
  <symbol id="i-send" viewBox="0 0 24 24"><path d="M20 4L10.5 13.5"/><path d="M20 4l-6 16-3.5-6.5L4 10z"/></symbol>
  <symbol id="i-flow" viewBox="0 0 24 24"><circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="12" r="2"/><path d="M8 6h2a3 3 0 0 1 3 3v0a3 3 0 0 0 3 3M8 18h2a3 3 0 0 0 3-3v0a3 3 0 0 1 3-3"/></symbol>
  <symbol id="i-grid" viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></symbol>
  <symbol id="i-tag" viewBox="0 0 24 24"><path d="M4 12.5V5a1 1 0 0 1 1-1h7.5l7.5 7.5-8.5 8.5z"/><circle cx="8.5" cy="8.5" r="1.25"/></symbol>
  <symbol id="i-question" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6M12 16.8v.01"/></symbol>
  <symbol id="i-up" viewBox="0 0 24 24"><path d="M12 19V5M6.5 10.5L12 5l5.5 5.5"/></symbol>
  <symbol id="i-spark" viewBox="0 0 24 24"><path d="M4 17l5-5 3 3 8-8"/><path d="M15 7h5v5"/></symbol>
  <symbol id="i-users" viewBox="0 0 24 24"><circle cx="9" cy="9" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M15.5 6.3a3 3 0 0 1 0 5.4M17 14.2a5.5 5.5 0 0 1 3.5 4.8"/></symbol>
  <symbol id="i-store" viewBox="0 0 24 24"><path d="M4 10v9.5h16V10"/><path d="M3 10l2-5.5h14L21 10z"/><path d="M9.5 19.5V14h5v5.5"/></symbol>
</svg>

<header class="site-header on-sky">
  <a class="brand" href="#top" aria-label="Clearday, back to top"><span class="ring white" aria-hidden="true"></span>Clearday</a>
  <nav class="navgroup" aria-label="Main">
    <a href="#how">How It Works</a>
    <a href="#sample">Sample</a>
    <a href="#features">Features</a>
    <a href="#pricing">Pricing</a>
    <a href="#faq">FAQ</a>
  </nav>
  <a class="btn btn-secondary hdr-cta" href="#pricing">Start Free</a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu"><span class="mdisc"><svg class="ico" aria-hidden="true"><use href="#i-menu"/></svg></span>Menu</button>
</header>

<main id="main">
  <section class="hero" aria-labelledby="hero-title">
    <div class="sky on-sky">
      <div class="sky-photo" aria-hidden="true"></div>
      <canvas class="kgrid" aria-hidden="true"></canvas><div class="rays" aria-hidden="true"><div class="third l"><span class="ray a"></span><span class="ray b"></span></div><div class="third r"><span class="ray a"></span><span class="ray b"></span></div></div>
      
      <div class="hero-copy">
        <p class="pill pill-sky"><span class="dot"><svg class="ico" aria-hidden="true"><use href="#i-bag"/></svg></span>For Online Brands</p>
        <h1 class="display" id="hero-title"><span class="hl1"><span class="l1">Every Review Read</span><span class="sr">. </span> <span class="ring white glyph" aria-hidden="true"></span></span> <span class="l2">One Answer on Monday</span></h1>
        <p class="intro">Clearday reads every review and support message, then sends one Monday email with the complaints that came up most.</p>
        <div class="hero-actions">
          <a class="btn btn-ink" href="#pricing">Start Free<span class="disc"><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></span></a>
          <a class="btn btn-secondary" href="#sample">See a Sample</a>
        </div>
      </div>

      <div class="stage" aria-hidden="true">
        <div class="halo"></div>
        <div class="glass ghost l rise d1"><div class="face"></div></div>
        <div class="glass ghost r rise d2"><div class="face"></div></div>

        <div class="stack side l">
          <div class="glass chipcard rise d1"><div class="face">
            <div class="src-stack"><span><svg class="ico"><use href="#i-store"/></svg><i class="lit"><svg class="ico"><use href="#i-store"/></svg></i></span><span><svg class="ico"><use href="#i-shop"/></svg><i class="lit"><svg class="ico"><use href="#i-shop"/></svg></i></span><span><svg class="ico"><use href="#i-phone"/></svg><i class="lit"><svg class="ico"><use href="#i-phone"/></svg></i></span><span><svg class="ico"><use href="#i-inbox"/></svg><i class="lit"><svg class="ico"><use href="#i-inbox"/></svg></i></span></div>
            <div class="k-txt"><p class="k-t">6 sources</p><p class="k-c">Read as they arrive</p></div>
            <span class="st-ok"><span class="live-dot"><i></i></span>Live</span>
          </div></div>
          <div class="glass list-card rise d1"><div class="face">
            <div class="l-head"><p class="k-t">Coming in</p><span class="tag">Sample</span></div>
            <ul class="in-list">
              <li><span class="sd"><svg class="ico"><use href="#i-shop"/></svg></span><div class="k-txt"><p class="m">“Strap came loose after a week.”</p><p class="k-c">Marketplace · 2 min ago</p></div></li>
              <li><span class="sd"><svg class="ico"><use href="#i-store"/></svg></span><div class="k-txt"><p class="m">“Zip on the top pocket sticks.”</p><p class="k-c">Online store · 6 min ago</p></div></li>
              <li><span class="sd"><svg class="ico"><use href="#i-inbox"/></svg></span><div class="k-txt"><p class="m">“Where is my parcel? Ordered on the 9th.”</p><p class="k-c">Support inbox · 11 min ago</p></div></li>
              <li><span class="sd"><svg class="ico"><use href="#i-survey"/></svg></span><div class="k-txt"><p class="m">“Love it, but the strap feels thin.”</p><p class="k-c">Survey reply · 18 min ago</p></div></li>
              <li><span class="sd"><svg class="ico"><use href="#i-phone"/></svg></span><div class="k-txt"><p class="m">“App order showed the wrong size.”</p><p class="k-c">iOS app review · 24 min ago</p></div></li>
            </ul>
          </div></div>
        </div>

        <div class="stack mid">
          <div class="glass answer rise"><div class="face">
            <div class="a-head">
              <span class="k-tile"><span class="ring white"></span></span>
              <div class="k-txt"><p class="k-t">Weekly summary</p><p class="k-c"><span class="smp">Sample · </span>Week of 16 Nov<span class="nx"> · <span class="roll"><span>447</span></span> read</span></p></div>
              <span class="tag">Sample</span>
            </div>
            <div class="a-sec">
              <div class="a-row"><p class="k-c">Top complaints</p><p class="k-c">Count</p></div>
              <ul class="a-bars">
                <li data-t="sl"><span>Strap came loose</span><span class="v num roll"><span>33</span></span><span class="bar"><i style="transform:scaleX(1)"></i></span></li>
                <li data-t="ll"><span>Lid leaks</span><span class="v num roll"><span>19</span></span><span class="bar"><i style="transform:scaleX(.576)"></i></span></li>
                <li data-t="ld"><span>Late delivery</span><span class="v num roll"><span>14</span></span><span class="bar"><i style="transform:scaleX(.424)"></i></span></li>
                <li data-t="zs"><span>Zip sticks</span><span class="v num roll"><span>8</span></span><span class="bar"><i style="transform:scaleX(.242)"></i></span></li>
              </ul>
            </div>
            <div class="a-prod">
              <span class="thumb">DP<img class="ph prod" src="https://cdn.foldline.co/assets/clearday/foto/produk-day-pack.webp" alt="" width="48" height="48"></span>
              <div class="k-txt"><p class="k-t">Day Pack 18 L</p><p class="k-c">Most complained about</p></div>
              <span class="st-bad"><svg class="ico"><use href="#i-up"/></svg>27</span>
            </div>
            <div class="a-quote">
              <p>“The shoulder strap came loose after a week of light use.”</p>
              <p class="k-c">Leo B. · Marketplace</p>
            </div>
            <div class="a-quote">
              <p>“Good pack, but the zip sticks every time I open the top pocket.”</p>
              <p class="k-c">Ana R. · Online store</p>
            </div>
          </div></div>
        </div>

        <div class="stack side r">
          <div class="glass chipcard rise d2"><div class="face">
            <span class="k-tile"><svg class="ico"><use href="#i-send"/></svg></span>
            <div class="k-txt"><p class="k-t">Reply posted</p><p class="k-c">Marketplace · just now</p></div>
            <span class="st-ok"><svg class="ico"><use href="#i-check"/></svg>Sent</span>
          </div></div>
          <div class="glass reply-card rise d2"><div class="face"><div class="rp-pages"><div class="rp-page on">
            <div class="r-head"><span class="ini">LB<img class="ph" src="https://cdn.foldline.co/assets/clearday/foto/orang-leo.webp" alt="" width="32" height="32"></span><div class="k-txt"><p class="k-t">Leo B.</p><p class="k-c">Marketplace review<span class="nx"> · Day Pack 18 L</span></p></div></div>
            <p class="r-quote">“The shoulder strap came loose after a week of light use.”</p>
            <div class="r-reply">
              <p class="k-c"><svg class="ico"><use href="#i-check"/></svg>Sent from Clearday</p>
              <p>Sorry, Leo. That strap should last for years. A replacement pack ships today, and there’s no need to send the old one back.</p>
            </div>
            <div class="r-reply r-next">
              <p class="k-c">Next in queue</p>
              <p>“Zip on the top pocket sticks.” · Online store</p>
            </div>
          </div></div></div></div>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="how" aria-labelledby="how-title">
    <div class="wrap">
      <div class="hb">
        <p class="pill"><span class="dot"><svg class="ico" aria-hidden="true"><use href="#i-flow"/></svg></span>How It Works</p>
        <h2 class="h" id="how-title">Connect Once, Then Read <em>One Email</em> a Week</h2>
        <p class="intro">Link your sources in about two minutes. From then on, Clearday does the reading and your team gets the answer.</p>
      </div>

      <figure class="flow" id="flow" aria-label="Six sources flow into Clearday: your online store, marketplaces, iOS app reviews, Android app reviews, support inbox and survey replies. Clearday reads them all and sends one email every Monday.">
        <div class="grid-patch" aria-hidden="true"></div>
        <div class="n-glow" aria-hidden="true"></div>
        <svg class="wires" aria-hidden="true"></svg>
        <canvas class="sparks" aria-hidden="true"></canvas>
        <div class="dia" aria-hidden="true">
          <span class="schip c1"><span class="sd"><svg class="ico"><use href="#i-store"/></svg></span><span class="slb"><span class="sn">Online store</span><span class="sc">Product reviews</span></span><i class="port"></i></span>
          <span class="schip c2"><span class="sd"><svg class="ico"><use href="#i-shop"/></svg></span><span class="slb"><span class="sn">Marketplaces</span><span class="sc">Seller ratings</span></span><i class="port"></i></span>
          <span class="schip c3"><span class="sd"><svg class="ico"><use href="#i-phone"/></svg></span><span class="slb"><span class="sn">iOS <span class="xl">app </span>reviews</span><span class="sc">From the App Store</span></span><i class="port"></i></span>
          <span class="schip c4"><span class="sd"><svg class="ico"><use href="#i-tablet"/></svg></span><span class="slb"><span class="sn">Android <span class="xl">app </span>reviews</span><span class="sc">From Google Play</span></span><i class="port"></i></span>
          <span class="schip c5"><span class="sd"><svg class="ico"><use href="#i-inbox"/></svg></span><span class="slb"><span class="sn">Support inbox</span><span class="sc">Customer emails</span></span><i class="port"></i></span>
          <span class="schip c6"><span class="sd"><svg class="ico"><use href="#i-survey"/></svg></span><span class="slb"><span class="sn">Survey replies</span><span class="sc">Free-text answers</span></span><i class="port"></i></span>
          <div class="node"><span class="n-ring"></span><span class="n-disc"><span class="ring"></span>Clearday</span></div>
        </div>
        <ol class="hw-steps">
          <li>
            <span class="st-n num" aria-hidden="true">1</span>
            <h3 class="t-sm"><span class="sr">Step 1: </span>Connect your sources</h3>
            <p>Sign in to your store, the marketplaces you sell on, your app store pages, your support inbox and your survey tool.</p>
            <span class="tag"><svg class="ico" aria-hidden="true"><use href="#i-history"/></svg>About 2 minutes</span>
          </li>
          <li>
            <span class="st-n num" aria-hidden="true">2</span>
            <h3 class="t-sm"><span class="sr">Step 2: </span>Clearday reads what came in</h3>
            <p>It goes through the last 90 days of reviews and messages and sorts the complaints by topic and by product.</p>
            <span class="tag"><svg class="ico" aria-hidden="true"><use href="#i-cal"/></svg>Last 90 days</span>
          </li>
          <li>
            <span class="st-n num" aria-hidden="true">3</span>
            <h3 class="t-sm"><span class="sr">Step 3: </span>Your first summary arrives</h3>
            <p>The first email lands the next Monday morning. After that, a new one arrives every Monday.</p>
            <span class="tag"><svg class="ico" aria-hidden="true"><use href="#i-mail"/></svg>Next Monday</span>
          </li>
        </ol>
      </figure>
    </div>
  </section>

  <section class="section" id="sample" aria-labelledby="sample-title">
    <div class="wrap">
      <div class="hb">
        <p class="pill"><span class="dot"><svg class="ico" aria-hidden="true"><use href="#i-mail"/></svg></span>Sample Week</p>
        <h2 class="h" id="sample-title">This Is What <em>Monday</em> Looks Like</h2>
        <p class="intro">Three sample weeks for a made-up shop. Each one shows the email Clearday would send that Monday.</p>
      </div>

      <div class="seg" role="tablist" aria-label="Sample weeks" style="--i:2">
        <span class="seg-ind" aria-hidden="true"></span>
        <button class="seg-tab" role="tab" id="wk-0" aria-selected="false" aria-controls="week-panel" tabindex="-1" type="button"><span class="seg-l"><span class="wk-long">Week of </span>2 Nov<span class="seg-p" aria-hidden="true"><i></i></span></span></button>
        <button class="seg-tab" role="tab" id="wk-1" aria-selected="false" aria-controls="week-panel" tabindex="-1" type="button"><span class="seg-l"><span class="wk-long">Week of </span>9 Nov<span class="seg-p" aria-hidden="true"><i></i></span></span></button>
        <button class="seg-tab" role="tab" id="wk-2" aria-selected="true" aria-controls="week-panel" tabindex="0" type="button"><span class="seg-l"><span class="wk-long">Week of </span>16 Nov<span class="seg-p" aria-hidden="true"><i></i></span></span></button>
      </div>

      <div class="tray wash em" id="week-panel" role="tabpanel" aria-labelledby="wk-2" tabindex="0">
        <div class="face">
          <div class="em-head">
            <div class="em-from">
              <span class="icon-tile" aria-hidden="true"><span class="ring white"></span></span>
              <div class="em-who">
                <p class="em-name">Clearday <span class="em-to">to the Oakmere team</span></p>
                <p class="cap" data-k="date">Monday 23 Nov, 08:00</p>
              </div>
              <span class="tag">Sample data</span>
            </div>
            <h3 class="em-subj t-sm" data-k="subj">Strap complaints up 21 this week</h3>
            <p class="cap em-meta"><span class="roll num" data-n="read"><span>447</span></span> reviews and messages read <span class="nw">in the week of <span data-k="wk">16 Nov</span></span></p>
          </div>

          <div class="em-body">
            <div class="pn">
              <div class="pn-h"><p class="lbl">Top complaints</p><p class="cap">Change on last week</p></div>
              <div class="cmp">
                <div class="cmp-rk num" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span>4</span></div>
                <ol class="cmp-ol" role="list">
                  <li class="cr" data-t="sl"><span class="cr-l">Strap came loose</span><span class="sr">: </span><span class="cr-v roll num"><span>33</span></span><span class="sr"> mentions, </span><span class="cr-d up"><svg class="ico" aria-hidden="true"><use href="#i-up"/></svg><span class="cr-dt">21</span><span class="sr cr-ds"> more than the week before</span></span><span class="cr-bar" aria-hidden="true"><i style="transform:scaleX(.786)"></i></span></li>
                  <li class="cr" data-t="ll"><span class="cr-l">Lid leaks</span><span class="sr">: </span><span class="cr-v roll num"><span>19</span></span><span class="sr"> mentions, </span><span class="cr-d down"><svg class="ico" aria-hidden="true"><use href="#i-up"/></svg><span class="cr-dt">19</span><span class="sr cr-ds"> fewer than the week before</span></span><span class="cr-bar" aria-hidden="true"><i style="transform:scaleX(.452)"></i></span></li>
                  <li class="cr" data-t="ld"><span class="cr-l">Late delivery</span><span class="sr">: </span><span class="cr-v roll num"><span>14</span></span><span class="sr"> mentions, </span><span class="cr-d down"><svg class="ico" aria-hidden="true"><use href="#i-up"/></svg><span class="cr-dt">10</span><span class="sr cr-ds"> fewer than the week before</span></span><span class="cr-bar" aria-hidden="true"><i style="transform:scaleX(.333)"></i></span></li>
                  <li class="cr" data-t="zs"><span class="cr-l">Zip sticks</span><span class="sr">: </span><span class="cr-v roll num"><span>8</span></span><span class="sr"> mentions, </span><span class="cr-d up"><svg class="ico" aria-hidden="true"><use href="#i-up"/></svg><span class="cr-dt">5</span><span class="sr cr-ds"> more than the week before</span></span><span class="cr-bar" aria-hidden="true"><i style="transform:scaleX(.19)"></i></span></li>
                </ol>
              </div>
            </div>

            <div class="pn pp">
              <div class="pn-h"><p class="lbl">Most complained about</p><p class="cap">Last 6 weeks</p></div>
              <div class="pp-top">
                <span class="pp-th" data-k="pi" aria-hidden="true">DP<img class="ph prod" src="https://cdn.foldline.co/assets/clearday/foto/produk-day-pack.webp" alt="" width="44" height="44" loading="lazy" decoding="async"></span>
                <div class="k-txt"><p class="pp-n" data-k="pn">Day Pack 18 L</p><p class="cap" data-k="pt">Top issue: strap came loose</p></div>
              </div>
              <div class="pp-fig">
                <span class="fig roll num" data-n="pc"><span>41</span></span><span class="cap">complaints this week</span>
                <span class="st-bad"><svg class="ico" aria-hidden="true"><use href="#i-up"/></svg><span data-k="pd">Up 27 on last week</span></span>
              </div>
              <div class="pp-chart">
                <div class="pp-plot" aria-hidden="true">
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false"><defs><linearGradient id="pp-wash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--primary);stop-opacity:.16"/><stop offset="1" style="stop-color:var(--primary);stop-opacity:0"/></linearGradient></defs><path class="pp-area" fill="url(#pp-wash)" d="M0,87.93C6.67,86.78 13.33,84.48 20,84.48C26.67,84.48 33.33,86.21 40,86.21C46.67,86.21 53.33,84.07 60,82.76C66.67,81.45 73.33,82.63 80,75.86C86.67,69.09 93.33,44.83 100,29.31L100,100L0,100Z"/><path class="pp-line" vector-effect="non-scaling-stroke" d="M0,87.93C6.67,86.78 13.33,84.48 20,84.48C26.67,84.48 33.33,86.21 40,86.21C46.67,86.21 53.33,84.07 60,82.76C66.67,81.45 73.33,82.63 80,75.86C86.67,69.09 93.33,44.83 100,29.31"/></svg>
                  <span class="pp-pt" style="left:0%;top:87.93%"></span><span class="pp-pt" style="left:20%;top:84.48%"></span><span class="pp-pt" style="left:40%;top:86.21%"></span><span class="pp-pt" style="left:60%;top:82.76%"></span><span class="pp-pt" style="left:80%;top:75.86%"></span>
                  <span class="pp-dot" style="top:29.31%"></span>
                </div>
                <div class="pp-ax cap" aria-hidden="true"><span data-k="ax0">12 Oct</span><span data-k="ax1">16 Nov</span></div>
                <p class="sr" data-k="ptx">Complaints per week for the last six weeks: 7, 9, 8, 10, 14 and 41.</p>
              </div>
            </div>
          </div>

          <div class="em-quotes">
            <div class="pn-h"><p class="lbl">What customers said</p><p class="cap">With a suggested reply</p></div>
            <div class="sq-grid">
              <article class="sq">
                <div class="sq-m"><span class="ini" data-k="q0i" aria-hidden="true">LB<img class="ph" src="https://cdn.foldline.co/assets/clearday/foto/orang-leo.webp" alt="" width="32" height="32" loading="lazy" decoding="async"></span><div class="k-txt"><p class="lbl" data-k="q0n">Leo B.</p><p class="cap" data-k="q0s">Marketplace review</p></div></div>
                <blockquote class="sq-t" data-k="q0t">“The shoulder <mark>strap came loose</mark> after a week of light use on my daily commute.”</blockquote>
                <div class="rp">
                  <div class="rp-x"><div>
                    <p class="cap rp-h"><svg class="ico" aria-hidden="true"><use href="#i-reply"/></svg>Suggested reply</p>
                    <p class="rp-t" id="sq0-r" data-k="q0r">Sorry, Leo. That strap should last for years. A replacement ships today, no need to send the old one back.</p>
                  </div></div>
                  <div class="rp-row">
                    <p class="cap rp-done"><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg><span data-k="q0p">Reply posted to Marketplace · just now</span></p>
                    <button class="rp-btn" type="button" aria-describedby="sq0-r"><span class="rp-bl">Send Reply</span><span class="disc" aria-hidden="true"><svg class="ico i-go"><use href="#i-send"/></svg><svg class="ico i-ok"><use href="#i-check"/></svg></span></button>
                  </div>
                </div>
              </article>
              <article class="sq">
                <div class="sq-m"><span class="ini" data-k="q1i" aria-hidden="true">AR<img class="ph" src="https://cdn.foldline.co/assets/clearday/foto/orang-ana.webp" alt="" width="32" height="32" loading="lazy" decoding="async"></span><div class="k-txt"><p class="lbl" data-k="q1n">Ana R.</p><p class="cap" data-k="q1s">Online store review</p></div></div>
                <blockquote class="sq-t" data-k="q1t">“<mark class="lead">The zip sticks</mark> every single time I open the top pocket. I have to tug it twice.”</blockquote>
                <div class="rp">
                  <div class="rp-x"><div>
                    <p class="cap rp-h"><svg class="ico" aria-hidden="true"><use href="#i-reply"/></svg>Suggested reply</p>
                    <p class="rp-t" id="sq1-r" data-k="q1r">Thanks, Ana. A little wax on the zip teeth usually frees it. If not, write to us and we’ll swap the pack.</p>
                  </div></div>
                  <div class="rp-row">
                    <p class="cap rp-done"><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg><span data-k="q1p">Reply posted to Online store · just now</span></p>
                    <button class="rp-btn" type="button" aria-describedby="sq1-r"><span class="rp-bl">Send Reply</span><span class="disc" aria-hidden="true"><svg class="ico i-go"><use href="#i-send"/></svg><svg class="ico i-ok"><use href="#i-check"/></svg></span></button>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
      <p class="cap em-note">Sample data. Oakmere, its products and its customers are made up, and no reply is really sent.</p>
      <p class="sr" id="wk-live" aria-live="polite" aria-atomic="true"></p>
    </div>
  </section>

  <section class="section" id="features" aria-labelledby="features-title">
    <div class="wrap">
      <div class="hb">
        <p class="pill"><span class="dot"><svg class="ico" aria-hidden="true"><use href="#i-grid"/></svg></span>What Clearday Does</p>
        <h2 class="h" id="features-title">Clearday Reads, <em>Your Team</em> Decides</h2>
        <p class="intro">Every review is read, sorted by topic and tied to a product, so the week starts with what to fix and who to answer.</p>
      </div>
      <div class="bento">
        <article class="tray wash bn bn-a" data-fx="alert">
          <div class="face">
            <div class="bn-t"><div class="bn-h"><h3 class="t-title">Alerts When Complaints Spike</h3><span class="tag">Pro</span></div>
            <p class="muted">On Pro, Clearday alerts you as soon as complaints about one thing jump, so a new problem doesn’t wait for Monday’s email.</p></div>
            <div class="vg" aria-hidden="true">
              <div class="mini al">
                <div class="mini-h">
                  <div><p class="lbl">Lid leaks</p><p class="cap">Complaints per day, sample week</p></div>
                  <span class="st-bad al-chip"><svg class="ico"><use href="#i-spark"/></svg>Spike on Friday</span>
                </div>
                <div class="al-plot">
                  <div class="al-toast"><span class="k-tile"><svg class="ico al-bell"><use href="#i-bell"/></svg></span><div class="k-txt"><p class="k-t">Lid leaks: 19 today</p><p class="k-c">Usually about 4 a day</p></div></div>
                  <div class="al-chart">
                    <span class="al-grid" style="--y:.485"><span>10</span></span><span class="al-grid" style="--y:.97"><span>20</span></span>
                    <span class="al-usual"><span>Usual</span></span>
                    <i style="--h:.24"></i><i style="--h:.18"></i><i style="--h:.27"></i><i style="--h:.21"></i><i class="hot" style="--h:.92"><b class="al-rip"></b></i><i style="--h:.33"></i><i style="--h:.19"></i>
                  </div>
                </div>
                <div class="al-days"><span>M<b>on</b></span><span>T<b>ue</b></span><span>W<b>ed</b></span><span>T<b>hu</b></span><span class="hot">F<b>ri</b></span><span>S<b>at</b></span><span>S<b>un</b></span></div>
                <div class="al-foot"><span class="cap">Alert sent Friday, 10:40</span><span class="st-ok al-seen"><svg class="ico"><use href="#i-check"/></svg>Seen</span></div>
              </div>
            </div>
          </div>
        </article>
        <article class="tray wash bn bn-e" data-fx="read">
          <div class="face">
            <div class="bn-t"><h3 class="t-title">Past Reviews Read on Day One</h3>
            <p class="muted">When you connect, Clearday reads the last 90 days, so your first email shows what keeps coming back.</p></div>
            <div class="vg" aria-hidden="true">
              <div class="mini rd">
                <div class="rd-in">
                  <div class="rd-fig">
                    <span class="rd-ring"><svg viewBox="0 0 36 36"><circle class="rd-track" cx="18" cy="18" r="15"/><circle class="rd-prog" cx="18" cy="18" r="15" pathLength="100"/></svg><svg class="ico rd-ok"><use href="#i-check"/></svg></span>
                    <span class="fig num">90</span>
                    <p class="cap">days read before your first email</p>
                  </div>
                  <div class="rd-wk">
                    <div class="rd-bars"><i style="--h:.42"><b></b></i><i style="--h:.55"><b></b></i><i style="--h:.47"><b></b></i><i style="--h:.63"><b></b></i><i style="--h:.5"><b></b></i><i style="--h:.71"><b></b></i><i style="--h:.58"><b></b></i><i style="--h:.52"><b></b></i><i style="--h:.68"><b></b></i><i style="--h:.6"><b></b></i><i style="--h:.77"><b></b></i><i style="--h:.66"><b></b></i><i style="--h:.88"><b></b></i><span class="rd-line"></span></div>
                    <div class="rd-ax"><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>
        <article class="tray wash bn bn-f" data-fx="team">
          <div class="face">
            <div class="bn-t"><div class="bn-h"><h3 class="t-title">Answer as a Team</h3><span class="tag">Team</span></div>
            <p class="muted">On Team, five seats share the replies, and everyone can see who is answering which review.</p></div>
            <div class="vg" aria-hidden="true">
              <div class="mini tm">
                <div class="tm-top">
                  <div class="tm-row"><span class="ini on">M<img class="ph" src="https://cdn.foldline.co/assets/clearday/foto/tim-mara.webp" alt="" width="36" height="36" loading="lazy" decoding="async"></span><span class="ini">J<img class="ph" src="https://cdn.foldline.co/assets/clearday/foto/tim-jonas.webp" alt="" width="36" height="36" loading="lazy" decoding="async"></span><span class="ini">S<img class="ph" src="https://cdn.foldline.co/assets/clearday/foto/tim-sofia.webp" alt="" width="36" height="36" loading="lazy" decoding="async"></span><span class="ini">R<img class="ph" src="https://cdn.foldline.co/assets/clearday/foto/tim-ryan.webp" alt="" width="36" height="36" loading="lazy" decoding="async"></span><span class="ini">L<img class="ph" src="https://cdn.foldline.co/assets/clearday/foto/tim-lena.webp" alt="" width="36" height="36" loading="lazy" decoding="async"></span></div>
                  <span class="tag"><svg class="ico"><use href="#i-users"/></svg>5 seats</span>
                </div>
                <div class="tm-st">
                  <div class="tm-tx">
                    <p class="tm-l1 stk"><span class="gh">Jonas sent a reply</span><span class="gh">Sofia sent a reply</span><span class="gh">Jonas is replying</span><span class="gh">Sofia is replying</span><span class="tm-v1">Mara is replying</span></p>
                    <p class="cap tm-l2 stk"><span class="gh">To a review about lid leaks</span><span class="gh">To a review about a late delivery</span><span class="gh">To a review of the Hip Pack 4 L</span><span class="gh">To an email about a refund</span><span class="gh">To a review about a sticking zip</span><span class="tm-v">To a review about lid leaks</span></p>
                  </div>
                  <span class="tm-r stk"><span class="tm-dots"><i></i><i></i><i></i></span><span class="st-ok tm-sent"><svg class="ico"><use href="#i-check"/></svg>Sent</span></span>
                </div>
              </div>
            </div>
          </div>
        </article>
        <article class="tray wash bn bn-b" data-fx="group">
          <div class="face">
            <div class="bn-t"><h3 class="t-title">Grouped by Product</h3>
            <p class="muted">Each complaint is tied to its product, so you can see what to fix first.</p></div>
            <div class="vg" aria-hidden="true">
              <div class="mini gp">
                <div class="mini-h ln"><p class="lbl">Complaints by product</p><p class="cap">This week</p></div>
                <ul class="gp-list">
                  <li data-p="dp" style="--r:1"><span class="thumb">DP<img class="ph prod" src="https://cdn.foldline.co/assets/clearday/foto/produk-day-pack.webp" alt="" width="36" height="36" loading="lazy" decoding="async"></span><div class="k-txt"><p class="k-t">Day Pack 18 L</p><p class="k-c">Top issue: strap</p></div><span class="gp-n num"><span>21</span></span><span class="gp-bar"><i style="--s:.875"></i><b class="gp-dot"></b></span></li>
                  <li data-p="tb" style="--r:0"><span class="thumb">TB<img class="ph prod" src="https://cdn.foldline.co/assets/clearday/foto/produk-trail-bottle.webp" alt="" width="36" height="36" loading="lazy" decoding="async"></span><div class="k-txt"><p class="k-t">Trail Bottle</p><p class="k-c">Top issue: lid</p></div><span class="gp-n num"><span>22</span></span><span class="gp-bar"><i style="--s:.917"></i><b class="gp-dot"></b></span></li>
                  <li data-p="hp" style="--r:2"><span class="thumb">HP<img class="ph prod" src="https://cdn.foldline.co/assets/clearday/foto/produk-hip-pack.webp" alt="" width="36" height="36" loading="lazy" decoding="async"></span><div class="k-txt"><p class="k-t">Hip Pack 4 L</p><p class="k-c">Top issue: buckle</p></div><span class="gp-n num"><span>10</span></span><span class="gp-bar"><i style="--s:.417"></i><b class="gp-dot"></b></span></li>
                </ul>
              </div>
            </div>
          </div>
        </article>
        <article class="tray wash bn bn-c" data-fx="quotes">
          <div class="face">
            <div class="bn-t"><h3 class="t-title">Real Quotes, Word for Word</h3>
            <p class="muted">Clearday tags each complaint and keeps exactly what the customer wrote.</p></div>
            <div class="vg" aria-hidden="true">
              <div class="mini qt">
                <div class="mini-h ln"><p class="lbl">Customer quotes</p><p class="cap">Tagged by Clearday</p></div>
                <ul class="qt-list">
                  <li><p class="qt-q">“The <mark>buckle snapped</mark> on day two.”</p><p class="qt-m"><span class="cap">Hip Pack 4 L<span class="qt-src"> · Marketplace</span></span><span class="tag qt-tag"><svg class="ico"><use href="#i-tag"/></svg>Buckle</span></p></li>
                  <li><p class="qt-q">“The <mark>handle gets too hot</mark> to hold.”</p><p class="qt-m"><span class="cap">Camp Mug<span class="qt-src"> · Online store</span></span><span class="tag qt-tag"><svg class="ico"><use href="#i-tag"/></svg>Handle</span></p></li>
                  <li><p class="qt-q">“<mark class="lead">Rain gets in</mark> at the front seam.”</p><p class="qt-m"><span class="cap">Dry Bag 10 L<span class="qt-src"> · Survey</span></span><span class="tag qt-tag"><svg class="ico"><use href="#i-tag"/></svg>Seams</span></p></li>
                </ul>
              </div>
            </div>
          </div>
        </article>
        <article class="tray wash bn bn-d" data-fx="reply">
          <div class="face">
            <div class="bn-t"><h3 class="t-title">Reply From Inside Clearday</h3>
            <p class="muted">Answer where you read, starting from a suggested reply you can edit.</p></div>
            <div class="vg" aria-hidden="true">
              <div class="mini cp">
                <div class="cp-c"><span class="ini cp-i">EJ<img class="ph" src="https://cdn.foldline.co/assets/clearday/foto/orang-ella.webp" alt="" width="32" height="32" loading="lazy" decoding="async"></span><div class="k-txt"><p class="k-t"><span class="cp-n">Ella J.</span> <span class="cp-s">· Online store</span></p><p class="cp-q stk"><span class="gh">“The side pocket is too tight for my bottle.”</span><span class="gh">“Still waiting on the refund for my return.”</span><span class="cp-qt">“The paint on my mug chipped in a week.”</span></p></div></div>
                <div class="cp-field">
                  <p class="cp-l"><svg class="ico"><use href="#i-reply"/></svg>Suggested reply</p>
                  <p class="cp-r stk"><span class="gh">Thanks, Owen. The new pocket stretches more. Reply here and we’ll swap your pack.<span class="caret"></span></span><span class="gh">Sorry for the wait, Kyle. Your refund went out this morning and lands in 2–3 days.<span class="caret"></span></span><span class="cp-tx"><span class="cp-t">Sorry, Ella. Our new mugs have a tougher coat, and one is in the post for you today.</span><span class="caret"></span></span></p>
                </div>
                <div class="cp-f">
                  <p class="cp-st stk"><span class="cap cp-edit">Edit it, then send</span><span class="cap cp-done"><svg class="ico"><use href="#i-check"/></svg>Sent · just now</span></p>
                  <span class="ink-sm">Send Reply<span class="disc"><svg class="ico i-go"><use href="#i-send"/></svg><svg class="ico i-ok"><use href="#i-check"/></svg></span></span>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section class="section" id="pricing" aria-labelledby="pricing-title">
    <div class="wrap">
      <div class="hb">
        <p class="pill"><span class="dot"><svg class="ico" aria-hidden="true"><use href="#i-tag"/></svg></span>Plans and Pricing</p>
        <h2 class="h" id="pricing-title">Start Free, Pay When You <em>Need More</em></h2>
        <p class="intro">Start with one store for free. Move up when you run more stores or reply as a team.</p>
      </div>

      <div class="fit-pick">
        <p class="lbl fit-q" id="fit-q">How many stores do you run?</p>
        <div class="seg" role="radiogroup" aria-labelledby="fit-q" style="--i:1">
          <span class="seg-ind" aria-hidden="true"></span>
          <button class="seg-tab" role="radio" aria-checked="false" aria-label="1 store" tabindex="-1" type="button"><span class="seg-l">1<span class="fit-w"> store</span></span></button>
          <button class="seg-tab" role="radio" aria-checked="true" aria-label="2–3 stores" tabindex="0" type="button"><span class="seg-l">2–3<span class="fit-w"> stores</span></span></button>
          <button class="seg-tab" role="radio" aria-checked="false" aria-label="4–10 stores" tabindex="-1" type="button"><span class="seg-l">4–10<span class="fit-w"> stores</span></span></button>
        </div>
      </div>

      <div class="plans">
        <article class="tray plan plan-free" aria-labelledby="plan-free">
          <div class="face">
            <h3 class="t-title" id="plan-free">Free<span class="sr fit-sr" hidden>, best fit</span></h3>
            <p class="price"><span class="cur">$</span><span class="fig">0</span><span class="per"><span aria-hidden="true">/ month</span><span class="sr">per month</span></span></p>
            <p class="plan-desc">For one store that wants a clear read on its week.</p>
            <dl class="plan-rows">
              <div class="plan-row"><dt>Stores</dt><dd>1</dd></div>
              <div class="plan-row"><dt>Weekly summary email</dt><dd><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg><span class="sr">Included</span></dd></div>
              <div class="plan-row no"><dt>Spike alerts</dt><dd><span class="nodash" aria-hidden="true"></span><span class="sr">Not included</span></dd></div>
              <div class="plan-row no"><dt>Replying together</dt><dd><span class="nodash" aria-hidden="true"></span><span class="sr">Not included</span></dd></div>
            </dl>
            <a class="btn btn-primary" href="https://app.clearday.example/signup?plan=free">Start Free<span class="disc"><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></span></a>
          </div>
        </article>
        <article class="tray plan plan-pro featured" aria-labelledby="plan-pro">
          <div class="face">
            <h3 class="t-title" id="plan-pro">Pro<span class="sr fit-sr">, best fit</span></h3>
            <p class="price"><span class="cur">$</span><span class="fig">19</span><span class="per"><span aria-hidden="true">/ month</span><span class="sr">per month</span></span></p>
            <p class="plan-desc">For brands that sell in more than one place.</p>
            <dl class="plan-rows">
              <div class="plan-row"><dt>Stores</dt><dd>Up to 3</dd></div>
              <div class="plan-row"><dt>Weekly summary email</dt><dd><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg><span class="sr">Included</span></dd></div>
              <div class="plan-row"><dt>Spike alerts</dt><dd><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg><span class="sr">Included</span></dd></div>
              <div class="plan-row no"><dt>Replying together</dt><dd><span class="nodash" aria-hidden="true"></span><span class="sr">Not included</span></dd></div>
            </dl>
            <a class="btn btn-ink" href="https://app.clearday.example/signup?plan=pro">Choose Pro<span class="disc"><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></span></a>
          </div>
        </article>
        <article class="tray plan plan-team" aria-labelledby="plan-team">
          <div class="face">
            <h3 class="t-title" id="plan-team">Team<span class="sr fit-sr" hidden>, best fit</span></h3>
            <p class="price"><span class="cur">$</span><span class="fig">49</span><span class="per"><span aria-hidden="true">/ month</span><span class="sr">per month</span></span></p>
            <p class="plan-desc">For teams that answer customers together.</p>
            <dl class="plan-rows">
              <div class="plan-row"><dt>Stores</dt><dd>Up to 10</dd></div>
              <div class="plan-row"><dt>Weekly summary email</dt><dd><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg><span class="sr">Included</span></dd></div>
              <div class="plan-row"><dt>Spike alerts</dt><dd><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg><span class="sr">Included</span></dd></div>
              <div class="plan-row"><dt>Replying together</dt><dd>5 seats</dd></div>
            </dl>
            <a class="btn btn-primary" href="https://app.clearday.example/signup?plan=team">Choose Team<span class="disc"><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></span></a>
          </div>
        </article>
        <div class="fit is-sky" aria-hidden="true"><span class="fit-tag">Best fit</span></div>
      </div>
      <p class="cap plans-note">Every plan includes the Monday summary. Prices in US dollars, per month.</p>
      <p class="sr" id="fit-live" aria-live="polite" aria-atomic="true"></p>
    </div>
  </section>

  <section class="section" id="faq" aria-labelledby="faq-title">
    <div class="wrap">
      <div class="hb">
        <p class="pill"><span class="dot"><svg class="ico" aria-hidden="true"><use href="#i-question"/></svg></span>Common Questions</p>
        <h2 class="h" id="faq-title">Questions <em>Before You Connect</em></h2>
        <p class="intro">What store owners usually ask before they link their first source.</p>
      </div>
      <div class="tray acc-tray">
        <div class="face">
          <div class="acc-item open">
            <h3><button class="acc-btn" type="button" id="q1" aria-expanded="true" aria-controls="a1"><span class="acc-n" aria-hidden="true">01</span><span class="acc-q">Which sources can Clearday read?</span><span class="acc-disc" aria-hidden="true"><svg class="ico"><use href="#i-plus"/></svg></span></button></h3>
            <div class="acc-panel" id="a1" role="region" aria-labelledby="q1"><div class="acc-inner"><div class="acc-body">
              <p>Your own online store, the marketplaces you sell on, app store reviews, your support inbox and survey replies. You connect each one once.</p>
              <div class="acc-vis v-src" aria-hidden="true">
                <span><span class="v-sd"><svg class="ico"><use href="#i-store"/></svg></span>Store</span><span><span class="v-sd"><svg class="ico"><use href="#i-shop"/></svg></span>Marketplaces</span><span><span class="v-sd"><svg class="ico"><use href="#i-phone"/></svg></span>iOS</span>
                <span><span class="v-sd"><svg class="ico"><use href="#i-tablet"/></svg></span>Android</span><span><span class="v-sd"><svg class="ico"><use href="#i-inbox"/></svg></span>Inbox</span><span><span class="v-sd"><svg class="ico"><use href="#i-survey"/></svg></span>Surveys</span>
              </div>
            </div></div></div>
          </div>
          <div class="acc-item open">
            <h3><button class="acc-btn" type="button" id="q2" aria-expanded="true" aria-controls="a2"><span class="acc-n" aria-hidden="true">02</span><span class="acc-q">How long does setup take?</span><span class="acc-disc" aria-hidden="true"><svg class="ico"><use href="#i-plus"/></svg></span></button></h3>
            <div class="acc-panel" id="a2" role="region" aria-labelledby="q2"><div class="acc-inner"><div class="acc-body">
              <p>About two minutes to connect your sources. Clearday then reads the last 90 days of reviews and messages, and your first summary arrives the next Monday.</p>
              <div class="acc-vis v-steps" aria-hidden="true">
                <div class="v-st"><span class="v-sd"><svg class="ico"><use href="#i-flow"/></svg></span><span class="v-stl">Connect</span><span class="tag">About 2 minutes</span></div>
                <div class="v-st"><span class="v-sd v-halo"><span class="ring white"></span></span><span class="v-stl">Clearday reads</span><span class="tag">Last 90 days</span></div>
                <div class="v-st"><span class="v-sd"><svg class="ico"><use href="#i-mail"/></svg></span><span class="v-stl">Monday</span><span class="tag">First summary</span></div>
              </div>
            </div></div></div>
          </div>
          <div class="acc-item open">
            <h3><button class="acc-btn" type="button" id="q3" aria-expanded="true" aria-controls="a3"><span class="acc-n" aria-hidden="true">03</span><span class="acc-q">What is in the Monday email?</span><span class="acc-disc" aria-hidden="true"><svg class="ico"><use href="#i-plus"/></svg></span></button></h3>
            <div class="acc-panel" id="a3" role="region" aria-labelledby="q3"><div class="acc-inner"><div class="acc-body">
              <p>The complaints that came up most that week with their counts, the products they were about, and real quotes from your customers.</p>
              <div class="acc-vis v-mail" aria-hidden="true">
                <div class="v-mh"><span class="lbl">Top complaints</span><span class="cap">Sample data</span></div>
                <div class="v-rows">
                  <div class="v-row"><span class="v-rk num">1</span><span class="v-rl">Strap came loose</span><span class="v-rv num">33</span><span class="v-bar"><i style="--w:.786"></i></span></div>
                  <div class="v-row"><span class="v-rk num">2</span><span class="v-rl">Lid leaks</span><span class="v-rv num">19</span><span class="v-bar"><i style="--w:.452"></i></span></div>
                  <div class="v-row"><span class="v-rk num">3</span><span class="v-rl">Late delivery</span><span class="v-rv num">14</span><span class="v-bar"><i style="--w:.333"></i></span></div>
                </div>
                <p class="v-q"><span class="ini">LB<img class="ph" src="https://cdn.foldline.co/assets/clearday/foto/orang-leo.webp" alt="" width="28" height="28" loading="lazy" decoding="async"></span><span class="v-qt">“The shoulder <mark>strap came loose</mark> after a week of light use on my daily commute.”</span></p>
              </div>
            </div></div></div>
          </div>
          <div class="acc-item open">
            <h3><button class="acc-btn" type="button" id="q4" aria-expanded="true" aria-controls="a4"><span class="acc-n" aria-hidden="true">04</span><span class="acc-q">Does Clearday reply to customers for me?</span><span class="acc-disc" aria-hidden="true"><svg class="ico"><use href="#i-plus"/></svg></span></button></h3>
            <div class="acc-panel" id="a4" role="region" aria-labelledby="q4"><div class="acc-inner"><div class="acc-body">
              <p>No. Clearday suggests a reply, and someone on your team reads it, edits it if needed and sends it from inside Clearday.</p>
              <div class="acc-vis v-reply" aria-hidden="true">
                <div class="v-draft"><p class="v-rh"><svg class="ico"><use href="#i-reply"/></svg>Suggested reply</p><p class="v-rt">Sorry, Leo. That strap should last for years. A replacement ships today, no need to send the old one back.<span class="v-caret"></span></p></div>
                <div class="v-rf"><span class="v-note"><svg class="ico"><use href="#i-users"/></svg>You edit, then send</span><span class="v-send">Send Reply<span class="disc"><svg class="ico"><use href="#i-send"/></svg></span></span></div>
              </div>
            </div></div></div>
          </div>
          <div class="acc-item open">
            <h3><button class="acc-btn" type="button" id="q5" aria-expanded="true" aria-controls="a5"><span class="acc-n" aria-hidden="true">05</span><span class="acc-q">How many stores can I connect?</span><span class="acc-disc" aria-hidden="true"><svg class="ico"><use href="#i-plus"/></svg></span></button></h3>
            <div class="acc-panel" id="a5" role="region" aria-labelledby="q5"><div class="acc-inner"><div class="acc-body">
              <p>Free covers 1 store, Pro up to 3 and Team up to 10. Team also gives you 5 seats, so several people can reply to reviews together.</p>
              <div class="acc-vis v-plans" aria-hidden="true">
                <div class="v-pl"><span class="v-pn">Free</span><span class="v-meter"><i class="on"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="v-pv">1 store</span></div>
                <div class="v-pl"><span class="v-pn">Pro</span><span class="v-meter"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="v-pv">Up to 3</span></div>
                <div class="v-pl"><span class="v-pn">Team</span><span class="v-meter"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i></span><span class="v-pv">Up to 10</span></div>
              </div>
            </div></div></div>
          </div>
          <div class="acc-item open">
            <h3><button class="acc-btn" type="button" id="q6" aria-expanded="true" aria-controls="a6"><span class="acc-n" aria-hidden="true">06</span><span class="acc-q">Can I try Clearday without paying?</span><span class="acc-disc" aria-hidden="true"><svg class="ico"><use href="#i-plus"/></svg></span></button></h3>
            <div class="acc-panel" id="a6" role="region" aria-labelledby="q6"><div class="acc-inner"><div class="acc-body">
              <p>Yes. The Free plan costs $0 a month and covers 1 store with the weekly summary. Move to Pro when you want an alert as soon as complaints spike.</p>
              <div class="acc-vis v-free">
                <span class="v-chip" aria-hidden="true"><span class="v-ck"><svg class="ico"><use href="#i-check"/></svg></span><b>Free</b><span class="v-pr num"><span class="cur">$</span>0</span><span class="v-per">/ month</span><span class="v-sep"></span><span>1 store</span></span>
                <a class="tlink" href="#pricing">See Pricing<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              </div>
            </div></div></div>
          </div>
        </div>
      </div>
      <p class="faq-more">Still have a question?<a class="tlink" href="mailto:hello@clearday.example">Write to Us<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a></p>
    </div>
  </section>

  <section class="section" id="cta" aria-labelledby="cta-title">
    <div class="wrap">
      <div class="cta on-sky">
        <canvas class="cta-grid" aria-hidden="true"></canvas>
        <div class="hb">
          <p class="pill pill-sky"><span class="dot"><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg></span>Free Plan</p>
          <h2 class="h" id="cta-title">Get Your First Summary Next Monday</h2>
          <p class="intro">Connect your sources in about two minutes. Clearday reads the last 90 days, and the first email arrives the Monday after.</p>
        </div>
        <div class="cta-actions">
          <a class="btn btn-ink" href="https://app.clearday.example/signup?plan=free">Start Free<span class="disc"><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></span></a>
          <a class="btn btn-secondary" href="#pricing">See Pricing</a>
        </div>
        <ul class="facts">
          <li><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg>$0 for 1 store</li>
          <li><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg>About 2 minutes to connect</li>
          <li><svg class="ico" aria-hidden="true"><use href="#i-check"/></svg>Last 90 days read on day one</li>
        </ul>
      </div>
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="wrap">
    <div class="f-top">
      <div class="f-brand">
        <a class="brand f-mark" href="#top" aria-label="Clearday, back to top"><span class="ring" aria-hidden="true"></span></a>
        <p class="cap">One email every Monday with the complaints your customers raised most.</p>
      </div>
      <nav class="f-cols" aria-label="Footer">
        <div class="f-product"><p class="f-h">Product</p><ul><li><a class="f-link" href="#how"><span>How It Works</span></a></li><li><a class="f-link" href="#sample"><span>Sample Week</span></a></li><li><a class="f-link" href="#features"><span>Features</span></a></li><li><a class="f-link" href="#pricing"><span>Pricing</span></a></li></ul></div>
        <div class="f-help"><p class="f-h">Help</p><ul><li><a class="f-link" href="#faq"><span>FAQ</span></a></li><li><a class="f-link" href="mailto:hello@clearday.example"><span>Contact</span></a></li></ul></div>
        <div class="f-legal"><p class="f-h">Legal</p><ul><li><a class="f-link" href="https://clearday.example/privacy"><span>Privacy</span></a></li><li><a class="f-link" href="https://clearday.example/terms"><span>Terms</span></a></li></ul></div>
      </nav>
    </div>
    <div class="f-bottom cap"><span class="f-copy">© 2026 Clearday</span><span class="f-note">Figures, brands and quotes shown on this page are sample data.</span><a class="f-link f-up" href="#top"><span>Back to Top</span><svg class="ico" aria-hidden="true"><use href="#i-up"/></svg></a></div>
    <div class="f-sky" aria-hidden="true"><span class="f-word">Clearday</span></div>
  </div>
</footer>

<div class="sheet" id="menu" role="dialog" aria-modal="true" aria-label="Menu" hidden>
  <div class="sheet-scrim"></div>
  <div class="sheet-panel">
    <div class="sheet-head">
      <a class="brand" href="#top" aria-label="Clearday, back to top"><span class="ring" aria-hidden="true"></span>Clearday</a>
      <button class="menu-btn sheet-close" type="button"><span class="mdisc" aria-hidden="true"><svg class="ico"><use href="#i-close"/></svg></span>Close</button>
    </div>
    <nav class="sheet-nav" aria-label="Main">
      <ul>
        <li><a href="#how">How It Works</a></li>
        <li><a href="#sample">Sample</a></li>
        <li><a href="#features">Features</a></li>
        <li><a href="#pricing">Pricing</a></li>
        <li><a href="#faq">FAQ</a></li>
      </ul>
    </nav>
    <div class="sheet-foot"><a class="btn btn-primary" href="#pricing">Start Free<span class="disc"><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></span></a></div>
  </div>
</div>

</div>
```

Use this stylesheet verbatim as the page's only `<style>`:

```css
html{-webkit-text-size-adjust:100%;text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;background:#FCFCFE}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
.cd{
  --primary:#1257E3;--primary-hover:#0E46BD;--primary-pressed:#0B3A9E;--on-primary:#FFFFFF;
  --surface:#FCFCFE;--surface-card:#FFFFFF;--surface-tray:#EEF2F8;--tint:#DCEBFD;
  --on-surface:#0B1220;--on-surface-variant:#5A6475;
  --sky-top:#1552C8;--sky:#1B63D6;--sky-low:#4A90EA;--on-sky:#FFFFFF;--on-sky-variant:#EDF4FF;
  --sky-glass:rgba(11,18,32,.16);
  --inverse-surface:#0B1220;--inverse-surface-hover:#1B2740;--inverse-on-surface:#FFFFFF;
  --glass-rim:rgba(255,255,255,.28);--halo:rgba(255,255,255,.36);
  --scrim:rgba(11,18,32,.48);--scrim-sky:rgba(21,82,200,.72);
  --hairline:rgba(11,18,32,.08);--hairline-strong:rgba(11,18,32,.16);--hairline-on-sky:rgba(255,255,255,.32);
  --outline:#7C8799;--shadow:rgba(18,52,120,.14);--glow:rgba(18,87,227,.32);
  --success:#176B39;--success-container:#DFF5E4;--error:#C5221F;--error-container:#FDE7E5;
  --float:0 24px 48px -16px var(--shadow);
  --glow-sh:0 12px 24px -6px var(--glow);
  --ease:cubic-bezier(.22,1,.36,1);
  --t-fast:160ms;--t-mid:320ms;--t-slow:640ms;
  --ff-head:"Figtree","Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
  --ff-text:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  --fs-display:clamp(36px, calc(2.286vw + 27.09px), 60px);
  --fs-headline:clamp(28px, calc(1.143vw + 23.54px), 40px);
  --fs-title:clamp(20px, calc(.381vw + 18.51px), 24px);
  --fs-title-sm:clamp(18px, calc(.19vw + 17.3px), 20px);
  --fs-figure:clamp(30px, calc(.952vw + 26.3px), 40px);
  --fs-body-lg:clamp(16px, calc(.19vw + 15.3px), 18px);
  --g1:clamp(32px, calc(1.524vw + 26.06px), 48px);
  --g2:clamp(12px, calc(.381vw + 10.5px), 16px);
  --g3:clamp(16px, calc(.762vw + 13px), 24px);
  --g4:clamp(24px, calc(.762vw + 21px), 32px);
  --inset:8px;--margin:20px;--section:64px;--hdr:64px;--sky-r:20px;--pill-h:28px;--pad:24px;
}
.cd{background:var(--surface);color:var(--on-surface);font:400 16px/1.55 var(--ff-text);font-variant-numeric:tabular-nums lining-nums;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;isolation:isolate
}
@media (min-width:768px){.cd{--inset:16px;--margin:32px;--section:80px;--hdr:80px;--sky-r:28px;--pill-h:32px;--pad:32px}}
@media (min-width:1024px){.cd{--section:96px}}
@media (min-width:1200px){.cd{--inset:24px}}
.cd,.cd *,.cd *::before,.cd *::after{box-sizing:border-box}
.cd h1,.cd h2,.cd h3,.cd p,.cd ul,.cd ol,.cd figure,.cd blockquote{margin:0}
.cd ul,.cd ol{padding:0;list-style:none}
.cd a{color:inherit}
.cd button{font:inherit;color:inherit}
.cd svg{display:block}
.cd .ico{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;flex:none}
.cd .num,.cd .fig{font-family:var(--ff-text);font-variant-numeric:tabular-nums lining-nums}
.cd .sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.cd .skip{position:absolute;left:16px;top:-80px;z-index:100;background:var(--surface-card);color:var(--on-surface);padding:12px 20px;border-radius:999px;font:500 15px/1.2 var(--ff-text);text-decoration:none;box-shadow:var(--float)}
.cd .skip:focus{top:16px}
.cd :focus-visible{outline:2px solid var(--primary);outline-offset:2px}
.cd .on-sky :focus-visible,.cd .featured :focus-visible,.cd .btn-ink:focus-visible{outline-color:var(--on-sky)}
.cd .wrap{width:min(1200px, calc(100% - 2 * var(--margin)));margin-inline:auto}
.cd section[id]{scroll-margin-top:calc(var(--hdr) + 16px)}
.cd :is(a,button,[tabindex]){scroll-margin-top:calc(var(--hdr) + 24px);scroll-margin-bottom:24px}
.cd .h{font-family:var(--ff-head);font-weight:500;font-size:var(--fs-headline);line-height:1.15;letter-spacing:-.025em;text-wrap:balance}
.cd .h em{white-space:nowrap}
.cd .h em{font-style:normal;color:var(--primary)}
.cd .intro{font-size:var(--fs-body-lg);line-height:1.5;letter-spacing:-.005em;color:var(--on-surface-variant);max-width:560px;text-wrap:pretty}
.cd .t-title{font-family:var(--ff-head);font-weight:500;font-size:var(--fs-title);line-height:1.25;letter-spacing:-.02em;text-wrap:balance}
.cd .t-sm{font-family:var(--ff-head);font-weight:600;font-size:var(--fs-title-sm);line-height:1.3;letter-spacing:-.01em;text-wrap:balance}
.cd p,.cd li{text-wrap:pretty}
.cd .lbl{font:500 14px/1.3 var(--ff-text)}
.cd .cap{font:400 13px/1.4 var(--ff-text);color:var(--on-surface-variant)}
.cd .muted{color:var(--on-surface-variant)}
.cd .pill{display:inline-flex;align-items:center;gap:8px;height:var(--pill-h);padding:0 14px 0 6px;border-radius:999px;background:var(--surface-tray);color:var(--on-surface);font:500 14px/1.3 var(--ff-text);white-space:nowrap}
.cd .pill .dot{width:20px;height:20px;border-radius:50%;background:var(--primary);color:var(--on-primary);display:grid;place-items:center;flex:none}
.cd .pill .dot .ico{width:12px;height:12px;stroke-width:2.2}
.cd .pill.pill-sky{background:var(--sky-glass);color:var(--on-sky)}
.cd .pill.pill-sky .dot{background:var(--surface-card);color:var(--primary)}
.cd .hb{max-width:760px;margin:0 auto 48px;display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center}
.cd .btn{display:inline-flex;align-items:center;justify-content:center;gap:16px;height:48px;border-radius:999px;font:500 15px/1.2 var(--ff-text);text-decoration:none;border:0;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent;transition:background-color var(--t-fast) var(--ease),color var(--t-fast) var(--ease),box-shadow var(--t-fast) var(--ease)}
.cd .btn .disc{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;flex:none}
.cd .btn .disc .ico{width:16px;height:16px;stroke-width:1.75;transition:transform var(--t-fast) var(--ease)}
.cd .btn-primary{min-width:120px;padding:0 8px 0 24px;background:var(--primary);color:var(--on-primary);box-shadow:var(--glow-sh)}
.cd .btn-primary .disc{background:var(--on-primary);color:var(--primary)}
.cd .btn-primary:hover{background:var(--primary-hover)}
.cd .btn-primary:hover .disc .ico,.cd .btn-ink:hover .disc .ico{transform:translateX(2px)}
.cd .btn-primary:active{background:var(--primary-pressed)}
.cd .btn-ink{min-width:120px;padding:0 8px 0 24px;background:var(--inverse-surface);color:var(--inverse-on-surface)}
.cd .btn-ink .disc{background:var(--surface-card);color:var(--on-surface)}
.cd .btn-ink:hover{background:var(--inverse-surface-hover)}
.cd .btn-secondary{padding:0 24px;background:var(--surface-card);color:var(--on-surface);box-shadow:inset 0 0 0 1px var(--hairline-strong)}
.cd .btn-secondary:hover{background:var(--surface-tray)}
.cd .btn-secondary:active{box-shadow:inset 0 0 0 1px var(--on-surface)}
.cd .on-sky .btn-secondary{box-shadow:none}
.cd .on-sky .btn-secondary:active{box-shadow:inset 0 0 0 1px var(--on-surface)}
.cd .tlink{display:inline-flex;align-items:center;gap:6px;min-height:44px;color:var(--primary);font:500 15px/1.2 var(--ff-text);text-decoration:none;border-radius:6px;transition:color var(--t-fast) var(--ease)}
.cd .tlink .ico{width:16px;height:16px;stroke-width:1.75;transition:transform var(--t-fast) var(--ease)}
.cd .tlink:hover{color:var(--primary-hover);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px}
.cd .tlink:hover .ico{transform:translateX(4px)}
.cd .tlink:active{color:var(--primary-pressed)}
.cd .ring{display:inline-block;flex:none;border-radius:50%;--rw:4px;
  background:conic-gradient(from 40deg, var(--tint), var(--primary) 82%, var(--primary));
  -webkit-mask:radial-gradient(farthest-side, transparent calc(100% - var(--rw)), #000 calc(100% - var(--rw) + 1px));
  mask:radial-gradient(farthest-side, transparent calc(100% - var(--rw)), #000 calc(100% - var(--rw) + 1px))}
.cd .ring.white{background:conic-gradient(from 40deg, rgba(255,255,255,.42), #fff 82%, #fff)}
.cd .brand{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding-right:4px;color:inherit;text-decoration:none;font:600 23px/1 var(--ff-head);letter-spacing:-.02em;border-radius:10px}
.cd .brand .ring{width:24px;height:24px;--rw:4px}
.cd .site-header{position:fixed;z-index:20;top:0;left:50%;width:100%;transform:translateX(-50%);height:var(--hdr);padding:0 20px;border-radius:0;transition:top var(--t-mid) var(--ease),width var(--t-mid) var(--ease),height var(--t-mid) var(--ease),padding var(--t-mid) var(--ease),border-radius var(--t-mid) var(--ease),background-color var(--t-fast) var(--ease),box-shadow var(--t-fast) var(--ease),color var(--t-fast) var(--ease);display:flex;align-items:center;justify-content:space-between;color:var(--on-sky)}
.cd .navgroup{display:none}
.cd .hdr-cta{display:none}
.cd .menu-btn{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 16px 0 8px;border:0;border-radius:999px;background:var(--inverse-surface);color:var(--inverse-on-surface);font:500 15px/1.2 var(--ff-text);cursor:pointer;transition:background-color var(--t-fast) var(--ease)}
.cd .menu-btn:hover{background:var(--inverse-surface-hover)}
.cd .menu-btn .mdisc{width:28px;height:28px;border-radius:50%;background:var(--surface-card);color:var(--on-surface);display:grid;place-items:center}
.cd .menu-btn .mdisc .ico{width:16px;height:16px;stroke-width:1.75}
@media (min-width:768px){.cd .site-header{padding:0 32px}}
@media (min-width:1024px){
  .cd .site-header{display:grid;grid-template-columns:1fr auto 1fr}
  .cd .site-header .brand{justify-self:start}
  .cd .navgroup{display:flex;height:52px;padding:4px;border-radius:999px;background:rgba(255,255,255,.12);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22), inset 0 1px 0 rgba(255,255,255,.26);transition:background-color var(--t-fast) var(--ease),box-shadow var(--t-fast) var(--ease)}
  .cd .navgroup a{display:flex;align-items:center;height:44px;padding:0 16px;border-radius:999px;color:var(--on-sky);text-decoration:none;font:500 15px/1.2 var(--ff-text);white-space:nowrap;transition:background-color var(--t-fast) var(--ease)}
  .cd .navgroup a:hover{background:rgba(255,255,255,.14)}
  .cd .navgroup a:active{text-decoration:underline;text-underline-offset:4px}
  .cd .hdr-cta{display:inline-flex;justify-self:end}
  .cd .menu-btn{display:none}
}
@media (min-width:1200px){.cd .site-header{padding:0 48px}}
.cd .site-header.is-solid{top:8px;width:calc(100% - 16px);height:60px;padding:0 8px 0 16px;border-radius:999px;background:rgba(255,255,255,.76);-webkit-backdrop-filter:blur(20px) saturate(1.4);backdrop-filter:blur(20px) saturate(1.4);box-shadow:inset 0 0 0 1px rgba(11,18,32,.06), inset 0 1px 0 rgba(255,255,255,.9), 0 14px 36px -18px rgba(18,52,120,.32);color:var(--on-surface)}
@media (min-width:768px){.cd .site-header.is-solid{top:14px;width:min(1120px, calc(100% - 48px));height:64px;padding:0 8px 0 24px}}
.cd .site-header.is-solid .ring.white{background:conic-gradient(from 40deg, var(--tint), var(--primary) 82%, var(--primary))}
.cd .site-header.is-solid :focus-visible{outline-color:var(--primary)}
@media (min-width:1024px){
  .cd .site-header.is-solid .navgroup{background:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}
  .cd .site-header.is-solid .navgroup a{color:var(--on-surface)}
  .cd .site-header.is-solid .navgroup a:hover{background:var(--surface-tray)}
  .cd .site-header.is-solid .hdr-cta{background:var(--primary);color:var(--on-primary);box-shadow:var(--glow-sh)}
  .cd .site-header.is-solid .hdr-cta:hover{background:var(--primary-hover)}
  .cd .site-header.is-solid .hdr-cta:active{background:var(--primary-pressed)}
}
.cd .hero{padding:0}
.cd .sky{position:relative;isolation:isolate;overflow:hidden;height:calc(clamp(640px, 100vh, 900px) + var(--arc));height:calc(clamp(640px, 100svh, 900px) + var(--arc));border-radius:var(--sky-r);
  background:linear-gradient(180deg, var(--sky-top) 0%, var(--sky) 60%, var(--sky-low) 100%);
  color:var(--on-sky);display:flex;flex-direction:column;align-items:center;padding-top:var(--hdr)}
.cd .sky-photo{position:absolute;z-index:-3;top:0;bottom:0;left:-32px;right:-32px;pointer-events:none;
  background:url(https://cdn.foldline.co/assets/clearday/sky-tall.webp) center bottom no-repeat;
  background-size:max(calc(100% - 64px + 1.8vw), calc((clamp(640px, 100vh, 900px) + var(--arc)) * .55814)) auto;
  background-size:max(calc(100% - 64px + 1.8vw), calc((clamp(640px, 100svh, 900px) + var(--arc)) * .55814)) auto}
@media (min-width:768px){
  .cd .sky-photo{background-image:url(https://cdn.foldline.co/assets/clearday/sky-wide.webp);
    background-size:max(calc(100% - 64px + 1.8vw), calc((clamp(640px, 100vh, 900px) + var(--arc)) * 1.79167)) auto;
    background-size:max(calc(100% - 64px + 1.8vw), calc((clamp(640px, 100svh, 900px) + var(--arc)) * 1.79167)) auto}
}
.cd .sky::after{content:"";position:absolute;z-index:-3;inset:0;pointer-events:none;background:linear-gradient(180deg, var(--scrim-sky) 0%, rgba(21,82,200,.52) 46%, rgba(21,82,200,0) 72%)}
.cd{--arc:40px;--arc-x:168%}
@media (min-width:768px){.cd{--arc:72px;--arc-x:132%}}
@media (min-width:1024px){.cd{--arc:96px;--arc-x:117%}}
.cd .sky{-webkit-mask-image:radial-gradient(ellipse var(--arc-x) 100% at 50% 0, #000 99.6%, transparent 100%);mask-image:radial-gradient(ellipse var(--arc-x) 100% at 50% 0, #000 99.6%, transparent 100%)}
.cd .sky{border-radius:0}
.cd .kgrid{position:absolute;inset:0;width:100%;height:100%;z-index:-2;pointer-events:none;opacity:0;transition:opacity 1200ms ease-out;
  -webkit-mask-image:linear-gradient(180deg,#000 0,#000 38%,transparent 70%);mask-image:linear-gradient(180deg,#000 0,#000 38%,transparent 70%)}
.cd .kgrid.is-on{opacity:1}
.cd .rays{display:none}
@media (min-width:768px){
  .cd .rays{display:block;position:absolute;inset:0;z-index:-2;pointer-events:none}
  .cd .rays .third{position:absolute;top:0;bottom:0;width:33.333%;overflow:hidden}
  .cd .rays .third.l{left:0;-webkit-mask:linear-gradient(90deg,#000 55%,transparent);mask:linear-gradient(90deg,#000 55%,transparent)}
  .cd .rays .third.r{right:0;-webkit-mask:linear-gradient(270deg,#000 55%,transparent);mask:linear-gradient(270deg,#000 55%,transparent)}
  .cd .ray{position:absolute;top:-8%;height:125%;transform-origin:50% 0;filter:blur(10px);opacity:.8333;
    -webkit-mask:linear-gradient(180deg,#000 30%,transparent 92%);mask:linear-gradient(180deg,#000 30%,transparent 92%)}
  .cd .ray.a{width:260px;background:linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.204) 30%, rgba(255,255,255,.204) 70%, rgba(255,255,255,0))}
  .cd .ray.b{width:120px;background:linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.144) 35%, rgba(255,255,255,.144) 65%, rgba(255,255,255,0))}
  .cd .third.l .ray.a{left:52%;transform:rotate(24deg)}
  .cd .third.r .ray.a{right:52%;transform:rotate(-24deg)}
  .cd .third.l .ray.b{left:14%;transform:rotate(32deg)}
  .cd .third.r .ray.b{right:14%;transform:rotate(-32deg)}
}
.cd .hero-copy{display:flex;flex-direction:column;align-items:center;text-align:center;width:100%;padding:0 12px;margin-top:var(--g1);flex:none}
.cd .hero-copy .pill{margin-bottom:var(--g2)}
.cd .display{font-family:var(--ff-head);font-weight:500;font-size:var(--fs-display);line-height:1.08;letter-spacing:-.035em;max-width:880px;text-wrap:balance}
.cd .display .glyph{display:inline-block;width:.8em;height:.8em;vertical-align:-.09em;margin:0 .04em 0 .06em;--rw:.105em}
.cd .hero-copy .intro{color:var(--on-sky-variant);margin-top:var(--g3)}
.cd .hero-actions{display:flex;flex-direction:column;gap:12px;width:100%;margin-top:var(--g4)}
.cd .hero-actions .btn{width:100%}
@media (min-width:600px){
  .cd .hero-actions{flex-direction:row;justify-content:center;width:auto}
  .cd .hero-actions .btn{width:auto}
}
.cd .display .hl1,.cd .display .l2{display:block}
.cd .stage{position:relative;flex:none;margin-top:var(--g1);width:min(400px, calc(100% - 64px))}
.cd .halo{position:absolute;z-index:-1;left:50%;top:-30px;width:520px;height:300px;transform:translateX(-50%);background:radial-gradient(closest-side, var(--halo), rgba(255,255,255,0));pointer-events:none}
.cd .stack{display:flex;flex-direction:column;gap:8px;min-width:0}
.cd .stack.side{display:none}
.cd .glass.ghost{position:absolute;z-index:0;top:24px;width:100%;height:640px}
.cd .ghost.l{left:-24px}
.cd .ghost.r{left:24px}
.cd .stack.mid{position:relative;z-index:1}
@media (min-width:1024px){
  .cd .stage{width:min(1264px, calc(100% - 128px));display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px;align-items:start}
  .cd .halo{top:-80px;width:1100px;height:400px}
  .cd .stack.side{display:flex;margin-top:64px}
  .cd .stack.l{grid-column:1;grid-row:1}
  .cd .stack.mid{grid-column:2;grid-row:1}
  .cd .stack.r{grid-column:3;grid-row:1}
  .cd .ghost{display:none}
}
.cd .glass{position:relative;padding:7px;border:1px solid var(--hairline-on-sky);border-radius:28px;background:var(--glass-rim);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:0 0 0 1px rgba(18,52,120,.10),var(--float);container-type:inline-size}
.cd .glass .face{position:relative;height:100%;background:var(--surface-card);border-radius:20px;box-shadow:0 0 0 1px rgba(18,52,120,.08);color:var(--on-surface);text-align:left;overflow:hidden}
.cd .glass.chipcard{height:72px}
.cd .glass.chipcard .face{display:flex;align-items:center;gap:12px;padding:0 14px 0 12px}
.cd .rise{animation:cd-rise var(--t-slow) var(--ease) both}
.cd .rise.d1{animation-delay:80ms}.cd .rise.d2{animation-delay:160ms}
@keyframes cd-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
.cd .ghost.rise{animation-name:cd-rise-ghost}
@keyframes cd-rise-ghost{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
.cd .k-tile{width:36px;height:36px;border-radius:10px;background:var(--primary);color:var(--on-primary);display:grid;place-items:center;flex:none}
.cd .k-tile .ring{width:18px;height:18px;--rw:3px}
.cd .k-tile .ico{width:18px;height:18px}
.cd .k-t{font:600 15px/1.3 var(--ff-text);letter-spacing:-.005em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cd .k-c{font:400 13px/1.4 var(--ff-text);color:var(--on-surface-variant);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cd .k-txt{min-width:0;flex:1}
.cd .tag{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border-radius:999px;background:var(--surface-tray);color:var(--on-surface-variant);font:500 13px/1 var(--ff-text);white-space:nowrap;flex:none}
.cd .tag .ico{width:14px;height:14px}
.cd .st-ok,.cd .st-bad{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border-radius:999px;font:500 13px/1 var(--ff-text);white-space:nowrap;flex:none}
.cd .st-ok{background:var(--success-container);color:var(--success)}
.cd .st-bad{background:var(--error-container);color:var(--error)}
.cd .st-ok .ico,.cd .st-bad .ico{width:14px;height:14px;stroke-width:2}
.cd .live-dot{width:6px;height:6px;border-radius:50%;background:var(--success)}
.cd .answer .face{padding:20px}
.cd .a-head{display:flex;align-items:center;gap:12px}
.cd .a-sec{margin-top:16px;padding-top:16px;border-top:1px solid var(--hairline)}
.cd .a-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.cd .a-bars{display:flex;flex-direction:column;gap:12px;margin-top:12px}
.cd .a-bars li{display:grid;grid-template-columns:1fr auto;row-gap:6px;column-gap:8px;font:500 14px/1.3 var(--ff-text)}
.cd .a-bars .v{font-weight:600}
.cd .bar{grid-column:1 / -1;height:6px;border-radius:6px;background:var(--surface-tray);overflow:hidden}
.cd .bar i{display:block;height:100%;border-radius:6px;background:var(--primary);transform-origin:left center}
.cd .a-prod{display:flex;align-items:center;gap:12px;margin-top:16px;padding:12px;border-radius:14px;background:var(--surface-tray)}
.cd .thumb{width:36px;height:36px;border-radius:10px;background:var(--tint);color:var(--primary);display:grid;place-items:center;font:600 13px/1 var(--ff-text);flex:none}
.cd .a-quote{margin-top:16px;padding-top:16px;border-top:1px solid var(--hairline);font:400 14px/1.5 var(--ff-text)}
.cd .a-quote .k-c{margin-top:4px}
.cd .smp{display:none}
@container (max-width:330px){
  .cd .smp{display:inline}
  .cd .nx{display:none}
  .cd .chipcard .src-stack,.cd .chipcard .k-tile{display:none}
  .cd .a-head .tag{display:none}
  .cd .a-prod .st-bad{display:none}
}
.cd .src-stack{display:flex;flex:none}
.cd .src-stack span{width:28px;height:28px;border-radius:50%;background:var(--tint);color:var(--primary);display:grid;place-items:center;box-shadow:0 0 0 2px #fff}
.cd .src-stack span+span{margin-left:-8px}
.cd .src-stack .ico{width:15px;height:15px}
.cd .list-card .face{padding:16px}
.cd .l-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0 2px 12px;border-bottom:1px solid var(--hairline)}
.cd .in-list li{display:flex;gap:10px;align-items:flex-start;padding:12px 2px;border-bottom:1px solid var(--hairline)}
.cd .in-list .sd{width:28px;height:28px;border-radius:50%;background:var(--tint);color:var(--primary);display:grid;place-items:center;flex:none}
.cd .in-list .sd .ico{width:15px;height:15px}
.cd .in-list .m{font:500 14px/1.35 var(--ff-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cd .reply-card .face{padding:16px}
.cd .r-head{display:flex;align-items:center;gap:10px}
.cd .ini{width:32px;height:32px;border-radius:50%;background:var(--tint);color:var(--primary);display:grid;place-items:center;font:600 12px/1 var(--ff-text);flex:none}
.cd .r-quote{margin-top:12px;font:400 14px/1.5 var(--ff-text);color:var(--on-surface)}
.cd .r-reply{margin-top:12px;padding:12px;border-radius:14px;background:var(--surface-tray)}
.cd .r-reply p{font:400 14px/1.5 var(--ff-text)}
.cd .r-reply .k-c{display:flex;align-items:center;gap:6px;margin-bottom:4px;color:var(--success)}
.cd .r-reply .k-c .ico{width:14px;height:14px;stroke-width:2}
.cd .r-reply.r-next{background:transparent;padding-inline:2px}
.cd .r-next .k-c{color:var(--on-surface-variant)}
.cd .src-stack span{position:relative}
.cd .src-stack .lit{position:absolute;inset:0;border-radius:50%;background:var(--primary);color:var(--on-primary);display:grid;place-items:center;opacity:0}
.cd .live-dot{position:relative}
.cd .live-dot i{position:absolute;inset:0;border-radius:50%;background:var(--success);opacity:0}
.cd .stage .roll{display:inline-grid;justify-items:end}
.cd .stage .roll>span{grid-area:1 / 1}
.cd .answer .bar i{transition:transform 480ms var(--ease)}
.cd .in-list{position:relative}
.cd .in-list li.out{position:absolute;left:0;right:0;top:100%}
.cd .rp-pages{display:grid}
.cd .rp-page{grid-area:1 / 1;min-width:0}
.cd .rp-page:not(.on){visibility:hidden}
@media (prefers-reduced-motion:no-preference){
  .cd .sky-photo{animation:cd-sky-drift 72s ease-in-out -36s infinite alternate paused}
  .cd .ray{animation:cd-ray-breathe 9.2s infinite paused}
  .cd .ray.b{animation-duration:8.2s}
  .cd .third.l .ray.b,.cd .third.r .ray.a{animation-direction:reverse}
  .cd .display .glyph{animation:cd-h-turn 12s linear infinite paused}
  .cd .sky.is-live .sky-photo,.cd .sky.is-live .ray,.cd .sky.is-live .display .glyph{animation-play-state:running}
  .cd .hero-copy .pill,.cd .display .hl1,.cd .display .l2,.cd .hero-copy .intro,.cd .hero-actions{animation:cd-h-in 600ms var(--ease) both}
  .cd .display .hl1{animation-delay:80ms}
  .cd .display .l2{animation-delay:160ms}
  .cd .hero-copy .intro{animation-delay:240ms}
  .cd .hero-actions{animation-delay:320ms}
}
@keyframes cd-sky-drift{from{transform:translateX(-.9vw)}to{transform:translateX(.9vw)}}
@keyframes cd-ray-breathe{
  0%{opacity:.8333;animation-timing-function:cubic-bezier(.61,1,.88,1)}
  25%{opacity:1;animation-timing-function:cubic-bezier(.37,0,.63,1)}
  75%{opacity:.6667;animation-timing-function:cubic-bezier(.12,0,.39,0)}
  100%{opacity:.8333}
}
@keyframes cd-h-turn{to{transform:rotate(1turn)}}
@keyframes cd-h-in{from{opacity:0;transform:translateY(12px)}}
.cd .ini,.cd .thumb,.cd .pp-th{position:relative}
.cd .ph{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:50%;object-fit:cover;outline:1px solid var(--hairline);outline-offset:-1px}
.cd .ph.prod{border-radius:10px;background:var(--surface-tray)}
.cd .a-prod .thumb{width:48px;height:48px}
.cd .section{padding-top:var(--section);overflow-x:clip}
.cd .tray{background:var(--surface-tray);border-radius:28px;padding:8px}
.cd .tray>.face{position:relative;isolation:isolate;height:100%;background:var(--surface-card);border:1px solid var(--hairline);border-radius:20px;padding:var(--pad)}
.cd .tray.wash>.face::before{content:"";position:absolute;z-index:-1;left:0;right:0;bottom:0;height:45%;border-radius:0 0 19px 19px;background:linear-gradient(0deg, var(--tint), rgba(220,235,253,0));pointer-events:none}
.cd .icon-tile{width:36px;height:36px;border-radius:10px;background:var(--primary);color:var(--on-primary);display:grid;place-items:center;flex:none}
.cd .icon-tile .ring{width:18px;height:18px;--rw:3px}
.cd .flow{--chg:24px;position:relative;margin:0 auto;max-width:1200px}
.cd .flow .grid-patch{position:absolute;z-index:-1;left:50%;top:50%;width:200vw;max-width:1760px;height:calc(100% + 64px);transform:translate(-50%,-50%);background-image:linear-gradient(var(--hairline) 1px, transparent 1px),linear-gradient(90deg, var(--hairline) 1px, transparent 1px);background-size:160px 160px;background-position:calc(50% + 80px) calc(50% + 80px);-webkit-mask:radial-gradient(closest-side, #000 35%, transparent);mask:radial-gradient(closest-side, #000 35%, transparent);pointer-events:none}
.cd .flow .n-glow{position:absolute;left:0;top:0;width:340px;height:340px;margin:-170px 0 0 -170px;border-radius:50%;background:radial-gradient(closest-side, var(--tint), rgba(220,235,253,.6) 45%, rgba(220,235,253,0));opacity:0;pointer-events:none}
.cd .flow .wires,.cd .flow .sparks{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
.cd .flow .wires{overflow:visible}
.cd .wires path{fill:none;stroke:var(--hairline-strong);stroke-width:1px;transition:stroke var(--t-fast) var(--ease),opacity var(--t-fast) var(--ease)}
.cd .wires.dim .w-in{opacity:.45}
.cd .wires.dim .w-in.on{opacity:1;stroke:var(--glow)}
.cd .dia{position:relative;z-index:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--chg);row-gap:10px;max-width:560px;margin:0 auto}
.cd .dia .c1{grid-area:1 / 1}.cd .dia .c2{grid-area:1 / 2}.cd .dia .c3{grid-area:2 / 1}.cd .dia .c4{grid-area:2 / 2}
.cd .dia .node{grid-area:3 / 1 / 4 / 3;justify-self:center;margin:56px 0 48px}
.cd .dia .c5{grid-area:4 / 1}.cd .dia .c6{grid-area:4 / 2}
.cd .schip{position:relative;display:flex;align-items:center;gap:10px;min-width:0;height:52px;padding:0 14px 0 8px;border:1px solid var(--hairline);border-radius:999px;background:linear-gradient(180deg, var(--surface-card) 45%, rgba(238,242,248,.55));box-shadow:inset 0 1px 0 var(--surface-card);transition:border-color var(--t-fast) var(--ease)}
.cd .schip .sd{width:34px;height:34px;border-radius:50%;background:linear-gradient(145deg, var(--surface-card) 10%, var(--tint) 95%);box-shadow:inset 0 0 0 1px rgba(18,87,227,.12);color:var(--primary);display:grid;place-items:center;flex:none}
.cd .schip .sd .ico{width:18px;height:18px}
.cd .schip .slb{display:flex;flex-direction:column;min-width:0}
.cd .schip .sn{font:600 14px/1.2 var(--ff-text);color:var(--on-surface);letter-spacing:-.005em}
.cd .schip .sc{display:none;font:400 13px/1.35 var(--ff-text);color:var(--on-surface-variant);white-space:nowrap}
.cd .schip .xl{display:none}
.cd .schip .port{position:absolute;top:50%;right:-4px;width:8px;height:8px;margin-top:-4px;border:1.5px solid var(--primary);border-radius:50%;background:var(--surface-card)}
.cd .dia .c2 .port,.cd .dia .c4 .port,.cd .dia .c6 .port{right:auto;left:-4px}
@media (hover:hover) and (pointer:fine){.cd .schip:hover{border-color:var(--hairline-strong)}}
@media (max-width:359px){.cd .flow{--chg:20px}.cd .schip{gap:6px;padding:0 8px 0 5px}.cd .schip .sd{width:28px;height:28px}.cd .schip .sd .ico{width:16px;height:16px}.cd .schip .sn{font-weight:500;font-size:13px}}
@media (min-width:768px){
  .cd .schip{height:60px;gap:12px;padding:0 18px 0 8px}
  .cd .schip .sd{width:44px;height:44px}
  .cd .schip .sd .ico{width:20px;height:20px}
  .cd .schip .sn{font-size:15px}
  .cd .schip .sc,.cd .schip .xl{display:inline}
  .cd .dia{row-gap:12px}
  .cd .dia .node{margin:72px 0 56px}
}
.cd .node{position:relative;width:112px;height:112px;border-radius:50%;flex:none;box-shadow:var(--glow-sh)}
.cd .node .n-ring{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 40deg, var(--tint), var(--primary) 82%, var(--primary));animation:cd-n-turn 10s linear infinite paused}
.cd .flow.run .node .n-ring{animation-play-state:running}
.cd .node .n-disc{position:absolute;inset:4px;border-radius:50%;background:var(--surface-card);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;font:600 15px/1 var(--ff-head);letter-spacing:-.01em}
.cd .node .n-disc .ring{width:20px;height:20px;--rw:3.5px}
@keyframes cd-n-turn{to{transform:rotate(1turn)}}
.cd .hw-steps{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1fr);row-gap:40px;margin-top:56px}
.cd .hw-steps li{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;max-width:360px;margin:0 auto;text-align:center}
.cd .st-n{position:relative;width:36px;height:36px;margin-bottom:4px;border-radius:50%;background:var(--tint);color:var(--primary);display:grid;place-items:center;font:600 15px/1 var(--ff-text)}
.cd .hw-steps p{color:var(--on-surface-variant)}
.cd .hw-steps .tag{margin-top:8px}
@media (min-width:1024px){
  .cd .dia{grid-template-columns:minmax(0,280px) minmax(0,1fr) 128px minmax(0,1fr) minmax(0,280px);grid-template-rows:repeat(3,auto);column-gap:0;row-gap:16px;max-width:none}
  .cd .dia .c1{grid-area:1 / 1}.cd .dia .c2{grid-area:2 / 1}.cd .dia .c3{grid-area:3 / 1}
  .cd .dia .c4{grid-area:1 / 5}.cd .dia .c5{grid-area:2 / 5}.cd .dia .c6{grid-area:3 / 5}
  .cd .dia .node{grid-area:1 / 3 / 4 / 4;align-self:center;margin:0}
  .cd .dia .c2 .port{left:auto;right:-4px}
  .cd .dia .c5 .port{right:auto;left:-4px}
  .cd .dia .schip{width:248px;max-width:100%}
  .cd .dia .c1,.cd .dia .c2,.cd .dia .c3{justify-self:end}
  .cd .dia .c4,.cd .dia .c5,.cd .dia .c6{justify-self:start}
  .cd .node{width:128px;height:128px}
  .cd .node .n-disc{font-size:17px;gap:8px}
  .cd .node .n-disc .ring{width:22px;height:22px;--rw:4px}
  .cd .hw-steps{grid-template-columns:repeat(3,minmax(0,1fr));column-gap:24px;margin-top:72px}
  .cd .hw-steps li{max-width:340px}
}
@media (prefers-reduced-motion:reduce){.cd .node .n-ring{animation:none}}
.cd .seg{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:min(100%, 456px);height:52px;margin:0 auto 24px;padding:4px;border-radius:999px;background:var(--surface-tray)}
.cd .seg-ind{position:absolute;left:4px;top:4px;width:calc((100% - 8px) / 3);height:44px;border-radius:999px;background:var(--surface-card);box-shadow:0 0 0 1px var(--hairline);transform:translateX(calc(var(--i, 2) * 100%));transition:transform var(--t-mid) var(--ease);pointer-events:none}
.cd .seg.still .seg-ind{transition:none}
.cd .seg-tab{position:relative;display:flex;align-items:center;justify-content:center;min-width:0;height:44px;padding:0 8px;border:0;border-radius:999px;background:none;color:var(--on-surface-variant);font:500 14px/1.3 var(--ff-text);white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:color var(--t-fast) var(--ease)}
.cd .seg-tab:hover,.cd .seg-tab[aria-selected="true"]{color:var(--on-surface)}
.cd .seg-tab:active{color:var(--primary)}
.cd .seg-l{position:relative}
.cd .seg-p{position:absolute;left:0;right:0;bottom:-6px;height:2px;border-radius:2px;background:var(--hairline);overflow:hidden;opacity:0;transition:opacity var(--t-mid) var(--ease)}
.cd .seg-p i{display:block;height:100%;border-radius:2px;background:var(--primary);transform:scaleX(0);transform-origin:left center}
.cd .is-auto .seg-tab[aria-selected="true"] .seg-p{opacity:1}
.cd .wk-long{display:none}
@media (min-width:480px){.cd .wk-long{display:inline}}
.cd .em>.face{padding:var(--pad)}
.cd .em-head{padding-bottom:20px;border-bottom:1px solid var(--hairline)}
.cd .em-from{display:flex;align-items:center;gap:12px}
.cd .em-who{flex:1;min-width:0}
.cd .em-name{font:600 15px/1.3 var(--ff-text);letter-spacing:-.005em}
.cd .em-to{font:400 13px/1.3 var(--ff-text);color:var(--on-surface-variant);letter-spacing:0}
.cd .em-who .cap{margin-top:2px}
.cd .em-subj{margin-top:20px}
.cd .em-meta{margin-top:4px}
.cd .em-meta .nw{white-space:nowrap}
@media (max-width:599px){.cd .em-to{display:none}}
@media (max-width:479px){.cd .em-from{flex-wrap:wrap;row-gap:16px}.cd .em-from .tag{order:-1;margin-right:100%}}
.cd .em-body{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;padding-top:24px}
.cd .pn{display:flex;flex-direction:column;min-width:0;padding:20px;border-radius:14px;background:var(--surface-tray)}
.cd .pn-h{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 12px;margin-bottom:16px}
.cd .cmp{flex:1;display:grid;grid-template-columns:14px minmax(0,1fr);column-gap:12px}
.cd .cmp-rk,.cd .cmp-ol{display:grid;grid-template-rows:repeat(4,minmax(0,1fr));min-height:216px}
.cd .cmp-rk span{font:500 13px/24px var(--ff-text);color:var(--on-surface-variant)}
.cd .cmp-ol{position:relative}
.cd .cr{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(2.2ch,auto);align-items:center;align-self:start;column-gap:10px;row-gap:8px}
.cd .cr-l{grid-area:1 / 1;font:500 16px/1.5 var(--ff-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cd .cr-d{grid-area:1 / 2;display:inline-flex;align-items:center;gap:3px;height:24px;padding:0 8px 0 6px;border-radius:999px;font:500 13px/1 var(--ff-text);white-space:nowrap;transition:background-color var(--t-mid) var(--ease),color var(--t-mid) var(--ease)}
.cd .cr-d .ico{width:14px;height:14px;stroke-width:2;transition:transform var(--t-mid) var(--ease)}
.cd .cr-d.up{background:var(--error-container);color:var(--error)}
.cd .cr-d.down{background:var(--success-container);color:var(--success)}
.cd .cr-d.down .ico{transform:rotate(180deg)}
.cd .cr-d.new{padding:0 8px;background:var(--tint);color:var(--primary)}
.cd .cr-d.new .ico{display:none}
.cd .cr-v{grid-area:1 / 3;font:600 16px/1.5 var(--ff-text)}
.cd .cr-bar{grid-area:2 / 1 / 3 / 4;height:6px;border-radius:6px;background:var(--surface-card);overflow:hidden}
.cd .cr-bar i{display:block;height:100%;border-radius:6px;background:var(--primary);transform-origin:left center;transition:transform 480ms var(--ease)}
.cd .cr.out{position:absolute;left:0;right:0;pointer-events:none}
.cd .pp-top{display:flex;align-items:center;gap:12px}
.cd .pp-th{width:44px;height:44px;border-radius:10px;background:var(--surface-card);color:var(--primary);display:grid;place-items:center;font:600 14px/1 var(--ff-text);flex:none}
.cd .pp-n{font:500 16px/1.4 var(--ff-text)}
.cd .pp-fig{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;margin-top:16px}
.cd .pp-fig .fig{font-size:var(--fs-figure);font-weight:600;line-height:1.1;letter-spacing:-.03em}
.cd .pp-fig .st-bad{margin-left:auto;align-self:center}
@media (max-width:479px){.cd .pp-fig .st-bad{margin-left:0}}
.cd .pp-chart{flex:1;display:flex;flex-direction:column;min-height:96px;margin-top:20px}
.cd .pp-plot{position:relative;flex:1;margin-right:5px;border-bottom:1px solid var(--hairline-strong)}
.cd .pp-plot svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.cd .pp-line{fill:none;stroke:var(--primary);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.cd .pp-pt,.cd .pp-dot{position:absolute;left:100%;top:100%;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border:1.5px solid var(--primary);border-radius:50%;background:var(--surface-card)}
.cd .pp-dot{width:11px;height:11px;margin:-5.5px 0 0 -5.5px;border:0;background:var(--primary);box-shadow:0 0 0 2px var(--surface-tray), 0 0 0 6px var(--tint)}
.cd .pp-ax{display:flex;justify-content:space-between;gap:12px;margin-top:8px}
.cd .em-quotes{margin-top:32px}
.cd .sq-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
.cd .sq{display:flex;flex-direction:column;gap:14px;min-width:0;padding:20px;border-radius:14px;background:var(--surface-card);box-shadow:inset 0 0 0 1px var(--hairline)}
.cd .sq-m{display:flex;align-items:center;gap:10px}
.cd .sq-t{font:400 16px/1.55 var(--ff-text);text-wrap:balance}
.cd #sample mark{padding:1px 2px;background:linear-gradient(var(--tint), var(--tint)) 0 0 / 0 100% no-repeat}
.cd #sample mark.lead{margin-left:-1px;padding-left:1px}
.cd #sample .sq-t:not(.stk) mark{background-size:100% 100%}
.cd #sample .stk>span.on mark{background-size:100% 100%;transition:background-size var(--t-slow) var(--ease) 200ms}
.cd #sample.sw-pre .stk>span.on mark{background-size:0 100%}
.cd #sample.sw-pre .cr-bar i{transform:scaleX(0)!important}
.cd .rp{margin-top:auto;padding:14px 10px 10px 16px;border-radius:10px;background:var(--surface-tray);transition:padding-top var(--t-mid) var(--ease)}
.cd .rp-x{display:grid;grid-template-rows:1fr;transition:grid-template-rows var(--t-mid) var(--ease),opacity var(--t-mid) var(--ease)}
.cd .rp-x>div{min-height:0;overflow:hidden}
.cd .rp-h{display:flex;align-items:center;gap:6px;font-weight:500}
.cd .rp-h .ico{width:16px;height:16px;color:var(--primary)}
.cd .rp-t{margin-top:6px;padding:0 6px 10px 0;font:400 15px/1.55 var(--ff-text);color:var(--on-surface-variant)}
.cd .rp-row{display:flex;align-items:center;gap:12px}
.cd .rp-done{flex:1 1 0;display:none;align-items:center;gap:6px;min-width:0;font-weight:500;color:var(--on-surface)}
.cd .rp-done .ico{width:16px;height:16px;color:var(--success)}
.cd .rp-btn{position:relative;display:inline-flex;align-items:center;gap:8px;height:36px;margin-left:auto;padding:0 5px 0 14px;border:0;border-radius:999px;background:var(--inverse-surface);color:var(--inverse-on-surface);font:500 14px/1 var(--ff-text);white-space:nowrap;cursor:pointer;flex:none;-webkit-tap-highlight-color:transparent;transition:background-color var(--t-fast) var(--ease),color var(--t-mid) var(--ease)}
.cd .rp-btn::before{content:"";position:absolute;left:0;right:0;top:-4px;bottom:-4px}
.cd .rp-btn:hover{background:var(--inverse-surface-hover)}
.cd .rp-btn .disc{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--surface-card);color:var(--on-surface);transition:background-color var(--t-mid) var(--ease),color var(--t-mid) var(--ease)}
.cd .rp-btn .ico{grid-area:1 / 1;width:14px;height:14px;stroke-width:1.75;transition:opacity var(--t-fast) var(--ease),transform var(--t-mid) var(--ease)}
.cd .rp-btn .i-ok{opacity:0;transform:scale(.6)}
.cd .rp-btn:hover .i-go{transform:translateX(2px)}
.cd .sq.sent .rp-btn{background:var(--success-container);color:var(--success);cursor:default}
.cd .sq.sent .rp-btn .disc{background:var(--success);color:var(--on-primary)}
.cd .sq.sent .rp-btn .i-go{opacity:0;transform:translate(6px,-6px)}
.cd .sq.sent .rp-btn .i-ok{opacity:1;transform:none;transition-delay:120ms}
.cd .sq.sent .rp{padding-top:10px;transition-delay:160ms}
.cd .sq.sent .rp-x{grid-template-rows:0fr;opacity:0;transition:grid-template-rows var(--t-mid) var(--ease) 160ms,opacity var(--t-fast) var(--ease) 80ms}
.cd .sq.sent .rp-done{display:flex;animation:cd-rp-in var(--t-mid) var(--ease) 300ms both}
@keyframes cd-rp-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.cd .em-note{margin-top:16px;text-align:center}
@media (min-width:768px){
  .cd .em-body,.cd .sq-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:479px){.cd .pn{padding:16px}.cd .cmp{column-gap:10px}.cd .cr{column-gap:8px}.cd .cr-l{font-size:15px}}
@media (max-width:374px){.cd .sq{padding:16px}.cd .rp{padding-left:12px}.cd .rp-row{flex-wrap:wrap;row-gap:10px}.cd .rp-done{flex-basis:100%}.cd .cr{grid-template-columns:minmax(0,1fr) auto minmax(2.2ch,auto);row-gap:6px}.cd .cr-l{grid-area:1 / 1 / 2 / 4}.cd .cr-d{grid-area:2 / 2}.cd .cr-v{grid-area:2 / 3}.cd .cr-bar{grid-area:2 / 1;align-self:center}}
@media (max-width:767px){.cd #sample .sq .stk>span:not(.on){display:none}}
.cd #sample .stk{display:inline-grid}
.cd #sample p.stk,.cd #sample h3.stk,.cd #sample blockquote.stk{display:grid}
.cd #sample .stk>span{grid-area:1 / 1;opacity:0;visibility:hidden;transition:opacity var(--t-fast) var(--ease),visibility 0s linear var(--t-fast)}
.cd #sample .stk>span.on{opacity:1;visibility:visible;transition:opacity var(--t-mid) var(--ease) 80ms,visibility 0s}
.cd #sample .roll{display:inline-grid;justify-items:end}
.cd #sample .roll>span{grid-area:1 / 1}
.cd .bento{display:grid;grid-template-columns:minmax(0,1fr);gap:24px}
.cd .bn>.face{display:flex;flex-direction:column;transition:border-color var(--t-fast) var(--ease)}
@media (hover:hover) and (pointer:fine){.cd .bn:hover>.face{border-color:var(--hairline-strong)}}
.cd .bn-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.cd .bn .muted{margin-top:8px;max-width:58ch;text-wrap:pretty}
.cd .vg{flex:1;display:flex;flex-direction:column;min-width:0;margin-top:24px;container-type:inline-size}
.cd .mini{position:relative;flex:1;display:flex;flex-direction:column;min-width:0;padding:20px;border-radius:14px;background:var(--surface-card);box-shadow:inset 0 0 0 1px var(--hairline)}
@container (max-width:300px){.cd .mini{padding:16px}}
.cd .mini-h{display:flex;justify-content:space-between;align-items:flex-start;gap:4px 12px;flex-wrap:wrap}
.cd .mini-h.ln{align-items:baseline;padding-bottom:12px;border-bottom:1px solid var(--hairline)}
@container (max-width:279px){.cd .mini-h.ln .cap{display:none}}
.cd .stk{display:grid}
.cd .stk>*{grid-area:1 / 1;min-width:0}
.cd .gh{visibility:hidden}
@media (min-width:768px) and (max-width:1023px){
  .cd .bento{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(6,auto)}
  .cd .bn-a{grid-area:1 / 1 / 2 / 3}
  .cd .bn-e{grid-area:2 / 1 / 4 / 2}.cd .bn-f{grid-area:2 / 2 / 4 / 3}
  .cd .bn-b{grid-area:4 / 1 / 6 / 2}.cd .bn-c{grid-area:4 / 2 / 6 / 3}
  .cd .bn-d{grid-area:6 / 1 / 7 / 3}
  .cd .bn-e,.cd .bn-f,.cd .bn-b,.cd .bn-c{display:grid;grid-template-rows:subgrid;row-gap:0}
  .cd .bn-e>.face,.cd .bn-f>.face,.cd .bn-b>.face,.cd .bn-c>.face{display:grid;grid-row:1 / -1;grid-template-rows:subgrid;row-gap:0;height:auto}
  .cd .bn-a>.face,.cd .bn-d>.face{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:32px}
  .cd .bn-a .vg,.cd .bn-d .vg{margin-top:0}
}
@media (min-width:1024px){
  .cd .bento{grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:1fr 1fr repeat(2,auto)}
  .cd .bn-a{grid-area:1 / 1 / 3 / 8}.cd .bn-e{grid-area:1 / 8 / 2 / 13}.cd .bn-f{grid-area:2 / 8 / 3 / 13}
  .cd .bn-b{grid-area:3 / 1 / 5 / 5}.cd .bn-c{grid-area:3 / 5 / 5 / 9}.cd .bn-d{grid-area:3 / 9 / 5 / 13}
  .cd .bn-b,.cd .bn-c,.cd .bn-d{display:grid;grid-template-rows:subgrid;row-gap:0}
  .cd .bn-b>.face,.cd .bn-c>.face,.cd .bn-d>.face{display:grid;grid-row:1 / -1;grid-template-rows:subgrid;row-gap:0;height:auto}
}
@media (min-width:768px) and (max-width:1279px){.cd .bn>.face{padding:24px}}
.cd .bn.pre .al-chart i,.cd .bn.pre .rd-bars b{transform:scaleY(0)}
.cd .bn.pre .al-usual{transform:scaleX(0)}
.cd .bn.pre .al-chip,.cd .bn.pre .al-toast,.cd .bn.pre .al-seen,.cd .bn.pre .al-usual span,.cd .bn.pre .al-rip,.cd .bn.pre .rd-ok,.cd .bn.pre .qt-tag{opacity:0}
.cd .bn.pre .rd-prog{stroke-dashoffset:100}
.cd .bn.pre .qt mark{background-size:0 100%}
.cd .al-plot{position:relative;flex:1;display:flex;flex-direction:column;min-height:150px;margin-top:20px}
.cd .al-chart{position:relative;flex:1;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px;align-items:end}
.cd .al-chart i{position:relative;display:block;height:calc(var(--h) * 100%);border-radius:6px 6px 2px 2px;background:var(--tint);transform-origin:50% 100%}
.cd .al-chart i.hot{background:linear-gradient(180deg, var(--primary), var(--primary-hover))}
.cd .al-rip{position:absolute;inset:0;border-radius:inherit;box-shadow:0 0 0 4px var(--tint)}
.cd .al-grid{position:absolute;left:0;right:0;bottom:calc(var(--y) * 100%);border-top:1px solid var(--hairline);pointer-events:none}
.cd .al-grid span{position:absolute;right:0;top:-18px;font:400 12px/1 var(--ff-text);color:var(--on-surface-variant)}
.cd .al-usual{position:absolute;left:0;right:0;bottom:22%;border-top:1px dashed var(--hairline-strong);transform-origin:0 50%;pointer-events:none}
.cd .al-usual span{position:absolute;right:0;top:-20px;font:400 12px/1 var(--ff-text);color:var(--on-surface-variant)}
.cd .al-toast{position:absolute;z-index:1;left:0;top:0;display:flex;align-items:center;gap:10px;max-width:100%;padding:8px 14px 8px 8px;border-radius:14px;background:var(--surface-card);box-shadow:inset 0 0 0 1px var(--hairline-strong)}
.cd .al-toast .k-tile{width:32px;height:32px;border-radius:10px}
.cd .al-toast .k-tile .ico{width:16px;height:16px;transform-origin:50% 18%}
.cd .al-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px;margin-top:8px;text-align:center;font:400 12px/1.4 var(--ff-text);color:var(--on-surface-variant)}
.cd .al-days b{font-weight:inherit}
.cd .al-days .hot{color:var(--primary);font-weight:600}
.cd .al-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:16px;padding-top:14px;border-top:1px solid var(--hairline)}
@container (max-width:420px){.cd .al-plot{min-height:0}.cd .al-chart{min-height:120px}.cd .al-toast{position:relative;align-self:flex-start;margin-bottom:16px}}
@container (max-width:250px){.cd .al-chart,.cd .al-days{gap:6px}.cd .al-days b{display:none}.cd .al-toast{gap:8px;padding:6px 10px 6px 6px}.cd .al-toast .k-tile{width:28px;height:28px;border-radius:8px}.cd .al-toast .k-t{font-size:14px}.cd .al-toast .k-t,.cd .al-toast .k-c{white-space:normal}}
.cd .rd{justify-content:center}
.cd .rd-in{display:flex;flex-direction:column;gap:16px}
@container (min-width:290px){.cd .rd-in{flex-direction:row;align-items:flex-end;gap:28px}}
.cd .rd-fig{display:grid;grid-template-columns:auto auto;justify-content:start;align-items:center;gap:8px 10px;flex:none}
.cd .rd-fig .fig{font-size:var(--fs-figure);font-weight:600;line-height:1;letter-spacing:-.03em}
.cd .rd-fig .cap{grid-column:1 / -1;max-width:17ch;text-wrap:balance}
.cd .rd-ring{position:relative;display:grid;place-items:center;width:32px;height:32px;color:var(--primary)}
.cd .rd-ring svg:first-child{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.cd .rd-ring circle{fill:none;stroke-width:3}
.cd .rd-track{stroke:var(--surface-tray)}
.cd .rd-prog{stroke:var(--primary);stroke-linecap:round;stroke-dasharray:100 100;stroke-dashoffset:0}
.cd .rd-ok{width:14px;height:14px;stroke-width:2.2}
.cd .rd-wk{flex:1;min-width:0}
.cd .rd-bars{position:relative;display:flex;align-items:flex-end;gap:6px;height:64px}
.cd .rd-bars i{position:relative;flex:1;height:calc(var(--h) * 100%);border-radius:6px 6px 2px 2px;background:var(--surface-tray);overflow:hidden}
.cd .rd-bars b{position:absolute;inset:0;background:linear-gradient(180deg, var(--sky-low), var(--primary));transform-origin:50% 100%}
.cd .rd-bars i:last-of-type b{background:var(--primary)}
.cd .rd-line{position:absolute;z-index:1;left:0;top:-8px;bottom:-2px;width:100%;opacity:0;pointer-events:none}
.cd .rd-line::before{content:"";position:absolute;left:-1px;top:0;bottom:0;width:2px;border-radius:2px;background:var(--primary);box-shadow:0 0 0 3px var(--tint)}
.cd .rd-ax{display:flex;justify-content:space-between;margin-top:8px;font:400 12px/1.4 var(--ff-text);color:var(--on-surface-variant)}
@container (max-width:380px){.cd .rd-in{gap:20px}.cd .rd-bars{gap:3px}}
.cd .tm{justify-content:center;gap:16px}
.cd .tm-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.cd .tm-row{display:flex;gap:8px}
.cd .tm-row .ini{width:36px;height:36px;font-size:14px;transition:box-shadow var(--t-mid) var(--ease)}
.cd .tm-row .ini.on{box-shadow:0 0 0 2px var(--surface-card), 0 0 0 4px var(--primary)}
.cd .tm-st{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:14px;border-top:1px solid var(--hairline)}
.cd .tm-tx{min-width:0}
.cd .tm-l1{font:500 14px/1.4 var(--ff-text)}
.cd .tm-l2{margin-top:2px}
.cd .tm-r{flex:none;justify-items:end}
.cd .tm-r>*{transition:opacity var(--t-mid) var(--ease) var(--t-fast)}
.cd .tm-dots{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 10px;border-radius:999px;background:var(--surface-tray)}
.cd .tm-dots i{width:5px;height:5px;border-radius:50%;background:var(--on-surface-variant);opacity:.5}
.cd .bn.live .tm-dots i{animation:cd-tm-dot 1.2s var(--ease) infinite}
.cd .bn.live .tm-dots i:nth-child(2){animation-delay:.16s}
.cd .bn.live .tm-dots i:nth-child(3){animation-delay:.32s}
@keyframes cd-tm-dot{0%,56%,100%{opacity:.35;transform:none}24%{opacity:1;transform:translateY(-2px)}}
.cd .tm-sent{opacity:0;transition-duration:var(--t-fast);transition-delay:0s}
.cd .tm.sent .tm-dots{opacity:0;transition-duration:var(--t-fast);transition-delay:0s}
.cd .tm.sent .tm-sent{opacity:1;transition-duration:var(--t-mid);transition-delay:var(--t-fast)}
@container (max-width:340px){.cd .tm-row{gap:6px}.cd .tm-row .ini{width:32px;height:32px;font-size:13px}}
@container (max-width:300px){.cd .tm-top .tag{display:none}}
@container (max-width:250px){.cd .tm-st{flex-direction:column;align-items:flex-start;gap:8px}.cd .tm-r{justify-items:start}}
@container (max-width:230px){.cd .tm-row{gap:4px}.cd .tm-row .ini{width:30px;height:30px}}
.cd .gp-list{position:relative;flex:1;min-height:192px}
.cd .gp-list::before,.cd .gp-list::after{content:"";position:absolute;left:0;right:0;top:33.333%;border-top:1px solid var(--hairline)}
.cd .gp-list::after{top:66.667%}
.cd .gp-list li{position:absolute;left:0;right:0;top:0;height:33.333%;display:grid;grid-template-columns:36px minmax(0,1fr) auto;grid-template-rows:auto auto;align-content:center;align-items:center;column-gap:12px;row-gap:8px;translate:0 calc(var(--r) * 100%);transition:translate 480ms var(--ease)}
.cd .gp-list .thumb{grid-row:1 / 3}
@container (max-width:250px){.cd .gp-list li{grid-template-columns:32px minmax(0,1fr) auto;column-gap:10px}.cd .gp-list .thumb{width:32px;height:32px}}
.cd .gp-n{display:inline-grid;justify-items:end;font:600 16px/1.2 var(--ff-text)}
.cd .gp-n>span{grid-area:1 / 1}
.cd .gp-bar{grid-column:2 / -1;position:relative;height:4px;border-radius:4px;background:var(--surface-tray)}
.cd .gp-bar i{display:block;height:100%;border-radius:4px;background:var(--primary);transform-origin:0 50%;transform:scaleX(var(--s));transition:transform 480ms var(--ease)}
.cd .gp-dot{position:absolute;inset:0;opacity:0;pointer-events:none}
.cd .gp-dot::before{content:"";position:absolute;left:-5px;top:-3px;width:10px;height:10px;border-radius:50%;background:var(--surface-card);box-shadow:inset 0 0 0 2px var(--primary)}
.cd .gp-list.rs li,.cd .gp-list.rs .gp-bar i{transition:none}
.cd .qt-list li{display:flex;flex-direction:column;gap:6px;padding:12px 0}
.cd .qt-list li:last-child{padding-bottom:0}
.cd .qt-list li+li{border-top:1px solid var(--hairline)}
.cd .qt-q{font:400 14px/1.5 var(--ff-text);text-wrap:balance}
.cd .qt mark{padding:1px 2px;background:linear-gradient(var(--tint), var(--tint)) 0 0 / 100% 100% no-repeat}
.cd .qt mark.lead{margin-left:-1px;padding-left:1px}
.cd .qt-m{display:flex;align-items:center;justify-content:space-between;gap:8px}
.cd .qt-m .cap{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cd .qt-tag{background:var(--tint);color:var(--primary)}
@container (max-width:279px){.cd .qt-src{display:none}}
.cd .cp{gap:14px}
.cd .cp-c{display:flex;align-items:flex-start;gap:10px}
.cd .cp-c .k-t .cp-s{font-weight:400;color:var(--on-surface-variant)}
.cd .cp-q{margin-top:2px;font:400 13px/1.4 var(--ff-text);color:var(--on-surface)}
.cd .cp-field{flex:1;display:flex;flex-direction:column;padding:12px 14px;border-radius:14px;box-shadow:inset 0 0 0 1px var(--outline)}
.cd .cp-l{display:flex;align-items:center;gap:6px;margin-bottom:6px;font:500 13px/1.4 var(--ff-text);color:var(--primary)}
.cd .cp-l .ico{width:16px;height:16px}
.cd .cp-r{font:400 14px/1.55 var(--ff-text)}
.cd .caret{display:inline-block;width:1.5px;height:1.1em;margin-left:2px;vertical-align:-.2em;background:var(--primary);opacity:0}
.cd .bn.live .cp:not(.sent) .cp-tx .caret{opacity:1}
.cd .bn.live .cp.wait .cp-tx .caret{animation:cd-caret 1s steps(1) infinite}
@keyframes cd-caret{50%{opacity:0}}
.cd .cp-f{display:flex;justify-content:space-between;align-items:center;gap:8px}
.cd .cp-st>*{transition:opacity var(--t-mid) var(--ease) var(--t-fast)}
.cd .cp-done{display:flex;align-items:center;gap:6px;color:var(--on-surface);opacity:0;transition-duration:var(--t-fast);transition-delay:0s}
.cd .cp-done .ico{width:16px;height:16px;color:var(--success)}
.cd .cp.sent .cp-edit{opacity:0;transition-duration:var(--t-fast);transition-delay:0s}
.cd .cp.sent .cp-done{opacity:1;transition-duration:var(--t-mid);transition-delay:var(--t-fast)}
.cd .ink-sm{display:inline-flex;align-items:center;gap:8px;height:36px;margin-left:auto;padding:0 5px 0 14px;border-radius:999px;background:var(--inverse-surface);color:var(--inverse-on-surface);font:500 14px/1 var(--ff-text);white-space:nowrap;flex:none;transition:background-color var(--t-mid) var(--ease),color var(--t-mid) var(--ease)}
.cd .ink-sm .disc{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--surface-card);color:var(--on-surface);transition:background-color var(--t-mid) var(--ease),color var(--t-mid) var(--ease)}
.cd .ink-sm .ico{grid-area:1 / 1;width:14px;height:14px;stroke-width:1.75;transition:opacity var(--t-fast) var(--ease),transform var(--t-mid) var(--ease)}
.cd .ink-sm .i-ok{opacity:0;transform:scale(.6)}
.cd .cp.sent .ink-sm{background:var(--success-container);color:var(--success)}
.cd .cp.sent .ink-sm .disc{background:var(--success);color:var(--on-primary)}
.cd .cp.sent .ink-sm .i-go{opacity:0;transform:translate(6px,-6px)}
.cd .cp.sent .ink-sm .i-ok{opacity:1;transform:none;transition-delay:120ms}
@container (max-width:259px){.cd .cp-f{flex-wrap:wrap}}
.cd mark{background:var(--tint);color:var(--on-surface);border-radius:4px;padding:1px 3px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.cd .fit-pick{display:flex;flex-direction:column;align-items:center;gap:12px;margin:0 auto 32px}
.cd .fit-q{color:var(--on-surface-variant);text-align:center}
.cd #pricing .seg{margin:0 auto}
.cd #pricing .seg-tab[aria-checked="true"]{color:var(--on-surface)}
.cd .fit-w{display:none}
@media (min-width:480px){.cd .fit-w{display:inline}}
.cd .plans{position:relative;display:grid;grid-template-columns:minmax(0,1fr);gap:24px}
.cd .plan>.face{display:flex;flex-direction:column}
.cd .plan .t-title{margin-bottom:12px}
.cd .price{display:flex;align-items:baseline;gap:2px}
.cd .price .cur{align-self:flex-start;font-family:var(--ff-text);font-weight:600;font-size:calc(var(--fs-figure) * .55);line-height:1;letter-spacing:0;margin-top:.17em}
.cd .price .fig{font-size:var(--fs-figure);font-weight:600;line-height:1.1;letter-spacing:-.03em}
.cd .price .per{margin-left:6px;font:400 13px/1.4 var(--ff-text);color:var(--on-surface-variant)}
.cd .plan-desc{margin-top:12px;color:var(--on-surface-variant);text-wrap:pretty}
.cd .nodash{display:inline-block;width:14px;height:1.5px;border-radius:1px;background:currentColor;vertical-align:middle}
.cd .plan-rows{margin:24px 0 32px;border-top:1px solid var(--hairline)}
.cd .plan-row{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:48px;padding-block:10px}
.cd .plan-row+.plan-row{border-top:1px solid var(--hairline)}
.cd .plan-rows dt{min-width:0}
.cd .plan-rows dd{display:flex;align-items:center;justify-content:flex-end;margin:0;font-weight:500;text-align:right;white-space:nowrap}
.cd .plan-rows dd .ico{color:var(--primary)}
.cd .plan-row.no{color:var(--on-surface-variant)}
.cd .plan-row.no dd{font-weight:400}
.cd .plan .btn{margin-top:auto;align-self:flex-start;justify-self:start}
.cd .plans-note{margin-top:32px;text-align:center;text-wrap:balance}
.cd .featured>.face{background:linear-gradient(180deg, var(--sky-top), var(--sky));border-color:transparent;color:var(--on-sky)}
.cd .featured>.face::before{content:"";position:absolute;z-index:-1;inset:0;border-radius:inherit;pointer-events:none;
  background-image:linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px),linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px);
  background-size:40px 40px;background-position:calc(50% + 20px) 20px;
  -webkit-mask-image:linear-gradient(180deg,#000 0,#000 22%,transparent 62%);mask-image:linear-gradient(180deg,#000 0,#000 22%,transparent 62%)}
.cd .featured .price .per,.cd .featured .plan-desc{color:var(--on-sky-variant)}
.cd .featured .plan-rows,.cd .featured .plan-row+.plan-row{border-top-color:var(--hairline-on-sky)}
.cd .featured .plan-rows dd .ico{color:var(--on-sky)}
.cd .featured .plan-row.no{color:var(--on-sky-variant)}
.cd .fit{position:absolute;left:0;top:0;z-index:2;width:0;height:0;pointer-events:none;opacity:0;
  transition:transform 380ms var(--ease),width 380ms var(--ease),height 380ms var(--ease)}
.cd .fit.ready{opacity:1}
.cd .fit::before{content:"";position:absolute;inset:6px;border:2px solid var(--primary);border-radius:14px;transition:border-color 380ms var(--ease)}
.cd .fit-tag{position:absolute;left:50%;top:7px;display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:999px;background:var(--tint);color:var(--primary);box-shadow:0 0 0 2px var(--primary);font:500 13px/1 var(--ff-text);white-space:nowrap;transform:translate(-50%,-50%);transition:background-color 380ms var(--ease),box-shadow 380ms var(--ease)}
.cd .fit.is-sky::before{border-color:var(--on-sky)}
.cd .fit.is-sky .fit-tag{background:var(--surface-card);box-shadow:0 0 0 2px var(--on-sky)}
.cd .fit.still,.cd .fit.still::before,.cd .fit.still .fit-tag{transition:none}
@media (max-width:767px){
  .cd .plans .featured{order:-1}
  .cd .plan .btn{align-self:stretch;justify-self:stretch}
}
@media (min-width:768px) and (max-width:1023px){
  .cd .plans{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:0}
  .cd .plans .featured{grid-area:1 / 1 / 2 / 3;margin-bottom:24px}
  .cd .plan-free{grid-area:2 / 1 / 7 / 2}
  .cd .plan-team{grid-area:2 / 2 / 7 / 3}
  .cd .featured>.face{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto auto 1fr;column-gap:48px}
  .cd .featured .t-title{grid-area:1 / 1}
  .cd .featured .price{grid-area:2 / 1}
  .cd .featured .plan-desc{grid-area:3 / 1}
  .cd .featured .btn{grid-area:4 / 1;align-self:end;margin-top:24px}
  .cd .featured .plan-rows{grid-area:1 / 2 / 5 / 3;align-self:center;margin:0;border-top:0}
  .cd .featured>.face::before{-webkit-mask-image:linear-gradient(90deg,#000 0,#000 18%,transparent 52%);mask-image:linear-gradient(90deg,#000 0,#000 18%,transparent 52%)}
  @supports (grid-template-rows:subgrid){
    .cd .plan-free,.cd .plan-team{display:grid;grid-template-rows:subgrid;row-gap:0}
    .cd .plan-free>.face,.cd .plan-team>.face{display:grid;grid-row:1 / -1;grid-template-rows:subgrid;row-gap:0;height:auto}
    .cd .plan-free .btn,.cd .plan-team .btn{align-self:end;margin-top:0}
  }
}
@media (min-width:1024px){
  .cd .plans{grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;padding-block:12px}
  .cd .plans .featured{margin-block:-12px}
  .cd .plans .featured>.face{padding-block:calc(var(--pad) + 12px)}
  @supports (grid-template-rows:subgrid){
    .cd .plans{row-gap:0}
    .cd .plan{grid-row:1 / 6;display:grid;grid-template-rows:subgrid;row-gap:0}
    .cd .plan>.face{display:grid;grid-row:1 / -1;grid-template-rows:subgrid;row-gap:0;height:auto}
    .cd .plan .btn{align-self:end;margin-top:0}
  }
}
.cd .acc-tray{max-width:800px;margin-inline:auto}
.cd .acc-tray>.face{padding:0;overflow:hidden}
.cd .acc-item{position:relative}
.cd .acc-item+.acc-item{border-top:1px solid var(--hairline)}
.cd .acc-item::before{content:"";position:absolute;z-index:1;left:0;top:16px;bottom:16px;width:2px;border-radius:0 2px 2px 0;background:var(--primary);transform:scaleY(0);transform-origin:50% 0;transition:transform var(--t-mid) var(--ease);pointer-events:none}
.cd .acc-item.open::before{transform:scaleY(1)}
.cd .acc-btn{--n:20px;--ng:12px;display:grid;grid-template-columns:var(--n) minmax(0,1fr) 32px;align-items:baseline;column-gap:var(--ng);width:100%;min-height:64px;padding:18px 20px;border:0;background:var(--surface-card);text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color var(--t-fast) var(--ease)}
.cd .acc-n{font:500 14px/1 var(--ff-text);font-variant-numeric:tabular-nums lining-nums;color:var(--on-surface-variant);transition:color var(--t-mid) var(--ease)}
.cd .acc-q{font-family:var(--ff-head);font-weight:600;font-size:var(--fs-title-sm);line-height:1.3;letter-spacing:-.01em;color:var(--on-surface);text-wrap:balance}
.cd .acc-btn:focus-visible{outline-offset:-4px;border-radius:16px}
.cd .acc-disc{align-self:center;width:32px;height:32px;border-radius:50%;background:var(--surface-tray);color:var(--on-surface);display:grid;place-items:center;transition:background-color var(--t-mid) var(--ease),color var(--t-mid) var(--ease)}
.cd .acc-disc .ico{width:16px;height:16px;stroke-width:1.75;transition:transform var(--t-mid) var(--ease)}
@media (hover:hover){
  .cd .acc-btn:hover{background:var(--surface-tray)}
  .cd .acc-btn:hover .acc-disc{background:var(--surface-card)}
}
.cd .acc-btn:active .acc-disc{background:var(--tint)}
.cd .acc-item.open .acc-n{color:var(--primary)}
.cd .acc-item.open .acc-disc{background:var(--primary);color:var(--on-primary)}
.cd .acc-item.open .acc-disc .ico{transform:rotate(135deg)}
.cd .acc-panel{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows var(--t-mid) var(--ease),visibility 0s linear var(--t-mid)}
.cd .acc-item.open .acc-panel{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows var(--t-mid) var(--ease),visibility 0s}
.cd .acc-inner{min-height:0;overflow:hidden}
.cd .acc-body{container-type:inline-size;padding:0 20px 24px}
.cd .acc-body>*{opacity:0;transform:translateY(6px);transition:opacity var(--t-fast) var(--ease),transform 0s linear var(--t-mid)}
.cd .acc-item.open .acc-body>*{opacity:1;transform:none;transition:opacity var(--t-mid) var(--ease) 40ms,transform var(--t-mid) var(--ease) 40ms}
.cd:not(.js) .site-header{position:absolute}
.cd:not(.js) .site-header .menu-btn{display:none}
.cd .acc-item.open .acc-body>.acc-vis{transition-delay:100ms}
.cd .acc-body>p{max-width:31.5em;color:var(--on-surface-variant)}
@media (min-width:560px){
  .cd .acc-btn{--n:24px;--ng:16px;padding:20px 24px}
  .cd .acc-body{padding:0 24px 24px 64px}
}
.cd .acc-vis{margin-top:16px;padding:16px;border-radius:14px;background:var(--surface-tray);min-width:0}
.cd .acc-vis .tag{background:var(--surface-card)}
.cd .v-sd{width:40px;height:40px;border-radius:50%;background:linear-gradient(145deg, var(--surface-card) 10%, var(--tint) 95%);box-shadow:inset 0 0 0 1px rgba(18,87,227,.12);color:var(--primary);display:grid;place-items:center;flex:none}
.cd .v-sd .ico{width:18px;height:18px}
.cd .v-sd .ring{width:16px;height:16px;--rw:3px}
.cd .v-sd.v-halo{background:var(--primary);box-shadow:none}
.cd .v-src{display:grid;grid-template-columns:repeat(2,minmax(max-content,1fr));gap:10px 12px}
.cd .v-src>span{display:flex;align-items:center;gap:10px;min-width:0;font:500 13px/1.3 var(--ff-text);color:var(--on-surface);white-space:nowrap}
.cd .v-src .v-sd{width:32px;height:32px}
.cd .v-src .v-sd .ico{width:16px;height:16px}
@container (min-width:300px){
  .cd .v-src{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px 4px}
  .cd .v-src>span{flex-direction:column;gap:8px;text-align:center}
}
@container (min-width:576px){
  .cd .v-src{grid-template-columns:repeat(6,minmax(0,1fr))}
  .cd .v-src .v-sd{width:40px;height:40px}
  .cd .v-src .v-sd .ico{width:18px;height:18px}
}
.cd .v-steps{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
.cd .v-st{position:relative;display:grid;grid-template-columns:32px minmax(0,1fr) auto;align-items:center;column-gap:10px;row-gap:4px;min-width:0}
.cd .v-st .v-sd{width:32px;height:32px}
.cd .v-st .v-sd .ico{width:16px;height:16px}
.cd .v-stl{font:500 14px/1.3 var(--ff-text);color:var(--on-surface);white-space:nowrap}
.cd .v-st:not(:last-child)::before,.cd .v-st:not(:last-child)::after{content:"";position:absolute;left:15.5px;top:36px;bottom:-12px;width:1px;background:var(--hairline-strong)}
.cd .v-st:not(:last-child)::after{background:var(--primary);transform:scaleY(0);transform-origin:50% 0;transition:transform 0s linear var(--t-mid)}
.cd .acc-item.open .v-st:not(:last-child)::after{transform:none;transition:transform var(--t-slow) var(--ease) 160ms}
.cd .acc-item.open .v-st:nth-child(2)::after{transition-delay:480ms}
@container (min-width:420px){
  .cd .v-steps{grid-template-columns:repeat(3,minmax(0,1fr))}
  .cd .v-st{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
  .cd .v-st:not(:last-child)::before,.cd .v-st:not(:last-child)::after{left:calc(50% + 28px);right:calc(12px - 50%);top:15.5px;bottom:auto;width:auto;height:1px;transform-origin:0 50%}
  .cd .v-st:not(:last-child)::after{transform:scaleX(0)}
}
.cd .v-mh{display:flex;justify-content:space-between;align-items:baseline;gap:4px 12px;margin-bottom:12px}
.cd .v-mh .cap{white-space:nowrap}
.cd .v-rows{display:grid;gap:10px}
.cd .v-row{display:grid;grid-template-columns:14px minmax(0,1fr) auto;align-items:baseline;gap:6px 10px}
.cd .v-rk{font:500 13px/1 var(--ff-text);color:var(--on-surface-variant)}
.cd .v-rl{min-width:0;font:400 15px/1.4 var(--ff-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cd .v-rv{font:600 15px/1.4 var(--ff-text)}
.cd .v-bar{grid-column:2 / 4;height:4px;border-radius:4px;background:var(--surface-card);overflow:hidden}
.cd .v-bar i{display:block;height:100%;border-radius:4px;background:var(--primary);transform-origin:0 50%;transform:scaleX(0);transition:transform 0s linear var(--t-mid)}
.cd .acc-item.open .v-bar i{transform:scaleX(var(--w));transition:transform var(--t-slow) var(--ease) 160ms}
.cd .acc-item.open .v-row:nth-child(2) .v-bar i{transition-delay:220ms}
.cd .acc-item.open .v-row:nth-child(3) .v-bar i{transition-delay:280ms}
.cd .v-q{display:flex;align-items:center;gap:10px;margin-top:14px;padding:10px 12px;border-radius:10px;background:var(--surface-card);box-shadow:inset 0 0 0 1px var(--hairline)}
.cd .v-q .ini{width:28px;height:28px;font-size:11px}
.cd .v-qt{min-width:0;font:400 14px/1.45 var(--ff-text);color:var(--on-surface);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.cd .v-qt mark{padding:1px 2px;border-radius:3px;background:var(--tint);color:inherit;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.cd .v-draft{padding:12px 14px;border-radius:10px;background:var(--surface-card);box-shadow:inset 0 0 0 1px var(--hairline)}
.cd .v-rh{display:flex;align-items:center;gap:6px;font:500 13px/1.4 var(--ff-text);color:var(--primary)}
.cd .v-rh .ico{width:16px;height:16px}
.cd .v-rt{margin-top:4px;font:400 15px/1.5 var(--ff-text);color:var(--on-surface)}
.cd .v-caret{display:inline-block;width:1.5px;height:1.1em;margin-left:2px;vertical-align:-.2em;background:var(--primary)}
.cd .v-rf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;margin-top:12px}
.cd .v-note{display:inline-flex;align-items:center;gap:6px;font:400 13px/1.4 var(--ff-text);color:var(--on-surface-variant)}
.cd .v-note .ico{width:16px;height:16px;color:var(--primary)}
.cd .v-send{margin-left:auto;display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 4px 0 12px;border-radius:999px;background:var(--inverse-surface);color:var(--inverse-on-surface);font:500 13px/1 var(--ff-text);white-space:nowrap}
.cd .v-send .disc{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--surface-card);color:var(--on-surface)}
.cd .v-send .ico{width:14px;height:14px;stroke-width:1.75}
.cd .v-plans{display:grid;gap:12px}
.cd .v-pl{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;column-gap:12px}
.cd .v-pn{font:500 14px/1.3 var(--ff-text);color:var(--on-surface)}
.cd .v-pv{min-width:4.6em;font:500 13px/1.3 var(--ff-text);color:var(--on-surface-variant);text-align:right;white-space:nowrap}
.cd .v-meter{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}
.cd .v-meter i{position:relative;height:6px;border-radius:3px;background:var(--surface-card);overflow:hidden}
.cd .v-meter i.on::after{content:"";position:absolute;inset:0;background:var(--primary);transform:scaleX(0);transform-origin:0 50%;transition:transform 0s linear var(--t-mid)}
.cd .acc-item.open .v-meter i.on::after{transform:none;transition:transform var(--t-fast) var(--ease) calc(160ms + var(--i) * 40ms)}
.cd .v-meter i:nth-child(2){--i:1}.cd .v-meter i:nth-child(3){--i:2}.cd .v-meter i:nth-child(4){--i:3}.cd .v-meter i:nth-child(5){--i:4}
.cd .v-meter i:nth-child(6){--i:5}.cd .v-meter i:nth-child(7){--i:6}.cd .v-meter i:nth-child(8){--i:7}.cd .v-meter i:nth-child(9){--i:8}.cd .v-meter i:nth-child(10){--i:9}
.cd .v-meter i{--i:0}
@container (min-width:420px){.cd .v-pl{grid-template-columns:52px minmax(0,1fr) auto;column-gap:16px}.cd .v-meter{gap:6px}}
.cd .v-free{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 16px;padding:8px 16px 8px 8px}
.cd .v-chip{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px 0 6px;border-radius:999px;background:var(--surface-card);box-shadow:inset 0 0 0 1px var(--hairline);font:400 13px/1.3 var(--ff-text);color:var(--on-surface-variant);white-space:nowrap}
.cd .v-chip .v-ck{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--tint);color:var(--primary)}
.cd .v-chip .v-ck .ico{width:16px;height:16px;stroke-width:1.75}
.cd .v-chip b{font:600 14px/1.3 var(--ff-text);color:var(--on-surface)}
.cd .v-chip .v-pr{display:inline-flex;align-items:flex-start;font:600 16px/1 var(--ff-text);color:var(--on-surface)}
.cd .v-chip .v-pr .cur{font-size:.55em;line-height:1.2}
.cd .v-chip .v-sep{width:3px;height:3px;border-radius:50%;background:var(--outline)}
@container (max-width:279px){
  .cd .acc-vis{padding:12px}
  .cd .v-src{column-gap:8px}
  .cd .v-src>span{gap:8px}
  .cd .v-src .v-sd{width:28px;height:28px}
  .cd .v-st{grid-template-columns:32px minmax(0,1fr);align-items:start}
  .cd .v-stl{align-self:center}
  .cd .v-st .tag{grid-column:2;justify-self:start}
  .cd .v-free{padding:8px 12px 4px 8px}
  .cd .v-chip .v-per{display:none}
}
.cd .faq-more{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;column-gap:12px;margin-top:32px;text-align:center;color:var(--on-surface-variant)}
.cd .cta{position:relative;isolation:isolate;overflow:hidden;overflow:clip;text-align:center;border-radius:28px;background:linear-gradient(180deg, var(--sky-top), var(--sky));color:var(--on-sky);padding:clamp(48px, calc(5.333vw + 27.2px), 104px) clamp(32px, calc(4.571vw + 14.17px), 80px)}
.cd .cta .h{color:var(--on-sky)}
.cd .cta .intro{color:var(--on-sky-variant)}
.cd .cta .hb{position:relative;margin-bottom:40px}
.cd .cta .hb::before{content:"";position:absolute;z-index:-2;left:50%;top:50%;width:min(960px, 150%);height:420px;transform:translate(-50%,-50%);background:radial-gradient(closest-side, rgba(255,255,255,.08), rgba(255,255,255,0));pointer-events:none}
.cd .cta-actions{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:12px;max-width:400px;margin:0 auto}
@media (min-width:600px){.cd .cta-actions{flex-direction:row;justify-content:center;max-width:none}}
.cd .facts{position:relative;display:flex;flex-wrap:wrap;justify-content:center;gap:8px 24px;margin-top:40px}
.cd .facts li{display:flex;align-items:center;gap:8px;font:400 14px/1.4 var(--ff-text);color:var(--on-sky)}
.cd .facts .ico{width:18px;height:18px;color:var(--on-sky);stroke-width:1.75}
.cd .cta-grid{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;opacity:0;transition:opacity 1200ms ease-out;
  -webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.cd .cta-grid.is-on{opacity:1}
.cd .site-footer{padding-top:56px;color:var(--on-surface-variant)}
@media (min-width:768px){.cd .site-footer{padding-top:72px}}
@media (min-width:1024px){.cd .site-footer{padding-top:80px}}
.cd .f-top{display:grid;grid-template-columns:minmax(0,1fr);row-gap:32px}
.cd .f-mark{width:44px;height:44px;justify-content:center;gap:0;padding:0;margin-left:-10px;border-radius:50%}
.cd .f-brand .cap{margin-top:13px;max-width:36ch;text-wrap:balance}
.cd .f-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:16px;row-gap:24px;align-items:start}
.cd .f-cols .f-product{grid-row:span 2}
.cd .f-h{display:flex;align-items:center;min-height:44px;font:500 14px/1.3 var(--ff-text);color:var(--on-surface)}
.cd .f-link{display:flex;align-items:center;min-height:44px;width:max-content;max-width:100%;color:var(--on-surface-variant);text-decoration:none;border-radius:6px;transition:color var(--t-fast) var(--ease)}
.cd .f-link>span{line-height:20px;background:linear-gradient(currentColor,currentColor) no-repeat 100% 100% / 0 1px;transition:background-size var(--t-fast) var(--ease)}
.cd .f-link:hover{color:var(--on-surface)}
.cd .f-link:hover>span{background-position:0 100%;background-size:100% 1px}
.cd .f-link:active{color:var(--primary-pressed)}
.cd .f-bottom{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:48px;padding-top:24px;border-top:1px solid var(--hairline);text-align:center}
.cd .f-bottom .f-note{max-width:34ch;text-wrap:balance}
.cd .f-up{gap:6px;font-size:13px;margin:-5px 0 -13px}
.cd .f-up>span{line-height:18px}
.cd .f-up .ico{width:14px;height:14px;stroke-width:1.75;transition:transform var(--t-fast) var(--ease)}
.cd .f-up:hover .ico{transform:translateY(-2px)}
@media (min-width:768px){
  .cd .f-cols{grid-template-columns:repeat(3,minmax(0,1fr));column-gap:20px}
  .cd .f-cols .f-product{grid-row:auto}
  .cd .f-bottom{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:24px;text-align:left}
  .cd .f-bottom .f-note{max-width:none}
  .cd .f-up{justify-self:end;margin:-13px 0}
}
@media (min-width:1024px){
  .cd .f-top{grid-template-columns:repeat(12,minmax(0,1fr));column-gap:24px}
  .cd .f-brand{grid-column:1 / 5}
  .cd .f-cols{grid-column:7 / 13;column-gap:24px}
}
.cd .f-sky{--fw:clamp(56px, 24vw, 330px);font-size:var(--fw);height:.62em;margin-top:48px;overflow:hidden;pointer-events:none;-webkit-user-select:none;user-select:none}
@media (min-width:768px){.cd .f-sky{--fw:clamp(56px, 22vw, 330px);margin-top:64px}}
.cd .f-word{--sky-y:-1.25em;--sky-h:2.2em;display:block;padding-right:.095em;text-align:center;white-space:nowrap;font-family:var(--ff-head);font-weight:500;line-height:.75;letter-spacing:-.05em;color:var(--sky)}
@supports ((-webkit-background-clip:text) or (background-clip:text)){
  .cd .f-word{color:transparent;-webkit-text-fill-color:transparent;
    background:
      linear-gradient(180deg, var(--scrim-sky) 0, rgba(21,82,200,.52) .28em, rgba(21,82,200,0) .46em) 0 0 / 100% 100% no-repeat,
      url(https://cdn.foldline.co/assets/clearday/sky-wide.webp) 50% var(--sky-y) / auto var(--sky-h) no-repeat,
      linear-gradient(180deg, var(--sky-top) .02em, var(--sky) .38em, var(--sky-low) .62em) 0 0 / 100% 100% no-repeat;
    -webkit-background-clip:text;background-clip:text;
    animation:cd-f-drift 56s ease-in-out -14s infinite both paused}
  .cd .f-word.is-live{animation-play-state:running}
  @media (min-width:768px){
    .cd .f-word{--sky-y:-1.25em;--sky-h:2.2em;
      background-image:
        linear-gradient(180deg, var(--scrim-sky) 0, rgba(21,82,200,.52) .28em, rgba(21,82,200,0) .46em),
        url(https://cdn.foldline.co/assets/clearday/sky-wide.webp),
        linear-gradient(180deg, var(--sky-top) .02em, var(--sky) .38em, var(--sky-low) .62em)}
  }
}
@keyframes cd-f-drift{
  0%,100%{background-position:0 0, calc(50% - .06em) var(--sky-y), 0 0}
  50%{background-position:0 0, calc(50% + .06em) var(--sky-y), 0 0}
}
@media (prefers-reduced-motion:reduce){.cd .f-word{animation:none}}
.cd .sheet{position:fixed;inset:0;z-index:50}
.cd .sheet[hidden]{display:none}
.cd .sheet-scrim{position:absolute;inset:0;background:var(--scrim);opacity:0;transition:opacity var(--t-mid) var(--ease)}
.cd .sheet-panel{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--surface);padding:var(--inset) calc(var(--inset) + 12px) calc(var(--inset) + 16px);opacity:0;transform:translateY(-8px);transition:opacity var(--t-mid) var(--ease),transform var(--t-mid) var(--ease);overflow-y:auto}
@media (min-width:768px){.cd .sheet-panel{padding-inline:calc(var(--inset) + 32px)}}
.cd .sheet.open .sheet-scrim{opacity:1}
.cd .sheet.open .sheet-panel{opacity:1;transform:none}
.cd .sheet-head{display:flex;align-items:center;justify-content:space-between;height:var(--hdr);flex:none}
.cd .sheet-head .brand{color:var(--on-surface)}
.cd .sheet-nav{margin-top:16px}
.cd .sheet-nav li{border-bottom:1px solid var(--hairline)}
.cd .sheet-nav li:first-child{border-top:1px solid var(--hairline)}
.cd .sheet-nav a{display:flex;align-items:center;min-height:56px;padding:0 12px;margin:0 -12px;border-radius:10px;font-family:var(--ff-head);font-weight:500;font-size:var(--fs-title);line-height:1.25;letter-spacing:-.02em;color:var(--on-surface);text-decoration:none;transition:background-color var(--t-fast) var(--ease)}
.cd .sheet-nav a:hover,.cd .sheet-nav a:active{background:var(--surface-tray)}
.cd .sheet-foot{margin-top:auto;padding-top:32px}
.cd .sheet-foot .btn{width:100%}
.cd .sheet .menu-btn:focus-visible{outline-color:var(--primary)}
@media (prefers-reduced-motion:reduce){
  .cd .rise,.cd .ghost.rise{animation:none}
  .cd,.cd *,.cd *::before,.cd *::after{transition-duration:0s!important;transition-delay:0s!important}
  .cd #sample .stk>span,.cd #sample .stk>span.on{transition:opacity var(--t-fast) linear!important}
  .cd #sample .rp-done{animation:none!important}
  .cd .sheet-scrim,.cd .sheet-panel{transition:opacity var(--t-fast) linear!important}
  .cd .sheet-panel{transform:none}
}
@media (forced-colors:active){.cd [role=tab][aria-selected=true],.cd [role=radio][aria-checked=true]{outline:2px solid CanvasText;outline-offset:-4px}}
```

What the page is, top to bottom, at 1440×900:
- **Header** `.site-header`: fixed, 80px tall, see-through on the sky: the brand (ring mark and "Clearday", white) on the left, the navigation group in the middle (a 52px glass pill: white at 12%, 12px blur, a 1px white edge at 22%, five 44px links), the white "Start Free" on the right. Once the page scrolls it becomes a floating pill 14px from the top, `min(1120px, 100% − 48px)` wide and 64px tall, white at 76% with a 20px blur, with ink links, a blue ring and a blue "Start Free".
- **Hero** `.sky`: full bleed, `clamp(640px, 100svh, 900px)` plus `--arc` tall. Its bottom edge is one arc (an elliptical mask centred on the top edge, horizontal radius `--arc-x`, vertical radius the full height): the sides end about where the first screen ends and the middle dips 96px lower. Back to front: the gradient, the photograph (`.sky-photo`, its own layer, 32px wider on each side, covering the panel from the bottom centre), the scrim (`--scrim-sky` at the top, 52% at 46% of the height, none from 72%), the grid canvas (`.kgrid`, faded out between 38% and 70% of the height), and from 768px two soft light rays in each outer third. Centred, 48px under the header: the pill, the two-line `<h1>` (60px, at most 880px wide, a white ring glyph ending its first line), the intro, and the buttons "Start Free" (ink) and "See a Sample" (white). 48px lower, the stage (`.stage`, hidden from assistive technology), `min(1264px, 100% − 128px)` wide: three 400px stacks 32px apart, read as input, answer and output; each side stack, 64px lower, is a 72px chip card over a taller card. Each card is a white face (radius 20px) in a glass rim (8px, radius 28px, 16px blur, the float shadow). A 1100×400px white halo lies behind their tops; the arc cuts them.
- **How It Works** `#how`: `figure#flow` on a patch of blueprint grid (160px hairline squares): three 248×60px source pills on each side, each with a port (an 8px white dot ringed in blue) on its inner edge, and the 128px ring node in the middle (a conic ring from `--tint` to `--primary` around a white disc). The script draws the curves. 72px below, three steps in three columns.
- **Sample Week** `#sample`: the week switch (a tablist in a 52px track at most 456px wide, with a sliding white indicator), then 24px below the tab panel: the Monday email in a tray card with a tint wash over the lower 45% of its face. Under its head sit two equal wells, "Top complaints" (fixed ranks; per row the topic, a change chip, the count and a 6px bar) and "Most complained about" (the product, its count, a change chip and a six-week trend line in a 100×100 SVG stretched to the well), then two quote cards with the complaint phrase highlighted and an ink "Send Reply" button. The markup holds the week of 16 Nov; the script holds all three weeks.
- **Features** `#features`: six tray cards with the wash, 24px apart on 12 columns: a 7-column card beside two stacked 5-column cards of the same total height, then three 4-column cards whose vignettes start on one line (a two-row subgrid). Each vignette (`.vg`, hidden from assistive technology) is a white panel (radius 14px, 20px padding) anchored to the bottom of its card, showing the product at work. The "Send Reply" in the last one is a picture, not a button.
- **Pricing** `#pricing`: "How many stores do you run?" as a radio group in the same segmented look (2–3 chosen), then 32px below three plans on one subgrid, so every part lines up across them. Pro, in the middle, is featured: the blue gradient, white text, a faint 40px white grid fading downward, 12px taller above and below. A missing feature is a 14px dash with its row in the quiet colour. The "Best fit" marker (`.fit`, placed by the script) is a 2px ring 6px inside the chosen face (blue, white on Pro) with its tag centred on the top edge.
- **FAQ** `#faq`: one tray at most 800px wide with six numbered questions (an `<h3>` holding a `<button>`, at least 64px tall), the first open. Each answer (indented 64px) ends in a small visual in a `--surface-tray` well.
- **Closing card** `#cta`: container wide, radius 28px, the blue gradient, padding 104px by 80px here, with its own grid canvas and an 8% white glow behind the heading.
- **Footer** `.site-footer`: 80px below, on 12 columns: the ring mark alone (a 44px link to the top) and the tagline over columns 1 to 4, three link columns over 7 to 12; 48px lower, under a hairline, the copyright, the sample-data note and "Back to Top". Last, 64px lower, "Clearday" at `clamp(56px, 22vw, 330px)`, its letters filled with the wide sky under the scrim through `background-clip: text`. If the photograph fails to load the letters show the gradient; a browser without `background-clip: text` shows them in solid `--sky`. Its box is .62em tall, so the page's bottom edge cuts the lowest 15% of the letters.
- **Landmarks:** `<header>`, `<main id="main">` with the hero and the six sections, `<footer>`. A section reached by a link lands just under the floating header (`scroll-margin-top` is `--hdr` plus 16px).
- **Phone menu** `#menu`: under 1024px; see Responsive.

All text on the page is in the markup or in the script's sample data; keep every word, figure and address as written.

## Motion
Copy this script verbatim as the page's only script:

```js
(() => {
'use strict';
const cdRoot = document.querySelector('.cd');
if (!cdRoot || cdRoot.classList.contains('js')) return;
cdRoot.classList.add('js');
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const dropPhoto = img => { img.hidden = true; };
  document.addEventListener('error', e => { if (e.target.classList && e.target.classList.contains('ph') && cdRoot.contains(e.target)) dropPhoto(e.target); }, true);
  cdRoot.querySelectorAll('img.ph').forEach(img => { if (img.complete && !img.naturalWidth) dropPhoto(img); });
  const photo = (src, px, prod) => {
    const img = new Image(px, px);
    img.className = prod ? 'ph prod' : 'ph';
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = src;
    return img;
  };
  const warm = src => { if (src) new Image().src = src; };
  const openBtn = cdRoot.querySelector('.site-header .menu-btn');
  const sheet = cdRoot.querySelector('#menu');
  const closeBtn = sheet.querySelector('.sheet-close');
  let closeTimer, prevOverflow = '';
  const outside = [...cdRoot.children].filter(el => el !== sheet);
  const focusables = () => [...sheet.querySelectorAll('a[href], button:not([disabled])')];
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); return; }
    if (e.key !== 'Tab') return;
    const f = focusables(), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function openMenu() {
    clearTimeout(closeTimer);
    sheet.hidden = false;
    prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    outside.forEach(el => { el.inert = true; });
    openBtn.setAttribute('aria-expanded', 'true');
    void sheet.offsetWidth;
    sheet.classList.add('open');
    closeBtn.focus();
    document.addEventListener('keydown', onKey);
  }
  function closeMenu(returnFocus) {
    sheet.classList.remove('open');
    document.documentElement.style.overflow = prevOverflow;
    outside.forEach(el => { el.inert = false; });
    openBtn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', onKey);
    closeTimer = setTimeout(() => { sheet.hidden = true; }, reduce.matches ? 160 : 320);
    if (returnFocus) openBtn.focus();
  }
  openBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', () => closeMenu(true));
  sheet.querySelector('.sheet-scrim').addEventListener('click', () => closeMenu(true));
  sheet.querySelectorAll('.sheet-nav a, .sheet-foot a, .sheet-head .brand').forEach(a => a.addEventListener('click', () => closeMenu(false)));
  matchMedia('(min-width: 1024px)').addEventListener('change', e => { if (e.matches && !sheet.hidden) closeMenu(false); });
  (() => {
  const wkSec = cdRoot.querySelector('#sample');
  const seg = wkSec.querySelector('.seg');
  const tabs = [...seg.querySelectorAll('[role="tab"]')];
  const panel = cdRoot.querySelector('#week-panel');
  const liveMsg = cdRoot.querySelector('#wk-live');
  const motion = !reduce.matches;
  const TOPIC = { ld: 'Late delivery', ll: 'Lid leaks', wc: 'Wrong colour sent', hc: 'Hard to clean', sl: 'Strap came loose', mp: 'Missing parts', zs: 'Zip sticks' };
  const COUNT = [
    { ld: 30, ll: 21, wc: 0, hc: 12, sl: 4, mp: 3, zs: 1 },
    { ld: 42, ll: 27, wc: 15, hc: 9, sl: 6, mp: 0, zs: 1 },
    { ll: 38, ld: 24, sl: 12, mp: 11, hc: 7, wc: 4, zs: 3 },
    { sl: 33, ll: 19, ld: 14, zs: 8, mp: 6, hc: 5, wc: 2 }
  ];
  const WEEKS = [
    { wk: '2 Nov', date: 'Monday 9 Nov, 08:00', read: 386, subj: 'Late delivery complaints up 12 this week',
      p: { i: 'TB', ph: 'https://cdn.foldline.co/assets/clearday/foto/produk-trail-bottle.webp', n: 'Trail Bottle 750 ml', t: 'Top issue: lid leaks', c: 39, d: 9, from: '28 Sep', trend: [14, 12, 16, 19, 30, 39] },
      q: [
        { i: 'DK', ph: 'https://cdn.foldline.co/assets/clearday/foto/orang-dana.webp', n: 'Dana K.', s: 'Marketplace review', p: 'Reply posted to Marketplace',
          t: ['“Ordered on the 24th and it ', 'still hasn’t shipped', '. No tracking update since then.”'],
          r: 'Sorry for the wait, Dana. I’ve asked the carrier to trace your parcel and will email you what they find today.' },
        { i: 'PS', ph: 'https://cdn.foldline.co/assets/clearday/foto/orang-paula.webp', n: 'Paula S.', s: 'Online store review', p: 'Reply posted to Online store',
          t: ['“', 'The lid leaks', ' when the bottle lies flat in my bag. My notebook got soaked.”'],
          r: 'Thanks for telling us, Paula. A new lid with the updated seal is on its way to you, free of charge.' }
      ] },
    { wk: '9 Nov', date: 'Monday 16 Nov, 08:00', read: 412, subj: 'Lid leak complaints up 11 this week',
      p: { i: 'TB', ph: 'https://cdn.foldline.co/assets/clearday/foto/produk-trail-bottle.webp', n: 'Trail Bottle 750 ml', t: 'Top issue: lid leaks', c: 52, d: 13, from: '5 Oct', trend: [12, 16, 19, 30, 39, 52] },
      q: [
        { i: 'ML', ph: 'https://cdn.foldline.co/assets/clearday/foto/orang-marco.webp', n: 'Marco L.', s: 'Online store review', p: 'Reply posted to Online store',
          t: ['“Third bottle this year and ', 'the lid still drips', '. Coffee all over my desk again.”'],
          r: 'That’s not good enough, Marco. We’ve changed the seal in the new lid, and one is on its way to you, free.' },
        { i: 'HW', ph: 'https://cdn.foldline.co/assets/clearday/foto/orang-hana.webp', n: 'Hana W.', s: 'Support inbox', p: 'Reply sent from Support inbox',
          t: ['“The box arrived ', 'without the spare straw', ', and the cleaning brush was missing too.”'],
          r: 'Sorry about that, Hana. The straw and the brush go in the post today. No need to send anything back.' }
      ] },
    { wk: '16 Nov', date: 'Monday 23 Nov, 08:00', read: 447, subj: 'Strap complaints up 21 this week',
      p: { i: 'DP', ph: 'https://cdn.foldline.co/assets/clearday/foto/produk-day-pack.webp', n: 'Day Pack 18 L', t: 'Top issue: strap came loose', c: 41, d: 27, from: '12 Oct', trend: [7, 9, 8, 10, 14, 41] },
      q: [
        { i: 'LB', ph: 'https://cdn.foldline.co/assets/clearday/foto/orang-leo.webp', n: 'Leo B.', s: 'Marketplace review', p: 'Reply posted to Marketplace',
          t: ['“The shoulder ', 'strap came loose', ' after a week of light use on my daily commute.”'],
          r: 'Sorry, Leo. That strap should last for years. A replacement ships today, no need to send the old one back.' },
        { i: 'AR', ph: 'https://cdn.foldline.co/assets/clearday/foto/orang-ana.webp', n: 'Ana R.', s: 'Online store review', p: 'Reply posted to Online store',
          t: ['“', 'The zip sticks', ' every single time I open the top pocket. I have to tug it twice.”'],
          r: 'Thanks, Ana. A little wax on the zip teeth usually frees it. If not, write to us and we’ll swap the pack.' }
      ] }
  ];
  const ROW_MAX = 42, TREND_MAX = 58, AUTO_MS = 6000;
  let cur = motion ? 0 : WEEKS.length - 1;   // autoplay runs oldest to newest, so it starts on the oldest week
  const easeOut = ((x1, y1, x2, y2) => {
    const a = (p1, p2) => 1 - 3 * p2 + 3 * p1, b = (p1, p2) => 3 * p2 - 6 * p1, c = p1 => 3 * p1;
    const at = (t, p1, p2) => ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t;
    const slope = (t, p1, p2) => 3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1);
    return x => {
      if (x <= 0) return 0; if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) { const s = slope(t, x1, x2); if (Math.abs(s) < 1e-6) break; t -= (at(t, x1, x2) - x) / s; }
      return at(Math.min(1, Math.max(0, t)), y1, y2);
    };
  })(.22, 1, .36, 1);
  const val = (w, k) => {
    switch (k) {
      case 'date': return w.date;
      case 'subj': return w.subj;
      case 'wk': case 'ax1': return w.wk;
      case 'ax0': return w.p.from;
      case 'pi': return w.p.i;
      case 'pn': return w.p.n;
      case 'pt': return w.p.t;
      case 'pd': return `Up ${w.p.d} on last week`;
      case 'ptx': return `Complaints per week for the last six weeks: ${w.p.trend.slice(0, -1).join(', ')} and ${w.p.trend[w.p.trend.length - 1]}.`;
    }
    const m = /^q(\d)([insrp])$/.exec(k);
    return !m ? '' : m[2] === 'p' ? w.q[+m[1]].p + ' · just now' : w.q[+m[1]][m[2]];
  };
  const photoSlot = (w, k) => {
    if (k === 'pi') return w.p.ph && photo(w.p.ph, 44, true);
    const m = /^q(\d)i$/.exec(k);
    return m && w.q[+m[1]].ph && photo(w.q[+m[1]].ph, 32, false);
  };
  const slots = [...panel.querySelectorAll('[data-k]')];
  slots.forEach(el => {
    const k = el.dataset.k;
    el.textContent = '';
    el.classList.add('stk');
    WEEKS.forEach((w, i) => {
      const s = document.createElement('span');
      const qt = /^q(\d)t$/.exec(k);
      if (qt) { const [a, b, c] = w.q[+qt[1]].t, m = document.createElement('mark'); m.textContent = b; if (a === '“') m.className = 'lead'; s.append(a, m, c); }
      else { s.textContent = val(w, k); const img = photoSlot(w, k); if (img) s.appendChild(img); }
      if (i === cur) s.className = 'on'; else s.setAttribute('aria-hidden', 'true');
      el.appendChild(s);
    });
  });
  function roll(el, v, animate) {
    const kids = [...el.children], old = kids[kids.length - 1];
    kids.slice(0, -1).forEach(k => k.remove());
    const prev = Number(old.textContent);
    if (prev === v) return;
    const s = document.createElement('span');
    s.textContent = v;
    if (!animate) { old.replaceWith(s); return; }
    el.appendChild(s);
    const dir = v > prev ? 1 : -1;
    old.setAttribute('aria-hidden', 'true');
    old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-dir * .45}em)` }], { duration: 200, easing: EASE, fill: 'forwards' }).onfinish = () => old.remove();
    s.animate([{ opacity: 0, transform: `translateY(${dir * .45}em)` }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 60, easing: EASE, fill: 'backwards' });
  }
  const rollRead = panel.querySelector('[data-n="read"]');
  const rollFig = panel.querySelector('[data-n="pc"]');
  const ol = panel.querySelector('.cmp-ol');
  const rows = new Map();
  const top4 = wi => { const c = COUNT[wi + 1]; return Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 4); };
  function makeRow(k) {
    const li = document.createElement('li');
    li.className = 'cr';
    li.dataset.t = k;
    li.innerHTML = '<span class="cr-l"></span><span class="sr">: </span><span class="cr-v roll num"><span></span></span><span class="sr"> mentions, </span><span class="cr-d"><svg class="ico" aria-hidden="true"><use href="#i-up"/></svg><span class="cr-dt"></span><span class="sr cr-ds"></span></span><span class="cr-bar" aria-hidden="true"><i></i></span>';
    li.querySelector('.cr-l').textContent = TOPIC[k];
    return li;
  }
  function fillRow(li, wi, animate, fresh) {
    const k = li.dataset.t, c = COUNT[wi + 1][k], p = COUNT[wi][k];
    const v = li.querySelector('.cr-v'), d = li.querySelector('.cr-d'), dt = d.querySelector('.cr-dt'), bar = li.querySelector('.cr-bar i');
    if (fresh) v.firstElementChild.textContent = c; else roll(v, c, animate);
    const txt = p ? String(Math.abs(c - p)) : 'new';
    if (!fresh && animate && dt.textContent !== txt) dt.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: 80, easing: EASE, fill: 'backwards' });
    d.className = 'cr-d ' + (!p ? 'new' : c >= p ? 'up' : 'down');
    dt.textContent = txt;
    d.querySelector('.cr-ds').textContent = !p ? ' this week' : c >= p ? ' more than the week before' : ' fewer than the week before';
    const sx = `scaleX(${(c / ROW_MAX).toFixed(3)})`;
    bar.style.transform = sx;
    if (fresh && animate) bar.animate([{ transform: 'scaleX(0)' }, { transform: sx }], { duration: 640, delay: 120, easing: EASE, fill: 'backwards' });
  }
  function renderRows(wi, animate) {
    ol.querySelectorAll('.cr.out').forEach(li => li.remove());
    const keys = top4(wi), live = [...ol.children], first = new Map();
    let base = 0;
    if (animate) {   // First: where every row is now, mid-move included
      base = ol.getBoundingClientRect().top;
      live.forEach(li => first.set(li, li.getBoundingClientRect().top));
    }
    live.forEach(li => li.getAnimations().forEach(a => a.cancel()));
    live.forEach(li => {   // rows that drop out of the top four fade where they stood
      if (keys.includes(li.dataset.t)) return;
      rows.delete(li.dataset.t);
      if (!animate) { li.remove(); return; }
      li.classList.add('out');
      li.setAttribute('aria-hidden', 'true');
      li.style.top = (first.get(li) - base) + 'px';
      li.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(6px)' }], { duration: 240, easing: EASE, fill: 'forwards' }).onfinish = () => li.remove();
    });
    keys.forEach(k => {   // the new order; new rows fade in at their rank
      let li = rows.get(k), fresh = false;
      if (!li) { li = makeRow(k); rows.set(k, li); fresh = true; }
      ol.appendChild(li);
      fillRow(li, wi, animate, fresh);
      if (fresh && animate) li.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 160, easing: EASE, fill: 'backwards' });
    });
    if (!animate) return;
    keys.forEach(k => {   // Last, Invert, Play
      const li = rows.get(k);
      if (!first.has(li)) return;
      const dy = first.get(li) - li.getBoundingClientRect().top;
      if (Math.abs(dy) > .5) li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 480, easing: EASE });
    });
  }
  const pLine = panel.querySelector('.pp-line'), pArea = panel.querySelector('.pp-area');
  const pPts = [...panel.querySelectorAll('.pp-pt, .pp-dot')];
  pPts.forEach((pt, i) => { pt.style.left = (i / (pPts.length - 1) * 100).toFixed(2) + '%'; });
  const yOf = v => 100 - v / TREND_MAX * 100;
  function curve(vals) {
    const n = vals.length, x = vals.map((_, i) => i / (n - 1) * 100), y = vals.map(yOf), m = [], t = [];
    for (let i = 0; i < n - 1; i++) m[i] = (y[i + 1] - y[i]) / (x[i + 1] - x[i]);
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (m[i] === 0) { t[i] = t[i + 1] = 0; continue; }
      const a = t[i] / m[i], b = t[i + 1] / m[i], h = a * a + b * b;
      if (h > 9) { const s = 3 / Math.sqrt(h); t[i] = s * a * m[i]; t[i + 1] = s * b * m[i]; }
    }
    const f = v => +v.toFixed(2);
    let d = `M0,${f(y[0])}`;
    for (let i = 0; i < n - 1; i++) {
      const h = (x[i + 1] - x[i]) / 3;
      d += `C${f(x[i] + h)},${f(y[i] + h * t[i])} ${f(x[i + 1] - h)},${f(y[i + 1] - h * t[i + 1])} ${f(x[i + 1])},${f(y[i + 1])}`;
    }
    return d;
  }
  function drawTrend(vals) {
    const d = curve(vals);
    pLine.setAttribute('d', d);
    pArea.setAttribute('d', d + 'L100,100L0,100Z');
    pPts.forEach((pt, i) => { pt.style.top = yOf(vals[i]).toFixed(2) + '%'; });
  }
  let shown = WEEKS[cur].p.trend.slice(), trendRaf = 0;
  function tweenTrend(to, ms) {
    cancelAnimationFrame(trendRaf);
    if (!ms) { shown = to.slice(); drawTrend(shown); return; }
    const from = shown.slice();
    let t0 = 0;
    const step = now => {
      if (!t0) t0 = now;
      const k = easeOut(Math.min(1, (now - t0) / ms));
      shown = from.map((v, i) => v + (to[i] - v) * k);
      drawTrend(shown);
      if (k < 1) trendRaf = requestAnimationFrame(step);
    };
    trendRaf = requestAnimationFrame(step);
  }
  let sayTimer;
  function say(t) { clearTimeout(sayTimer); liveMsg.textContent = ''; sayTimer = setTimeout(() => { liveMsg.textContent = t; }, 80); }
  const cards = [...panel.querySelectorAll('.sq')];
  cards.forEach((card, qi) => {
    const btn = card.querySelector('.rp-btn');
    btn.addEventListener('click', () => {
      if (card.classList.contains('sent')) return;
      stopAuto();
      const w0 = btn.offsetWidth;
      card.classList.add('sent');
      btn.querySelector('.rp-bl').textContent = 'Sent';
      btn.setAttribute('aria-disabled', 'true');
      if (motion) btn.animate([{ width: w0 + 'px' }, { width: btn.offsetWidth + 'px' }], { duration: 320, easing: EASE });
      say(`${WEEKS[cur].q[qi].p}. This is a sample, so nothing was sent.`);
    });
  });
  function resetSent() {
    cards.forEach(card => {
      if (!card.classList.contains('sent')) return;
      card.classList.remove('sent');
      const btn = card.querySelector('.rp-btn');
      btn.querySelector('.rp-bl').textContent = 'Send Reply';
      btn.removeAttribute('aria-disabled');
    });
  }
  let entering = false;
  function apply(animate) {
    const w = WEEKS[cur];
    tabs.forEach((t, j) => { const on = j === cur; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    panel.setAttribute('aria-labelledby', tabs[cur].id);
    seg.style.setProperty('--i', cur);
    slots.forEach(el => [...el.children].forEach((s, j) => {
      const on = j === cur;
      s.classList.toggle('on', on);
      if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
    }));
    roll(rollRead, w.read, animate);
    roll(rollFig, w.p.c, animate);
    renderRows(cur, animate);
    if (!entering) tweenTrend(w.p.trend, animate ? 560 : 0);
    resetSent();
  }
  function select(i, user, focus) {
    if (user) stopAuto();
    if (i !== cur) {
      cur = i;
      apply(motion);
      if (user) say(`Week of ${WEEKS[i].wk}: ${WEEKS[i].subj}.`);
      if (autoOn) arm();
    }
    if (focus) tabs[i].focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i, true, false));
    t.addEventListener('keydown', e => {
      let n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); select(n, true, true); }
    });
  });
  let autoOn = motion && 'IntersectionObserver' in window;
  let segInView = false, hovering = false, reading = false, prog = null;
  const canRun = () => autoOn && segInView && !document.hidden && !hovering && !reading;
  function arm() {
    if (prog) { const old = prog; setTimeout(() => old.cancel(), 400); }   // the old line stays full while it fades
    prog = tabs[cur].querySelector('.seg-p i').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: AUTO_MS, fill: 'forwards' });
    prog.onfinish = () => { if (autoOn) select((cur + 1) % WEEKS.length, false, false); };
    if (!canRun()) prog.pause();
  }
  function syncAuto() {
    if (!autoOn) return;
    if (!prog) { if (canRun()) { wkSec.classList.add('is-auto'); arm(); } return; }
    if (canRun()) prog.play(); else prog.pause();
  }
  function stopAuto() {
    if (!autoOn) return;
    autoOn = false;
    wkSec.classList.remove('is-auto');
    if (prog) { const p = prog; prog = null; p.pause(); setTimeout(() => p.cancel(), 400); }
  }
  if (autoOn) {
    new IntersectionObserver(es => { segInView = es[es.length - 1].isIntersecting; syncAuto(); }, { rootMargin: '-96px 0px -25% 0px' }).observe(seg);
    document.addEventListener('visibilitychange', syncAuto);
    panel.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovering = true; syncAuto(); } });
    panel.addEventListener('pointerleave', () => { if (hovering) { hovering = false; syncAuto(); } });
    panel.addEventListener('focusin', () => { reading = true; syncAuto(); });
    panel.addEventListener('focusout', e => { if (!panel.contains(e.relatedTarget)) { reading = false; syncAuto(); } });
    const touched = e => { if (e.type === 'pointerenter' && e.pointerType === 'touch') return; stopAuto(); };
    ['pointerenter', 'pointerdown', 'keydown', 'focusin'].forEach(t => seg.addEventListener(t, touched));
  }
  if ('IntersectionObserver' in window) {
    const pre = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      pre.disconnect();
      WEEKS.forEach(w => { warm(w.p.ph); w.q.forEach(q => warm(q.ph)); });
    }, { rootMargin: '400px 0px' });
    pre.observe(panel);
  }
  seg.classList.add('still');
  ol.textContent = '';
  apply(false);
  requestAnimationFrame(() => requestAnimationFrame(() => seg.classList.remove('still')));
  if (motion && 'IntersectionObserver' in window) {
    entering = true;
    wkSec.classList.add('sw-pre');
    shown = shown.map(() => 0);
    drawTrend(shown);
    const enter = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      enter.disconnect();
      entering = false;
      wkSec.classList.remove('sw-pre');
      tweenTrend(WEEKS[cur].p.trend, 900);
    }, { rootMargin: '0px 0px -20% 0px' });
    enter.observe(panel);
  }
  })();
  (() => {
  const sec = cdRoot.querySelector('#features');
  if (!sec || reduce.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const cards = [...sec.querySelectorAll('.bn')];
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const $ = (el, s) => el.querySelector(s), $$ = (el, s) => [...el.querySelectorAll(s)];
  const run = (el, kf, o) => el.animate(kf, Object.assign({ easing: EASE, fill: 'backwards' }, o));
  const RISE = [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }];
  const GROW_Y = [{ transform: 'scaleY(0)' }, { transform: 'none' }];
  const timeAt = p => { const s = 1 - Math.cbrt(1 - p), u = 1 - s; return 3 * u * u * s * .22 + 3 * u * s * s * .36 + s * s * s; };
  const swapText = (el, text) => {
    const out = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: EASE, fill: 'forwards' });
    out.onfinish = () => { el.textContent = text; out.cancel(); run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); };
  };
  const roll = (cell, v) => {
    const old = cell.lastElementChild, nu = document.createElement('span');
    nu.textContent = v;
    cell.append(nu);
    old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-.45em)' }], { duration: 200, easing: EASE, fill: 'forwards' }).onfinish = () => old.remove();
    run(nu, [{ opacity: 0, transform: 'translateY(.45em)' }, { opacity: 1, transform: 'none' }], { duration: 360 });
  };
  const PLAY = {
    alert(c) {
      const bars = $$(c, '.al-chart i');
      [0, 1, 2, 3, 5, 6].forEach((k, j) => run(bars[k], GROW_Y, { duration: 640, delay: j * 60 }));
      run(bars[4], GROW_Y, { duration: 760, delay: 420 });
      run($(c, '.al-usual'), [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 800, delay: 100 });
      run($(c, '.al-usual span'), [{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: 700 });
      run($(c, '.al-chip'), RISE, { duration: 640, delay: 900 });
      run($(c, '.al-toast'), RISE, { duration: 640, delay: 1000 });
      run($(c, '.al-bell'), [{ transform: 'rotate(0)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0)' }], { duration: 900, delay: 1200 });
      run($(c, '.al-rip'), [
        { boxShadow: '0 0 0 0 rgba(220,235,253,1)', easing: EASE },
        { boxShadow: '0 0 0 14px rgba(220,235,253,0)', offset: .6 },
        { boxShadow: '0 0 0 0 rgba(220,235,253,0)', offset: .62, easing: EASE },
        { boxShadow: '0 0 0 4px rgba(220,235,253,1)' }
      ], { duration: 1300, delay: 1150, easing: 'linear' });
      run($(c, '.al-seen'), RISE, { duration: 640, delay: 1700 });
      return 2400;
    },
    read(c) {
      const D = 2400, fills = $$(c, '.rd-bars b');
      fills.forEach((b, k) => run(b, GROW_Y, { duration: 400, delay: timeAt((k + .5) / fills.length) * D }));
      run($(c, '.rd-line'), [{ transform: 'translateX(0)', opacity: 0 }, { opacity: 1, offset: .04 }, { opacity: 1, offset: .985 }, { transform: 'translateX(100%)', opacity: 0 }], { duration: D });
      run($(c, '.rd-prog'), [{ strokeDashoffset: '100' }, { strokeDashoffset: '0' }], { duration: D });
      run($(c, '.rd-ok'), [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: D * .62 });
      return D + 200;
    },
    quotes(c) {
      $$(c, '.qt mark').forEach((m, k) => run(m, [{ backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%' }], { duration: 640, delay: 200 + k * 450 }));
      $$(c, '.qt-tag').forEach((t, k) => run(t, [{ opacity: 0, transform: 'translateX(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 600 + k * 450 }));
      return 2000;
    },
    group: null
  };
  const GP = { from: { dp: 21, tb: 20, hp: 9 }, rank0: { dp: 0, tb: 1, hp: 2 }, rank1: { tb: 0, dp: 1, hp: 2 }, drops: ['tb', 'hp', 'tb'], max: 24 };
  const groupFx = c => {
    const list = $(c, '.gp-list'), rows = {}, n = {};
    $$(list, 'li').forEach(li => { rows[li.dataset.p] = { li, cell: $(li, '.gp-n'), bar: $(li, '.gp-bar i'), dot: $(li, '.gp-dot') }; });
    let timers = [];
    const reset = () => {
      list.classList.add('rs');
      Object.keys(rows).forEach(k => {
        const r = rows[k];
        n[k] = GP.from[k];
        r.li.style.setProperty('--r', GP.rank0[k]);
        r.bar.style.setProperty('--s', n[k] / GP.max);
        const s = document.createElement('span'); s.textContent = n[k]; r.cell.replaceChildren(s);
      });
      requestAnimationFrame(() => requestAnimationFrame(() => list.classList.remove('rs')));
    };
    const drop = k => {
      const r = rows[k], to = `translateX(${(n[k] / GP.max) * 100}%)`;
      r.dot.animate([{ transform: 'translateX(0)', opacity: 0, easing: EASE }, { transform: to, opacity: 1, offset: .7 }, { transform: to, opacity: 0 }], { duration: 800 });
      timers.push(setTimeout(() => { n[k]++; roll(r.cell, n[k]); r.bar.style.setProperty('--s', n[k] / GP.max); }, 560));
    };
    const sequence = t0 => {
      GP.drops.forEach((k, j) => timers.push(setTimeout(() => drop(k), t0 + j * 600)));
      timers.push(setTimeout(() => Object.keys(rows).forEach(k => rows[k].li.style.setProperty('--r', GP.rank1[k])), t0 + GP.drops.length * 600 + 200));
    };
    reset();
    PLAY.group = (card, again) => {
      timers.forEach(clearTimeout); timers = [];
      if (!again) sequence(300);
      else {
        const out = list.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: EASE, fill: 'forwards' });
        out.onfinish = () => { reset(); out.cancel(); run(list, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); sequence(420); };
      }
      return (again ? 420 : 300) + GP.drops.length * 600 + 700;
    };
  };
  const loop = (card, resumeMs, firstMs) => {
    const L = { on: false, t: 0, pend: null, fast: 1 };
    L.after = (ms, fn) => { L.pend = fn; clearTimeout(L.t); if (L.on) L.t = setTimeout(() => { L.pend = null; fn(); }, ms * L.fast); };
    L.start = () => { if (L.on) return; L.on = true; card.classList.add('live'); if (L.pend) L.after(firstMs || resumeMs, L.pend); firstMs = 0; };
    L.stop = () => { if (!L.on) return; L.on = false; clearTimeout(L.t); card.classList.remove('live'); };
    return L;
  };
  const TEAM = [['Mara', 'a review about lid leaks'], ['Jonas', 'a review about a late delivery'], ['Sofia', 'a review of the Hip Pack 4 L'], ['Ryan', 'an email about a refund'], ['Lena', 'a review about a sticking zip']];
  const teamFx = c => {
    const box = $(c, '.tm'), discs = $$(c, '.tm-row .ini'), l1 = $(c, '.tm-v1'), l2 = $(c, '.tm-v');
    const L = loop(c, 1400, 2400);
    let i = 0;
    const sent = () => { swapText(l1, `${TEAM[i][0]} sent a reply`); box.classList.add('sent'); L.after(1700, next); };
    const next = () => {
      i = (i + 1) % TEAM.length;
      discs.forEach((d, k) => d.classList.toggle('on', k === i));
      swapText(l1, `${TEAM[i][0]} is replying`);
      swapText(l2, `To ${TEAM[i][1]}`);
      box.classList.remove('sent');
      L.after(3200, sent);
    };
    L.pend = sent;   // Mara is already replying when the card comes into view
    return L;
  };
  const REPLIES = [
    { i: 'EJ', ph: 'https://cdn.foldline.co/assets/clearday/foto/orang-ella.webp', n: 'Ella J.', s: 'Online store', q: '“The paint on my mug chipped in a week.”', r: 'Sorry, Ella. Our new mugs have a tougher coat, and one is in the post for you today.' },
    { i: 'OF', ph: 'https://cdn.foldline.co/assets/clearday/foto/orang-owen.webp', n: 'Owen F.', s: 'Marketplace', q: '“The side pocket is too tight for my bottle.”', r: 'Thanks, Owen. The new pocket stretches more. Reply here and we’ll swap your pack.' },
    { i: 'KT', ph: 'https://cdn.foldline.co/assets/clearday/foto/orang-kyle.webp', n: 'Kyle T.', s: 'Support inbox', q: '“Still waiting on the refund for my return.”', r: 'Sorry for the wait, Kyle. Your refund went out this morning and lands in 2–3 days.' }
  ];
  const replyFx = c => {
    const box = $(c, '.cp'), out = $(c, '.cp-t'), btn = $(c, '.ink-sm'), fades = [$(c, '.cp-c'), $(c, '.cp-tx')];
    const ini = $(c, '.cp-i'), face = $(c, '.cp-i .ph'), nm = $(c, '.cp-n'), src = $(c, '.cp-s'), qt = $(c, '.cp-qt');
    const L = loop(c, 700, 1600);
    let i = 0, k = 0;
    const type = () => {
      const s = REPLIES[i].r, ch = s[k];
      box.classList.remove('wait');
      out.textContent = s.slice(0, ++k);
      if (k < s.length) L.after(ch === ',' ? 220 : ch === '.' ? 340 : 40, type);
      else { box.classList.add('wait'); L.after(1000, press); }
    };
    const press = () => {
      box.classList.remove('wait');
      btn.animate([{ transform: 'none' }, { transform: 'scale(.94)', offset: .4 }, { transform: 'none' }], { duration: 480, easing: EASE });
      L.after(220, done);
    };
    const done = () => { box.classList.add('sent'); warm(REPLIES[(i + 1) % REPLIES.length].ph); L.after(2800, next); };
    const next = () => {
      fades.forEach(el => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: EASE, fill: 'forwards' }));
      L.after(200, () => {
        const r = REPLIES[i = (i + 1) % REPLIES.length];
        k = 0;
        ini.firstChild.nodeValue = r.i;   // the initials stay under the photo; a name without one shows them
        if (face) { face.hidden = !r.ph; if (r.ph) face.src = r.ph; }
        nm.textContent = r.n; src.textContent = '· ' + r.s; qt.textContent = r.q; out.textContent = '';
        box.classList.remove('sent'); box.classList.add('wait');
        fades.forEach(el => { el.getAnimations().forEach(a => a.cancel()); run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); });
        L.after(900, type);
      });
    };
    box.classList.add('wait');
    k = REPLIES[0].r.length;
    L.pend = press;   // the first reply is already written when the card comes into view; the loop starts by sending it
    return L;
  };
  const loops = new Map(), seen = new Set(), busy = new WeakMap();
  cards.forEach(c => {
    const fx = c.dataset.fx;
    if (fx === 'team') loops.set(c, teamFx(c));
    else if (fx === 'reply') loops.set(c, replyFx(c));
    else { if (fx === 'group') groupFx(c); c.classList.add('pre'); }
  });
  const play = (c, again) => {
    const now = performance.now();
    if ((busy.get(c) || 0) > now) return;
    c.classList.remove('pre');
    busy.set(c, now + PLAY[c.dataset.fx](c, again));
  };
  let tabOn = !document.hidden;
  const io = new IntersectionObserver(es => es.forEach(e => {
    const c = e.target.closest('.bn'), L = loops.get(c);
    if (e.isIntersecting && e.intersectionRatio >= .5) {
      if (L) { seen.add(c); if (tabOn) L.start(); }
      else { play(c, false); io.unobserve(e.target); }
    } else if (!e.isIntersecting && L) { seen.delete(c); L.stop(); }
  }), { threshold: [0, .5] });
  cards.forEach(c => io.observe($(c, '.vg')));
  document.addEventListener('visibilitychange', () => {
    tabOn = !document.hidden;
    loops.forEach((L, c) => { if (tabOn && seen.has(c)) L.start(); else L.stop(); });
  });
  cards.forEach(c => {
    c.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || !fine.matches) return;
      const L = loops.get(c);
      if (L) L.fast = .7;
      else if (!c.classList.contains('pre')) play(c, true);
    });
    c.addEventListener('pointerleave', () => { const L = loops.get(c); if (L) L.fast = 1; });
  });
  })();
  {
    const accBtns = [...cdRoot.querySelectorAll('#faq .acc-btn')];
    const setOpen = (btn, on) => { btn.closest('.acc-item').classList.toggle('open', on); btn.setAttribute('aria-expanded', String(on)); };
    accBtns.forEach((b, i) => setOpen(b, i === 0));
    accBtns.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        const wasOpen = btn.getAttribute('aria-expanded') === 'true';
        accBtns.forEach(b => { if (b !== btn) setOpen(b, false); });
        setOpen(btn, !wasOpen);
      });
      btn.addEventListener('keydown', e => {
        const n = accBtns.length;
        const j = e.key === 'ArrowDown' ? (i + 1) % n : e.key === 'ArrowUp' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
        if (j < 0) return;
        e.preventDefault();
        accBtns[j].focus();
      });
    });
  }
  const flow = cdRoot.querySelector('#flow');
  const wires = flow.querySelector('svg.wires');
  const cvs = flow.querySelector('canvas.sparks');
  const ctx = cvs.getContext('2d');
  const glowEl = flow.querySelector('.n-glow');
  const nodeEl = flow.querySelector('.node');
  const ringEl = nodeEl.querySelector('.n-ring');
  const chips = [...flow.querySelectorAll('.schip')];
  const ports = chips.map(c => c.querySelector('.port'));
  const nums = [...flow.querySelectorAll('.st-n')];
  const NS = 'http://www.w3.org/2000/svg';
  const wideMQ = matchMedia('(min-width: 1024px)');
  const fineMQ = matchMedia('(hover: hover) and (pointer: fine)');
  const hex = getComputedStyle(cdRoot).getPropertyValue('--primary').trim() || '#1257E3';
  const RGB = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16)).join(',');
  const col = a => `rgba(${RGB},${a.toFixed(3)})`;
  const IN_T = [2.7, 3.2, 2.5, 2.6, 3.3, 2.9];   // seconds per trip on a full-length curve, one per source
  const IN_P0 = [.14, .62, .38, .5, .02, .86];   // where each comet is when the diagram first shows
  const ANS_P = 4.2, RAIL_T = 2.4;               // the node answers every 4.2s; the rail light takes 2.4s end to end
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  { const s = sprite.getContext('2d'), g = s.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, col(.42)); g.addColorStop(.45, col(.13)); g.addColorStop(1, col(0));
    s.fillStyle = g; s.fillRect(0, 0, 64, 64); }
  let W = 0, H = 0, dpr = 1, ready = false, cx = 0, cy = 0, R = 0;
  let ins = [], rail = null, tail = 60;
  const ripples = [], waves = [];
  const comets = IN_T.map((T, i) => ({ T, p: IN_P0[i], wait: 0, speed: 1, alpha: 1, arrived: false }));
  let ansT = ANS_P - 1.2;
  let hover = -1, running = false, inView = false, raf = 0, last = 0, now = performance.now();
  const ease = p => p - Math.sin(2 * Math.PI * p) * .048;   // a calm flow: a touch slower at both ends
  function sample(el) {
    const len = el.getTotalLength(), step = 2, n = Math.max(2, Math.ceil(len / step) + 1), pts = new Float32Array(n * 2);
    for (let k = 0; k < n; k++) { const q = el.getPointAtLength(Math.min(len, k * step)); pts[2 * k] = q.x; pts[2 * k + 1] = q.y; }
    return { el, len, step, n, pts };
  }
  const P = [0, 0];
  function at(s, d) {
    const f = Math.max(0, Math.min(s.len, d)) / s.step, k = Math.min(s.n - 2, Math.floor(f)), t = f - k, a = s.pts;
    P[0] = a[2 * k] + (a[2 * k + 2] - a[2 * k]) * t;
    P[1] = a[2 * k + 1] + (a[2 * k + 3] - a[2 * k + 1]) * t;
    return P;
  }
  function firstLen(s, test) {
    for (let k = 0; k < s.n; k++) if (test(s.pts[2 * k], s.pts[2 * k + 1])) return Math.min(s.len, k * s.step);
    return s.len;
  }
  function addPath(d, cls) {
    const el = document.createElementNS(NS, 'path');
    el.setAttribute('d', d); el.setAttribute('class', cls); wires.appendChild(el);
    return el;
  }
  function build() {
    const box = flow.getBoundingClientRect();
    if (!box.width || !box.height) return;
    W = box.width; H = box.height;
    const wide = wideMQ.matches;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr);
    wires.setAttribute('viewBox', `0 0 ${W} ${H}`);
    wires.textContent = '';
    const rel = el => { const r = el.getBoundingClientRect(); return { l: r.left - box.left, t: r.top - box.top, r: r.right - box.left, b: r.bottom - box.top, w: r.width, h: r.height }; };
    const n = rel(nodeEl);
    cx = n.l + n.w / 2; cy = n.t + n.h / 2; R = n.w / 2;
    glowEl.style.transform = `translate(${cx}px, ${cy}px)`; glowEl.style.opacity = '.85';
    const inNode = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= R * R;
    tail = wide ? 64 : 40;
    rail = null;
    if (wide) {
      const a = rel(nums[0]), b = rel(nums[1]), c = rel(nums[2]);
      rail = { x1: a.l + a.w / 2, x3: c.l + c.w / 2, y: a.t + a.h / 2 };
      addPath(`M${rail.x1} ${rail.y}H${rail.x3}`, 'w-rail');
    }
    const rects = chips.map(rel);
    const midRowBottom = Math.max(rects[2].b, rects[3].b);
    ins = chips.map((c, i) => {
      const r = rects[i], sy = r.t + r.h / 2;
      let d;
      if (wide) {
        const left = i < 3, s = left ? 1 : -1, a = ((left ? i : i - 3) - 1) * .42;
        const ux = s * Math.cos(a), uy = -Math.sin(a), x0 = left ? r.r : r.l;
        const ex = cx - R * ux, ey = cy - R * uy, k = Math.abs(ex - x0);
        d = `M${x0 - s * 12} ${sy}H${x0}C${x0 + s * k * .5} ${sy} ${ex - ux * k * .42} ${ey - uy * k * .42} ${ex} ${ey}L${cx - ux * R * .3} ${cy - uy * R * .3}`;
      } else {
        const left = !(i & 1), s = left ? 1 : -1, row = i >> 1, x0 = left ? r.r : r.l;
        const start = `M${x0 - s * 12} ${sy}H${x0}`;
        if (row === 0) {
          const xc = cx - s * Math.max(3, (cx - (left ? r.r : 2 * cx - r.l)) * .35), yv = midRowBottom + 6;
          const b = 9 * Math.PI / 180, ex = cx - s * R * Math.sin(b), ey = cy - R * Math.cos(b), ux = s * Math.sin(b), uy = Math.cos(b), k = ey - yv;
          d = `${start}Q${xc} ${sy} ${xc} ${sy + 14}V${yv}C${xc} ${yv + k * .5} ${ex - ux * k * .45} ${ey - uy * k * .45} ${ex} ${ey}L${cx - ux * R * .3} ${cy - uy * R * .3}`;
        } else if (row === 1) {
          const b = 40 * Math.PI / 180, ex = cx - s * R * Math.sin(b), ey = cy - R * Math.cos(b), ux = s * Math.sin(b), uy = Math.cos(b), k = ey - sy;
          d = `${start}C${x0} ${sy + k * .5} ${ex - ux * k * .45} ${ey - uy * k * .45} ${ex} ${ey}L${cx - ux * R * .3} ${cy - uy * R * .3}`;
        } else {
          const b = 28 * Math.PI / 180, ex = cx - s * R * Math.sin(b), ey = cy + R * Math.cos(b), ux = s * Math.sin(b), uy = -Math.cos(b), k = sy - ey;
          d = `${start}C${x0} ${sy - k * .5} ${ex - ux * k * .45} ${ey - uy * k * .45} ${ex} ${ey}L${cx - ux * R * .3} ${cy - uy * R * .3}`;
        }
      }
      const s = sample(addPath(d, 'w-in'));
      s.vis0 = 12; s.arrive = firstLen(s, inNode);
      if (hover === i) s.el.classList.add('on');
      return s;
    });
    const ref = wide ? 260 : 200;
    ins.forEach((s, i) => { comets[i].T = IN_T[i] * Math.max(.55, Math.min(1.2, (s.arrive - s.vis0) / ref)); comets[i].arrived = ease(comets[i].p) * s.len >= s.arrive; });
    wires.classList.toggle('dim', hover >= 0);
    ready = true;
  }
  const PORT = [
    { backgroundColor: '#fff', boxShadow: `0 0 0 0 ${col(0)}`, easing: EASE },
    { backgroundColor: hex, boxShadow: `0 0 10px 3px ${col(.35)}`, offset: .25, easing: 'ease-in-out' },
    { backgroundColor: '#fff', boxShadow: `0 0 0 0 ${col(0)}` }];
  const RING = [{ scale: '1', easing: EASE }, { scale: '1.05', offset: .3, easing: 'ease-in-out' }, { scale: '1' }];
  const GLOW = [{ opacity: .85, easing: EASE }, { opacity: 1, offset: .3, easing: 'ease-in-out' }, { opacity: .85 }];
  const launch = i => ports[i].animate(PORT, { duration: 900 });
  function answer() {
    waves.push(now);
    ringEl.animate(RING, { duration: 1500 });
    glowEl.animate(GLOW, { duration: 1800 });
  }
  function tick(dt) {
    const f = Math.min(1, dt * 6);
    comets.forEach((c, i) => {
      const s = ins[i];
      c.speed += ((hover === i ? 2.2 : 1) - c.speed) * f;
      c.alpha += ((hover < 0 || hover === i ? 1 : .35) - c.alpha) * f;
      if (c.wait > 0) {
        c.wait -= dt * c.speed;
        if (c.wait <= 0) { c.wait = 0; c.p = 0; c.arrived = false; launch(i); }
        return;
      }
      c.p += dt * c.speed / c.T;
      if (!c.arrived && ease(c.p) * s.len >= s.arrive) { c.arrived = true; if (!ripples.length || now - ripples[ripples.length - 1] > 420) ripples.push(now); }
      if (c.p >= 1) { c.p = 1; c.wait = .25 + Math.random() * .9; }
    });
    ansT += dt;
    if (ansT >= ANS_P) { ansT -= ANS_P; answer(); }
    while (ripples.length && now - ripples[0] > 1100) ripples.shift();
    while (waves.length && now - waves[0] > 1900) waves.shift();
  }
  function comet(s, head, len, w, r, a, g) {
    const t0 = Math.max(0, head - len);
    at(s, t0); const x0 = P[0], y0 = P[1];
    ctx.beginPath(); ctx.moveTo(x0, y0);
    for (let d = t0 + 4; d < head; d += 4) { at(s, d); ctx.lineTo(P[0], P[1]); }
    at(s, head); const hx = P[0], hy = P[1];
    ctx.lineTo(hx, hy);
    const gr = ctx.createLinearGradient(x0, y0, hx, hy);
    gr.addColorStop(0, col(0)); gr.addColorStop(1, col(a));
    ctx.strokeStyle = gr; ctx.lineWidth = w; ctx.stroke();
    ctx.globalAlpha = a; ctx.drawImage(sprite, hx - g, hy - g, g * 2, g * 2); ctx.globalAlpha = 1;
    ctx.fillStyle = col(a); ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.fill();
  }
  function ring(t0, dur, grow, a0, w) {
    const k = (now - t0) / dur;
    if (k < 0 || k > 1) return;
    ctx.strokeStyle = col(a0 * (1 - k) * (1 - k)); ctx.lineWidth = w;
    ctx.beginPath(); ctx.arc(cx, cy, R + 2 + (1 - Math.pow(1 - k, 3)) * grow, 0, Math.PI * 2); ctx.stroke();
  }
  function paint(still) {
    if (!ready) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (still) {
      ins.forEach(s => comet(s, (s.vis0 + s.arrive) / 2 + tail * .4, tail, 2, 2.25, 1, 9));
      return;
    }
    for (const t0 of ripples) ring(t0, 1100, 18, .16, 1);
    for (const t0 of waves) ring(t0, 1800, 36, .26, 1.5);
    if (rail) {
      const u = ((ansT + RAIL_T / 2) % ANS_P) / RAIL_T;
      if (u <= 1) {
        const x = rail.x1 + (rail.x3 - rail.x1) * u, a = Math.pow(Math.sin(Math.PI * u), .7) * .55, half = 64;
        const g = ctx.createLinearGradient(x - half, 0, x + half, 0);
        g.addColorStop(0, col(0)); g.addColorStop(.5, col(a)); g.addColorStop(1, col(0));
        ctx.strokeStyle = g; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x - half, rail.y); ctx.lineTo(x + half, rail.y); ctx.stroke();
      }
    }
    comets.forEach((c, i) => { if (c.wait <= 0) comet(ins[i], ease(c.p) * ins[i].len, tail, 2, 2.25, c.alpha, 9); });
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, Math.max(0, (t - last) / 1000));
    last = t; now = t;
    if (!ready) return;
    tick(dt); paint(false);
  }
  function sync() {
    const go = ready && inView && !document.hidden && !reduce.matches;
    if (go && !running) { running = true; flow.classList.add('run'); last = now = performance.now(); raf = requestAnimationFrame(frame); }
    else if (!go && running) { running = false; flow.classList.remove('run'); cancelAnimationFrame(raf); }
    if (!running) paint(reduce.matches);
  }
  function setHover(i) {
    if (hover === i) return;
    hover = i;
    wires.classList.toggle('dim', i >= 0);
    ins.forEach((s, j) => s.el.classList.toggle('on', j === i));
  }
  chips.forEach((c, i) => {
    c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && fineMQ.matches) setHover(i); });
    c.addEventListener('pointerleave', () => setHover(-1));
  });
  const rebuild = () => { build(); sync(); };
  rebuild();
  new ResizeObserver(rebuild).observe(flow);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebuild);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { inView = es[es.length - 1].isIntersecting; sync(); }, { rootMargin: '64px 0px' }).observe(flow);
  else inView = true;
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
})();
(() => {
  const hdr = cdRoot.querySelector('.site-header');
  const set = () => hdr.classList.toggle('is-solid', window.scrollY > 8);
  addEventListener('scroll', set, { passive: true });
  set();
})();
(() => {
  const sec = cdRoot.querySelector('#pricing');
  if (!sec) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const seg = sec.querySelector('.seg');
  const opts = [...seg.querySelectorAll('[role="radio"]')];
  const plans = sec.querySelector('.plans');
  const cards = [...plans.querySelectorAll('.plan-free, .plan-pro, .plan-team')];
  const fit = plans.querySelector('.fit');
  const live = cdRoot.querySelector('#fit-live');
  const NAMES = ['Free', 'Pro', 'Team'];
  let cur = Math.max(0, opts.findIndex(o => o.getAttribute('aria-checked') === 'true'));
  let sayT = 0, raf = 0;
  function place(animate) {
    const card = cards[cur];
    const face = card.querySelector('.face');
    const p = plans.getBoundingClientRect(), r = face.getBoundingClientRect();
    const still = !animate || reduce.matches;
    fit.classList.toggle('still', still);
    fit.style.transform = `translate(${r.left - p.left}px, ${r.top - p.top}px)`;
    fit.style.width = r.width + 'px';
    fit.style.height = r.height + 'px';
    fit.classList.toggle('is-sky', card.classList.contains('featured'));
    fit.classList.add('ready');
    if (still) { void fit.offsetWidth; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => fit.classList.remove('still')); }
  }
  function say(t) { clearTimeout(sayT); live.textContent = ''; sayT = setTimeout(() => { live.textContent = t; }, 80); }
  function select(i, focus) {
    if (i !== cur) {
      cur = i;
      opts.forEach((o, j) => { const on = j === i; o.setAttribute('aria-checked', String(on)); o.tabIndex = on ? 0 : -1; });
      seg.style.setProperty('--i', i);
      cards.forEach((c, j) => { c.querySelector('.fit-sr').hidden = j !== i; });
      place(true);
      say(`Best fit: ${NAMES[i]}`);
    }
    if (focus) opts[i].focus();
  }
  opts.forEach((o, i) => {
    o.addEventListener('click', () => select(i, false));
    o.addEventListener('keydown', e => {
      let n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % opts.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + opts.length) % opts.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = opts.length - 1;
      if (n !== null) { e.preventDefault(); select(n, true); }
    });
  });
  seg.classList.add('still');
  place(false);
  requestAnimationFrame(() => requestAnimationFrame(() => seg.classList.remove('still')));
  if ('ResizeObserver' in window) new ResizeObserver(() => place(false)).observe(plans);
  else addEventListener('resize', () => place(false));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => place(false));
})();
(function () {
  'use strict';
  var ACCENT = [176, 212, 255], CORE = [255, 255, 255], DOT = [236, 244, 255];
  function KineticGrid(canvas, host, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d');
    if (!ctx) return { attract: function () {}, release: function () {} };
    var RADIUS = 190, PULL = 20, PULL_R = 400, STIFF = 0.05, DAMP = 0.72, REST = 0.09;
    var reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
    var hoverMQ = matchMedia('(hover: hover) and (pointer: fine)');
    var conn = navigator.connection;
    var weak = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || !!(conn && conn.saveData);
    var isStatic = function () { return reduceMQ.matches || weak; };
    var W = 0, H = 0, dpr = 1, cell = 80, cols = 0, rows = 0, P = null, maxShift = 28;
    var raf = 0, running = false, visible = true, inView = true, last = 0, clock = 0, stillSince = 0;
    var ptr = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, s: 0, ts: 0 };
    var magnet = null, ghost = { on: false, until: 0 }, ghostStarted = false, ripples = [];
    function layout() {
      var r = host.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      var vw = window.innerWidth;
      cell = opts.cell ? opts.cell(vw) : vw >= 1100 ? 80 : vw >= 720 ? 64 : 56;
      maxShift = 0.35 * cell;
      var ax = opts.alignX ? +opts.alignX() || 0 : 0, ay = opts.alignY ? +opts.alignY() || 0 : 0;
      var ox = ((ax % cell) + cell) % cell, oy = ((ay % cell) + cell) % cell;
      var x0 = ox - cell, y0 = oy - cell;
      cols = Math.ceil((W + 2 * cell - x0) / cell) + 1;
      rows = Math.ceil((H + 2 * cell - y0) / cell) + 1;
      P = new Float32Array(cols * rows * 6);              // rest x, rest y, x, y, vx, vy
      for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
        var k = (j * cols + i) * 6, x = x0 + i * cell, y = y0 + j * cell;
        P[k] = x; P[k + 1] = y; P[k + 2] = x; P[k + 3] = y; P[k + 4] = 0; P[k + 5] = 0;
      }
    }
    function infl(x, y) {
      if (ptr.s <= 0.001) return 0;
      var dx = x - ptr.x, dy = y - ptr.y, d = Math.sqrt(dx * dx + dy * dy);
      return d >= RADIUS ? 0 : Math.pow(1 - d / RADIUS, 3) * ptr.s;
    }
    function physics(now) {
      var n = cols * rows, energy = 0;
      ptr.x += (ptr.tx - ptr.x) * 0.2; ptr.y += (ptr.ty - ptr.y) * 0.2; ptr.s += (ptr.ts - ptr.s) * 0.08;
      energy += Math.abs(ptr.ts - ptr.s) * 10 + Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y);
      ripples = ripples.filter(function (rp) { return now - rp.t0 < 900; });
      for (var p = 0; p < n; p++) {
        var b = p * 6, rx = P[b], ry = P[b + 1], gx = rx, gy = ry;
        if (ptr.s > 0.001) {
          var dx = ptr.x - rx, dy = ptr.y - ry, d = Math.sqrt(dx * dx + dy * dy);
          if (d > 0.001 && d < PULL_R) {
            var m = Math.min(maxShift, PULL * Math.pow(1 - d / PULL_R, 2) * ptr.s);
            gx += dx / d * m; gy += dy / d * m;
          }
        }
        for (var r = 0; r < ripples.length; r++) {
          var rp = ripples[r], k2 = (now - rp.t0) / 900, ring = 360 * k2;
          var ddx = rx - rp.x, ddy = ry - rp.y, dd = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
          var band = 1 - Math.min(1, Math.abs(dd - ring) / 48);
          if (band > 0) { var push = 12 * band * (1 - k2); gx += ddx / dd * push; gy += ddy / dd * push; }
        }
        var vx = (P[b + 4] + (gx - P[b + 2]) * STIFF) * DAMP, vy = (P[b + 5] + (gy - P[b + 3]) * STIFF) * DAMP;
        P[b + 2] += vx; P[b + 3] += vy; P[b + 4] = vx; P[b + 5] = vy;
        energy = Math.max(energy, Math.abs(P[b + 2] - gx) + Math.abs(P[b + 3] - gy));
      }
      return energy + ripples.length;
    }
    function lineStyle(f) {
      var c, a;
      if (f < 0.6) { a = f / 0.6; c = [255 + (ACCENT[0] - 255) * a, 255 + (ACCENT[1] - 255) * a, 255 + (ACCENT[2] - 255) * a]; }
      else { a = (f - 0.6) / 0.4; c = [ACCENT[0] + (CORE[0] - ACCENT[0]) * a, ACCENT[1] + (CORE[1] - ACCENT[1]) * a, ACCENT[2] + (CORE[2] - ACCENT[2]) * a]; }
      return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (REST + 0.85 * f).toFixed(3) + ')';
    }
    function seg(x1, y1, x2, y2, f1) {
      var f = (f1 + infl(x2, y2)) / 2;
      if (f < 0.01) return;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.lineWidth = 0.6 + 1.8 * f; ctx.strokeStyle = lineStyle(f); ctx.stroke();
    }
    function draw(restAlpha) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.beginPath();                                     // every rest line in one path
      for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
        var b = (j * cols + i) * 6, x = P[b + 2], y = P[b + 3];
        if (i + 1 < cols) { ctx.moveTo(x, y); ctx.lineTo(P[b + 8], P[b + 9]); }
        if (j + 1 < rows) { var dn = b + cols * 6; ctx.moveTo(x, y); ctx.lineTo(P[dn + 2], P[dn + 3]); }
      }
      ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(255,255,255,' + (restAlpha || REST) + ')'; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath();
      for (var p = 0; p < cols * rows; p++) { var bb = p * 6; ctx.moveTo(P[bb + 2] + 0.9, P[bb + 3]); ctx.arc(P[bb + 2], P[bb + 3], 0.9, 0, 6.2832); }
      ctx.fill();
      if (ptr.s > 0.001) {                                 // a soft light under the pointer, then lit lines and dots
        var glow = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, RADIUS * 1.3);
        glow.addColorStop(0, 'rgba(255,255,255,' + (0.10 * ptr.s).toFixed(3) + ')');
        glow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = glow; ctx.fillRect(ptr.x - RADIUS * 1.3, ptr.y - RADIUS * 1.3, RADIUS * 2.6, RADIUS * 2.6);
        ctx.lineCap = 'round';
        var R = RADIUS + cell;
        for (var j2 = 0; j2 < rows; j2++) for (var i2 = 0; i2 < cols; i2++) {
          var b3 = (j2 * cols + i2) * 6, x1 = P[b3 + 2], y1 = P[b3 + 3];
          if (Math.abs(x1 - ptr.x) > R || Math.abs(y1 - ptr.y) > R) continue;
          var f1 = infl(x1, y1);
          if (i2 + 1 < cols) seg(x1, y1, P[b3 + 8], P[b3 + 9], f1);
          if (j2 + 1 < rows) { var d3 = b3 + cols * 6; seg(x1, y1, P[d3 + 2], P[d3 + 3], f1); }
          if (f1 > 0.01) {
            ctx.beginPath(); ctx.arc(x1, y1, 0.9 + 1.6 * f1, 0, 6.2832);
            ctx.fillStyle = 'rgba(' + DOT[0] + ',' + DOT[1] + ',' + DOT[2] + ',' + Math.min(1, 0.25 + f1).toFixed(3) + ')';
            ctx.fill();
          }
        }
      }
    }
    function ghostPos(t) { return { x: W * (0.5 + 0.32 * Math.sin(t * 0.00021)), y: H * (0.32 + 0.16 * Math.sin(t * 0.00033)) }; }
    function frame(now) {
      raf = 0;
      var dtms = Math.min(50, Math.max(1, now - last));
      if (ghost.on && now - last < 30) { raf = requestAnimationFrame(frame); return; }   // the ghost runs at 30fps
      last = now; clock += dtms;
      if (magnet) { ptr.tx = magnet.x; ptr.ty = magnet.y; ptr.ts = 1; }
      else if (ghost.on) {
        if (now > ghost.until) { ghost.on = false; ptr.ts = 0; }
        else { var g = ghostPos(clock); ptr.tx = g.x; ptr.ty = g.y; ptr.ts = 0.6; if (ptr.x < -9e3) { ptr.x = g.x; ptr.y = g.y; } }
      }
      var energy = physics(now);
      draw();
      var settled = energy < 0.05 && !ghost.on && !magnet && ripples.length === 0;
      if (settled) { if (!stillSince) stillSince = now; } else stillSince = 0;
      if (visible && !isStatic() && !(settled && now - stillSince > 1500)) raf = requestAnimationFrame(frame);
      else running = false;
    }
    function start() {
      if (running || !visible || isStatic()) return;
      running = true; last = performance.now(); stillSince = 0; raf = requestAnimationFrame(frame);
    }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; running = false; }
    function staticFrame() {
      for (var p = 0; p < cols * rows; p++) { var b = p * 6; P[b + 2] = P[b]; P[b + 3] = P[b + 1]; P[b + 4] = 0; P[b + 5] = 0; }
      ptr.s = 0; ptr.ts = 0; draw(REST);
    }
    function toLocal(e) { var r = host.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    var downAt = null;
    window.addEventListener('pointermove', function (e) {
      if (isStatic() || (e.pointerType !== 'mouse' && e.pointerType !== 'pen')) return;
      var p = toLocal(e), inside = p.x >= 0 && p.y >= 0 && p.x <= W && p.y <= H;
      if (!magnet) { if (inside) { ptr.tx = p.x; ptr.ty = p.y; ptr.ts = 1; if (ptr.x < -9e3) { ptr.x = p.x; ptr.y = p.y; } } else ptr.ts = 0; }
      ghost.on = false; start();
    }, { passive: true });
    window.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') downAt = { x: e.clientX, y: e.clientY }; }, { passive: true });
    window.addEventListener('pointerup', function (e) {
      if (e.pointerType !== 'touch' || !downAt || isStatic()) return;
      var moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y); downAt = null;
      if (moved >= 10) return;
      var p = toLocal(e);
      if (p.x < 0 || p.y < 0 || p.x > W || p.y > H) return;
      ripples.push({ x: p.x, y: p.y, t0: performance.now() }); start();
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { if (!magnet) { ptr.ts = 0; start(); } });
    var rT = 0;
    new ResizeObserver(function () {
      clearTimeout(rT);
      rT = setTimeout(function () { layout(); if (isStatic()) staticFrame(); else { draw(); start(); } }, 150);
    }).observe(host);
    new IntersectionObserver(function (es) {
      var e = es[es.length - 1]; inView = e.isIntersecting && e.intersectionRatio >= 0.01;
      visible = inView && !document.hidden;
      if (visible) {
        if (!ghostStarted && !hoverMQ.matches && !isStatic()) { ghostStarted = true; ghost.on = true; ghost.until = performance.now() + 5000; }
        start();
      } else stop();
    }, { threshold: [0, 0.01] }).observe(host);
    document.addEventListener('visibilitychange', function () { visible = inView && !document.hidden; visible ? start() : stop(); });
    if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', function () { if (isStatic()) { stop(); staticFrame(); } else start(); });
    layout();
    if (isStatic()) staticFrame(); else draw();
    return {
      attract: function (el) {
        if (isStatic()) return;
        var r = el.getBoundingClientRect(), h = host.getBoundingClientRect();
        magnet = { x: r.left - h.left + r.width / 2, y: r.top - h.top + r.height / 2 };
        RADIUS = 220; ghost.on = false; start();
      },
      release: function () { magnet = null; RADIUS = 190; ptr.ts = 0; start(); }
    };
  }
  window.CleardayKineticGrid = KineticGrid;                   // shared with the closing card (opts.cell sets its cells)
  var sky = cdRoot.querySelector('.sky'), cv = sky && sky.querySelector('.kgrid');
  if (!cv) return;
  var grid = KineticGrid(cv, sky, { alignX: function () { return sky.clientWidth / 2; } });
  requestAnimationFrame(function () { cv.classList.add('is-on'); });
  var cta = sky.querySelector('.hero-actions .btn-ink');
  if (cta) {
    cta.addEventListener('pointerenter', function () { grid.attract(cta); });
    cta.addEventListener('pointerleave', function () { grid.release(); });
    cta.addEventListener('focus', function () { grid.attract(cta); });
    cta.addEventListener('blur', function () { grid.release(); });
  }
})();
(() => {
  'use strict';
  const sky = cdRoot.querySelector('.hero .sky');
  const stage = sky && sky.querySelector('.stage');
  if (!stage || !Element.prototype.animate) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const wideMQ = matchMedia('(min-width: 1024px)');
  const fineMQ = matchMedia('(hover: hover) and (pointer: fine)');
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const $ = (s, r = stage) => r.querySelector(s), $$ = (s, r = stage) => [...r.querySelectorAll(s)];
  const SRC = {
    store: { feed: 'Online store', icon: 'i-store', disc: 0 },
    market: { feed: 'Marketplace', icon: 'i-shop', disc: 1 },
    ios: { feed: 'iOS app review', icon: 'i-phone', disc: 2 },
    android: { feed: 'Android app review', icon: 'i-tablet', disc: 2 },
    inbox: { feed: 'Support inbox', icon: 'i-inbox', disc: 3 }
  };
  const FEED = [
    { q: '“The strap came undone on a hike.”', s: 'market', t: 'sl' },
    { q: '“Bottle lid leaks in my bag.”', s: 'store', t: 'll' },
    { q: '“Parcel took nine days to arrive.”', s: 'inbox', t: 'ld' },
    { q: '“Great hip pack, fits my phone.”', s: 'ios' },
    { q: '“Side zip catches every time.”', s: 'android', t: 'zs' },
    { q: '“Shoulder strap keeps slipping.”', s: 'store', t: 'sl' },
    { q: '“Still no tracking after a week.”', s: 'inbox', t: 'ld' },
    { q: '“Dry bag kept my kit dry all day.”', s: 'market' },
    { q: '“The new lid still leaks a little.”', s: 'ios', t: 'll' },
    { q: '“Strap stitching came loose.”', s: 'android', t: 'sl' },
    { q: '“Love the colour of my day pack.”', s: 'store' }
  ];
  const REPLY = [
    { i: 'LB', ph: 'orang-leo', n: 'Leo B.', s: 'Marketplace', k: 'Marketplace review', p: 'Day Pack 18 L',
      q: '“The shoulder strap came loose after a week of light use.”', short: '“Strap came loose after a week.”',
      r: 'Sorry, Leo. That strap should last for years. A replacement pack ships today, and there’s no need to send the old one back.' },
    { i: 'AR', ph: 'orang-ana', n: 'Ana R.', s: 'Online store', k: 'Online store review', p: 'Day Pack 18 L',
      q: '“The zip on the top pocket sticks every time I open it.”', short: '“Zip on the top pocket sticks.”',
      r: 'Thanks, Ana. A little wax on the zip teeth usually frees it. If it still sticks, reply here and we’ll swap your pack.' },
    { i: 'PS', ph: 'orang-paula', n: 'Paula S.', s: 'Online store', k: 'Online store review', p: 'Trail Bottle 750 ml',
      q: '“The lid leaks whenever the bottle lies flat in my bag.”', short: '“Lid leaks when it lies flat.”',
      r: 'Thanks for telling us, Paula. A new lid with the updated seal is on its way to you today, free of charge.' },
    { i: 'DK', ph: 'orang-dana', n: 'Dana K.', s: 'Marketplace', k: 'Marketplace review', p: 'Dry Bag 10 L',
      q: '“Ordered on the 24th and my parcel still hasn’t shipped.”', short: '“My parcel still hasn’t shipped.”',
      r: 'Sorry for the wait, Dana. I’ve asked the carrier to trace your parcel, and I’ll email you what they find today.' },
    { i: 'OF', ph: 'orang-owen', n: 'Owen F.', s: 'Marketplace', k: 'Marketplace review', p: 'Day Pack 18 L',
      q: '“The side pocket is far too tight for my water bottle.”', short: '“Side pocket is too tight.”',
      r: 'Thanks, Owen. The new side pocket stretches more. Reply here and we’ll swap your pack for one, free of charge.' },
    { i: 'ML', ph: 'orang-marco', n: 'Marco L.', s: 'Online store', k: 'Online store review', p: 'Trail Bottle 750 ml',
      q: '“Third bottle this year, and the lid still drips on my desk.”', short: '“The lid still drips.”',
      r: 'That’s not good enough, Marco. We’ve changed the seal in the new lid, and one is on its way to you, free.' },
    { i: 'KT', ph: 'orang-kyle', n: 'Kyle T.', s: 'Support inbox', k: 'Support inbox', p: 'Hip Pack 4 L',
      q: '“Still waiting on the refund for my returned hip pack.”', short: '“Still waiting on my refund.”',
      r: 'Sorry for the wait, Kyle. Your refund went out this morning and should reach your account in two to three days.' },
    { i: 'HW', ph: 'orang-hana', n: 'Hana W.', s: 'Support inbox', k: 'Support inbox', p: 'Trail Bottle 750 ml',
      q: '“The box arrived without the spare straw or the brush.”', short: '“Box came without the straw.”',
      r: 'Sorry about that, Hana. The straw and the cleaning brush go in the post today. No need to send anything back.' },
    { i: 'EJ', ph: 'orang-ella', n: 'Ella J.', s: 'Online store', k: 'Online store review', p: 'Camp Mug',
      q: '“The paint on my camp mug chipped off within the first week.”', short: '“Paint on my mug chipped.”',
      r: 'Sorry, Ella. Our new mugs have a tougher coat, and a fresh one is in the post for you today, free of charge.' }
  ];
  const BASE = { read: 447, sl: 33, ll: 19, ld: 14, zs: 8 };
  const CAP = { sl: 36, ll: 22, ld: 17, zs: 10 };
  const part = { list: $('.in-list'), reply: $('.reply-card .face'), cap: $('.stack.r .chipcard .k-c'), bars: $('.a-bars'), read: $('.answer .a-head .roll') };
  const drawn = {};
  Object.keys(part).forEach(k => { drawn[k] = part[k].innerHTML; });
  const glass = { side: $$('.stack.side > .glass'), mid: $$('.stack.mid > .glass') };
  const S = { q: [], acc: 0, since: 0, live: false, timer: 0 };
  const clock = () => S.acc + (S.live ? performance.now() - S.since : 0);
  const arm = () => {
    clearTimeout(S.timer);
    if (S.live && S.q.length) S.timer = setTimeout(tick, Math.max(0, S.q[0].t - clock()));
  };
  const tick = () => { const now = clock(); while (S.q.length && S.q[0].t <= now + 4) S.q.shift().fn(); arm(); };
  const at = (ms, fn) => { S.q.push({ t: clock() + ms, fn }); S.q.sort((a, b) => a.t - b.t); arm(); };
  const setLive = on => {
    if (on === S.live) return;
    if (on) { S.since = performance.now(); S.live = true; arm(); }
    else { S.acc = clock(); S.live = false; clearTimeout(S.timer); }
  };
  let on = false, fi = 0, beat = 0, ri = 0, pages = [], dirty = false;
  const n = { read: BASE.read, sl: BASE.sl, ll: BASE.ll, ld: BASE.ld, zs: BASE.zs };
  const label = a => (a ? `${a} min ago` : 'just now');
  function roll(el, v) {
    const kids = [...el.children], old = kids[kids.length - 1];
    kids.slice(0, -1).forEach(k => k.remove());
    const s = document.createElement('span');
    s.textContent = v;
    el.appendChild(s);
    old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-.45em)' }], { duration: 200, easing: EASE, fill: 'forwards' }).onfinish = () => old.remove();
    s.animate([{ opacity: 0, transform: 'translateY(.45em)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 60, easing: EASE, fill: 'backwards' });
  }
  const setFig = (el, v) => { const s = document.createElement('span'); s.textContent = v; el.replaceChildren(s); };
  const rowOf = t => part.bars.querySelector(`[data-t="${t}"]`);
  function bars() {
    const max = Math.max(n.sl, n.ll, n.ld, n.zs);
    ['sl', 'll', 'ld', 'zs'].forEach(t => { rowOf(t).querySelector('.bar i').style.transform = `scaleX(${(n[t] / max).toFixed(3)})`; });
  }
  function resetFigures() {
    if (!dirty) return;
    dirty = false;
    Object.assign(n, BASE);
    setFig(part.read, n.read);
    ['sl', 'll', 'ld', 'zs'].forEach(t => setFig(rowOf(t).querySelector('.roll'), n[t]));
    bars();
  }
  function feedItem(it) {
    const src = SRC[it.s], li = document.createElement('li');
    li.innerHTML = `<span class="sd"><svg class="ico"><use href="#${src.icon}"/></svg></span><div class="k-txt"><p class="m"></p><p class="k-c"></p></div>`;
    li.querySelector('.m').textContent = it.q;
    li.querySelector('.k-c').textContent = `${src.feed} · just now`;
    li.dataset.src = src.feed;
    li.dataset.age = 0;
    return li;
  }
  function arrive(it) {
    if (!wideMQ.matches) return;
    const ul = part.list, rows = $$(':scope > li:not(.out)', ul), dt = 1 + (beat % 2);
    rows.forEach(li => {
      const a = +li.dataset.age + dt;
      li.dataset.age = a;
      li.querySelector('.k-c').textContent = `${li.dataset.src} · ${label(a)}`;
    });
    const out = rows[rows.length - 1], li = feedItem(it);
    out.classList.add('out');
    ul.prepend(li);
    rows.slice(0, -1).forEach(r => r.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 420, easing: EASE }));
    out.animate([{ opacity: 1, transform: 'translateY(-100%)' }, { opacity: 0, transform: 'none' }], { duration: 420, easing: EASE, fill: 'forwards' }).onfinish = () => out.remove();
    li.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 100, easing: EASE, fill: 'backwards' });
    $$('.src-stack .lit')[SRC[it.s].disc].animate([
      { opacity: 0, easing: 'ease-out' }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .45, easing: 'ease-in-out' }, { opacity: 0 }
    ], { duration: 1100 });
    $('.live-dot i').animate([{ opacity: .45, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(3.2)' }], { duration: 1000, easing: EASE });
  }
  function tickRead() { n.read++; dirty = true; roll(part.read, n.read); }
  function count(t) {
    if (n[t] >= CAP[t]) return;
    n[t]++; dirty = true;
    roll(rowOf(t).querySelector('.roll'), n[t]);
    bars();
  }
  function page(i) {
    const c = REPLY[i], nx = REPLY[(i + 1) % REPLY.length], pg = document.createElement('div');
    pg.className = 'rp-page';
    pg.innerHTML = '<div class="r-head"><span class="ini"></span><div class="k-txt"><p class="k-t"></p><p class="k-c"></p></div></div><p class="r-quote"></p>' +
      '<div class="r-reply"><p class="k-c"><svg class="ico"><use href="#i-check"/></svg>Sent from Clearday</p><p class="rr"></p></div>' +
      '<div class="r-reply r-next"><p class="k-c">Next in queue</p><p class="rq"></p></div>';
    pg.querySelector('.ini').textContent = c.i;
    pg.querySelector('.k-t').textContent = c.n;
    const kc = pg.querySelector('.r-head .k-c'), nxs = document.createElement('span');
    nxs.className = 'nx';
    nxs.textContent = ` · ${c.p}`;
    kc.append(c.k, nxs);
    pg.querySelector('.r-quote').textContent = c.q;
    pg.querySelector('.rr').textContent = c.r;
    pg.querySelector('.rq').textContent = `${nx.short} · ${nx.s}`;
    return pg;
  }
  function warm(i) {
    const ini = pages[i] && pages[i].querySelector('.ini');
    if (!ini || ini.querySelector('img')) return;
    const img = new Image(32, 32);
    img.className = 'ph';
    img.alt = '';
    img.decoding = 'async';
    img.src = `https://cdn.foldline.co/assets/clearday/foto/${REPLY[i].ph}.webp`;
    ini.appendChild(img);
  }
  const pop = (el, delay) => el && el.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay, easing: EASE, fill: 'backwards' });
  function nextReply() {
    if (!wideMQ.matches) return;
    const old = pages[ri];
    ri = (ri + 1) % pages.length;
    const nw = pages[ri];
    warm((ri + 1) % pages.length);
    nw.classList.add('on');
    const fade = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: EASE, fill: 'forwards' });
    fade.onfinish = () => { old.classList.remove('on'); fade.cancel(); };
    nw.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120, easing: EASE, fill: 'backwards' });
    pop(nw.querySelector('.r-reply .ico'), 500);
  }
  function posted() {
    if (!wideMQ.matches) return;
    const cap = part.cap, txt = `${REPLY[ri].s} · just now`;
    const out = cap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: EASE, fill: 'forwards' });
    out.onfinish = () => {
      cap.textContent = txt;
      out.cancel();
      cap.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE, fill: 'backwards' });
    };
    pop($('.stack.r .chipcard .st-ok .ico'), 160);
  }
  function beatOnce() {
    const it = FEED[fi];
    fi = (fi + 1) % FEED.length;
    arrive(it);
    at(1250, tickRead);
    if (it.t) at(1550, () => count(it.t));
    if (beat % 2) { at(2500, nextReply); at(3350, posted); }
    beat++;
    at(4000 + Math.random() * 400, beatOnce);
  }
  let vw = innerWidth, vh = innerHeight, tx = 0, ty = 0, cx = 0, cy = 0, praf = 0, plast = 0;
  const depthOn = () => on && wideMQ.matches && fineMQ.matches;
  function paint() {
    const s = `${(cx * 8).toFixed(2)}px ${(cy * 4).toFixed(2)}px`, m = `${(cx * 4).toFixed(2)}px ${(cy * 2).toFixed(2)}px`;
    glass.side.forEach(g => { g.style.translate = s; });
    glass.mid.forEach(g => { g.style.translate = m; });
  }
  function step(now) {
    praf = 0;
    const k = 1 - Math.exp(-Math.min(64, now - plast) / 220);
    plast = now;
    cx += (tx - cx) * k; cy += (ty - cy) * k;
    if (Math.abs(tx - cx) + Math.abs(ty - cy) < .002) { cx = tx; cy = ty; }
    paint();
    if ((cx !== tx || cy !== ty) && S.live) praf = requestAnimationFrame(step);
  }
  const kick = () => { if (!praf && S.live && depthOn()) { plast = performance.now(); praf = requestAnimationFrame(step); } };
  const flat = () => { cancelAnimationFrame(praf); praf = 0; tx = ty = cx = cy = 0; glass.side.concat(glass.mid).forEach(g => { g.style.translate = ''; }); };
  addEventListener('resize', () => { vw = innerWidth; vh = innerHeight; }, { passive: true });
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    tx = 1 - 2 * e.clientX / vw;
    ty = 1 - 2 * e.clientY / vh;
    kick();
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { tx = ty = 0; kick(); });
  const onLayout = () => { if (!depthOn()) flat(); };
  wideMQ.addEventListener('change', onLayout);
  fineMQ.addEventListener('change', onLayout);
  function start() {
    if (on) return;
    on = true;
    fi = beat = ri = 0;
    Object.assign(n, BASE);
    dirty = false;
    $$(':scope > li', part.list).forEach(li => {
      const [src, t] = li.querySelector('.k-c').textContent.split(' · ');
      li.dataset.src = src;
      li.dataset.age = parseInt(t, 10) || 0;
    });
    const box = $('.rp-pages', part.reply);
    pages = [box.firstElementChild];
    for (let i = 1; i < REPLY.length; i++) { const pg = page(i); box.appendChild(pg); pages.push(pg); }
    warm(1);
    S.q = []; S.acc = 0;
    at(2400, beatOnce);   // the first review comes in once the still first screen has been read
  }
  function stop() {
    if (!on) return;
    on = false;
    setLive(false);
    S.q = [];
    flat();
    Object.keys(part).forEach(k => { part[k].getAnimations({ subtree: true }).forEach(a => a.cancel()); part[k].innerHTML = drawn[k]; });
    pages = [];
  }
  let inView = !('IntersectionObserver' in window);
  function sync() {
    if (reduce.matches) stop(); else start();
    const live = on && inView && !document.hidden;
    sky.classList.toggle('is-live', live);
    if (!inView) resetFigures();
    setLive(live);
    if (live) kick();
    else if (praf) { cancelAnimationFrame(praf); praf = 0; }
  }
  if (!inView) new IntersectionObserver(es => { inView = es[es.length - 1].isIntersecting; sync(); }).observe(sky);
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
  sync();
})();
(function () {
  'use strict';
  var card = cdRoot.querySelector('#cta .cta');
  var cv = card && card.querySelector('.cta-grid'), KG = window.CleardayKineticGrid;
  if (!cv || !KG) return;
  var grid = KG(cv, card, {
    alignX: function () { return card.clientWidth / 2; },
    alignY: function () { return card.clientHeight / 2; },
    cell: function (vw) { return vw >= 1100 ? 64 : vw >= 720 ? 56 : 48; }
  });
  var PAD = 20, BLUR = 10, texts = card.querySelectorAll('.pill, .h, .intro, .facts');
  function knockout() {
    var c = card.getBoundingClientRect(), W = Math.round(c.width), H = Math.round(c.height), holes = '';
    texts.forEach(function (el) {
      var r;
      if (el.classList.contains('pill')) r = el.getBoundingClientRect();
      else { var rg = document.createRange(); rg.selectNodeContents(el); r = rg.getBoundingClientRect(); }
      if (!r.width) return;
      var h = r.height + 2 * PAD;
      holes += '<rect x="' + (r.left - c.left - PAD).toFixed(1) + '" y="' + (r.top - c.top - PAD).toFixed(1) +
        '" width="' + (r.width + 2 * PAD).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + Math.min(h / 2, 48).toFixed(1) + '"/>';
    });
    var box = ' x="0" y="0" width="' + W + '" height="' + H + '"';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '">' +
      '<filter id="b" filterUnits="userSpaceOnUse"' + box + '><feGaussianBlur stdDeviation="' + BLUR + '"/></filter>' +
      '<mask id="m" maskUnits="userSpaceOnUse"' + box + '><rect' + box + ' fill="#fff"/><g filter="url(#b)">' + holes + '</g></mask>' +
      '<rect' + box + ' mask="url(#m)"/></svg>';
    var url = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
    cv.style.webkitMaskImage = url; cv.style.maskImage = url;
  }
  knockout();
  var kT = 0;
  if ('ResizeObserver' in window) new ResizeObserver(function () { clearTimeout(kT); kT = setTimeout(knockout, 120); }).observe(card);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(knockout);
  requestAnimationFrame(function () { cv.classList.add('is-on'); });
  var btn = card.querySelector('.cta-actions .btn-ink');
  if (btn) {
    btn.addEventListener('pointerenter', function () { grid.attract(btn); });
    btn.addEventListener('pointerleave', function () { grid.release(); });
    btn.addEventListener('focus', function () { grid.attract(btn); });
    btn.addEventListener('blur', function () { grid.release(); });
  }
})();
(() => {
  const w = cdRoot.querySelector('.site-footer .f-word');
  if (!w) return;
  if (!('IntersectionObserver' in window)) { w.classList.add('is-live'); return; }
  new IntersectionObserver(es => w.classList.toggle('is-live', es[es.length - 1].isIntersecting)).observe(w);
})();
})();
```

What it does:
- **In general.** Transitions and entrances use `--ease` (`EASE` in the script); the slow loops (drift, rays, port and node pulses) ease in and out, the grid fades and the node's ripples ease out, and the turns and the caret run at a steady pace. Everything that moves by itself runs only while its part is on screen and the tab is visible. Nothing listens to `wheel` or `touchmove`; anchor links scroll smoothly through CSS. The closing card reuses the hero's grid code through `window.CleardayKineticGrid`.
- **Hero on load (CSS).** The pill, both headline lines, the intro and the buttons rise 12px and fade in over 600ms, 80ms apart; the cards rise 24px over 640ms, the centre first, the left stack 80ms and the right 160ms later. While the script sets `.sky.is-live`, the photograph drifts ±0.9vw over 72s each way, the rays breathe out of phase (9.2s and 8.2s), and the ring glyph turns once in 12s.
- **Grid** (`.kgrid`, a 2D canvas at up to 2× pixel density). Cells of 80px from 1100px viewport width (64px from 720px, 56px below), one vertical line on the panel's centre, at rest 0.5px white lines at 9%. Within 190px of a mouse or pen the lines light up, thicken and bend toward it: strength (1 − d/190)³, colour white → light blue → white, opacity 9% + 85% × strength, width 0.6 + 1.8 × strength px, under a soft 10% white light; points within 400px are pulled up to 20px (at most 35% of a cell) on a spring. Hovering or focusing the hero's "Start Free" pulls the light onto it (radius 220px). Without a fine hovering pointer, a ghost pointer drifts for 5s once the sky is in view, then each tap sends a ring 360px outward in 900ms. The grid fades in over 1.2s, sleeps 1.5s after it settles, and is one still frame with reduced motion, Save-Data, or four processor cores or fewer.
- **Hero cards.** One scheduler whose clock runs only while the hero is live. From 2.4s, a beat every 4.0 to 4.4s: a new review slides into the top of "Coming in" (420ms) while the oldest leaves below, its source disc flashes blue (Android shares the phone disc) and the Live dot pulses; at 1.25s "read" goes up one; at 1.55s the matching top complaint goes up one and the bars ease (480ms); on every second beat, at 2.5s the reply card cross-fades to the next customer and at 3.35s "Reply posted" takes the new source. Figures roll: the old one slides .45em up and out (200ms), the new one in from below (360ms). Counts stop at +3 (Zip sticks at +2), so the ranking never changes, and they reset while the hero is off screen. Below 1024px only the centre card changes. From 1024px with a mouse, the side stacks shift against the pointer by up to 8px across and 4px up or down, the centre card half that, eased; the headline never moves.
- **Header.** `.is-solid` once `scrollY` is over 8px; the shape changes over 320ms.
- **How It Works.** Six smooth curves (1px `--hairline-strong`) run from the ports into the node, measured on load, on resize and once the fonts are in. On one canvas each curve carries a comet (a 2px fading tail, 64px long, 40px below 1024px, with a 4.5px blue head) that travels in its own time (2.5 to 3.3s, scaled by the curve's length), rests 0.25 to 1.15s and starts again; its port flashes as it leaves and the node ripples as it arrives. Every 4.2s the node answers with a wider wave, a 5% swell and a brighter glow, and from 1024px a soft light crosses the rail through the step numbers. The node's ring turns once in 10s. A mouse on a pill speeds its comet 2.2× and dims the other curves. Reduced motion: one still frame, comets mid-curve.
- **Sample Week.** Every text slot (`data-k`) becomes the three weeks' values stacked in one grid cell, so nothing resizes. With motion it starts on 2 Nov and moves on every 6s, round again, while a 2px line fills under the active tab. Autoplay runs only while the switch is on screen, no mouse is over the email and focus is not in it; the first hover, click, key press or focus on the switch, or a Send Reply, stops it for good. A change slides the indicator (320ms), cross-fades the texts (160ms out, 320ms in), rolls the counts, moves complaint rows to their new rank (480ms; a row that leaves fades where it stood), eases the bars (480ms), redraws the trend (560ms) and sweeps in the new highlights (640ms). On first view the bars and highlights grow and the trend rises over 900ms. Arrow keys, Home and End select and focus a tab; only the visitor's own switches are announced.
- **Send Reply** folds the suggestion away, turns the button into a green "Sent" chip (`aria-disabled`), shows "Reply posted to … · just now" ("Reply sent from Support inbox" for the inbox) and announces that nothing was sent. A week change resets it.
- **Features.** Four vignettes play once when half of the vignette is in view, and again when a mouse enters the card: the alert (bars rise, Friday last; the alert and "Seen" follow; 2.4s), the 90 days (a line sweeps the 13 bars in 2.4s while the ring closes), grouped by product (three complaints drop in 600ms apart and Trail Bottle moves to the top), the quotes (highlights sweep in 450ms apart). The markup is their finished state: the alert, the 90 days and the quotes are Web Animations that end on it, and the grouped card is set back to last week's order (Day Pack first) when the page loads and plays forward to it. Two loop while on screen: five teammates take turns replying, and a reply types itself at 40ms a character, is sent and gives way to the next of three customers. A mouse on a looping card runs it at 0.7 of its timings.
- **Pricing.** Choosing a store count (click, or arrow keys, Home and End) moves the one ring and tag to the plan that fits (1: Free, 2–3: Pro, 4–10: Team) in 380ms, reveals the hidden ", best fit" in that plan's heading and announces "Best fit: …". The ring follows every resize.
- **FAQ.** One answer open at a time; a second click closes it. It opens by `grid-template-rows` 0fr → 1fr in 320ms while its text and visual rise 6px; the number and disc turn blue, the plus turns 135°, a 2px blue rail grows down the left edge, and the visual plays once (a rail draws, bars grow, meters fill). Arrow keys, Home and End move between questions.
- **Closing card.** The same grid with cells of 64px from 1100px (56px from 720px, 48px below), centred both ways, no downward fade, its "Start Free" as the magnet, faded out behind each block of text by a mask (the block plus 20px, blurred 10px) rebuilt on resize and font load.
- **Footer word.** The sky in the letters slides .12em and back over 56s while the word is on screen.
- **Hover:** arrows in buttons move 2px, text links underline and their arrow moves 4px, footer links underline from the left, and with a fine pointer the source pills and bento cards darken their edge.

## Responsive
The stylesheet handles every size; do not add breakpoints. What to expect:
1. **1024px and wider:** the layout above. A glass card 330px or narrower inside drops its tags and minor details.
2. **768 to 1023px:** the header shows the brand and "Menu" (only when the script runs). The hero shows only the centre card (`min(400px, 100% − 64px)`) with two empty glass faces behind it, 24px lower and out to each side. The diagram becomes two columns (two rows of pills above a 112px node, one row below) and the steps stack. The bento runs full, pair, pair, full; Pricing puts Pro on its own row above Free and Team.
3. **Under 768px:** the sections drop to one column (the diagram keeps two columns of pills and the footer two link columns), the tall sky photograph, no rays. Source pills drop their captions, each quote card follows the current week only (it swaps at once, without the cross-fade), Pro comes first with full-width plan buttons, and the footer word is 24vw. Under 600px the button pairs stack; under 480px the week tabs and store options shorten ("2 Nov", "2–3"); under 375px the complaint rows put their label on its own line and a sent reply's confirmation sits above the "Sent" chip. Container queries fit the vignettes and FAQ visuals to their own width.
4. **Phone menu** (under 1024px): "Menu" opens a full-screen dialog (`aria-modal`) on the page ground that fades in from 8px above (320ms): the brand and "Close" on a row as tall as the header, five large links on 56px rows, the blue "Start Free" at the bottom. Focus moves to "Close" and Tab cycles inside; Escape or "Close" closes it and returns focus to "Menu"; a link, or widening the window to 1024px, closes it too.
5. No horizontal scroll from 320px up. The sky's height uses `svh`, with a `vh` line before it as the fallback.

## Accessibility and performance
- Without JavaScript the page shows the markup as drawn and reads in full: the hero and its cards, the diagram without curves, the week of 16 Nov, the finished vignettes, the plans without the ring, and every FAQ answer open. The header scrolls away with the sky instead of floating, and "Menu" is not shown. The script marks the root `.js`, which turns on the fixed header and "Menu", and closes every FAQ answer but the first. It also sets `.is-solid`, `.sky.is-live`, `.flow.run`, `.is-auto`, `.sw-pre`, `.pre`, `.live`, `.fit.ready`, `.is-on` and `.f-word.is-live`; none is the stylesheet's default.
- Reduced motion: transitions are instant (the week swaps and the menu fade in 160ms); no hero entrance, drift or live cards; both grids and the flow are one still frame; the Sample Week opens on 16 Nov with no autoplay; the vignettes stand finished; the footer word is still.
- Keyboard focus is a 2px outline 2px out: blue on light grounds, in the floating header and in the menu (ink buttons there included); white on the sky, the Pro card and the closing card (ink buttons there included); FAQ rows draw it 4px inside. "Skip to Content" leads to `#main`. Tabs and radios use a roving `tabindex`.
- Hidden from assistive technology: the stage, the drawn diagram (the figure has an `aria-label`), the vignettes, the FAQ visuals (not the "See Pricing" link) and the footer word. Visually hidden text completes what is drawn (for example "Strap came loose: 33 mentions, 21 more than the week before", "Not included", "per month"), and two polite live regions carry the announcements.
- Photos are lazy except the two in the hero. Canvases draw at most at 2× pixel density. At rest on the first screen only the hero's beat timer and its CSS animations run; everything stops off screen and in a hidden tab.

## Do not
- Do not add `box-shadow`, `drop-shadow`, `text-shadow`, glows or backdrop blur beyond those in the stylesheet and the script.
- Do not colour more than the one `<em>` phrase in a headline, and never on the sky or the closing card.
- Do not rebuild the grids or the flow with WebGL or a chart or animation library; they are 2D canvases, SVG paths and Web Animations.
- Do not hold or hijack the scroll: no wheel listeners, no scroll snapping, no smooth-scroll library.
- Do not make Send Reply send anything, and do not hide or dim the plans the picker does not choose.
- Do not add a second accent colour, a dark section, another typeface, an icon font or emoji.
- Do not change the numbers in the script or the breakpoints in the stylesheet.

## Integration
- If there is no project yet, create the output exactly as described in Output.
- If a project already exists, add this design as a new, self-contained file or component with a unique name, rendered once per page. Do not edit or overwrite existing files, except to import and render the new one.
- Scope every style, font, and CSS variable to this design's root element. Never set global styles on html, body, or *.
- What the design shares with the page: the script works on the first `.cd` in the document and finds its parts inside it, ignores a second run on the same root, listens on `window` and `document`, and sets `window.CleardayKineticGrid`. Every id in the markup must stay unique on the page, among them `top`, `main`, `menu`, the section ids, `q1`–`q6`, `a1`–`a6` and the sprite's `i-…` symbols. The font families are set on `.cd` only; the Google Fonts stylesheet's `@font-face` rules are global by nature and may be shared with the site.
- The design is a whole page with its own fixed header, skip link, `<main>` and footer. Give it a route of its own (for example `/clearday`) unless the user names one. If the site's layout wraps every page in its own header, footer or `<main>`, do not restructure it: render the design as the route's content and tell the user that this page needs a layout without them (in Next.js, a route group with its own layout).
- In a component framework, keep the code as it is instead of converting it:
  - Markup: raw HTML in one wrapper (React: `dangerouslySetInnerHTML`; Vue: `v-html`; Astro: paste it into the page as it is).
  - Stylesheet: one plain global CSS file, imported once (Astro: import it in the frontmatter or use `<style is:global>`). Not a CSS Module, Vue `<style scoped>` or Astro's scoped `<style>`: they rename or tag the selectors, and the elements the script creates would lose their styles.
  - Script: a plain `.js` file (not TypeScript, `/* eslint-disable */` at the top) that wraps the script unchanged in `export function initClearday() { … }`, called once the markup is in the page (React: `useEffect`; Vue: `onMounted`). In Astro, put the script itself in a `<script is:inline>` after the markup. A second call on the same root does nothing, so React StrictMode is safe. In a single-page app, save `document.documentElement.style.overflow` when the page mounts and put it back when it unmounts, in case the phone menu was open. In the Next.js App Router that makes a server `page.tsx` (metadata, viewport, the font link) that renders a `'use client'` component (CSS import, markup, `useEffect`), plus the `.css` and the `.js`.
  - Head: the title, description and theme colour through the framework's head API (Next.js: `metadata`, and `themeColor` in `viewport`; Astro: the page's own `<head>`, or the layout's props if it takes them, with the site's favicon link copied in); keep the site's own favicon; load the fonts with the same Google Fonts stylesheet link (in Next.js, a `<link rel="stylesheet" precedence="default">` in the route; not `next/font`, which renames the families).
  - Images: keep the plain `<img>` tags (an image component such as `next/image` would re-encode the files).
- Do not change the existing build setup, framework version, or Tailwind config. Install no libraries.
- Keep all text, colors, sizes, and timings exactly as written here unless the user explicitly asks to change them.
- The brand, people, quotes, prices and figures are sample content. Keep them as written, and when you finish, tell the user which ones to replace with their own before the page goes live. The links to `clearday.example` (sign-up, privacy, terms and `hello@clearday.example`) are placeholders for the user's own.

## Final check
Confirm each statement before you finish. If you cannot run the page in a browser, check each one by reading the code and say that you did:
1. At 1440×900 the page loads with no console errors and every image comes from the given Foldline CDN URLs. The hero is a blue sky with an arched bottom edge, the headline "Every Review Read" / "One Answer on Monday" centred, three glass card stacks rising out of the arc, and (on a machine with more than four processor cores) a grid that lights up and bends under the mouse.
2. The header is see-through at the top and a floating white pill with a blue "Start Free" once the page has scrolled more than 8px.
3. About 2.4s after load a review slides into "Coming in", and about a second later "447 read" rolls up to 448; every second beat the reply card turns to the next customer.
4. In How It Works comets run along six curves into the ring node, out of step; with a mouse on a pill its comet speeds up and the other curves dim.
5. The Sample Week starts on 2 Nov and moves on every 6 seconds; clicking a week stops it for good, and Send Reply turns into "Sent" without sending anything. Choosing "1 store" moves "Best fit" to Free, and one FAQ answer is open at a time.
6. At 390×844 "Menu" opens the sheet, Tab stays inside it and Escape closes it, and there is no horizontal scroll at any width from 320px up. With reduced motion every animated part is one still frame and the Sample Week shows 16 Nov.