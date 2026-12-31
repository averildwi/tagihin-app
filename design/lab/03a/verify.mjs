/* 03A lab verification + captures (Playwright).
 * Usage: node design/lab/03a/verify.mjs
 * Writes screenshots and verify-report.json to design/evidence/03a/.
 */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/LOQ 31/AppData/Local/Temp/opencode/l2-tools/node_modules/playwright');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LAB = pathToFileURL(path.join(__dirname, 'index.html')).href;
const OUT = path.resolve(__dirname, '..', '..', 'evidence', '03a');
fs.mkdirSync(OUT, { recursive: true });

const VARIANTS = ['a', 'b', 'c'];
const VIEWPORTS = [
  { label: '360x640', w: 360, h: 640 },
  { label: '768x1024', w: 768, h: 1024 },
  { label: '1024x768', w: 1024, h: 768 },
  { label: '1280x800', w: 1280, h: 800 },
];

const report = { lab: LAB, generatedAt: new Date().toISOString(), variants: {}, interactions: {}, mobileMenu: {}, keyboard: {}, reducedMotion: {}, failures: [] };
const fail = (msg) => report.failures.push(msg);
const url = (v) => `${LAB}?v=${v}&chrome=0`;

function watch(page, bag) {
  page.on('console', (m) => {
    if (m.type() === 'error') bag.push(`console: ${m.text().slice(0, 200)}`);
  });
  page.on('pageerror', (e) => bag.push(`pageerror: ${String(e).slice(0, 200)}`));
  page.on('requestfailed', (r) => bag.push(`requestfailed: ${r.url().slice(-90)}`));
}

