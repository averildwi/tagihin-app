#!/usr/bin/env node
/**
 * Browser evidence for showcase L4 (and L2 lab snapshots) — Playwright runner.
 *
 *   node verify.mjs --url <url> --out <dir> [--viewports 360x640,768x1024,1280x800]
 *                   [--snapshot] [--playwright <module-path>]
 *
 * What it does for every viewport (default context):
 *   - loads the page, scrolls through it (so lazy images / reveals fire), returns to top
 *   - records console errors, page errors, failed requests
 *   - checks broken images, images without alt, horizontal overflow, h1/lang/title/meta
 *   - screenshots <vp>-default-fold.png + <vp>-default-full.png
 * Then per viewport: prefers-reduced-motion (screenshots + errors/overflow) and
 * JavaScript disabled (h1 text, CTA count, overflow, screenshot). At the first
 * viewport it also presses Tab up to 12 times and records whether focus is visible.
 *
 * With --snapshot it also writes <out>/snapshot.html: the no-JS document with every
 * same-origin <link rel="stylesheet"> inlined as <style>, for audit.py / dna.py.
 *
 * Exit 0 = all automatic browser gates pass, 1 = a gate failed, 2 = usage / Playwright missing.
 * If Playwright is not installed in the app, record the browser rows as UNVERIFIED and
 * ask before installing anything (kit rule: no silent installs).
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

function parseArgs(argv) {
  const a = { url: null, out: null, viewports: "360x640,768x1024,1280x800", snapshot: false, playwright: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--url") a.url = argv[++i];
    else if (k === "--out") a.out = argv[++i];
    else if (k === "--viewports") a.viewports = argv[++i];
    else if (k === "--snapshot") a.snapshot = true;
    else if (k === "--playwright") a.playwright = argv[++i];
    else if (k === "--help" || k === "-h") a.help = true;
    else { console.error(`Unknown argument: ${k}`); a.help = true; }
  }
  return a;
}

const args = parseArgs(process.argv.slice(2));
if (args.help || !args.url || !args.out) {
  console.log(`Usage: node verify.mjs --url <url> --out <dir> [--viewports 360x640,768x1024,1280x800] [--snapshot] [--playwright <module-path>]

Runs default / prefers-reduced-motion / JavaScript-disabled passes per viewport plus one
keyboard pass, writes <out>/verify-report.json and screenshots under <out>/screens/.
--snapshot writes <out>/snapshot.html (no-JS HTML with same-origin CSS inlined) for audit.py.`);
  process.exit(args.help ? 0 : 2);
}

const require = createRequire(import.meta.url);
let chromium;
try {
  const mod = args.playwright ? require(path.resolve(args.playwright)) : require("playwright");
  chromium = mod.chromium;
} catch (err) {
  console.error("[verify] Playwright is not available. Install/allow it in the project, or pass --playwright <path-to-playwright>.");
  console.error("[verify] detail: " + String(err && err.message ? err.message : err).slice(0, 200));
  process.exit(2);
}

const OUT = path.resolve(args.out);
const SCREENS = path.join(OUT, "screens");
fs.mkdirSync(SCREENS, { recursive: true });
const URL_ = args.url;
const VIEWPORTS = args.viewports.split(",").map((s) => {
  const [w, h] = s.toLowerCase().split("x").map(Number);
  return { width: w, height: h, label: `${w}x${h}` };
});

const failures = [];
const warnings = [];
const report = { url: URL_, generatedAt: new Date().toISOString(), viewports: {}, keyboard: null, snapshot: null, failures, warnings };

function attachLog(page, bucket) {
  page.on("console", (m) => { if (m.type() === "error") bucket.consoleErrors.push(m.text().slice(0, 240)); });
  page.on("pageerror", (e) => bucket.pageErrors.push(String(e).slice(0, 240)));
  page.on("requestfailed", (r) => bucket.failedRequests.push(r.url().slice(0, 160) + " :: " + ((r.failure() && r.failure().errorText) || "")));
}

async function settle(page, ms = 700) {
  await page.evaluate(() => document.fonts && document.fonts.ready ? document.fonts.ready.catch(() => {}) : null).catch(() => {});
  await page.waitForTimeout(ms);
}

async function scrollThrough(page, vh) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.max(320, Math.round(vh * 0.7));
  for (let y = 0; y <= h; y += step) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(90);
  }
  await page.evaluate((yy) => window.scrollTo(0, yy), h);
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(250);
}

const pageChecks = () => {
  const imgs = [...document.images];
  const broken = imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => (i.currentSrc || i.src || "").slice(-80));
  const h1s = [...document.querySelectorAll("h1")];
  const h1 = h1s[0];
  let h1Visible = false;
  if (h1) {
    const r = h1.getBoundingClientRect();
    const cs = getComputedStyle(h1);
    h1Visible = r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && Number(cs.opacity) > 0.05;
  }
  return {
    innerW: window.innerWidth, innerH: window.innerHeight,
    scrollW: document.documentElement.scrollWidth, docH: document.documentElement.scrollHeight,
    imgCount: imgs.length, brokenImages: broken,
    missingAlt: imgs.filter((i) => !i.hasAttribute("alt")).length,
    lazyCount: imgs.filter((i) => i.loading === "lazy").length,
    lang: document.documentElement.lang || "", title: (document.title || "").slice(0, 120),
    metaDescription: (document.querySelector('meta[name="description"]')?.getAttribute("content") || "").slice(0, 120),
    h1Count: h1s.length, h1: h1 ? (h1.innerText || "").trim().slice(0, 90) : "", h1Visible,
    mainCount: document.querySelectorAll("main").length,
    ctaCount: document.querySelectorAll("a[href], button").length,
    linksCount: document.querySelectorAll("a[href]").length,
    sectionCount: document.querySelectorAll("section").length,
  };
};

const bool = (v, msg) => { if (!v) failures.push(msg); return !!v; };

const browser = await chromium.launch({ headless: true });
try {
  for (const vp of VIEWPORTS) {
    const vres = { default: null, reduced: null, noJs: null };

    // ---------------- default motion ----------------
    {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      const log = { consoleErrors: [], pageErrors: [], failedRequests: [] };
      attachLog(page, log);
      await page.goto(URL_, { waitUntil: "load", timeout: 60000 });
      await settle(page, 1000);
      await scrollThrough(page, vp.height);
      const checks = await page.evaluate(pageChecks);
      await page.screenshot({ path: path.join(SCREENS, `${vp.label}-default-fold.png`) });
      await page.screenshot({ path: path.join(SCREENS, `${vp.label}-default-full.png`), fullPage: true });
      vres.default = { ...checks, log };
      bool(log.consoleErrors.length === 0, `${vp.label}: ${log.consoleErrors.length} console error(s)`);
      bool(log.pageErrors.length === 0, `${vp.label}: ${log.pageErrors.length} page error(s)`);
      bool(log.failedRequests.length === 0, `${vp.label}: ${log.failedRequests.length} failed request(s)`);
      bool(checks.brokenImages.length === 0, `${vp.label}: ${checks.brokenImages.length} broken image(s)`);
      bool(checks.scrollW <= checks.innerW + 1, `${vp.label}: horizontal overflow ${checks.scrollW}px > ${checks.innerW}px`);
      bool(checks.h1Count === 1, `${vp.label}: expected exactly one h1, found ${checks.h1Count}`);
      bool(!!checks.lang, `${vp.label}: <html lang> missing`);
      bool(!!checks.title, `${vp.label}: <title> missing`);
      bool(checks.h1Visible, `${vp.label}: h1 is not visible after load`);
      if (checks.missingAlt > 0) warnings.push(`${vp.label}: ${checks.missingAlt} image(s) without alt`);
      await ctx.close();
    }

    // ---------------- prefers-reduced-motion ----------------
    {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, reducedMotion: "reduce" });
      const page = await ctx.newPage();
      const log = { consoleErrors: [], pageErrors: [], failedRequests: [] };
      attachLog(page, log);
      await page.goto(URL_, { waitUntil: "load", timeout: 60000 });
      await settle(page, 800);
      await scrollThrough(page, vp.height);
      const checks = await page.evaluate(pageChecks);
      await page.screenshot({ path: path.join(SCREENS, `${vp.label}-reduced-fold.png`) });
      await page.screenshot({ path: path.join(SCREENS, `${vp.label}-reduced-full.png`), fullPage: true });
      vres.reduced = { ...checks, log };
      bool(checks.scrollW <= checks.innerW + 1, `${vp.label} reduced-motion: horizontal overflow ${checks.scrollW}px`);
      bool(checks.h1Visible, `${vp.label} reduced-motion: h1 is not visible`);
      bool(checks.brokenImages.length === 0, `${vp.label} reduced-motion: ${checks.brokenImages.length} broken image(s)`);
      bool(log.consoleErrors.length === 0, `${vp.label} reduced-motion: ${log.consoleErrors.length} console error(s)`);
      await ctx.close();
    }

    // ---------------- JavaScript disabled ----------------
    {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, javaScriptEnabled: false });
      const page = await ctx.newPage();
      await page.goto(URL_, { waitUntil: "load", timeout: 60000 });
      await page.waitForTimeout(600);
      const checks = await page.evaluate(pageChecks);
      await page.screenshot({ path: path.join(SCREENS, `${vp.label}-nojs-full.png`), fullPage: true });
      vres.noJs = checks;
      bool(checks.scrollW <= checks.innerW + 1, `${vp.label} no-JS: horizontal overflow ${checks.scrollW}px`);
      bool(checks.h1Count === 1 && !!checks.h1, `${vp.label} no-JS: hero h1 missing from the prerendered HTML`);
      bool(checks.h1Visible, `${vp.label} no-JS: h1 is not visible without JavaScript`);
      bool(checks.ctaCount > 0, `${vp.label} no-JS: no CTA/link present without JavaScript`);
      await ctx.close();
    }

    report.viewports[vp.label] = vres;
  }

  // ---------------- keyboard pass (first viewport) ----------------
  {
    const vp = VIEWPORTS[0];
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(URL_, { waitUntil: "load", timeout: 60000 });
    await settle(page, 700);
    const stops = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      await page.waitForTimeout(60);
      stops.push(await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return { tag: "BODY", id: "", visible: false };
        const cs = getComputedStyle(el);
        const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== "none");
        return { tag: el.tagName, id: el.id || "", text: (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 40), visible: !!ring };
      }));
    }
    const meaningful = stops.filter((s) => s.tag !== "BODY");
    report.keyboard = { viewport: vp.label, stops, focusableStops: meaningful.length, visibleStops: meaningful.filter((s) => s.visible).length };
    bool(meaningful.length >= 3, `keyboard: only ${meaningful.length} focus stop(s) reached in 12 Tabs`);
    if (meaningful.length > 0 && meaningful.filter((s) => s.visible).length === 0) warnings.push("keyboard: no focus-visible indicator detected on the first focus stops");
    await ctx.close();
  }

  // ---------------- snapshot for audit.py / dna.py ----------------
  if (args.snapshot) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(URL_, { waitUntil: "load", timeout: 60000 });
    await page.waitForTimeout(400);
    let html = await page.content();
    const linkRe = /<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi;
    const links = html.match(linkRe) || [];
    let inlined = 0;
    for (const tag of links) {
      const m = tag.match(/href=["']([^"']+)["']/i);
      if (!m) continue;
      try {
        const abs = new URL(m[1], page.url()).toString();
        if (!/^https?:/i.test(abs)) continue;
        const resp = await ctx.request.get(abs);
        if (!resp.ok()) continue;
        const css = await resp.text();
        html = html.replace(tag, `<style data-src="${m[1].replace(/"/g, "")}">\n${css}\n</style>`);
        inlined++;
      } catch { /* leave the link as-is */ }
    }
    const snapPath = path.join(OUT, "snapshot.html");
    fs.writeFileSync(snapPath, html, "utf8");
    report.snapshot = { path: snapPath, bytes: Buffer.byteLength(html), stylesheetsInlined: inlined };
    await ctx.close();
  }
} finally {
  await browser.close();
}

