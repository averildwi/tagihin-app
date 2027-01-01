/* PG-WS-5 Invoices 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-WS-5/verify.mjs
 * Requires the shared synthetic fixture (design/evidence/07/PG-WS-1/fixture.mjs on :3998) and the app build (next start on :3002).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/LOQ 31/AppData/Local/Temp/opencode/l2-tools/node_modules/playwright');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = __dirname;
const APP = process.env.APP_URL ?? 'http://127.0.0.1:3002';
const FX = process.env.FIXTURE_URL ?? 'http://127.0.0.1:3998';
const PATHNAME = '/invoices';
const PC1 = 'a1111111-1111-4111-8111-111111111111';
const PC2 = 'a2222222-2222-4222-8222-222222222222';
const PC4 = 'a4444444-4444-4444-8444-444444444444';
const UNKNOWN = 'a9999999-9999-4999-8999-999999999999';
const CREATED_ID = '1a2b3c4d-0000-4000-8000-000000000901';
const CREATED_REF = 'INV-2027-101';
const DETAIL_PATH = `/invoices/manage/${CREATED_ID}`;
const C2_REFS = ['INV-2026-122', 'INV-2026-119', 'INV-2026-116', 'INV-2026-113', 'INV-2026-110', 'INV-2026-107', 'INV-2026-104', 'INV-2026-101'];
const RANGE_ERROR = 'Rentang jatuh tempo tidak valid. Periksa tanggal dari dan sampai.';
const AMBIGUOUS = 'Invoice belum bisa dipastikan tersimpan. Periksa daftar sebelum mencoba lagi.';

const report = {
  pg: 'PG-WS-5',
  generatedAt: new Date().toISOString(),
  app: APP,
  checks: [],
  failures: [],
  captures: [],
  metrics: {},
  states: {},
  interactions: {},
  keyboard: {},
  reducedMotion: {},
  consoleErrors: [],
};
let failures = 0;

function check(id, pass, detail) {
  report.checks.push({ id, pass: Boolean(pass), detail });
  if (!pass) {
    failures += 1;
    report.failures.push(`${id}: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`);
  }
  console.log(`${pass ? 'PASS' : 'FAIL'} ${id}${detail !== undefined && !pass ? ' -> ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
}

async function setFixture(name, extra = {}) {
  const res = await fetch(`${FX}/__scenario`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, delayMs: 0, readsDelayMs: 0, agentDelayMs: 0, authDelayMs: 0, proposalDelayMs: 0, publicDelayMs: 0, clientsDelayMs: 0, projectsDelayMs: 0, invoicesDelayMs: 0, ...extra }),
  });
  if (!res.ok) throw new Error(`fixture scenario failed: ${res.status}`);
}
async function adjustFixture(extra) {
  const res = await fetch(`${FX}/__scenario`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(extra),
  });
  if (!res.ok) throw new Error(`fixture adjust failed: ${res.status}`);
}

function watch(page, bag) {
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) {
      bag.push(`console: ${m.text().slice(0, 200)}`);
    }
  });
  page.on('pageerror', (e) => bag.push(`pageerror: ${String(e).slice(0, 200)}`));
}

async function capture(page, name, { fullPage = true } = {}) {
  const file = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: file, fullPage });
  report.captures.push(path.basename(file));
}

const geometry = () => {
  const round = (n) => Math.round(n * 10) / 10;
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('[inert]');
  };
  const interactive = [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [role="button"], [role="tab"]')]
    .filter(visible)
    .filter((el) => !/\bsr-only\b/.test(el.className));
  const smallTargets = interactive
    .map((el) => {
      const r = el.getBoundingClientRect();
      return { text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 32), w: round(r.width), h: round(r.height) };
    })
    .filter((t) => t.h < 44 || t.w < 44);
  const textElements = [...document.querySelectorAll('body *')].filter((el) => {
    if (!visible(el)) return false;
    return [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
  });
  const fontSizes = textElements.map((el) => Number.parseFloat(getComputedStyle(el).fontSize));
  const minFont = Math.min(...fontSizes);
  const tinyTexts = textElements
    .filter((el) => Number.parseFloat(getComputedStyle(el).fontSize) < 12)
    .map((el) => ({ text: (el.textContent || '').trim().slice(0, 40), size: getComputedStyle(el).fontSize }));
  const filledPrimary = interactive.filter((el) => getComputedStyle(el).backgroundColor === 'rgb(79, 70, 229)').length;
  function parseRgb(value) {
    const m = value.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const parts = m[1].split(',').map((v) => Number.parseFloat(v));
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
  }
  function luminance({ r, g, b }) {
    const ch = (v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
  }
  function ratio(fg, bg) {
    const l1 = luminance(fg);
    const l2 = luminance(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function backgroundOf(el) {
    let node = el;
    while (node && node !== document.documentElement) {
      const bg = parseRgb(getComputedStyle(node).backgroundColor);
      if (bg && bg.a >= 0.99) return bg;
      node = node.parentElement;
    }
    return { r: 248, g: 250, b: 252, a: 1 };
  }
  const contrast = [];
  for (const el of textElements) {
    if (el.closest('[aria-disabled="true"], [disabled], [data-disabled]')) continue;
    const s = getComputedStyle(el);
    const fg = parseRgb(s.color);
    if (!fg) continue;
    const bg = backgroundOf(el);
    const r = ratio(fg, bg);
    const size = Number.parseFloat(s.fontSize);
    const weight = Number.parseInt(s.fontWeight, 10);
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const need = large ? 3 : 4.5;
    contrast.push({ text: (el.textContent || '').trim().slice(0, 32), ratio: Math.round(r * 100) / 100, need, pass: r >= need });
  }
  const contrastFailures = contrast.filter((c) => !c.pass);
  const nested = document.querySelectorAll(
    '.rounded-card .rounded-card, .rounded-card .rounded-panel, .rounded-card .rounded-row, .rounded-panel .rounded-card, .rounded-panel .rounded-row, .rounded-row .rounded-row, .rounded-row .rounded-panel, .rounded-row .rounded-card',
  ).length;
  const rect = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return { top: round(r.top), bottom: round(r.bottom), height: round(r.height), width: round(r.width), left: round(r.left), radius: s.borderRadius, padding: s.padding };
  };
  const colCount = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return 0;
    return getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length;
  };
  const rows = [...document.querySelectorAll('#invoices-list ul[role="list"] > li')];
  const firstRowCols = rows[0] ? getComputedStyle(rows[0]).gridTemplateColumns.split(' ').filter(Boolean).length : 0;
  return {
    viewport: { w: window.innerWidth, h: window.innerHeight },
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    h1: document.querySelectorAll('h1').length,
    h1Text: document.querySelector('h1')?.textContent?.trim(),
    filledPrimary,
    smallTargets,
    minFont,
    tinyTexts,
    contrastMin: Math.min(...contrast.map((c) => c.ratio)),
    contrastFailures,
    nestedCards: nested,
    activeNav: [...document.querySelectorAll('nav[aria-label="Navigasi workspace"] a[aria-current]')].map((a) => `${a.textContent.trim()}:${a.getAttribute('aria-current')}`),
    rows: rows.length,
    firstRowCols,
    filterCols: colCount('section[aria-label="Filter daftar invoice"] form > div'),
    formCols: colCount('#invoice-create form'),
    headerRect: rect('main .page-enter > header'),
    filterRect: rect('section[aria-label="Filter daftar invoice"]'),
    listRect: rect('#invoices-list'),
    formRect: rect('#invoice-create'),
    rowRect: rect('#invoices-list ul[role="list"] > li'),
    paginationRect: rect('nav[aria-label="Halaman daftar invoice"]'),
  };
};

const browser = await chromium.launch();

async function login(page) {
  await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
  await page.fill('#login-email', 'demo@tagihin.test');
  await page.fill('#login-password', 'rahasia123');
  await Promise.all([
    page.waitForURL((url) => url.pathname === '/', { timeout: 20000 }),
    page.getByRole('button', { name: 'Masuk' }).click(),
  ]);
  await page.waitForSelector('main h1', { timeout: 20000 });
}

async function authed(scenario, { extra = {}, viewport = { width: 1280, height: 800 }, contextOptions = {}, target = PATHNAME, wait = '#invoices-list' } = {}) {
  await setFixture(scenario);
  const context = await browser.newContext({ viewport, ...contextOptions });
  const page = await context.newPage();
  watch(page, report.consoleErrors);
  await login(page);
  if (Object.keys(extra).length > 0) await setFixture(scenario, extra);
  await page.goto(`${APP}${target}`, { waitUntil: 'domcontentloaded' });
  if (wait) await page.waitForSelector(wait, { timeout: 20000 });
  await page.waitForTimeout(250);
  return { context, page };
}

const headerToggle = (page) => page.locator('main .page-enter > header button');

function instrument(page) {
  const log = { posts: [], rsc: [] };
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url() === `${APP}/api/proxy/invoices`) {
      let body = null;
      try { body = r.postDataJSON(); } catch { body = null; }
      log.posts.push({ url: r.url().replace(APP, ''), body });
    }
    const h = r.headers();
    if (r.url().startsWith(`${APP}${PATHNAME}`) && (h.rsc === '1' || r.url().includes('_rsc='))) log.rsc.push(r.url().replace(APP, ''));
  });
  return log;
}

async function choose(page, triggerId, optionName) {
  await page.locator(`#${triggerId}`).click();
  await page.getByRole('option', { name: optionName, exact: true }).click();
  await page.waitForTimeout(120);
}

async function openForm(page) {
  await headerToggle(page).click();
  await page.waitForSelector('#invoice-create');
  await page.mouse.move(0, 0);
  await page.waitForTimeout(250);
}

async function fillValidInvoice(page, { client = 'Studio Averil', amount = '1750000', due = '2027-01-20' } = {}) {
  if (client) await choose(page, 'invoice-client', client);
  if (amount !== null) await page.fill('#invoice-amount', amount);
  if (due !== null) await page.fill('#invoice-due', due);
}

try {
  /* ---------- Filled list at four viewports ---------- */
  for (const [name, width, height] of [
    ['1280x800', 1280, 800],
    ['1024x768', 1024, 768],
    ['768x1024', 768, 1024],
    ['360x640', 360, 640],
  ]) {
    const { context, page } = await authed('invoices_filled', { viewport: { width, height } });
    await capture(page, `invoices_filled_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.nestedCards`, g.nestedCards === 0, g.nestedCards);
    check(`geometry.${name}.oneH1`, g.h1 === 1 && g.h1Text === 'Invoices', { h1: g.h1, text: g.h1Text });
    check(`geometry.${name}.onePrimary`, g.filledPrimary === 1, g.filledPrimary);
    check(`geometry.${name}.activeNav`, width >= 1024 ? g.activeNav.length === 1 && g.activeNav[0] === 'Invoice:page' : g.activeNav.length === 0, g.activeNav);
    check(`geometry.${name}.rows`, g.rows === 20 && g.firstRowCols === (width >= 1024 ? 2 : 1), { rows: g.rows, cols: g.firstRowCols });
    check(`geometry.${name}.filterCols`, g.filterCols === (width >= 1100 ? 4 : width >= 768 ? 2 : 1), { filterCols: g.filterCols });
    check(`geometry.${name}.order`, Boolean(g.headerRect && g.filterRect && g.listRect && g.rowRect && g.paginationRect && g.headerRect.bottom <= g.filterRect.top + 1 && g.filterRect.bottom <= g.listRect.top + 1 && g.listRect.top <= g.rowRect.top + 1 && g.rowRect.bottom <= g.paginationRect.top + 1), { header: g.headerRect, filter: g.filterRect, list: g.listRect, row: g.rowRect, pagination: g.paginationRect });
    if (name === '1280x800') {
      check('layout.1280.card', g.listRect && Math.round(g.listRect.width) === 952 && g.listRect.radius === '18px' && Math.round(g.listRect.left) === 292, g.listRect);
    }
    if (name === '1024x768' || name === '768x1024') {
      check(`layout.${name}.card`, g.listRect && Math.round(g.listRect.width) === 696 && g.listRect.radius === '18px', g.listRect);
    }
    if (name === '360x640') {
      check('layout.360.card', g.listRect && Math.round(g.listRect.width) === 328 && g.listRect.radius === '18px' && Math.round(g.listRect.left) === 16, g.listRect);
    }
    await context.close();
  }

  /* ---------- Filled content ---------- */
  {
    const { context, page } = await authed('invoices_filled');
    const content = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('#invoices-list ul[role="list"] > li')];
      const text = (el) => el?.innerText?.replace(/\s+/g, ' ').trim();
      return {
        title: text(document.querySelector('main .page-enter > header')),
        headerButton: document.querySelector('main .page-enter > header button')?.textContent?.trim(),
        expanded: document.querySelector('main .page-enter > header button')?.getAttribute('aria-expanded'),
        filterLabel: document.querySelector('label[for="invoice-filter-client"]')?.textContent?.trim(),
        filterLabels: [...document.querySelectorAll('section[aria-label="Filter daftar invoice"] label')].map((l) => l.textContent?.trim()),
        filterValue: text(document.querySelector('#invoice-filter-client')),
        statusValue: text(document.querySelector('#invoice-filter-status')),
        apply: [...document.querySelectorAll('section[aria-label="Filter daftar invoice"] button[data-variant]')].map((b) => ({ text: b.textContent?.trim(), variant: b.getAttribute('data-variant') })),
        filterReset: [...document.querySelectorAll('section[aria-label="Filter daftar invoice"] a')].filter((a) => a.textContent?.trim() === 'Hapus filter').length,
        cardTitle: text(document.querySelector('#invoices-list h2')),
        count: document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim(),
        first: text(rows[0]),
        second: text(rows[1]),
        third: text(rows[2]),
        fourth: text(rows[3]),
        last: text(rows.at(-1)),
        firstHref: rows[0]?.querySelector('a')?.getAttribute('href'),
        linkHeight: Math.round(rows[0]?.querySelector('a')?.getBoundingClientRect().height ?? 0),
        pagination: text(document.querySelector('nav[aria-label="Halaman daftar invoice"]')),
        current: document.querySelector('nav[aria-label="Halaman daftar invoice"] [aria-current="page"]')?.textContent?.trim(),
        next: document.querySelector('nav[aria-label="Halaman daftar invoice"] a[aria-label="Halaman berikutnya"]')?.getAttribute('href'),
      };
    });
    report.states.filled = content;
    check('state.filled.content', content.title?.includes('Invoices') && content.title?.includes('One-off invoice dan invoice hasil milestone.') && content.headerButton === 'Buat invoice' && content.expanded === 'false' && content.filterLabel === 'Client' && JSON.stringify(content.filterLabels) === JSON.stringify(['Client', 'Status', 'Jatuh tempo dari', 'Jatuh tempo sampai']) && content.filterValue === 'Semua client' && content.statusValue === 'Semua status' && content.apply?.length === 1 && content.apply[0].text === 'Terapkan' && content.apply[0].variant === 'soft' && content.filterReset === 0 && content.cardTitle?.includes('Daftar invoice') && content.count === '23' && content.first === 'INV-2026-123 Belum dibayar Studio Averil Jatuh tempo 5 Jan 2027 Dibuat 30 Des 2026 Rp 1.800.000 Buka invoice INV-2026-123' && content.second === 'INV-2026-122 Lunas Kopi Senja Jatuh tempo 28 Des 2026 Dibuat 28 Des 2026 Rp 2.400.000 Buka invoice INV-2026-122' && content.third === 'INV-2026-121 Belum dibayar Studio Averil Jatuh tempo 20 Jan 2027 Dibuat 27 Des 2026 Rp 1.200.000 Buka invoice INV-2026-121' && content.fourth === 'INV-2026-120 Pembayaran terdeteksi, sedang ditinjau Bintang Kreasi Jatuh tempo 10 Jan 2027 Dibuat 26 Des 2026 Rp 950.000 Buka invoice INV-2026-120' && content.last === 'INV-2026-104 Belum dibayar Kopi Senja Jatuh tempo 22 Jan 2027 Dibuat 24 Nov 2026 Rp 1.600.000 Buka invoice INV-2026-104' && content.firstHref === `/invoices/manage/1a2b3c4d-0000-4000-8000-000000000123` && content.linkHeight === 44 && content.pagination?.startsWith('Halaman 1 dari 2') && content.current === '1' && content.next === '/invoices?page=2', content);
    await context.close();
  }

  /* ---------- Form open, toggle, close ---------- */
  {
    const { context, page } = await authed('invoices_filled');
    await openForm(page);
    const open = await page.evaluate(() => {
      const form = document.querySelector('#invoice-create');
      const filter = document.querySelector('section[aria-label="Filter daftar invoice"]');
      const list = document.querySelector('#invoices-list');
      const toggle = document.querySelector('main .page-enter > header button');
      const submit = form?.querySelector('button[type="submit"]');
      const cancel = [...(form?.querySelectorAll('button') ?? [])].find((b) => b.textContent?.trim() === 'Batal');
      return {
        expanded: toggle?.getAttribute('aria-expanded'),
        controls: toggle?.getAttribute('aria-controls'),
        focus: document.activeElement?.id,
        formTitle: form?.querySelector('h2')?.textContent?.trim(),
        labels: [...(form?.querySelectorAll('label') ?? [])].map((l) => l.textContent?.trim()),
        note: [...(form?.querySelectorAll('p') ?? [])].map((p) => p.textContent?.trim()).find((t) => t?.startsWith('Setelah disimpan')),
        prefix: [...(form?.querySelectorAll('span') ?? [])].find((s) => s.textContent?.trim() === 'Rp')?.textContent?.trim(),
        formBeforeFilter: Boolean(form && filter && form.getBoundingClientRect().bottom <= filter.getBoundingClientRect().top + 1 && filter.getBoundingClientRect().bottom <= list.getBoundingClientRect().top + 1),
        submit: submit ? { text: submit.textContent?.trim(), variant: submit.getAttribute('data-variant'), bg: getComputedStyle(submit).backgroundColor, h: Math.round(submit.getBoundingClientRect().height) } : null,
        cancel: cancel ? { variant: cancel.getAttribute('data-variant'), h: Math.round(cancel.getBoundingClientRect().height) } : null,
        primary: [...document.querySelectorAll('main button')].filter((b) => getComputedStyle(b).backgroundColor === 'rgb(79, 70, 229)').length,
        clientText: document.querySelector('#invoice-client')?.textContent?.trim(),
      };
    });
    report.states.formOpen = open;
    check('state.formOpen', open.expanded === 'true' && open.controls === 'invoice-create' && open.focus === 'invoice-client' && open.formTitle === 'Buat invoice' && JSON.stringify(open.labels) === JSON.stringify(['Client', 'Nominal', 'Jatuh tempo']) && open.note === 'Setelah disimpan, halaman invoice terbuka dengan link publik.' && open.prefix === 'Rp' && open.formBeforeFilter && open.submit?.text === 'Simpan invoice' && open.submit.variant === 'soft' && open.submit.bg === 'rgb(241, 245, 249)' && open.submit.h === 44 && open.cancel?.variant === 'ghost' && open.cancel.h === 44 && open.primary === 1 && open.clientText?.includes('Pilih client'), open);
    await capture(page, 'state_form_open_1280x800');
    const g = await page.evaluate(geometry);
    report.metrics.formOpen = g;
    check('geometry.formOpen', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.nestedCards === 0 && g.filledPrimary === 1 && g.formCols === 2 && g.formRect && g.filterRect && g.listRect && g.formRect.bottom <= g.filterRect.top + 1 && g.filterRect.bottom <= g.listRect.top + 1 && g.formRect.radius === '18px' && Math.round(g.formRect.width) === 952, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, nested: g.nestedCards, cols: g.formCols, form: g.formRect, filter: g.filterRect });
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(250);
    await capture(page, 'state_form_open_768x1024');
    const g768 = await page.evaluate(geometry);
    check('geometry.formOpen768', g768.overflowX <= 0 && g768.smallTargets.length === 0 && g768.contrastFailures.length === 0 && g768.formCols === 2 && g768.formRect && g768.filterRect && g768.formRect.bottom <= g768.filterRect.top + 1 && Math.round(g768.formRect.width) === 696, { overflow: g768.overflowX, targets: g768.smallTargets, cols: g768.formCols, form: g768.formRect });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_form_open_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.formOpen360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0 && g360.formCols === 1 && g360.formRect && g360.filterRect && g360.formRect.bottom <= g360.filterRect.top + 1, { overflow: g360.overflowX, targets: g360.smallTargets, cols: g360.formCols, form: g360.formRect });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(150);
    await page.fill('#invoice-amount', '1200000');
    await page.getByRole('button', { name: 'Batal' }).click();
    await page.waitForTimeout(250);
    const closed = await page.evaluate(() => ({
      form: Boolean(document.querySelector('#invoice-create')),
      expanded: document.querySelector('main .page-enter > header button')?.getAttribute('aria-expanded'),
      focus: document.activeElement?.textContent?.trim(),
    }));
    report.states.formClosed = closed;
    check('state.formClosed', !closed.form && closed.expanded === 'false' && closed.focus === 'Buat invoice', closed);
    await openForm(page);
    const reopened = await page.evaluate(() => ({ client: document.querySelector('#invoice-client')?.textContent?.trim(), amount: document.querySelector('#invoice-amount')?.value, due: document.querySelector('#invoice-due')?.value, focus: document.activeElement?.id }));
    check('state.formReopenedCleared', reopened.client?.includes('Pilih client') && reopened.amount === '' && reopened.due === '' && reopened.focus === 'invoice-client', reopened);
    await headerToggle(page).click();
    await page.waitForTimeout(200);
    check('state.formToggleCloses', (await page.locator('#invoice-create').count()) === 0 && (await headerToggle(page).getAttribute('aria-expanded')) === 'false', 'closed by header toggle');
    await context.close();
  }

  /* ---------- Create 400 validation ---------- */
  {
    const { context, page } = await authed('invoices_filled');
    const log = instrument(page);
    await openForm(page);
    await fillValidInvoice(page, { client: null, amount: null, due: null });
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForSelector('#invoice-client-error');
    await page.waitForTimeout(250);
    const local = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#invoice-create [role="alert"]')].map((el) => el.textContent?.trim()),
      error: document.querySelector('#invoice-client-error')?.textContent?.trim(),
      invalid: document.querySelector('#invoice-client')?.getAttribute('aria-invalid'),
      described: document.querySelector('#invoice-client')?.getAttribute('aria-describedby'),
      focus: document.activeElement?.id,
    }));
    report.states.create400ClientLocal = { ...local, posts: log.posts.length };
    check('state.create400ClientLocal', JSON.stringify(local.alerts) === JSON.stringify(['Client wajib dipilih.']) && local.invalid === 'true' && local.described === 'invoice-client-error' && local.focus === 'invoice-client' && log.posts.length === 0, report.states.create400ClientLocal);
    await capture(page, 'state_create_400_client_1280x800');

    await choose(page, 'invoice-client', 'Studio Averil');
    await page.waitForTimeout(150);
    const clearedClient = await page.evaluate(() => ({ error: Boolean(document.querySelector('#invoice-client-error')), invalid: document.querySelector('#invoice-client')?.getAttribute('aria-invalid') }));
    check('state.createErrorClearsOnSelect', !clearedClient.error && clearedClient.invalid === null, clearedClient);

    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForSelector('#invoice-amount-error');
    await page.waitForTimeout(300);
    const required = await page.evaluate(() => ({
      amount: document.querySelector('#invoice-amount-error')?.textContent?.trim(),
      due: document.querySelector('#invoice-due-error')?.textContent?.trim(),
      amountInvalid: document.querySelector('#invoice-amount')?.getAttribute('aria-invalid'),
      dueInvalid: document.querySelector('#invoice-due')?.getAttribute('aria-invalid'),
      amountDescribed: document.querySelector('#invoice-amount')?.getAttribute('aria-describedby'),
      dueDescribed: document.querySelector('#invoice-due')?.getAttribute('aria-describedby'),
      focus: document.activeElement?.id,
      alerts: [...document.querySelectorAll('#invoice-create [role="alert"]')].map((el) => el.textContent?.trim()),
      client: document.querySelector('#invoice-client')?.textContent?.trim(),
    }));
    report.states.create400Required = required;
    check('state.create400Required', required.amount === 'Nominal harus berupa angka rupiah bulat lebih dari 0.' && required.due === 'Jatuh tempo wajib diisi.' && required.amountInvalid === 'true' && required.dueInvalid === 'true' && required.amountDescribed === 'invoice-amount-error' && required.dueDescribed === 'invoice-due-error' && required.focus === 'invoice-amount' && JSON.stringify(required.alerts) === JSON.stringify(['Nominal harus berupa angka rupiah bulat lebih dari 0.', 'Jatuh tempo wajib diisi.']) && required.client?.includes('Studio Averil'), required);
    await capture(page, 'state_create_400_required_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.create400', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });

    await page.fill('#invoice-amount', 'abc');
    await page.fill('#invoice-due', '2027-01-20');
    const cleared = await page.evaluate(() => ({ amount: Boolean(document.querySelector('#invoice-amount-error')), due: Boolean(document.querySelector('#invoice-due-error')), focus: document.activeElement?.id }));
    check('state.createErrorClearsOnType', !cleared.amount && !cleared.due && cleared.focus === 'invoice-due', cleared);
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForSelector('#invoice-amount-error');
    await page.waitForTimeout(300);
    const amount = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#invoice-create [role="alert"]')].map((el) => el.textContent?.trim()),
      client: document.querySelector('#invoice-client')?.textContent?.trim(),
      amountValue: document.querySelector('#invoice-amount')?.value,
      dueValue: document.querySelector('#invoice-due')?.value,
      focus: document.activeElement?.id,
    }));
    report.states.create400Amount = amount;
    check('state.create400Amount', JSON.stringify(amount.alerts) === JSON.stringify(['Nominal harus berupa angka rupiah bulat lebih dari 0.']) && amount.client?.includes('Studio Averil') && amount.amountValue === 'abc' && amount.dueValue === '2027-01-20' && amount.focus === 'invoice-amount', amount);
    await capture(page, 'state_create_400_amount_1280x800');

    await page.fill('#invoice-amount', '12.5');
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForSelector('#invoice-amount-error');
    await page.waitForTimeout(300);
    const fraction = await page.evaluate(() => ({ error: document.querySelector('#invoice-amount-error')?.textContent?.trim(), value: document.querySelector('#invoice-amount')?.value }));
    check('state.create400AmountFraction', fraction.error === 'Nominal harus berupa angka rupiah bulat lebih dari 0.' && fraction.value === '12.5', fraction);

    await page.fill('#invoice-amount', '0');
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForFunction(() => document.querySelector('#invoice-create button[type="submit"]')?.textContent?.trim() === 'Simpan invoice', null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const zero = await page.evaluate(() => ({ error: document.querySelector('#invoice-amount-error')?.textContent?.trim(), value: document.querySelector('#invoice-amount')?.value, alerts: [...document.querySelectorAll('#invoice-create [role="alert"]')].map((el) => el.textContent?.trim()) }));
    check('state.create400AmountZero', zero.error === 'Nominal harus berupa angka rupiah bulat lebih dari 0.' && zero.value === '0' && JSON.stringify(zero.alerts) === JSON.stringify(['Nominal harus berupa angka rupiah bulat lebih dari 0.']), zero);
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_filled');
    await openForm(page);
    await fillValidInvoice(page, { amount: '500000', due: null });
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForSelector('#invoice-due-error');
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      error: document.querySelector('#invoice-due-error')?.textContent?.trim(),
      amountError: Boolean(document.querySelector('#invoice-amount-error')),
      clientError: Boolean(document.querySelector('#invoice-client-error')),
      focus: document.activeElement?.id,
      invalid: document.querySelector('#invoice-due')?.getAttribute('aria-invalid'),
      described: document.querySelector('#invoice-due')?.getAttribute('aria-describedby'),
      value: document.querySelector('#invoice-due')?.value,
    }));
    report.states.create400DueMissing = state;
    check('state.create400DueMissing', state.error === 'Jatuh tempo wajib diisi.' && !state.amountError && !state.clientError && state.focus === 'invoice-due' && state.invalid === 'true' && state.described === 'invoice-due-error' && state.value === '', state);

    await page.fill('#invoice-due', '2027-01-20');
    await adjustFixture({ invoicesDelayMs: 600 });
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForURL((url) => url.pathname === DETAIL_PATH, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    check('state.createDueMissingRecovers', (await page.locator('main h1').textContent())?.trim() === CREATED_REF, 'created after fixing due date');
    await adjustFixture({ invoicesDelayMs: 0 });
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_create_client_missing');
    const log = instrument(page);
    await openForm(page);
    await fillValidInvoice(page);
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForSelector('#invoice-client-error');
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      error: document.querySelector('#invoice-client-error')?.textContent?.trim(),
      alerts: [...document.querySelectorAll('#invoice-create [role="alert"]')].map((el) => el.textContent?.trim()),
      focus: document.activeElement?.id,
      clientInvalid: document.querySelector('#invoice-client')?.getAttribute('aria-invalid'),
      amount: document.querySelector('#invoice-amount')?.value,
      due: document.querySelector('#invoice-due')?.value,
      text: document.querySelector('#invoice-client')?.textContent?.trim(),
    }));
    report.states.create400ClientMissing = { ...state, posts: log.posts.length };
    check('state.create400ClientMissing', state.error === 'Client tidak ditemukan.' && JSON.stringify(state.alerts) === JSON.stringify(['Client tidak ditemukan.']) && state.focus === 'invoice-client' && state.clientInvalid === 'true' && state.amount === '1750000' && state.due === '2027-01-20' && state.text?.includes('Studio Averil') && log.posts.length === 1, report.states.create400ClientMissing);
    await capture(page, 'state_create_400_client_missing_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_create_due_invalid');
    await openForm(page);
    await fillValidInvoice(page);
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForSelector('#invoice-due-error');
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      error: document.querySelector('#invoice-due-error')?.textContent?.trim(),
      alerts: [...document.querySelectorAll('#invoice-create [role="alert"]')].map((el) => el.textContent?.trim()),
      focus: document.activeElement?.id,
      dueValue: document.querySelector('#invoice-due')?.value,
      amount: document.querySelector('#invoice-amount')?.value,
    }));
    report.states.create400DueInvalid = state;
    check('state.create400DueInvalid', state.error === 'Tanggal jatuh tempo tidak valid.' && JSON.stringify(state.alerts) === JSON.stringify(['Tanggal jatuh tempo tidak valid.']) && state.focus === 'invoice-due' && state.dueValue === '2027-01-20' && state.amount === '1750000', state);
    await capture(page, 'state_create_400_due_invalid_1280x800');
    await context.close();
  }

  /* ---------- Create success: payload, pending, single flight, navigate, list reread ---------- */
  {
    const { context, page } = await authed('invoices_filled');
    const log = instrument(page);
    await openForm(page);
    await fillValidInvoice(page);
    await adjustFixture({ invoicesDelayMs: 800 });
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForTimeout(200);
    const busy = await page.evaluate(() => {
      const btn = document.querySelector('#invoice-create button[type="submit"]');
      const svg = btn?.querySelector('svg');
      return {
        text: btn?.textContent?.trim(),
        disabled: btn?.disabled,
        ariaBusy: btn?.getAttribute('aria-busy'),
        spinner: svg ? getComputedStyle(svg).animationName : null,
        clientDisabled: document.querySelector('#invoice-client')?.disabled,
        amountDisabled: document.querySelector('#invoice-amount')?.disabled,
        dueDisabled: document.querySelector('#invoice-due')?.disabled,
        cancelDisabled: [...document.querySelectorAll('#invoice-create button')].find((b) => b.textContent?.trim() === 'Batal')?.disabled,
        live: [...document.querySelectorAll('#invoice-create [role="status"]')].map((el) => el.textContent?.trim()).filter(Boolean),
      };
    });
    report.states.createSubmitting = busy;
    check('state.createSubmitting', busy.text === 'Menyimpan invoice…' && busy.disabled && busy.ariaBusy === 'true' && busy.spinner === 'spin' && busy.clientDisabled && busy.amountDisabled && busy.dueDisabled && busy.cancelDisabled && busy.live.includes('Menyimpan invoice.'), busy);
    await page.evaluate(() => {
      const form = document.querySelector('#invoice-create form');
      form.requestSubmit();
      form.requestSubmit();
    });
    await capture(page, 'state_create_submitting_1280x800');
    await page.waitForURL((url) => url.pathname === DETAIL_PATH, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await page.waitForTimeout(400);
    const detail = await page.evaluate(() => ({
      url: location.pathname,
      h1: document.querySelector('h1')?.textContent?.trim(),
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim(),
      back: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Semua invoice')?.getAttribute('href'),
    }));
    report.states.createdDetail = { url: detail.url, h1: detail.h1, back: detail.back, hasFields: detail.text.includes('Rp 1.750.000') && detail.text.includes('Studio Averil') && detail.text.includes('Belum dibayar') && detail.text.includes('20 Jan 2027') && detail.text.includes('Salin link publik') };
    check('state.createNavigatesToInvoice', detail.url === DETAIL_PATH && detail.h1 === CREATED_REF && detail.back === '/invoices' && report.states.createdDetail.hasFields, report.states.createdDetail);
    check('state.createSingleFlight', log.posts.length === 1, log.posts.length);
    const posted = log.posts[0]?.body;
    report.states.createPayload = posted;
    check('state.createPayload', posted?.clientId === PC1 && posted?.amountIdr === '1750000' && posted?.dueOn === '2027-01-20' && JSON.stringify(Object.keys(posted ?? {}).sort()) === JSON.stringify(['amountIdr', 'clientId', 'dueOn']), posted);
    await capture(page, 'state_created_detail_1280x800');
    await adjustFixture({ invoicesDelayMs: 0 });

    await page.getByRole('link', { name: 'Semua invoice' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME, { timeout: 20000 });
    await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 20 && document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim() === '24', null, { timeout: 20000 });
    await page.waitForTimeout(350);
    const back = await page.evaluate(() => ({
      first: document.querySelector('#invoices-list ul[role="list"] > li')?.innerText.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim(),
      rows: document.querySelectorAll('#invoices-list ul[role="list"] > li').length,
      pagination: document.querySelector('nav[aria-label="Halaman daftar invoice"] p')?.textContent?.trim(),
    }));
    report.states.afterCreateList = back;
    check('state.afterCreateListReread', /^INV-2027-101 Belum dibayar Studio Averil Jatuh tempo 20 Jan 2027 Dibuat \d{1,2} \w{3} \d{4} Rp 1\.750\.000 Buka invoice INV-2027-101$/.test(back.first ?? '') && back.count === '24' && back.rows === 20 && back.pagination === 'Halaman 1 dari 2', back);
    await capture(page, 'state_after_create_list_1280x800');
    await context.close();
  }

  /* ---------- Create failures: 429, 404, 403, ambiguous 500/network, 401 ---------- */
  {
    const { context, page } = await authed('invoices_create_429');
    await openForm(page);
    await fillValidInvoice(page);
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForSelector('#invoice-create [role="alert"]');
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#invoice-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      amount: document.querySelector('#invoice-amount')?.value,
      due: document.querySelector('#invoice-due')?.value,
      disabled: document.querySelector('#invoice-create button[type="submit"]')?.disabled,
      text: document.querySelector('#invoice-create button[type="submit"]')?.textContent?.trim(),
    }));
    report.states.create429 = state;
    check('state.create429', state.alerts.includes('Terlalu banyak percobaan. Coba lagi nanti.') && state.amount === '1750000' && state.due === '2027-01-20' && state.disabled === false && state.text === 'Simpan invoice', state);
    await capture(page, 'state_create_429_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_create_404');
    const log = instrument(page);
    await openForm(page);
    await fillValidInvoice(page);
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForSelector('#invoice-create [role="alert"]');
    await page.waitForFunction(() => document.querySelector('#invoice-create button[type="submit"]')?.textContent?.trim() === 'Simpan invoice', null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#invoice-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      amount: document.querySelector('#invoice-amount')?.value,
      disabled: document.querySelector('#invoice-create button[type="submit"]')?.disabled,
      formOpen: Boolean(document.querySelector('#invoice-create')),
    }));
    report.states.create404 = { ...state, rsc: log.rsc.length };
    check('state.create404', state.alerts.includes('Client tidak ditemukan.') && state.amount === '1750000' && state.disabled === false && state.formOpen && log.rsc.length >= 1, report.states.create404);
    await capture(page, 'state_create_404_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_create_403');
    await openForm(page);
    await fillValidInvoice(page);
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForSelector('#invoice-create [role="alert"]');
    await page.waitForFunction(() => document.querySelector('#invoice-create button[type="submit"]')?.textContent?.trim() === 'Simpan invoice', null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => ({
      title: document.querySelector('#invoice-create [role="alert"] p')?.textContent?.trim(),
      alertRole: document.querySelector('#invoice-create [role="alert"]')?.getAttribute('role'),
      action: [...document.querySelectorAll('#invoice-create [role="alert"] a')].map((a) => ({ text: a.textContent?.trim(), href: a.getAttribute('href') })),
      amount: document.querySelector('#invoice-amount')?.value,
      listVisible: Boolean(document.querySelector('#invoices-list ul[role="list"]')),
      formOpen: Boolean(document.querySelector('#invoice-create')),
    }));
    report.states.create403 = state;
    check('state.create403', state.title === 'Anda tidak memiliki akses ke data ini.' && state.alertRole === 'alert' && state.action.length === 1 && state.action[0].text === 'Kembali ke dashboard' && state.action[0].href === '/' && state.amount === '1750000' && state.listVisible && state.formOpen, state);
    await capture(page, 'state_create_403_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_create_500');
    const log = instrument(page);
    await openForm(page);
    await fillValidInvoice(page);
    await adjustFixture({ readsDelayMs: 700 });
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForSelector('#invoice-create [role="alert"]');
    await page.waitForTimeout(150);
    const during = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#invoice-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      button: document.querySelector('#invoice-create button[type="submit"]')?.textContent?.trim(),
      disabled: document.querySelector('#invoice-create button[type="submit"]')?.disabled,
      spinner: (() => { const svg = document.querySelector('#invoice-create button[type="submit"] svg'); return svg ? getComputedStyle(svg).animationName : null; })(),
      amount: document.querySelector('#invoice-amount')?.value,
      due: document.querySelector('#invoice-due')?.value,
      formOpen: Boolean(document.querySelector('#invoice-create')),
    }));
    report.states.create500During = { ...during, rsc: log.rsc.length };
    check('state.create500During', during.alerts.includes(AMBIGUOUS) && during.button === 'Memuat daftar…' && during.disabled === true && during.spinner === 'spin' && during.amount === '1750000' && during.due === '2027-01-20' && during.formOpen, during);
    await capture(page, 'state_create_ambiguous_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.createAmbiguous', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await page.waitForFunction(() => document.querySelector('#invoice-create button[type="submit"]')?.textContent?.trim() === 'Simpan invoice', null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const after = await page.evaluate(() => ({
      button: document.querySelector('#invoice-create button[type="submit"]')?.textContent?.trim(),
      disabled: document.querySelector('#invoice-create button[type="submit"]')?.disabled,
      rows: document.querySelectorAll('#invoices-list ul[role="list"] > li').length,
      count: document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim(),
    }));
    report.states.create500After = { ...after, rsc: log.rsc.length };
    check('state.create500Reread', after.disabled === false && after.button === 'Simpan invoice' && log.rsc.length >= 1 && after.rows === 20 && after.count === '23', report.states.create500After);
    await adjustFixture({ readsDelayMs: 0 });
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_create_network');
    const log = instrument(page);
    await openForm(page);
    await fillValidInvoice(page);
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForSelector('#invoice-create [role="alert"]');
    await page.waitForTimeout(200);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#invoice-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      amount: document.querySelector('#invoice-amount')?.value,
    }));
    report.states.createNetwork = state;
    check('state.createNetwork', state.alerts.includes(AMBIGUOUS) && state.amount === '1750000', state);
    await page.waitForFunction(() => document.querySelector('#invoice-create button[type="submit"]')?.textContent?.trim() === 'Simpan invoice', null, { timeout: 10000 });
    await page.waitForTimeout(250);
    check('state.createNetworkReread', log.rsc.length >= 1 && (await page.evaluate(() => document.querySelector('#invoice-create button[type="submit"]')?.disabled)) === false, { rsc: log.rsc.length });
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_create_401', { target: `${PATHNAME}?status=OPEN`, wait: '#invoices-list ul[role="list"]' });
    await openForm(page);
    await fillValidInvoice(page);
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForSelector('#login-email', { timeout: 15000 });
    await page.waitForTimeout(400);
    const login = await page.evaluate(() => ({
      url: location.pathname + location.search,
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 180),
      email: document.querySelector('#login-email')?.value,
    }));
    report.states.create401 = login;
    check('state.create401', login.url === '/login?returnTo=%2Finvoices%3Fstatus%3DOPEN&expired=1' && login.text?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.') && login.email === '', login);
    await capture(page, 'state_create_401_login_1280x800');
    await context.close();
  }

  /* ---------- Read errors, retry, 403, 401 ---------- */
  for (const [scenario, name, description] of [
    ['invoices_read_error', 'readError', 'Muat ulang daftar invoice.'],
    ['invoices_read_network', 'readNetwork', 'Muat ulang daftar invoice.'],
    ['invoices_read_429', 'read429', 'Terlalu banyak percobaan. Coba lagi nanti.'],
  ]) {
    const { context, page } = await authed(scenario);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#invoices-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      rows: document.querySelectorAll('#invoices-list ul[role="list"] > li').length,
      header: document.querySelector('main .page-enter > header button')?.textContent?.trim(),
      headerDisabled: document.querySelector('main .page-enter > header button')?.disabled,
      retry: [...document.querySelectorAll('#invoices-list button')].some((b) => b.textContent?.trim() === 'Coba lagi'),
      filter: Boolean(document.querySelector('section[aria-label="Filter daftar invoice"]')),
      h1: document.querySelector('h1')?.textContent?.trim(),
    }));
    report.states[name] = state;
    check(`state.${name}`, state.alerts.some((a) => a?.includes('Daftar invoice belum bisa dimuat') && a?.includes(description)) && state.rows === 0 && state.header === 'Buat invoice' && state.headerDisabled === false && state.retry && state.filter && state.h1 === 'Invoices', state);
    if (name === 'readError') {
      await capture(page, 'state_read_error_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.readError', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
      await setFixture('invoices_filled');
      await page.getByRole('button', { name: 'Coba lagi' }).click();
      await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 20, null, { timeout: 15000 });
      await page.waitForTimeout(300);
      check('state.readRetry', (await page.locator('#invoices-list').innerText()).includes('INV-2026-123'), 'retry recovered');
    }
    if (name === 'readNetwork') await capture(page, 'state_read_network_1280x800');
    if (name === 'read429') await capture(page, 'state_read_429_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_clients_error');
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#invoices-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      rows: document.querySelectorAll('#invoices-list ul[role="list"] > li').length,
      headerDisabled: document.querySelector('main .page-enter > header button')?.disabled,
      retry: [...document.querySelectorAll('#invoices-list button')].some((b) => b.textContent?.trim() === 'Coba lagi'),
      filterOptions: document.querySelector('#invoice-filter-client')?.innerText.replace(/\s+/g, ' ').trim(),
    }));
    report.states.clientsError = state;
    check('state.clientsError', state.alerts.some((a) => a?.includes('Daftar invoice belum bisa dimuat') && a?.includes('Muat ulang daftar invoice.')) && state.rows === 0 && state.headerDisabled === true && state.retry && state.filterOptions?.includes('Semua client'), state);
    await capture(page, 'state_clients_error_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_forbidden', { wait: 'main h1' });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      text: document.querySelector('main')?.textContent?.replace(/\s+/g, ' ').trim(),
      back: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Kembali ke dashboard')?.getAttribute('href'),
      list: Boolean(document.querySelector('#invoices-list')),
      filter: Boolean(document.querySelector('section[aria-label="Filter daftar invoice"]')),
      addButtons: [...document.querySelectorAll('main button')].filter((b) => b.textContent?.trim() === 'Buat invoice').length,
      rows: document.querySelectorAll('#invoices-list ul li').length,
    }));
    report.states.forbidden = state;
    check('state.forbidden', state.h1 === 'Anda tidak memiliki akses ke data ini' && state.text?.includes('Akunmu tidak punya izin untuk membuka data ini.') && state.back === '/' && !state.list && !state.filter && state.addButtons === 0 && state.rows === 0, state);
    await capture(page, 'state_forbidden_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.forbidden', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Anda tidak memiliki akses ke data ini' && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_filled');
    await setFixture('invoices_read_401');
    await page.goto(`${APP}${PATHNAME}?status=OPEN`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForSelector('#login-email', { timeout: 15000 });
    await page.waitForTimeout(500);
    const state = await page.evaluate(() => ({
      url: location.pathname + location.search,
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 200),
    }));
    report.states.read401 = state;
    check('state.read401', state.url === '/login?returnTo=%2Finvoices%3Fstatus%3DOPEN&expired=1' && state.text?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.'), state);
    await capture(page, 'state_session_expired_login_1280x800');
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await page.goto(`${APP}${PATHNAME}`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, email: Boolean(document.querySelector('#login-email')) }));
    report.states.unauthenticated = state;
    check('state.unauthenticatedRedirect', state.url === '/login?returnTo=%2Finvoices' && state.email, state);
    await context.close();
  }

  /* ---------- Empty / no clients ---------- */
  {
    const { context, page } = await authed('invoices_empty');
    const empty = await page.evaluate(() => ({
      text: document.querySelector('#invoices-list')?.innerText.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim(),
      cta: [...document.querySelectorAll('#invoices-list button')].map((b) => ({ text: b.textContent?.trim(), variant: b.getAttribute('data-variant') })),
      primary: [...document.querySelectorAll('main button')].filter((b) => getComputedStyle(b).backgroundColor === 'rgb(79, 70, 229)').length,
    }));
    report.states.empty = empty;
    check('state.empty', empty.text?.includes('Belum ada invoice') && empty.text?.includes('Buat invoice pertama untuk mulai menagih client.') && empty.count === '0' && empty.cta.length === 1 && empty.cta[0].text === 'Buat invoice' && empty.cta[0].variant === 'soft' && empty.primary === 1, empty);
    await capture(page, 'state_empty_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.empty', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_empty_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.empty360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0, { overflow: g360.overflowX, targets: g360.smallTargets, contrast: g360.contrastMin });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.locator('#invoices-list').getByRole('button', { name: 'Buat invoice' }).click();
    await page.mouse.move(0, 0);
    await page.waitForSelector('#invoice-create');
    await page.waitForTimeout(250);
    const opened = await page.evaluate(() => ({
      focus: document.activeElement?.id,
      emptyCta: [...document.querySelectorAll('#invoices-list button')].filter((b) => b.textContent?.trim() === 'Buat invoice').length,
      formBeforeFilter: document.querySelector('#invoice-create').getBoundingClientRect().bottom <= document.querySelector('section[aria-label="Filter daftar invoice"]').getBoundingClientRect().top + 1,
    }));
    report.states.emptyFormOpen = opened;
    check('state.emptyFormOpen', opened.focus === 'invoice-client' && opened.emptyCta === 0 && opened.formBeforeFilter, opened);
    await capture(page, 'state_empty_form_1280x800');
    await fillValidInvoice(page, { client: 'Studio Averil', amount: '750000', due: '2027-01-12' });
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForURL((url) => url.pathname === DETAIL_PATH, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    check('state.emptyCreateNavigates', (await page.locator('main h1').textContent())?.trim() === CREATED_REF && (await page.evaluate(() => location.pathname)) === DETAIL_PATH, 'created from empty state');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_no_clients');
    const empty = await page.evaluate(() => ({
      text: document.querySelector('#invoices-list')?.innerText.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim(),
    }));
    await capture(page, 'state_no_clients_1280x800');
    await page.locator('#invoice-filter-client').click();
    await page.waitForTimeout(200);
    const options = await page.evaluate(() => [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent?.trim()));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    report.states.noClients = { ...empty, options };
    check('state.noClients.list', empty.text?.includes('Belum ada invoice') && empty.text?.includes('Buat invoice') && empty.count === '0' && JSON.stringify(options) === JSON.stringify(['Semua client']), { text: empty.text?.slice(0, 160), options });
    await page.locator('#invoices-list').getByRole('button', { name: 'Buat invoice' }).click();
    await page.mouse.move(0, 0);
    await page.waitForSelector('#invoice-create');
    await page.waitForTimeout(250);
    const form = await page.evaluate(() => {
      const link = [...document.querySelectorAll('#invoice-create a')].find((a) => a.textContent?.trim() === 'Tambah client');
      return {
        select: Boolean(document.querySelector('#invoice-client')),
        notice: [...document.querySelectorAll('#invoice-create span')].find((s) => s.textContent?.trim() === 'Belum ada client')?.textContent?.trim(),
        link: link?.getAttribute('href'),
        linkHeight: Math.round(link?.getBoundingClientRect().height ?? 0),
        submitDisabled: document.querySelector('#invoice-create button[type="submit"]')?.disabled,
        amountField: Boolean(document.querySelector('#invoice-amount')),
        dueField: Boolean(document.querySelector('#invoice-due')),
        focus: document.activeElement?.id,
      };
    });
    report.states.noClientsForm = form;
    check('state.noClients.form', !form.select && form.notice === 'Belum ada client' && form.link === '/clients' && form.linkHeight >= 44 && form.submitDisabled === true && form.amountField && form.dueField && form.focus === 'invoice-amount', form);
    await capture(page, 'state_no_clients_form_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.noClientsForm', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_no_clients_form_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.noClientsForm360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0, { overflow: g360.overflowX, targets: g360.smallTargets });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.locator('#invoice-create').getByRole('link', { name: 'Tambah client' }).click();
    await page.waitForURL((url) => url.pathname === '/clients', { timeout: 15000 });
    await page.waitForSelector('#clients-list', { timeout: 15000 });
    check('state.noClients.linkToClients', (await page.locator('main h1').textContent())?.trim() === 'Clients', 'navigated to PG-WS-2');
    await context.close();
  }

  /* ---------- Filter, pagination, invalid filter ---------- */
  {
    const { context, page } = await authed('invoices_filled');
    await choose(page, 'invoice-filter-client', 'Kopi Senja');
    await page.locator('section[aria-label="Filter daftar invoice"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('clientId') === PC2, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 8, null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const filtered = await page.evaluate(() => ({
      url: location.pathname + location.search,
      refs: [...document.querySelectorAll('#invoices-list ul[role="list"] > li p.font-mono')].map((p) => p.textContent?.trim()),
      count: document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim(),
      filterValue: document.querySelector('#invoice-filter-client')?.innerText.replace(/\s+/g, ' ').trim(),
      resets: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus filter').map((el) => ({ tag: el.tagName, href: el.getAttribute('href') })),
      pagination: Boolean(document.querySelector('nav[aria-label="Halaman daftar invoice"]')),
    }));
    report.interactions.filter = filtered;
    check('filter.apply', filtered.url === `/invoices?clientId=${PC2}` && JSON.stringify(filtered.refs) === JSON.stringify(C2_REFS) && filtered.count === '8' && filtered.filterValue?.includes('Kopi Senja') && filtered.resets.length === 1 && filtered.resets[0].href === '/invoices' && !filtered.pagination, filtered);
    await capture(page, 'state_filtered_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.filtered', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1 && g.rows === 8, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
    await page.locator('section[aria-label="Filter daftar invoice"]').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const cleared = await page.evaluate(() => ({ rows: document.querySelectorAll('#invoices-list ul[role="list"] > li').length, count: document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim(), filterValue: document.querySelector('#invoice-filter-client')?.innerText.replace(/\s+/g, ' ').trim() }));
    check('filter.clear', cleared.rows === 20 && cleared.count === '23' && cleared.filterValue === 'Semua client', cleared);
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_filled');
    await choose(page, 'invoice-filter-client', 'Studio Averil');
    await choose(page, 'invoice-filter-status', 'Belum dibayar');
    await page.fill('#invoice-filter-from', '2027-01-01');
    await page.fill('#invoice-filter-to', '2027-01-31');
    await page.locator('section[aria-label="Filter daftar invoice"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('status') === 'OPEN' && url.searchParams.get('dueFrom') === '2027-01-01', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 3, null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const combined = await page.evaluate(() => ({
      url: location.pathname + location.search,
      refs: [...document.querySelectorAll('#invoices-list ul[role="list"] > li p.font-mono')].map((p) => p.textContent?.trim()),
      count: document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim(),
      client: document.querySelector('#invoice-filter-client')?.innerText.replace(/\s+/g, ' ').trim(),
      status: document.querySelector('#invoice-filter-status')?.innerText.replace(/\s+/g, ' ').trim(),
      from: document.querySelector('#invoice-filter-from')?.value,
      to: document.querySelector('#invoice-filter-to')?.value,
      resets: [...document.querySelectorAll('main a')].filter((a) => a.textContent?.trim() === 'Hapus filter').map((a) => a.getAttribute('href')),
    }));
    report.interactions.filterCombined = combined;
    check('filter.combined', combined.url === `/invoices?clientId=${PC1}&status=OPEN&dueFrom=2027-01-01&dueTo=2027-01-31` && JSON.stringify(combined.refs) === JSON.stringify(['INV-2026-123', 'INV-2026-121', 'INV-2026-103']) && combined.count === '3' && combined.client === 'Studio Averil' && combined.status === 'Belum dibayar' && combined.from === '2027-01-01' && combined.to === '2027-01-31' && JSON.stringify(combined.resets) === JSON.stringify(['/invoices']), combined);
    await capture(page, 'state_filtered_combined_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_filled', { target: `${PATHNAME}?status=PAYMENT_REVIEW` });
    const state = await page.evaluate(() => ({
      refs: [...document.querySelectorAll('#invoices-list ul[role="list"] > li p.font-mono')].map((p) => p.textContent?.trim()),
      count: document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim(),
      badges: [...document.querySelectorAll('#invoices-list ul[role="list"] > li [data-tone]')].map((b) => b.textContent?.trim()),
    }));
    report.states.statusFilter = state;
    check('state.statusFilterDirect', JSON.stringify(state.refs) === JSON.stringify(['INV-2026-120', 'INV-2026-116', 'INV-2026-112', 'INV-2026-105', 'INV-2026-101']) && state.count === '5' && state.badges.every((b) => b === 'Pembayaran terdeteksi, sedang ditinjau'), state);
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_filled', { target: `${PATHNAME}?page=2` });
    const page2 = await page.evaluate(() => ({
      refs: [...document.querySelectorAll('#invoices-list ul[role="list"] > li p.font-mono')].map((p) => p.textContent?.trim()),
      info: document.querySelector('nav[aria-label="Halaman daftar invoice"] p')?.textContent?.trim(),
      current: document.querySelector('nav[aria-label="Halaman daftar invoice"] [aria-current="page"]')?.textContent?.trim(),
      prev: document.querySelector('nav[aria-label="Halaman daftar invoice"] a[aria-label="Halaman sebelumnya"]')?.getAttribute('href'),
      hasNext: Boolean(document.querySelector('nav[aria-label="Halaman daftar invoice"] a[aria-label="Halaman berikutnya"]')),
    }));
    report.interactions.page2 = page2;
    check('pagination.page2', JSON.stringify(page2.refs) === JSON.stringify(['INV-2026-103', 'INV-2026-102', 'INV-2026-101']) && page2.info === 'Halaman 2 dari 2' && page2.current === '2' && page2.prev === '/invoices?page=1' && !page2.hasNext, page2);
    await capture(page, 'state_page2_1280x800');
    await choose(page, 'invoice-filter-client', 'Kopi Senja');
    await page.locator('section[aria-label="Filter daftar invoice"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('clientId') === PC2, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 8, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const afterFilter = await page.evaluate(() => ({ url: location.pathname + location.search, rows: document.querySelectorAll('#invoices-list ul[role="list"] > li').length }));
    report.interactions.filterResetsPage = afterFilter;
    check('filter.resetsPage', afterFilter.url === `/invoices?clientId=${PC2}` && !afterFilter.url.includes('page=') && afterFilter.rows === 8, afterFilter);
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_filled');
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 3, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const p2 = await page.evaluate(() => ({ url: location.pathname + location.search, info: document.querySelector('nav[aria-label="Halaman daftar invoice"] p')?.textContent?.trim(), current: document.querySelector('nav[aria-label="Halaman daftar invoice"] [aria-current="page"]')?.textContent?.trim() }));
    check('pagination.nextLink', p2.url === '/invoices?page=2' && p2.info === 'Halaman 2 dari 2' && p2.current === '2', p2);
    await page.goBack();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    check('pagination.backRestores', true, 'back to page 1');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_filled', { target: `${PATHNAME}?limit=10` });
    const first = await page.evaluate(() => ({
      rows: document.querySelectorAll('#invoices-list ul[role="list"] > li').length,
      info: document.querySelector('nav[aria-label="Halaman daftar invoice"] p')?.textContent?.trim(),
      next: document.querySelector('nav[aria-label="Halaman daftar invoice"] a[aria-label="Halaman berikutnya"]')?.getAttribute('href'),
    }));
    check('pagination.limit', first.rows === 10 && first.info === 'Halaman 1 dari 3' && first.next === '/invoices?limit=10&page=2', first);
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForTimeout(450);
    const p2 = await page.evaluate(() => ({ url: location.pathname + location.search, rows: document.querySelectorAll('#invoices-list ul[role="list"] > li').length, info: document.querySelector('nav[aria-label="Halaman daftar invoice"] p')?.textContent?.trim() }));
    check('pagination.limitPage2', p2.url === '/invoices?limit=10&page=2' && p2.rows === 10 && p2.info === 'Halaman 2 dari 3', p2);
    await capture(page, 'state_limit_page2_1280x800');
    await choose(page, 'invoice-filter-client', 'Kopi Senja');
    await page.locator('section[aria-label="Filter daftar invoice"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('clientId') === PC2, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 8, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const withLimit = await page.evaluate(() => ({ url: location.pathname + location.search, rows: document.querySelectorAll('#invoices-list ul[role="list"] > li').length, count: document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim() }));
    report.interactions.limitFilter = withLimit;
    check('filter.keepsLimitResetsPage', withLimit.url === `/invoices?limit=10&clientId=${PC2}` && withLimit.rows === 8 && withLimit.count === '8', withLimit);
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_filled', { target: `${PATHNAME}?page=5` });
    const state = await page.evaluate(() => ({
      text: document.querySelector('#invoices-list')?.innerText.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim() ?? null,
      retry: [...document.querySelectorAll('#invoices-list a')].find((a) => a.textContent?.trim() === 'Kembali ke halaman 1')?.getAttribute('href'),
      rows: document.querySelectorAll('#invoices-list ul[role="list"] > li').length,
    }));
    report.states.pageOutOfRange = state;
    check('state.pageOutOfRange', state.text?.includes('Halaman ini di luar jangkauan') && state.text?.includes('Daftar invoice tidak punya halaman ini.') && state.count === null && state.retry === '/invoices' && state.rows === 0, state);
    await capture(page, 'state_page_out_of_range_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.pageOutOfRange', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
    await page.getByRole('link', { name: 'Kembali ke halaman 1' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    check('state.pageOutOfRangeReset', true, 'back to page 1');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_filled');
    await choose(page, 'invoice-filter-client', 'Rumah Anyam');
    await page.locator('section[aria-label="Filter daftar invoice"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('clientId') === PC4, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelector('#invoices-list')?.innerText.includes('Tidak ada invoice yang cocok'), null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      url: location.pathname + location.search,
      text: document.querySelector('#invoices-list')?.innerText.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#invoices-list h2 [data-tone]')?.textContent?.trim(),
      resets: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus filter').map((el) => ({ tag: el.tagName, href: el.getAttribute('href') })),
      filterValue: document.querySelector('#invoice-filter-client')?.innerText.replace(/\s+/g, ' ').trim(),
    }));
    report.states.filteredEmpty = state;
    check('state.filteredEmpty', state.url === `/invoices?clientId=${PC4}` && state.text?.includes('Tidak ada invoice yang cocok') && state.text?.includes('Coba ubah atau hapus filter untuk melihat invoice lain.') && state.count === '0' && state.resets.length === 1 && state.resets[0].href === '/invoices' && state.filterValue?.includes('Rumah Anyam'), state);
    await capture(page, 'state_filtered_empty_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.filteredEmpty', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_filtered_empty_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.filteredEmpty360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0, { overflow: g360.overflowX, targets: g360.smallTargets, contrast: g360.contrastMin });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.locator('#invoices-list').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    check('state.filteredEmptyReset', true, 'reset to full list');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_filled', { target: `${PATHNAME}?clientId=${UNKNOWN}` });
    const state = await page.evaluate(() => ({
      text: document.querySelector('#invoices-list')?.innerText.replace(/\s+/g, ' ').trim(),
      body: document.querySelector('main')?.innerText,
      filterValue: document.querySelector('#invoice-filter-client')?.innerText.replace(/\s+/g, ' ').trim(),
      resets: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus filter').map((el) => el.getAttribute('href')),
    }));
    report.states.unownedFilter = { text: state.text?.slice(0, 160), filterValue: state.filterValue, resets: state.resets, leaksId: state.body?.includes(UNKNOWN) };
    check('state.unownedFilter', state.text?.includes('Tidak ada invoice yang cocok') && state.filterValue === 'Semua client' && !state.body?.includes(UNKNOWN) && state.resets.length === 1 && state.resets[0] === '/invoices', report.states.unownedFilter);
    await capture(page, 'state_unowned_filter_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_filled', { target: `${PATHNAME}?dueFrom=2027-02-01&dueTo=2027-01-01`, wait: 'section[aria-label="Filter daftar invoice"]' });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      alert: document.querySelector('[role="alert"]')?.innerText.replace(/\s+/g, ' ').trim(),
      alertId: document.querySelector('[role="alert"]')?.id,
      from: document.querySelector('#invoice-filter-from')?.value,
      to: document.querySelector('#invoice-filter-to')?.value,
      invalid: [...document.querySelectorAll('#invoice-filter-from, #invoice-filter-to')].map((e) => e.getAttribute('aria-invalid')),
      describedBy: [...document.querySelectorAll('#invoice-filter-from, #invoice-filter-to')].map((e) => e.getAttribute('aria-describedby')),
      list: Boolean(document.querySelector('#invoices-list')),
      resets: [...document.querySelectorAll('main a')].filter((a) => a.textContent?.trim() === 'Hapus filter').map((a) => a.getAttribute('href')),
      resetVariant: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Hapus filter')?.getAttribute('data-variant'),
      headerDisabled: document.querySelector('main .page-enter > header button')?.disabled,
      h1: document.querySelector('h1')?.textContent?.trim(),
    }));
    report.states.invalidRange = state;
    check('state.invalidRange', state.alert === RANGE_ERROR && state.alertId === 'invoice-filter-range-error' && state.from === '2027-02-01' && state.to === '2027-01-01' && JSON.stringify(state.invalid) === JSON.stringify(['true', 'true']) && JSON.stringify(state.describedBy) === JSON.stringify(['invoice-filter-range-error', 'invoice-filter-range-error']) && !state.list && JSON.stringify(state.resets) === JSON.stringify(['/invoices']) && state.resetVariant === 'ghost' && state.headerDisabled === false && state.h1 === 'Invoices', state);
    await capture(page, 'state_invalid_range_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.invalidRange', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_invalid_range_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.invalidRange360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0, { overflow: g360.overflowX, targets: g360.smallTargets, contrast: g360.contrastMin });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    check('state.invalidRangeReset', true, 'reset to full list');
    await context.close();
  }
  {
    const { context, page } = await authed('invoices_filled', { target: `${PATHNAME}?dueFrom=not-a-date`, wait: 'section[aria-label="Filter daftar invoice"]' });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      alert: document.querySelector('[role="alert"]')?.innerText.replace(/\s+/g, ' ').trim(),
      list: Boolean(document.querySelector('#invoices-list')),
      reset: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Hapus filter')?.getAttribute('href'),
    }));
    report.states.invalidRangeDate = state;
    check('state.invalidRangeBadDate', state.alert === RANGE_ERROR && !state.list && state.reset === '/invoices', state);
    await context.close();
  }
  for (const [name, target] of [
    ['clientId', `${PATHNAME}?clientId=not-a-uuid`],
    ['page0', `${PATHNAME}?page=0`],
    ['limit500', `${PATHNAME}?limit=500`],
    ['status', `${PATHNAME}?status=DRAFT`],
  ]) {
    const { context, page } = await authed('invoices_filled', { target });
    const state = await page.evaluate(() => ({
      text: document.querySelector('#invoices-list')?.innerText.replace(/\s+/g, ' ').trim(),
      link: [...document.querySelectorAll('#invoices-list a')].find((a) => a.textContent?.trim() === 'Hapus filter')?.getAttribute('href'),
      rows: document.querySelectorAll('#invoices-list ul[role="list"] > li').length,
      alerts: [...document.querySelectorAll('#invoices-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      filter: Boolean(document.querySelector('section[aria-label="Filter daftar invoice"]')),
    }));
    report.states[`invalid_${name}`] = state;
    check(`state.invalidFilter.${name}`, state.alerts.some((a) => a?.includes('Filter tidak valid. Hapus filter untuk melanjutkan.')) && state.link === '/invoices' && state.rows === 0 && !state.filter, state);
    if (name === 'clientId') {
      await capture(page, 'state_invalid_filter_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.invalidFilter', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
      await page.getByRole('link', { name: 'Hapus filter' }).click();
      await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
      await page.waitForFunction(() => document.querySelectorAll('#invoices-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
      check('state.invalidFilterReset', (await page.locator('#invoices-list').innerText()).includes('INV-2026-123'), 'reset to full list');
    }
    await context.close();
  }

  /* ---------- Loading ---------- */
  {
    await setFixture('invoices_filled', { readsDelayMs: 1500 });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('invoices_filled', { readsDelayMs: 1500 });
    await page.goto(`${APP}${PATHNAME}`, { waitUntil: 'commit' });
    let loadingSeen = false;
    let info = null;
    try {
      await page.waitForSelector('[aria-busy="true"]', { timeout: 8000 });
      loadingSeen = true;
      info = await page.evaluate(() => {
        const toggle = document.querySelector('main > [aria-busy="true"] > header button');
        return {
          statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()).filter(Boolean),
          skeletons: document.querySelectorAll('[class*="animate-"]').length,
          toggle: toggle?.textContent?.trim(),
          toggleDisabled: toggle?.disabled,
          filter: Boolean(document.querySelector('section[aria-label="Filter daftar invoice"]')),
          list: Boolean(document.querySelector('#invoices-list')),
          h1: document.querySelector('h1')?.textContent?.trim(),
        };
      });
      await capture(page, 'state_loading_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.loading', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Invoices' && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    } catch {
      loadingSeen = false;
    }
    report.states.loading = { loadingSeen, ...info };
    check('state.loading', loadingSeen && info.skeletons > 0 && info.statuses.includes('Sedang memuat daftar invoice.') && info.toggle === 'Buat invoice' && info.toggleDisabled === true && info.filter === false && info.list === false && info.h1 === 'Invoices', report.states.loading);
    await page.waitForSelector('#invoices-list ul[role="list"] > li', { timeout: 20000 });
    await setFixture('invoices_filled');
    await context.close();
  }

  /* ---------- Keyboard ---------- */
  {
    const { context, page } = await authed('invoices_filled');
    await page.keyboard.press('Tab');
    const skip = await page.evaluate(() => {
      const el = document.activeElement;
      const r = el?.getBoundingClientRect();
      return { text: el?.textContent?.trim(), visible: r ? r.width > 1 && r.height > 1 : false, h: r ? Math.round(r.height) : 0 };
    });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    const target = await page.evaluate(() => document.activeElement?.id);
    report.keyboard.skip = { skip, target };
    check('keyboard.skip', skip.text === 'Lewati ke konten' && skip.visible && skip.h >= 44 && target === 'workspace-content', { skip, target });

    const toggle = headerToggle(page);
    await toggle.focus();
    const toggleStyle = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { h: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth, expanded: el.getAttribute('aria-expanded') };
    });
    await page.keyboard.press('Enter');
    await page.waitForSelector('#invoice-create');
    await page.waitForTimeout(250);
    const opened = await page.evaluate(() => ({ focus: document.activeElement?.id, tag: document.activeElement?.tagName }));
    report.keyboard.openForm = { toggleStyle, opened };
    check('keyboard.openForm', toggleStyle.h === 44 && toggleStyle.outlineStyle === 'solid' && toggleStyle.outlineWidth === '2px' && toggleStyle.expanded === 'false' && opened.focus === 'invoice-client' && opened.tag === 'BUTTON', { toggleStyle, opened });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    const listboxOpen = await page.evaluate(() => ({
      open: Boolean(document.querySelector('[role="listbox"]')),
      highlighted: document.querySelector('[role="option"][data-highlighted]')?.textContent?.trim(),
    }));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    const selected = await page.evaluate(() => ({ text: document.querySelector('#invoice-client')?.innerText.replace(/\s+/g, ' ').trim(), focus: document.activeElement?.id }));
    check('keyboard.selectClient', listboxOpen.open && Boolean(listboxOpen.highlighted) && selected.text === listboxOpen.highlighted && selected.focus === 'invoice-client', { listboxOpen, selected });
    await page.keyboard.press('Tab');
    const amountFocus = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { id: el?.id, h: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    check('keyboard.tabToAmount', amountFocus.id === 'invoice-amount' && amountFocus.h === 44 && amountFocus.outlineStyle === 'solid' && amountFocus.outlineWidth === '2px', amountFocus);
    await page.keyboard.type('500000');
    await page.keyboard.press('Tab');
    const dueFocus = await page.evaluate(() => document.activeElement?.id);
    // Native date inputs keep focus on the input while Tab steps through day/month/year segments.
    const tabPast = async (fromId) => {
      for (let presses = 1; presses <= 6; presses += 1) {
        await page.keyboard.press('Tab');
        const info = await page.evaluate(() => ({ id: document.activeElement?.id ?? '', text: document.activeElement?.textContent?.trim() ?? '' }));
        if (info.id !== fromId) return { presses, ...info };
      }
      return { presses: 6, id: fromId, text: '' };
    };
    const fromDue = await tabPast('invoice-due');
    const cancelFocus = fromDue.id || fromDue.text;
    await page.keyboard.press('Tab');
    const submitFocus = await page.evaluate(() => ({ text: document.activeElement?.textContent?.trim(), type: document.activeElement?.getAttribute('type') }));
    report.keyboard.tabOrder = { dueFocus, fromDue, cancelFocus, submitFocus };
    check('keyboard.tabOrder', dueFocus === 'invoice-due' && fromDue.text === 'Batal' && fromDue.presses <= 4 && submitFocus.text === 'Simpan invoice' && submitFocus.type === 'submit', { dueFocus, fromDue, cancelFocus, submitFocus });
    await page.fill('#invoice-due', '2027-01-15');
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).focus();
    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.pathname === DETAIL_PATH, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    check('keyboard.createByEnter', (await page.locator('main h1').textContent())?.trim() === CREATED_REF, await page.locator('main h1').textContent());
    await context.close();
  }

  /* ---------- Reduced motion ---------- */
  {
    await setFixture('invoices_filled');
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('invoices_filled', { invoicesDelayMs: 800 });
    await page.goto(`${APP}${PATHNAME}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#invoices-list ul[role="list"] > li', { timeout: 20000 });
    const base = await page.evaluate(() => ({ pageAnimation: getComputedStyle(document.querySelector('.page-enter')).animationName }));
    await openForm(page);
    await fillValidInvoice(page, { client: 'Studio Averil', amount: '100000', due: '2027-01-12' });
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForTimeout(200);
    const rm = await page.evaluate(() => {
      const btn = document.querySelector('#invoice-create button[type="submit"]');
      const svg = btn?.querySelector('svg');
      const s = svg ? getComputedStyle(svg) : null;
      return { text: btn?.textContent?.trim(), animation: s?.animationName, duration: s?.animationDuration, iteration: s?.animationIterationCount };
    });
    report.reducedMotion = { ...base, spinner: rm };
    check('reducedMotion.pageEnter', base.pageAnimation === 'none', base);
    check('reducedMotion.spinner', rm.text === 'Menyimpan invoice…' && rm.animation === 'spin' && rm.duration === '0.7s' && rm.iteration === 'infinite', rm);
    await page.waitForURL((url) => url.pathname === DETAIL_PATH, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    check('reducedMotion.createCompletes', (await page.locator('main h1').textContent())?.trim() === CREATED_REF, 'created under reduced motion');
    await context.close();
    await setFixture('default');
  }
} catch (error) {
  failures += 1;
  report.failures.push(`script error: ${String(error)}`);
  console.error('SCRIPT ERROR', error);
} finally {
  await setFixture('default').catch(() => {});
  await browser.close();
}

report.failuresCount = failures;
report.passed = report.checks.filter((c) => c.pass).length;
report.total = report.checks.length;
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(`\nPG-WS-5 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