const measure = () => {
  const vw = window.innerWidth;
  const visible = (el) => {
    const c = getComputedStyle(el);
    if (c.display === 'none' || c.visibility === 'hidden' || Number(c.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
  const dupIds = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
  const sec = document.querySelector('.v:not([hidden])');
  const overRight = [];
  const fitFail = [];
  sec.querySelectorAll('*').forEach((el) => {
    if (!visible(el)) return;
    const r = el.getBoundingClientRect();
    if (r.right > vw + 1 || r.left < -1) {
      if (!el.closest('.skip')) overRight.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} [${Math.round(r.left)},${Math.round(r.right)}]`);
    }
  });
  sec.querySelectorAll('[data-fit]').forEach((el) => {
    const p = el.parentElement;
    const r = el.getBoundingClientRect();
    const pr = p.getBoundingClientRect();
    if (r.right > pr.right + 0.5 || r.left < pr.left - 0.5) fitFail.push(`${el.textContent.trim()} (${Math.round(r.left)}-${Math.round(r.right)} vs parent ${Math.round(pr.left)}-${Math.round(pr.right)})`);
    if (el.scrollWidth > el.clientWidth + 1) fitFail.push(`${el.textContent.trim()} scrollW ${el.scrollWidth} > clientW ${el.clientWidth}`);
  });
  const targetFail = [];
  let targetCount = 0;
  sec.querySelectorAll('button, a[href], select, input, textarea, [role="button"]').forEach((el) => {
    if (el.closest('.switcher')) return;
    if (!visible(el)) return;
    const r = el.getBoundingClientRect();
    targetCount += 1;
    if (r.height < 43.5) targetFail.push(`${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 28)}" h=${r.height.toFixed(1)}`);
  });
  return {
    vw,
    scrollW: document.documentElement.scrollWidth,
    overflowX: document.documentElement.scrollWidth - vw,
    dupIds,
    overRight: [...new Set(overRight)].slice(0, 8),
    fitFail,
    targetFail,
    targetCount,
    fonts: {
      geist: document.fonts.check('16px "Geist"'),
      mono: document.fonts.check('16px "Geist Mono"'),
      status: document.fonts.status,
    },
    h1: sec.querySelector('[data-view="dashboard"] h1')?.textContent || '',
    bg: getComputedStyle(sec).backgroundColor,
    color: getComputedStyle(sec).color,
    font: getComputedStyle(sec).fontFamily,
  };
};

const visibleRows = () =>
  [...document.querySelectorAll('.v:not([hidden]) [data-qlist] > li')].filter((li) => !li.hidden).length;

const browser = await chromium.launch({ headless: true });

/* ---------------- Capture + geometry per variant/viewport ---------------- */
for (const v of VARIANTS) {
  report.variants[v] = {};
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
    const page = await ctx.newPage();
    const errs = [];
    watch(page, errs);
    await page.goto(url(v), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(120);
    const info = await page.evaluate(measure);
    report.variants[v][vp.label] = { ...info, errors: [...errs] };
    if (info.overflowX > 0) fail(`${v} ${vp.label}: horizontal overflow ${info.overflowX}px ${info.overRight.join(', ')}`);
    if (info.dupIds.length) fail(`${v} ${vp.label}: duplicate ids ${info.dupIds.join(', ')}`);
    if (info.fitFail.length) fail(`${v} ${vp.label}: fit fail ${info.fitFail.join(' | ')}`);
    if (info.targetFail.length) fail(`${v} ${vp.label}: targets < 44px: ${info.targetFail.join(' | ')}`);
    if (info.overRight.length) fail(`${v} ${vp.label}: elements past viewport ${info.overRight.join(', ')}`);
    if (errs.length) fail(`${v} ${vp.label}: errors ${errs.join(' | ')}`);
    if (!info.fonts.geist || !info.fonts.mono) fail(`${v} ${vp.label}: fonts not loaded`);

    await page.screenshot({ path: path.join(OUT, `${v}_${vp.label}_full.png`), fullPage: true });
    if (vp.label === '360x640' || vp.label === '1280x800') {
      await page.screenshot({ path: path.join(OUT, `${v}_${vp.label}_fold.png`), fullPage: false });
    }
    await ctx.close();
  }
}

/* ---------------- Interaction flow at 1280x800 ---------------- */
for (const v of VARIANTS) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errs = [];
  watch(page, errs);
  await page.goto(url(v), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  const out = { steps: {}, errors: [] };
  const step = (k, val) => {
    out.steps[k] = val;
  };

  step('initial', await page.evaluate(() => ({
    resultHidden: document.querySelector('.v:not([hidden]) [data-result]').hidden,
    rows: 0,
    count: document.querySelector('.v:not([hidden]) [data-queue-count]').textContent,
    pageInfo: document.querySelector('.v:not([hidden]) [data-page-info]').textContent,
  })));
  step('initial', { ...out.steps.initial, rows: await page.evaluate(visibleRows) });

  // agent check
  await page.evaluate(() => document.querySelector('.v:not([hidden]) [data-check]').click());
  await page.waitForTimeout(60);
  step('checkPending', await page.evaluate(() => {
    const b = document.querySelector('.v:not([hidden]) [data-check]');
    return { label: b.querySelector('[data-check-label]').textContent, busy: b.getAttribute('aria-busy'), disabled: b.getAttribute('aria-disabled') };
  }));
  await page.waitForTimeout(950);
  step('checkDone', await page.evaluate(() => {
    const s = document.querySelector('.v:not([hidden])');
    const r = s.querySelector('[data-result]');
    const b = s.querySelector('[data-check]');
    return { label: b.querySelector('[data-check-label]').textContent, busy: b.getAttribute('aria-busy'), resultHidden: r.hidden, resultText: r.innerText.replace(/\s+/g, ' ').trim().slice(0, 140), live: s.querySelector('[data-live]').textContent };
  }));
  await page.screenshot({ path: path.join(OUT, `${v}_1280x800_after-check.png`) });
  if (out.steps.checkDone.resultHidden) fail(`${v}: result still hidden after check`);
  if (out.steps.checkPending.busy !== 'true') fail(`${v}: aria-busy missing while checking`);
  if (out.steps.checkDone.label !== 'Jalankan cek agent') fail(`${v}: check label not restored`);

  // filter
  await page.selectOption('.v:not([hidden]) [data-kind]', 'REVIEW_PROPOSAL');
  await page.click('.v:not([hidden]) [data-filter] button[type="submit"]');
  await page.waitForTimeout(120);
  step('filtered', {
    rows: await page.evaluate(visibleRows),
    count: await page.textContent('.v:not([hidden]) [data-queue-count]'),
    pageInfo: await page.textContent('.v:not([hidden]) [data-page-info]'),
    resetHidden: await page.evaluate(() => document.querySelector('.v:not([hidden]) [data-reset]').hidden),
  });
  await page.screenshot({ path: path.join(OUT, `${v}_1280x800_filtered.png`) });
  if (out.steps.filtered.rows !== 1 || out.steps.filtered.count !== '1') fail(`${v}: filter did not narrow to 1 row`);

  // reset
  await page.click('.v:not([hidden]) [data-reset]');
  await page.waitForTimeout(100);
  step('reset', {
    rows: await page.evaluate(visibleRows),
    count: await page.textContent('.v:not([hidden]) [data-queue-count]'),
    pageInfo: await page.textContent('.v:not([hidden]) [data-page-info]'),
    resetHidden: await page.evaluate(() => document.querySelector('.v:not([hidden]) [data-reset]').hidden),
  });
  if (out.steps.reset.rows !== 3 || out.steps.reset.count !== '5') fail(`${v}: reset did not restore page 1`);

  // pagination
  await page.click('.v:not([hidden]) [data-pages] button[aria-label="Halaman 2"]');
  await page.waitForTimeout(100);
  step('page2', { rows: await page.evaluate(visibleRows), pageInfo: await page.textContent('.v:not([hidden]) [data-page-info]') });
  if (out.steps.page2.rows !== 2) fail(`${v}: page 2 rows != 2`);
  await page.click('.v:not([hidden]) [data-pages] button[aria-label="Halaman sebelumnya"]');
  await page.waitForTimeout(100);
  step('page1Again', { rows: await page.evaluate(visibleRows), pageInfo: await page.textContent('.v:not([hidden]) [data-page-info]') });

  // open queue row -> placeholder -> back
  await page.click('.v:not([hidden]) [data-qlist] > li:not([hidden]) .btn-buka');
  await page.waitForTimeout(120);
  step('placeholder', await page.evaluate(() => {
    const s = document.querySelector('.v:not([hidden])');
    return { title: s.querySelector('[data-ph-title]').textContent, pg: s.querySelector('[data-ph-pg]').textContent, phVisible: !s.querySelector('[data-view="placeholder"]').hidden, dashHidden: s.querySelector('[data-view="dashboard"]').hidden, focused: document.activeElement === s.querySelector('[data-back]') };
  }));
  await page.screenshot({ path: path.join(OUT, `${v}_1280x800_placeholder.png`) });
  if (!out.steps.placeholder.phVisible || !out.steps.placeholder.dashHidden) fail(`${v}: placeholder not shown`);
  await page.click('.v:not([hidden]) [data-back]');
  await page.waitForTimeout(120);
  step('back', await page.evaluate(() => {
    const s = document.querySelector('.v:not([hidden])');
    return { dashVisible: !s.querySelector('[data-view="dashboard"]').hidden, phHidden: s.querySelector('[data-view="placeholder"]').hidden, activeNav: s.querySelector('.nav-i.is-active, .topnav a.is-active')?.textContent.trim() || '' };
  }));
  if (!out.steps.back.dashVisible) fail(`${v}: back did not return to dashboard`);

  // nav link -> placeholder -> back (mobile nav excluded at desktop except C mnav hidden; use desktop nav)
  await page.click('.v:not([hidden]) .nav-i[data-target="Klien"], .v:not([hidden]) .topnav a[data-target="Klien"]');
  await page.waitForTimeout(100);
  step('navKlien', await page.evaluate(() => {
    const s = document.querySelector('.v:not([hidden])');
    return { title: s.querySelector('[data-ph-title]').textContent, pg: s.querySelector('[data-ph-pg]').textContent };
  }));
  await page.click('.v:not([hidden]) [data-back]');
  await page.waitForTimeout(100);

  out.errors = errs;
  if (errs.length) fail(`${v} interaction errors: ${errs.join(' | ')}`);
  report.interactions[v] = out;
  await ctx.close();
}

/* ---------------- Mobile menu at 360x640 ---------------- */
for (const v of VARIANTS) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 } });
  const page = await ctx.newPage();
  const errs = [];
  watch(page, errs);
  await page.goto(url(v), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
  await page.click('.v:not([hidden]) [data-menu-toggle]');
  await page.waitForTimeout(320);
  const open = await page.evaluate(() => {
    const s = document.querySelector('.v:not([hidden])');
    const side = s.querySelector('.side');
    const mnav = s.querySelector('.mnav');
    const box = (side || mnav).getBoundingClientRect();
    return { menuOpen: s.hasAttribute('data-menu-open'), expanded: s.querySelector('[data-menu-toggle]').getAttribute('aria-expanded'), panel: side ? 'side' : 'mnav', panelVisible: !!(side ? getComputedStyle(side).visibility === 'visible' : getComputedStyle(mnav).display !== 'none'), box: { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.width), h: Math.round(box.height) }, overflow: document.documentElement.scrollWidth - innerWidth };
  });
  report.mobileMenu[v] = { ...open, errors: errs };
  await page.screenshot({ path: path.join(OUT, `${v}_360x640_menu.png`) });
  if (!open.menuOpen || !open.panelVisible) fail(`${v}: mobile menu did not open`);
  if (open.overflow > 0) fail(`${v}: mobile menu overflow ${open.overflow}`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(260);
  const closed = await page.evaluate(() => {
    const s = document.querySelector('.v:not([hidden])');
    return { menuOpen: s.hasAttribute('data-menu-open'), expanded: s.querySelector('[data-menu-toggle]').getAttribute('aria-expanded') };
  });
  report.mobileMenu[v].closed = closed;
  if (closed.menuOpen || closed.expanded !== 'false') fail(`${v}: menu did not close on Escape`);
  await ctx.close();
}