report.ok = failures.length === 0;
fs.writeFileSync(path.join(OUT, "verify-report.json"), JSON.stringify(report, null, 1), "utf8");

for (const vp of VIEWPORTS) {
  const d = report.viewports[vp.label].default;
  const n = report.viewports[vp.label].noJs;
  console.log(`${vp.label}  default: h1=${d.h1Count} imgs=${d.imgCount} broken=${d.brokenImages.length} overflow=${d.scrollW - d.innerW} errors=${d.log.consoleErrors.length + d.log.pageErrors.length + d.log.failedRequests.length} | reduced: ok=${report.viewports[vp.label].reduced.brokenImages.length === 0} | no-JS: h1="${n.h1.slice(0, 32)}" cta=${n.ctaCount} overflow=${n.scrollW - n.innerW}`);
}
if (report.keyboard) console.log(`keyboard  stops=${report.keyboard.focusableStops} visible=${report.keyboard.visibleStops} (${report.keyboard.viewport})`);
if (report.snapshot) console.log(`snapshot  ${report.snapshot.path} (${report.snapshot.bytes} bytes, ${report.snapshot.stylesheetsInlined} stylesheet(s) inlined)`);
for (const w of warnings) console.log("WARN  " + w);
for (const f of failures) console.log("FAIL  " + f);
console.log(report.ok ? `\nverify-report.json: OK (${VIEWPORTS.length} viewports, 0 failures, ${warnings.length} warning(s))` : `\nverify-report.json: ${failures.length} failure(s)`);
process.exit(report.ok ? 0 : 1);
