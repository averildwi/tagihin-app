/* Direction B — 03F K2 geometry QA for shared controls: bounding-box assertions + 3× zoom crops.
 * Usage: node design/lab/03a/geometry-qa.mjs
 * Writes design/evidence/03a-b/geometry-qa.json and zoom-*.png. */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/LOQ 31/AppData/Local/Temp/opencode/l2-tools/node_modules/playwright');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, '..', '..', 'evidence', '03a-b');
fs.mkdirSync(OUT, { recursive: true });
const DASH = pathToFileURL(path.join(__dirname, 'index.html')).href;
const LAB = pathToFileURL(path.join(__dirname, 'b-pages.html')).href;
const DASH_B = `${DASH}?v=b&chrome=0`;

const TARGETS = [
  { name: 'dash-primary', url: DASH_B, sel: '[data-check]', kind: 'button-center' },
  { name: 'dash-select', url: DASH_B, sel: '#b-kind', kind: 'field' },
  { name: 'dash-row-action', url: DASH_B, sel: '.btn-buka', kind: 'button' },
  { name: 'dash-pagination-current', url: DASH_B, sel: '[data-pages] .pg[aria-current="true"]', kind: 'button-center' },
  { name: 'dash-nav-item', url: DASH_B, sel: '.nav-i.is-active', kind: 'nav' },
  { name: 'dash-version-chip', url: DASH_B, sel: '.p-ver', kind: 'chip' },
  { name: 'dash-row-card', url: DASH_B, sel: '.qi', kind: 'rowcard' },
  { name: 'auth-primary', url: `${LAB}?p=auth&state=default&chrome=0`, sel: '[data-auth-submit]', kind: 'button-center' },
  { name: 'auth-input', url: `${LAB}?p=auth&state=default&chrome=0`, sel: '#auth-email', kind: 'field' },
  { name: 'invoice-primary', url: `${LAB}?p=invoice&state=open&chrome=0`, sel: '[data-copy]:visible', kind: 'button-center' },
  { name: 'invoice-row-action', url: `${LAB}?p=invoice&state=open&chrome=0`, sel: '.empty-in .linkbtn', kind: 'button' },
  { name: 'invoice-badge', url: `${LAB}?p=invoice&state=review&chrome=0`, sel: '.inv-key .badge:visible', kind: 'badge' },
  { name: 'proposal-approve', url: `${LAB}?p=proposal&state=filled&chrome=0`, sel: '[data-approve]:visible', kind: 'button-center' },
  { name: 'proposal-input', url: `${LAB}?p=proposal&state=filled&chrome=0`, sel: '#prop-due', kind: 'field' },
  { name: 'public-primary', url: `${LAB}?p=public&state=open&chrome=0`, sel: '[data-qr-prepare]', kind: 'button-center' },
  { name: 'public-badge', url: `${LAB}?p=public&state=open&chrome=0`, sel: '.doc-head .badge:visible', kind: 'badge' },
];

const GROUPS = [
  { name: 'dash-pager-gaps', url: DASH_B, sel: '[data-pages] button', axis: 'x', expect: 4 },
  { name: 'auth-form-gaps', url: `${LAB}?p=auth&state=default&chrome=0`, sel: '[data-auth-form] > *', axis: 'y', expect: 16 },
  { name: 'proposal-dec-actions-gaps', url: `${LAB}?p=proposal&state=filled&chrome=0`, sel: '[data-s="filled"] .dec-actions .btn', axis: 'y', expect: 8 },
];

const report = { generatedAt: new Date().toISOString(), purpose: '03F K2 geometry QA for direction B shared controls (containment, overflow, target height, optical centre, equal gaps, 3x zoom crops)', ok: true, targets: [], groups: [], zooms: [], failures: [] };
const fail = (m) => report.failures.push(m);

const browser = await chromium.launch({ headless: true });