/* ---------------- Keyboard: skip link first ---------------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(url('a'), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(120);
  const kb = await page.evaluate(() => {
    const el = document.activeElement;
    const c = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return { tag: el.tagName, text: (el.textContent || '').trim().slice(0, 40), cls: el.className, outline: `${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor}`, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
  });
  report.keyboard = kb;
  if (!String(kb.cls).includes('skip') || !kb.outline.includes('solid')) fail(`keyboard: first Tab is not the visible skip link (${JSON.stringify(kb)})`);
  if (!kb.text.includes('Lewati')) fail('keyboard: skip link text missing');
  await ctx.close();
}

/* ---------------- Reduced motion at 360x640 ---------------- */
for (const v of VARIANTS) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(url(v), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.querySelector('.v:not([hidden]) [data-check]').click());
  await page.waitForTimeout(950);
  const rm = await page.evaluate(() => {
    const s = document.querySelector('.v:not([hidden])');
    return { resultHidden: s.querySelector('[data-result]').hidden, overflow: document.documentElement.scrollWidth - innerWidth, h1: s.querySelector('h1').textContent };
  });
  report.reducedMotion[v] = rm;
  if (rm.resultHidden || rm.overflow > 0) fail(`${v} reduced motion: ${JSON.stringify(rm)}`);
  await ctx.close();
}

await browser.close();
report.ok = report.failures.length === 0;
fs.writeFileSync(path.join(OUT, 'verify-report.json'), JSON.stringify(report, null, 2));
console.log(report.ok ? 'VERIFY: PASS' : `VERIFY: FAIL (${report.failures.length})`);
for (const [v, vp] of Object.entries(report.variants)) {
  for (const [label, i] of Object.entries(vp)) {
    console.log(`${v} ${label.padEnd(9)} overflow=${i.overflowX} dup=${i.dupIds.length} targets=${i.targetCount} failT=${i.targetFail.length} fit=${i.fitFail.length} fonts=${i.fonts.geist && i.fonts.mono} bg=${i.bg} h1="${i.h1}"`);
  }
}
for (const f of report.failures) console.log(' -', f);
process.exit(report.ok ? 0 : 1);