for (const t of TARGETS) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  await page.goto(t.url, { waitUntil: 'load' });
  await page.evaluate(async () => {
    await Promise.all([document.fonts.load('16px "Geist"'), document.fonts.load('16px "Geist Mono"')]);
    await document.fonts.ready;
  });
  await page.waitForTimeout(100);
  const selector = t.sel.endsWith(':visible') ? `${t.sel.replace(/:visible$/, '')} >> visible=true` : `${t.sel} >> visible=true`;
  const loc = page.locator(selector).first();
  if ((await loc.count()) === 0) {
    fail(`${t.name}: element not found (${t.sel})`);
    await ctx.close();
    continue;
  }
  await loc.scrollIntoViewIfNeeded();
  await page.waitForTimeout(80);
  const m = await page.evaluate(({ sel, kind }) => {
    const visible = (el) => {
      const c = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0;
    };
    const sec = document.querySelector('.pgsec:not([hidden]), .v:not([hidden])');
    const base = sel.replace(/:visible$/, '');
    const el = [...sec.querySelectorAll(base)].find(visible);
    if (!el) return { error: 'not found' };
    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const rects = [];
    let n;
    while ((n = walker.nextNode())) {
      if (!n.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 0.5 && r.height > 0.5) rects.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    }
    const text = rects.reduce((a, r) => a ? { left: Math.min(a.left, r.left), right: Math.max(a.right, r.right), top: Math.min(a.top, r.top), bottom: Math.max(a.bottom, r.bottom) } : { left: r.left, right: r.right, top: r.top, bottom: r.bottom }, null);
    const icon = el.querySelector('svg');
    const ir = icon && visible(icon) ? icon.getBoundingClientRect() : null;
    const out = {
      kind,
      tag: el.tagName.toLowerCase(),
      cls: String(el.className).slice(0, 48),
      text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40),
      rect: { x: +rect.x.toFixed(1), y: +rect.y.toFixed(1), w: +rect.width.toFixed(1), h: +rect.height.toFixed(1) },
      radius: cs.borderTopLeftRadius,
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      overflow: el.scrollWidth - el.clientWidth,
    };
    const checks = [];
    const ok = (cond, label, val) => checks.push({ label, val, pass: !!cond });
    if (text) {
      const inRect = text.left >= rect.left - 0.75 && text.right <= rect.right + 0.75 && text.top >= rect.top - 0.75 && text.bottom <= rect.bottom + 0.75;
      out.textGaps = { left: +(text.left - rect.left).toFixed(1), right: +(rect.right - text.right).toFixed(1), top: +(text.top - rect.top).toFixed(1), bottom: +(rect.bottom - text.bottom).toFixed(1) };
      out.textCenterDY = +(((text.top + text.bottom) / 2) - (rect.top + rect.height / 2)).toFixed(2);
      ok(inRect, 'text contained', out.textGaps);
    }
    const interactive = ['button-center', 'button', 'field', 'nav'].includes(kind);
    if (interactive) ok(rect.height >= 43.5, 'height >= 44', +rect.height.toFixed(1));
    ok(el.scrollWidth <= el.clientWidth + 1, 'no horizontal overflow', { scrollW: el.scrollWidth, clientW: el.clientWidth });
    if (kind === 'button-center' || kind === 'badge' || kind === 'chip') {
      const gl = Math.min(text ? text.left : rect.left, ir ? ir.left : Infinity);
      const gr = Math.max(text ? text.right : rect.right, ir ? ir.right : -Infinity);
      out.groupCenterDX = +(((gl + gr) / 2) - (rect.left + rect.width / 2)).toFixed(2);
      const tol = kind === 'button-center' ? 1.6 : 1.2;
      ok(Math.abs(out.groupCenterDX) <= tol, `content centred dx <= ${tol}`, out.groupCenterDX);
    }
    if (kind === 'badge' || kind === 'chip') {
      if (kind === 'badge') ok(rect.height >= 23.5, 'badge min-height 24', +rect.height.toFixed(1));
      if (text) {
        out.padSymmetryDiff = +Math.abs((text.left - rect.left) - (rect.right - text.right)).toFixed(2);
        ok(out.padSymmetryDiff <= 1.6, 'horizontal padding symmetry <= 1.6', out.padSymmetryDiff);
      }
    }
    if (kind === 'button-center' || kind === 'button' || kind === 'nav') {
      if (ir && text) {
        out.iconTextDeltaY = +Math.abs(((ir.top + ir.bottom) / 2) - ((text.top + text.bottom) / 2)).toFixed(2);
        ok(out.iconTextDeltaY <= 1.6, 'icon/text centre delta <= 1.6', out.iconTextDeltaY);
      }
      if (text) ok(Math.abs(out.textCenterDY) <= 1.6, 'text vertical centre <= 1.6', out.textCenterDY);
    }
    if (kind === 'field') {
      ok(rect.height >= 43.5 && rect.height <= 60, 'field height 44..60', +rect.height.toFixed(1));
      ok(parseFloat(cs.borderTopLeftRadius) >= 11.5, 'field radius >= 12', cs.borderTopLeftRadius);
      ok(parseFloat(cs.borderTopWidth) <= 1.2 && parseFloat(cs.borderTopWidth) >= 0.8, 'field border 1px', cs.borderTopWidth);
    }
    if (kind === 'rowcard') {
      const inside = [...el.querySelectorAll('*')].filter(visible).every((c) => {
        const r = c.getBoundingClientRect();
        return r.left >= rect.left - 0.75 && r.right <= rect.right + 0.75 && r.top >= rect.top - 0.75 && r.bottom <= rect.bottom + 0.75;
      });
      ok(inside, 'all descendants contained', inside);
      ok(rect.height >= 75.5, 'row card min-height 76', +rect.height.toFixed(1));
    }
    out.checks = checks;
    out.pass = checks.every((c) => c.pass);
    return out;
  }, { sel: t.sel, kind: t.kind });
  const zoom = `zoom-${t.name}.png`;
  await loc.screenshot({ path: path.join(OUT, zoom) });
  report.zooms.push(zoom);
  report.targets.push({ name: t.name, url: t.url.replace(/^.*\//, ''), ...m, zoom });
  if (m.error || !m.pass) fail(`${t.name}: ${m.error || JSON.stringify(m.checks.filter((c) => !c.pass))}`);
  await ctx.close();
}

for (const g of GROUPS) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(g.url, { waitUntil: 'load' });
  await page.evaluate(async () => {
    await Promise.all([document.fonts.load('16px "Geist"'), document.fonts.load('16px "Geist Mono"')]);
    await document.fonts.ready;
  });
  await page.waitForTimeout(100);
  const m = await page.evaluate(({ sel, axis }) => {
    const visible = (el) => {
      const c = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0;
    };
    const sec = document.querySelector('.pgsec:not([hidden]), .v:not([hidden])');
    const els = [...sec.querySelectorAll(sel)].filter(visible);
    const rects = els.map((el) => el.getBoundingClientRect());
    const gaps = [];
    for (let i = 1; i < rects.length; i += 1) gaps.push(+(axis === 'x' ? rects[i].left - rects[i - 1].right : rects[i].top - rects[i - 1].bottom).toFixed(2));
    return { count: els.length, gaps, spread: gaps.length ? +(Math.max(...gaps) - Math.min(...gaps)).toFixed(2) : 0 };
  }, { sel: g.sel, axis: g.axis });
  const pass = m.count >= 2 && m.spread <= 0.6 && m.gaps.every((x) => Math.abs(x - g.expect) <= 0.75);
  report.groups.push({ name: g.name, axis: g.axis, expectedGap: g.expect, ...m, pass });
  if (!pass) fail(`${g.name}: gaps ${JSON.stringify(m.gaps)} expected ${g.expect} (spread ${m.spread})`);
  await ctx.close();
}

await browser.close();
report.ok = report.failures.length === 0;
fs.writeFileSync(path.join(OUT, 'geometry-qa.json'), JSON.stringify(report, null, 2));
console.log(report.ok ? 'GEOMETRY-QA: PASS' : `GEOMETRY-QA: FAIL (${report.failures.length})`);
for (const t of report.targets) console.log(`  ${t.name.padEnd(26)} ${t.pass ? 'PASS' : 'FAIL'} h=${t.rect && t.rect.h} dx=${t.groupCenterDX ?? '-'} dy=${t.textCenterDY ?? '-'} iconDY=${t.iconTextDeltaY ?? '-'} zoom=${t.zoom}`);
for (const g of report.groups) console.log(`  group ${g.name.padEnd(28)} ${g.pass ? 'PASS' : 'FAIL'} gaps=${JSON.stringify(g.gaps)} spread=${g.spread}`);
for (const f of report.failures) console.log(' -', f);
process.exit(report.ok ? 0 : 1);
