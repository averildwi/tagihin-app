/* PG-WS-9 Payments 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-WS-9/verify.mjs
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
const PATHNAME = '/payments';
const INVOICE_ID = '11111111-1111-4111-8111-111111111111';
const INV_B = '1a2b3c4d-0000-4000-8000-000000000122';
const INV_C = '1a2b3c4d-0000-4000-8000-000000000120';
const INV_D = '1a2b3c4d-0000-4000-8000-000000000118';
const INV_E = '1a2b3c4d-0000-4000-8000-000000000117';
const INV_F = '1a2b3c4d-0000-4000-8000-000000000114';
const UNKNOWN = 'c9999999-9999-4999-8999-999999999999';
const INVOICE_PATH = `/invoices/manage/${INVOICE_ID}`;
const HDR_DESC = 'Pembayaran terdeteksi dari QRIS uji coba dan transfer manual yang tercatat.';

const EXPECTED_SOURCES_20 = [
  'Transfer manual', 'QRIS uji coba', 'Transfer manual', 'QRIS uji coba', 'QRIS uji coba',
  'Transfer manual', 'QRIS uji coba', 'Transfer manual', 'QRIS uji coba', 'Transfer manual',
  'QRIS uji coba', 'Transfer manual', 'QRIS uji coba', 'Transfer manual', 'QRIS uji coba',
  'Transfer manual', 'QRIS uji coba', 'Transfer manual', 'QRIS uji coba', 'Transfer manual',
];
const EXPECTED_BADGES_20 = [
  'Tercatat', 'Terdeteksi', 'Tercatat', 'Tercatat', 'Terdeteksi',
  'Tercatat', 'Terdeteksi', 'Tercatat', 'Tercatat', 'Tercatat',
  'Terdeteksi', 'Tercatat', 'Terdeteksi', 'Tercatat', 'Tercatat',
  'Tercatat', 'Terdeteksi', 'Tercatat', 'Tercatat', 'Tercatat',
];
const EXPECTED_AMOUNTS_20 = [
  'Rp 1.800.000', 'Rp 1.800.000', 'Rp 2.400.000', 'Rp 950.000', 'Rp 450.000',
  'Rp 1.200.000', 'Rp 600.000', 'Rp 300.000', 'Rp 750.000', 'Rp 5.000.000',
  'Rp 400.000', 'Rp 125.000.000', 'Rp 850.000', 'Rp 2.100.000', 'Rp 1.800.000',
  'Rp 900.000', 'Rp 700.000', 'Rp 1.600.000', 'Rp 1.250.000', 'Rp 450.000',
];
const ROW1_META = 'Transfer 31 Des 2026, 10.05 WIB · Tercatat 31 Des 2026, 10.06 WIB · Referensi BANK-DEMO-01';
const ROW2_META = 'Dibayar 31 Des 2026, 09.14 WIB';
const ROW3_META = 'Transfer 30 Des 2026, 13.20 WIB · Tercatat 30 Des 2026, 13.25 WIB · Referensi TRF-2026-12-30-0007';
const ROW4_META = 'Dibayar 29 Des 2026, 15.10 WIB · Tercatat 29 Des 2026, 15.15 WIB';

const report = {
  pg: 'PG-WS-9',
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
  const rows = [...document.querySelectorAll('#payments-list ul[role="list"] > li')];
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
    rowCols: rows[0] ? getComputedStyle(rows[0]).gridTemplateColumns.split(' ').filter(Boolean).length : 0,
    filterCols: colCount('section[aria-label="Filter daftar pembayaran"] form > div'),
    headerRect: rect('main .page-enter > header'),
    filterRect: rect('section[aria-label="Filter daftar pembayaran"]'),
    noticeRect: rect('section[aria-label="Filter daftar pembayaran"] [data-tone="info"]'),
    listRect: rect('#payments-list'),
    rowRect: rect('#payments-list ul[role="list"] > li'),
    paginationRect: rect('nav[aria-label="Halaman daftar pembayaran"]'),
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

async function authed(scenario, { viewport = { width: 1280, height: 800 }, contextOptions = {}, target = PATHNAME, wait = '#payments-list' } = {}) {
  await setFixture(scenario);
  const context = await browser.newContext({ viewport, ...contextOptions });
  const page = await context.newPage();
  watch(page, report.consoleErrors);
  await login(page);
  await page.goto(`${APP}${target}`, { waitUntil: 'domcontentloaded' });
  if (wait) await page.waitForSelector(wait, { timeout: 20000 });
  await page.waitForTimeout(300);
  return { context, page };
}

async function choose(page, triggerId, optionName) {
  await page.locator(`#${triggerId}`).click();
  await page.getByRole('option', { name: optionName, exact: true }).click();
  await page.waitForTimeout(120);
}

const rowInfo = () => {
  const text = (el) => el?.innerText?.replace(/\s+/g, ' ').trim();
  const rows = [...document.querySelectorAll('#payments-list ul[role="list"] > li')];
  const data = rows.map((li) => {
    const link = li.querySelector('a');
    const metaEl = li.querySelector('p');
    return {
      source: li.querySelector('div > div > div > span')?.textContent?.trim(),
      badge: li.querySelector('[data-tone]')?.textContent?.trim(),
      amount: li.querySelector('span.ml-auto')?.textContent?.trim(),
      meta: text(metaEl),
      href: link?.getAttribute('href'),
      action: link?.textContent?.replace(/\s+/g, ' ').trim(),
      linkHeight: link ? Math.round(link.getBoundingClientRect().height) : 0,
      linkWidth: link ? Math.round(link.getBoundingClientRect().width) : 0,
      height: Math.round(li.getBoundingClientRect().height * 10) / 10,
      width: Math.round(li.getBoundingClientRect().width),
    };
  });
  const resets = [...document.querySelectorAll('main a, main button')]
    .filter((el) => el.textContent?.trim() === 'Hapus filter')
    .map((el) => ({ tag: el.tagName, href: el.getAttribute('href'), variant: el.getAttribute('data-variant'), scope: el.closest('#payments-list') ? 'empty' : el.closest('[data-tone="info"]') ? 'context' : 'filter' }));
  const notice = document.querySelector('section[aria-label="Filter daftar pembayaran"] [data-tone="info"]');
  return {
    url: location.pathname + location.search,
    rows: rows.length,
    data,
    texts: rows.map((li) => text(li)),
    count: document.querySelector('#payments-list h2 [data-tone]')?.textContent?.trim() ?? null,
    listText: text(document.querySelector('#payments-list')),
    filterPresent: Boolean(document.querySelector('section[aria-label="Filter daftar pembayaran"]')),
    statusValue: text(document.querySelector('#payment-filter-status')),
    sourceValue: text(document.querySelector('#payment-filter-source')),
    resets,
    notice: notice
      ? {
          title: text(notice.querySelector('p')),
          role: notice.getAttribute('role'),
          tone: notice.getAttribute('data-tone'),
          resetHref: notice.querySelector('a')?.getAttribute('href'),
          resetVariant: notice.querySelector('a')?.getAttribute('data-variant'),
        }
      : null,
    pagination: text(document.querySelector('nav[aria-label="Halaman daftar pembayaran"] p')),
    current: document.querySelector('nav[aria-label="Halaman daftar pembayaran"] [aria-current="page"]')?.textContent?.trim() ?? null,
    prev: document.querySelector('nav[aria-label="Halaman daftar pembayaran"] a[aria-label="Halaman sebelumnya"]')?.getAttribute('href') ?? null,
    next: document.querySelector('nav[aria-label="Halaman daftar pembayaran"] a[aria-label="Halaman berikutnya"]')?.getAttribute('href') ?? null,
  };
};

try {
  /* ---------- Filled list at four viewports ---------- */
  for (const [name, width, height] of [
    ['1280x800', 1280, 800],
    ['1024x768', 1024, 768],
    ['768x1024', 768, 1024],
    ['360x640', 360, 640],
  ]) {
    const { context, page } = await authed('payments_filled', { viewport: { width, height } });
    await capture(page, `payments_filled_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.nestedCards`, g.nestedCards === 0, g.nestedCards);
    check(`geometry.${name}.oneH1`, g.h1 === 1 && g.h1Text === 'Payments', { h1: g.h1, text: g.h1Text });
    check(`geometry.${name}.noPrimary`, g.filledPrimary === 0, g.filledPrimary);
    check(`geometry.${name}.activeNav`, width >= 1024 ? g.activeNav.length === 1 && g.activeNav[0] === 'Pembayaran:page' : g.activeNav.length === 0, g.activeNav);
    check(`geometry.${name}.rows`, g.rows === 20, g.rows);
    check(`geometry.${name}.filterCols`, g.filterCols === (width >= 768 ? 2 : 1), { filterCols: g.filterCols });
    check(`geometry.${name}.rowCols`, g.rowCols === (width >= 1024 ? 2 : 1), { rowCols: g.rowCols });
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
    const actionWidth = await page.evaluate(() => {
      const li = document.querySelector('#payments-list ul[role="list"] > li');
      const link = li?.querySelector('a');
      const inner = li ? li.getBoundingClientRect().width : 0;
      return { link: link ? Math.round(link.getBoundingClientRect().width) : 0, inner: Math.round(inner), h: link ? Math.round(link.getBoundingClientRect().height) : 0 };
    });
    report.metrics[`${name}.action`] = actionWidth;
    check(`layout.${name}.actionWidth`, actionWidth.h === 44 && (width >= 1024 ? actionWidth.link === 128 && actionWidth.link < actionWidth.inner : actionWidth.link === actionWidth.inner), actionWidth);
    await context.close();
  }

  /* ---------- Filled content (23 payments, page 1 = 20 rows) ---------- */
  {
    const { context, page } = await authed('payments_filled');
    const content = await page.evaluate(() => {
      const text = (el) => el?.innerText?.replace(/\s+/g, ' ').trim();
      const rows = [...document.querySelectorAll('#payments-list ul[role="list"] > li')];
      const data = rows.map((li) => {
        const link = li.querySelector('a');
        const tile = li.querySelector('span[aria-hidden="true"]');
        const tileStyle = tile ? getComputedStyle(tile) : null;
        return {
          source: li.querySelector('div > div > div > span')?.textContent?.trim(),
          badge: li.querySelector('[data-tone]')?.textContent?.trim(),
          amount: li.querySelector('span.ml-auto')?.textContent?.trim(),
          meta: text(li.querySelector('p')),
          href: link?.getAttribute('href'),
          action: link?.textContent?.replace(/\s+/g, ' ').trim(),
          linkHeight: link ? Math.round(link.getBoundingClientRect().height) : 0,
          linkWidth: link ? Math.round(link.getBoundingClientRect().width) : 0,
          height: Math.round(li.getBoundingClientRect().height * 10) / 10,
          tile: tile ? { w: Math.round(tile.getBoundingClientRect().width), h: Math.round(tile.getBoundingClientRect().height), bg: tileStyle.backgroundColor, color: tileStyle.color } : null,
        };
      });
      const section = document.querySelector('section[aria-label="Filter daftar pembayaran"]');
      const header = document.querySelector('main .page-enter > header');
      return {
        title: text(header),
        headerActions: header ? header.querySelectorAll('button, a').length : -1,
        filterLabels: [...document.querySelectorAll('section[aria-label="Filter daftar pembayaran"] label')].map((l) => l.textContent?.trim()),
        statusValue: text(document.querySelector('#payment-filter-status')),
        sourceValue: text(document.querySelector('#payment-filter-source')),
        apply: [...document.querySelectorAll('section[aria-label="Filter daftar pembayaran"] button[data-variant]')].map((b) => ({ text: b.textContent?.trim(), variant: b.getAttribute('data-variant') })),
        filterReset: [...document.querySelectorAll('section[aria-label="Filter daftar pembayaran"] a')].filter((a) => a.textContent?.trim() === 'Hapus filter').length,
        notices: document.querySelectorAll('section[aria-label="Filter daftar pembayaran"] [data-tone="info"]').length,
        cardTitle: text(document.querySelector('#payments-list h2')),
        count: document.querySelector('#payments-list h2 [data-tone]')?.textContent?.trim(),
        data,
        texts: rows.map((li) => text(li)),
        linkCount: rows.reduce((sum, li) => sum + li.querySelectorAll('a').length, 0),
        pagination: text(document.querySelector('nav[aria-label="Halaman daftar pembayaran"] p')),
        current: document.querySelector('nav[aria-label="Halaman daftar pembayaran"] [aria-current="page"]')?.textContent?.trim(),
        next: document.querySelector('nav[aria-label="Halaman daftar pembayaran"] a[aria-label="Halaman berikutnya"]')?.getAttribute('href'),
        posts: document.querySelectorAll('form[method="post"], textarea, [aria-busy="true"]').length,
        applyOnlyButton: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()).filter((t) => t !== 'Terapkan' && t !== 'Semua status' && t !== 'Semua sumber'),
        filterWidths: section ? [...section.querySelectorAll('form > div > div button')].map((b) => Math.round(b.getBoundingClientRect().width)) : [],
      };
    });
    report.states.filled = { ...content, data: content.data.slice(0, 4), texts: content.texts.slice(0, 4) };
    const sources = content.data.map((d) => d.source);
    const badges = content.data.map((d) => d.badge);
    const amounts = content.data.map((d) => d.amount);
    check('state.filled.content',
      content.title?.includes('Payments') && content.title?.includes(HDR_DESC) && content.headerActions === 0
      && JSON.stringify(content.filterLabels) === JSON.stringify(['Status', 'Sumber'])
      && content.statusValue === 'Semua status' && content.sourceValue === 'Semua sumber'
      && content.apply?.length === 1 && content.apply[0].text === 'Terapkan' && content.apply[0].variant === 'soft'
      && content.filterReset === 0 && content.notices === 0
      && content.cardTitle?.startsWith('Daftar pembayaran') && content.count === '23' && content.data.length === 20
      && JSON.stringify(sources) === JSON.stringify(EXPECTED_SOURCES_20)
      && JSON.stringify(badges) === JSON.stringify(EXPECTED_BADGES_20)
      && JSON.stringify(amounts) === JSON.stringify(EXPECTED_AMOUNTS_20)
      && content.data[0].meta === ROW1_META && content.data[1].meta === ROW2_META && content.data[2].meta === ROW3_META && content.data[3].meta === ROW4_META
      && content.texts[0] === `Transfer manual Tercatat Rp 1.800.000 ${ROW1_META} Buka invoice untuk pembayaran Transfer manual Rp 1.800.000`
      && content.texts[1] === `QRIS uji coba Terdeteksi Rp 1.800.000 ${ROW2_META} Buka invoice untuk pembayaran QRIS uji coba Rp 1.800.000`
      && content.texts[19] === 'Transfer manual Tercatat Rp 450.000 Transfer 14 Des 2026, 12.05 WIB · Tercatat 14 Des 2026, 12.06 WIB · Referensi BANK-DEMO-04 Buka invoice untuk pembayaran Transfer manual Rp 450.000'
      && content.data[0].href === INVOICE_PATH && content.data[1].href === INVOICE_PATH && content.data[2].href === `/invoices/manage/${INV_B}` && content.data[3].href === `/invoices/manage/${INV_C}`
      && content.data[5].href === `/invoices/manage/${INV_D}` && content.data[6].href === `/invoices/manage/${INV_E}` && content.data[12].href === `/invoices/manage/${INV_F}`
      && content.data[9].amount === 'Rp 5.000.000' && content.data[11].amount === 'Rp 125.000.000'
      && content.data.every((d) => d.href?.startsWith('/invoices/manage/') && d.action?.startsWith('Buka invoice untuk pembayaran ') && d.linkHeight === 44)
      && content.data.every((d) => d.tile && d.tile.w === 38 && d.tile.h === 38 && d.tile.bg === 'rgb(241, 245, 249)' && d.tile.color === 'rgb(30, 41, 59)')
      && content.linkCount === 20
      && content.pagination?.startsWith('Halaman 1 dari 2') && content.current === '1' && content.next === '/payments?page=2'
      && content.posts === 0 && content.applyOnlyButton.length === 0
      && content.filterWidths.length === 2 && content.filterWidths[0] === content.filterWidths[1] && content.filterWidths[0] === 470,
      content);
    await context.close();
  }

  /* ---------- Row -> PG-WS-6 ---------- */
  {
    const { context, page } = await authed('payments_filled');
    await page.locator('#payments-list ul[role="list"] > li').first().getByRole('link', { name: /^Buka invoice/ }).click();
    await page.waitForURL((url) => url.pathname === INVOICE_PATH, { timeout: 15000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      url: location.pathname + location.search,
      h1: document.querySelector('main h1')?.textContent?.trim(),
      badges: [...document.querySelectorAll('main [data-tone]')].map((b) => b.textContent?.trim()),
      hasPaymentsCard: Boolean(document.querySelector('#invoice-payments')),
    }));
    report.states.rowToInvoice = state;
    check('state.rowToInvoice', state.url === INVOICE_PATH && state.h1 === 'INV-2026-018' && state.badges.includes('Belum dibayar') && state.hasPaymentsCard, state);
    await capture(page, 'state_row_to_invoice_1280x800');
    await context.close();
  }

  /* ---------- Filters (status/source), reset ---------- */
  {
    const { context, page } = await authed('payments_filled');
    await choose(page, 'payment-filter-status', 'Terdeteksi');
    const afterChoose = await page.evaluate(() => ({ statusValue: document.querySelector('#payment-filter-status')?.innerText.replace(/\s+/g, ' ').trim(), url: location.pathname + location.search, rows: document.querySelectorAll('#payments-list ul[role="list"] > li').length }));
    check('filter.chooseUpdatesControlOnly', afterChoose.statusValue === 'Terdeteksi' && afterChoose.url === '/payments' && afterChoose.rows === 20, afterChoose);
    await page.locator('section[aria-label="Filter daftar pembayaran"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('status') === 'DETECTED', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 7, null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const filtered = await page.evaluate(rowInfo);
    report.interactions.filterStatus = filtered;
    check('filter.applyStatus',
      filtered.url === '/payments?status=DETECTED' && filtered.rows === 7 && filtered.count === '7'
      && filtered.data.every((d) => d.source === 'QRIS uji coba' && d.badge === 'Terdeteksi')
      && JSON.stringify(filtered.data.map((d) => d.amount)) === JSON.stringify(['Rp 1.800.000', 'Rp 450.000', 'Rp 600.000', 'Rp 400.000', 'Rp 850.000', 'Rp 700.000', 'Rp 550.000'])
      && filtered.texts[0]?.startsWith('QRIS uji coba Terdeteksi Rp 1.800.000 Dibayar 31 Des 2026, 09.14 WIB')
      && filtered.texts[6]?.startsWith('QRIS uji coba Terdeteksi Rp 550.000 Dibayar 13 Des 2026, 10.55 WIB')
      && filtered.statusValue === 'Terdeteksi' && filtered.sourceValue === 'Semua sumber'
      && filtered.resets.length === 1 && filtered.resets[0].scope === 'filter' && filtered.resets[0].variant === 'ghost' && filtered.resets[0].href === '/payments'
      && !filtered.pagination && filtered.notice === null,
      filtered);
    await capture(page, 'state_filtered_status_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.filteredStatus', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.rows === 7, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await page.locator('section[aria-label="Filter daftar pembayaran"]').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const cleared = await page.evaluate(rowInfo);
    report.interactions.filterClear = { url: cleared.url, rows: cleared.rows, count: cleared.count, statusValue: cleared.statusValue, sourceValue: cleared.sourceValue, resets: cleared.resets };
    check('filter.clear', cleared.url === '/payments' && cleared.rows === 20 && cleared.count === '23' && cleared.statusValue === 'Semua status' && cleared.sourceValue === 'Semua sumber' && cleared.resets.length === 0, report.interactions.filterClear);
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled');
    await choose(page, 'payment-filter-status', 'Tercatat');
    await choose(page, 'payment-filter-source', 'QRIS uji coba');
    await page.locator('section[aria-label="Filter daftar pembayaran"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('status') === 'RECORDED' && url.searchParams.get('source') === 'XENDIT_TEST', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 4, null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const combined = await page.evaluate(rowInfo);
    report.interactions.filterCombined = combined;
    check('filter.combined',
      combined.url === '/payments?status=RECORDED&source=XENDIT_TEST' && combined.rows === 4 && combined.count === '4'
      && combined.data.every((d) => d.source === 'QRIS uji coba' && d.badge === 'Tercatat')
      && JSON.stringify(combined.data.map((d) => d.amount)) === JSON.stringify(['Rp 950.000', 'Rp 750.000', 'Rp 1.800.000', 'Rp 1.250.000'])
      && combined.data[0].meta === 'Dibayar 29 Des 2026, 15.10 WIB · Tercatat 29 Des 2026, 15.15 WIB'
      && combined.data[1].meta === 'Dibayar 25 Des 2026, 12.20 WIB · Tercatat 25 Des 2026, 12.22 WIB'
      && combined.statusValue === 'Tercatat' && combined.sourceValue === 'QRIS uji coba'
      && combined.resets.length === 1 && combined.resets[0].scope === 'filter' && combined.resets[0].href === '/payments'
      && !combined.pagination,
      combined);
    await capture(page, 'state_filtered_combined_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?source=MANUAL_TRANSFER` });
    const state = await page.evaluate(rowInfo);
    report.states.sourceDirect = { url: state.url, rows: state.rows, sources: [...new Set(state.data.map((d) => d.source))], badges: [...new Set(state.data.map((d) => d.badge))], amounts: state.data.map((d) => d.amount), count: state.count, typeValue: state.sourceValue, statusValue: state.statusValue, resets: state.resets, pagination: state.pagination };
    check('state.sourceDirect',
      state.url === '/payments?source=MANUAL_TRANSFER' && state.rows === 12 && state.count === '12'
      && state.data.every((d) => d.source === 'Transfer manual' && d.badge === 'Tercatat')
      && state.data.every((d) => /^Transfer \d{1,2} \w{3} \d{4}, \d{2}\.\d{2} WIB · Tercatat \d{1,2} \w{3} \d{4}, \d{2}\.\d{2} WIB/.test(d.meta ?? ''))
      && state.sourceValue === 'Transfer manual' && state.statusValue === 'Semua status'
      && state.resets.length === 1 && state.resets[0].href === '/payments' && !state.pagination,
      report.states.sourceDirect);
    await capture(page, 'state_filtered_source_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?source=XENDIT_TEST` });
    const state = await page.evaluate(rowInfo);
    report.states.sourceXendit = { rows: state.rows, badges: state.data.map((d) => d.badge), count: state.count, sourceValue: state.sourceValue, notice: state.notice, resets: state.resets };
    check('state.sourceXenditDirect',
      state.rows === 11 && state.count === '11' && state.data.every((d) => d.source === 'QRIS uji coba')
      && JSON.stringify(state.data.map((d) => d.badge)) === JSON.stringify(['Terdeteksi', 'Tercatat', 'Terdeteksi', 'Terdeteksi', 'Tercatat', 'Terdeteksi', 'Terdeteksi', 'Tercatat', 'Terdeteksi', 'Tercatat', 'Terdeteksi'])
      && state.sourceValue === 'QRIS uji coba' && state.resets.length === 1 && state.resets[0].href === '/payments',
      report.states.sourceXendit);
    await context.close();
  }

  /* ---------- Context filter (invoiceId) ---------- */
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?invoiceId=${INVOICE_ID}` });
    const state = await page.evaluate(rowInfo);
    report.states.contextInvoice = { url: state.url, notice: state.notice, sources: state.data.map((d) => d.source), badges: state.data.map((d) => d.badge), amounts: state.data.map((d) => d.amount), count: state.count, resets: state.resets, texts: state.texts };
    check('context.invoice',
      state.url === `/payments?invoiceId=${INVOICE_ID}` && state.rows === 6 && state.count === '6'
      && state.notice?.title === 'Untuk invoice ini' && state.notice.tone === 'info' && state.notice.resetHref === '/payments' && state.notice.resetVariant === 'soft'
      && JSON.stringify(state.data.map((d) => d.amount)) === JSON.stringify(['Rp 1.800.000', 'Rp 1.800.000', 'Rp 450.000', 'Rp 300.000', 'Rp 1.800.000', 'Rp 200.000'])
      && JSON.stringify(state.data.map((d) => d.badge)) === JSON.stringify(['Tercatat', 'Terdeteksi', 'Terdeteksi', 'Tercatat', 'Tercatat', 'Tercatat'])
      && state.data.every((d) => d.href === INVOICE_PATH)
      && state.resets.length === 1 && state.resets[0].scope === 'context' && state.resets[0].href === '/payments'
      && state.statusValue === 'Semua status' && state.sourceValue === 'Semua sumber' && !state.pagination,
      report.states.contextInvoice);
    await capture(page, 'state_context_invoice_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.contextInvoice', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && Boolean(g.noticeRect) && g.filterRect && g.noticeRect.bottom <= g.filterRect.bottom + 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3), filter: g.filterRect, notice: g.noticeRect });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_context_invoice_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.contextInvoice360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0 && g360.filterCols === 1 && g360.rowCols === 1 && Boolean(g360.noticeRect), { overflow: g360.overflowX, targets: g360.smallTargets, contrast: g360.contrastMin, failures: g360.contrastFailures.slice(0, 3), cols: g360.filterCols, notice: g360.noticeRect });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.locator('section[aria-label="Filter daftar pembayaran"] [data-tone="info"]').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const cleared = await page.evaluate(rowInfo);
    check('context.clearInvoice', cleared.url === '/payments' && cleared.rows === 20 && cleared.notice === null && cleared.resets.length === 0, { url: cleared.url, rows: cleared.rows, notice: cleared.notice });
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?invoiceId=${INVOICE_ID}&status=DETECTED` });
    const combined = await page.evaluate(rowInfo);
    report.interactions.contextCombined = { url: combined.url, notice: combined.notice, rows: combined.rows, amounts: combined.data.map((d) => d.amount), badges: combined.data.map((d) => d.badge), count: combined.count, statusValue: combined.statusValue, sourceValue: combined.sourceValue, resets: combined.resets };
    check('context.combined',
      combined.url === `/payments?invoiceId=${INVOICE_ID}&status=DETECTED` && combined.rows === 2 && combined.count === '2'
      && combined.notice?.title === 'Untuk invoice ini' && combined.notice.resetHref === '/payments?status=DETECTED'
      && JSON.stringify(combined.data.map((d) => d.amount)) === JSON.stringify(['Rp 1.800.000', 'Rp 450.000'])
      && combined.data.every((d) => d.badge === 'Terdeteksi' && d.source === 'QRIS uji coba' && d.href === INVOICE_PATH)
      && combined.statusValue === 'Terdeteksi' && combined.sourceValue === 'Semua sumber'
      && combined.resets.length === 2
      && combined.resets.some((r) => r.scope === 'filter' && r.variant === 'ghost' && r.href === `/payments?invoiceId=${INVOICE_ID}`)
      && combined.resets.some((r) => r.scope === 'context' && r.variant === 'soft' && r.href === '/payments?status=DETECTED'),
      report.interactions.contextCombined);
    await capture(page, 'state_context_combined_1280x800');
    await page.locator('section[aria-label="Filter daftar pembayaran"] [data-tone="info"]').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.searchParams.get('status') === 'DETECTED' && !url.searchParams.has('invoiceId'), { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 7, null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const afterContextClear = await page.evaluate(rowInfo);
    report.interactions.clearContextKeepsFilter = { url: afterContextClear.url, rows: afterContextClear.rows, badges: afterContextClear.data.map((d) => d.badge), notice: afterContextClear.notice, resets: afterContextClear.resets, statusValue: afterContextClear.statusValue };
    check('context.clearContextKeepsFilter',
      afterContextClear.url === '/payments?status=DETECTED' && afterContextClear.rows === 7 && afterContextClear.notice === null
      && afterContextClear.data.every((d) => d.badge === 'Terdeteksi') && afterContextClear.statusValue === 'Terdeteksi'
      && afterContextClear.resets.length === 1 && afterContextClear.resets[0].scope === 'filter' && afterContextClear.resets[0].href === '/payments',
      report.interactions.clearContextKeepsFilter);
    await page.goto(`${APP}${PATHNAME}?invoiceId=${INVOICE_ID}&status=DETECTED`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#payments-list ul[role="list"] > li', { timeout: 20000 });
    await page.waitForTimeout(250);
    await page.locator('section[aria-label="Filter daftar pembayaran"] form').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.searchParams.get('invoiceId') === INVOICE_ID && !url.searchParams.has('status'), { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 6, null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const afterFilterClear = await page.evaluate(rowInfo);
    report.interactions.clearFilterKeepsContext = { url: afterFilterClear.url, rows: afterFilterClear.rows, notice: afterFilterClear.notice, statusValue: afterFilterClear.statusValue, sourceValue: afterFilterClear.sourceValue, resets: afterFilterClear.resets };
    check('context.clearFilterKeepsContext',
      afterFilterClear.url === `/payments?invoiceId=${INVOICE_ID}` && afterFilterClear.rows === 6 && afterFilterClear.notice?.title === 'Untuk invoice ini'
      && afterFilterClear.statusValue === 'Semua status' && afterFilterClear.sourceValue === 'Semua sumber'
      && afterFilterClear.resets.length === 1 && afterFilterClear.resets[0].scope === 'context' && afterFilterClear.resets[0].href === '/payments',
      report.interactions.clearFilterKeepsContext);
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?invoiceId=${INVOICE_ID}` });
    await choose(page, 'payment-filter-source', 'Transfer manual');
    await page.locator('section[aria-label="Filter daftar pembayaran"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('source') === 'MANUAL_TRANSFER' && url.searchParams.get('invoiceId') === INVOICE_ID, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 3, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(rowInfo);
    report.interactions.filterKeepsContext = { url: state.url, rows: state.rows, amounts: state.data.map((d) => d.amount), sourceValue: state.sourceValue, notice: state.notice, resets: state.resets, text: state.texts[0] };
    check('filter.keepsContext',
      state.url === `/payments?source=MANUAL_TRANSFER&invoiceId=${INVOICE_ID}` && state.rows === 3 && state.sourceValue === 'Transfer manual'
      && JSON.stringify(state.data.map((d) => d.amount)) === JSON.stringify(['Rp 1.800.000', 'Rp 300.000', 'Rp 200.000'])
      && state.notice?.title === 'Untuk invoice ini' && state.notice.resetHref === '/payments?source=MANUAL_TRANSFER'
      && state.resets.length === 2
      && state.resets.some((r) => r.scope === 'filter' && r.href === `/payments?invoiceId=${INVOICE_ID}`)
      && state.resets.some((r) => r.scope === 'context' && r.href === '/payments?source=MANUAL_TRANSFER')
      && state.texts[0]?.startsWith('Transfer manual Tercatat Rp 1.800.000 Transfer 31 Des 2026, 10.05 WIB'),
      report.interactions.filterKeepsContext);
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?limit=10&invoiceId=${INVOICE_ID}&status=DETECTED` });
    const state = await page.evaluate(rowInfo);
    report.interactions.resetsKeepLimit = { url: state.url, rows: state.rows, resets: state.resets, notice: state.notice };
    check('filter.resetsKeepLimit',
      state.url === `/payments?limit=10&invoiceId=${INVOICE_ID}&status=DETECTED` && state.rows === 2
      && state.resets.some((r) => r.scope === 'filter' && r.href === `/payments?invoiceId=${INVOICE_ID}&limit=10`)
      && state.resets.some((r) => r.scope === 'context' && r.href === '/payments?status=DETECTED&limit=10'),
      report.interactions.resetsKeepLimit);
    await context.close();
  }

  /* ---------- Filtered empty (filters, context) ---------- */
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?status=DETECTED&source=MANUAL_TRANSFER` });
    const state = await page.evaluate(rowInfo);
    report.states.filteredEmpty = { url: state.url, listText: state.listText, count: state.count, statusValue: state.statusValue, sourceValue: state.sourceValue, resets: state.resets, pagination: state.pagination };
    check('state.filteredEmpty',
      state.url === '/payments?status=DETECTED&source=MANUAL_TRANSFER' && state.rows === 0 && state.count === '0'
      && state.listText?.includes('Tidak ada pembayaran yang cocok') && state.listText?.includes('Coba ubah atau hapus filter untuk melihat pembayaran lain.') && state.listText?.includes('Hapus filter')
      && state.statusValue === 'Terdeteksi' && state.sourceValue === 'Transfer manual'
      && state.resets.length === 1 && state.resets[0].scope === 'empty' && state.resets[0].variant === 'soft' && state.resets[0].href === '/payments'
      && state.notice === null && !state.pagination,
      report.states.filteredEmpty);
    await capture(page, 'state_filtered_empty_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.filteredEmpty', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_filtered_empty_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.filteredEmpty360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0 && g360.filterCols === 1, { overflow: g360.overflowX, targets: g360.smallTargets, contrast: g360.contrastMin, failures: g360.contrastFailures.slice(0, 3) });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.locator('#payments-list').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    const after = await page.evaluate(rowInfo);
    check('state.filteredEmptyReset', after.url === '/payments' && after.rows === 20 && after.statusValue === 'Semua status' && after.sourceValue === 'Semua sumber', { url: after.url, rows: after.rows, statusValue: after.statusValue, sourceValue: after.sourceValue });
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?invoiceId=${UNKNOWN}` });
    const base = await page.evaluate(rowInfo);
    const leaksId = await page.evaluate((unknown) => document.querySelector('main')?.innerText.includes(unknown), UNKNOWN);
    const state = { ...base, leaksId };
    report.states.unownedContext = { url: state.url, listText: state.listText, count: state.count, notice: state.notice, resets: state.resets, leaksId: state.leaksId };
    check('state.unownedContext',
      state.url === `/payments?invoiceId=${UNKNOWN}` && state.rows === 0 && state.count === '0'
      && state.listText?.includes('Tidak ada pembayaran yang cocok')
      && state.notice?.title === 'Untuk invoice ini' && state.notice.resetHref === '/payments'
      && state.resets.length === 2 && state.resets.every((r) => r.href === '/payments') && state.resets.some((r) => r.scope === 'context') && state.resets.some((r) => r.scope === 'empty')
      && state.statusValue === 'Semua status' && !state.leaksId,
      report.states.unownedContext);
    await capture(page, 'state_filtered_empty_context_1280x800');
    await context.close();
  }

  /* ---------- Pagination, limit, out-of-range ---------- */
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?page=2` });
    const page2 = await page.evaluate(rowInfo);
    report.interactions.page2 = { url: page2.url, sources: page2.data.map((d) => d.source), badges: page2.data.map((d) => d.badge), amounts: page2.data.map((d) => d.amount), metas: page2.data.map((d) => d.meta), texts: page2.texts, count: page2.count, info: page2.pagination, current: page2.current, prev: page2.prev, next: page2.next };
    check('pagination.page2',
      page2.url === '/payments?page=2' && page2.rows === 3 && page2.count === '23'
      && JSON.stringify(page2.data.map((d) => d.source)) === JSON.stringify(['QRIS uji coba', 'Transfer manual', 'Transfer manual'])
      && JSON.stringify(page2.data.map((d) => d.badge)) === JSON.stringify(['Terdeteksi', 'Tercatat', 'Tercatat'])
      && JSON.stringify(page2.data.map((d) => d.amount)) === JSON.stringify(['Rp 550.000', 'Rp 1.100.000', 'Rp 200.000'])
      && page2.data[0].meta === 'Dibayar 13 Des 2026, 10.55 WIB'
      && page2.data[1].meta === 'Transfer 12 Des 2026, 14.20 WIB · Tercatat 12 Des 2026, 14.22 WIB · Referensi TRF-2026-12-12-0009'
      && page2.data[2].meta === 'Transfer 11 Des 2026, 11.00 WIB · Tercatat 11 Des 2026, 11.01 WIB'
      && page2.data[0].href === `/invoices/manage/${INV_B}` && page2.data[1].href === `/invoices/manage/${INV_C}` && page2.data[2].href === INVOICE_PATH
      && page2.pagination === 'Halaman 2 dari 2' && page2.current === '2' && page2.prev === '/payments?page=1' && page2.next === null,
      report.interactions.page2);
    await capture(page, 'state_page2_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled');
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 3, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const p2 = await page.evaluate(rowInfo);
    check('pagination.nextLink', p2.url === '/payments?page=2' && p2.pagination === 'Halaman 2 dari 2' && p2.current === '2' && p2.texts[0]?.startsWith('QRIS uji coba Terdeteksi Rp 550.000 Dibayar 13 Des 2026, 10.55 WIB'), { url: p2.url, info: p2.pagination, current: p2.current });
    await page.goBack();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(200);
    const back = await page.evaluate(rowInfo);
    check('pagination.backRestores', back.rows === 20 && back.current === '1' && back.texts[0] === `Transfer manual Tercatat Rp 1.800.000 ${ROW1_META} Buka invoice untuk pembayaran Transfer manual Rp 1.800.000`, { rows: back.rows, current: back.current });
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?limit=10` });
    const first = await page.evaluate(rowInfo);
    check('pagination.limit',
      first.rows === 10 && first.pagination === 'Halaman 1 dari 3' && first.next === '/payments?limit=10&page=2'
      && first.data[9]?.source === 'Transfer manual' && first.data[9]?.amount === 'Rp 5.000.000' && first.data[9]?.meta === 'Transfer 24 Des 2026, 09.45 WIB · Tercatat 24 Des 2026, 09.50 WIB · Referensi TRF-2026-12-24-0011',
      { rows: first.rows, info: first.pagination, next: first.next, last: first.data[9] });
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 10, null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const p2 = await page.evaluate(rowInfo);
    report.interactions.limitPage2 = { url: p2.url, rows: p2.rows, info: p2.pagination, first: p2.texts[0], last: p2.texts[9], prev: p2.prev };
    check('pagination.limitPage2',
      p2.url === '/payments?limit=10&page=2' && p2.rows === 10 && p2.pagination === 'Halaman 2 dari 3'
      && p2.texts[0]?.startsWith('QRIS uji coba Terdeteksi Rp 400.000 Dibayar 23 Des 2026, 13.00 WIB')
      && p2.texts[9]?.startsWith('Transfer manual Tercatat Rp 450.000 Transfer 14 Des 2026, 12.05 WIB · Tercatat 14 Des 2026, 12.06 WIB · Referensi BANK-DEMO-04')
      && p2.prev === '/payments?limit=10&page=1',
      report.interactions.limitPage2);
    await capture(page, 'state_limit_page2_1280x800');
    await choose(page, 'payment-filter-status', 'Terdeteksi');
    await page.locator('section[aria-label="Filter daftar pembayaran"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('status') === 'DETECTED', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 7, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const withLimit = await page.evaluate(rowInfo);
    report.interactions.limitFilter = { url: withLimit.url, rows: withLimit.rows, count: withLimit.count, resets: withLimit.resets };
    check('filter.keepsLimitResetsPage',
      withLimit.url === '/payments?limit=10&status=DETECTED' && withLimit.rows === 7 && withLimit.count === '7'
      && withLimit.resets.length === 1 && withLimit.resets[0].href === '/payments?limit=10',
      report.interactions.limitFilter);
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?page=2` });
    await choose(page, 'payment-filter-source', 'QRIS uji coba');
    await page.locator('section[aria-label="Filter daftar pembayaran"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('source') === 'XENDIT_TEST', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 11, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const afterFilter = await page.evaluate(rowInfo);
    report.interactions.filterResetsPage = { url: afterFilter.url, rows: afterFilter.rows, count: afterFilter.count };
    check('filter.resetsPage', afterFilter.url === '/payments?source=XENDIT_TEST' && !afterFilter.url.includes('page=') && afterFilter.rows === 11 && afterFilter.count === '11', report.interactions.filterResetsPage);
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?page=9` });
    const state = await page.evaluate(() => {
      const retry = [...document.querySelectorAll('#payments-list a')].find((a) => a.textContent?.trim() === 'Kembali ke halaman 1');
      const nav = document.querySelector('nav[aria-label="Halaman daftar pembayaran"]');
      return {
        url: location.pathname + location.search,
        listText: document.querySelector('#payments-list')?.innerText.replace(/\s+/g, ' ').trim(),
        count: document.querySelector('#payments-list h2 [data-tone]')?.textContent?.trim() ?? null,
        rows: document.querySelectorAll('#payments-list ul[role="list"] > li').length,
        pagination: nav ? nav.innerText.replace(/\s+/g, ' ').trim() : null,
        retryHref: retry?.getAttribute('href') ?? null,
        retryVariant: retry?.getAttribute('data-variant') ?? null,
        retryHeight: retry ? Math.round(retry.getBoundingClientRect().height) : 0,
      };
    });
    report.states.pageOutOfRange = state;
    check('state.pageOutOfRange',
      state.rows === 0 && state.count === null && state.pagination === null
      && state.listText?.includes('Halaman ini di luar jangkauan') && state.listText?.includes('Daftar pembayaran tidak punya halaman ini.') && state.listText?.includes('Kembali ke halaman 1')
      && state.retryHref === '/payments' && state.retryVariant === 'soft' && state.retryHeight === 44,
      state);
    await capture(page, 'state_page_out_of_range_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.pageOutOfRange', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
    await page.locator('#payments-list').getByRole('link', { name: 'Kembali ke halaman 1' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(200);
    const back = await page.evaluate(rowInfo);
    check('state.pageOutOfRangeReset', back.rows === 20 && back.texts[0] === `Transfer manual Tercatat Rp 1.800.000 ${ROW1_META} Buka invoice untuk pembayaran Transfer manual Rp 1.800.000`, { rows: back.rows });
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled', { target: `${PATHNAME}?status=DETECTED&page=4` });
    const base = await page.evaluate(rowInfo);
    const retry = await page.evaluate(() => {
      const link = [...document.querySelectorAll('#payments-list a')].find((a) => a.textContent?.trim() === 'Kembali ke halaman 1');
      return { retryHref: link?.getAttribute('href') ?? null, retryVariant: link?.getAttribute('data-variant') ?? null };
    });
    report.states.pageOutOfRangeFiltered = { listText: base.listText, statusValue: base.statusValue, resets: base.resets, ...retry };
    check('state.pageOutOfRangeFiltered',
      base.rows === 0 && base.listText?.includes('Halaman ini di luar jangkauan') && base.statusValue === 'Terdeteksi'
      && retry.retryHref === '/payments?status=DETECTED' && retry.retryVariant === 'soft'
      && base.resets.length === 1 && base.resets[0].scope === 'filter' && base.resets[0].href === '/payments',
      report.states.pageOutOfRangeFiltered);
    await page.locator('#payments-list').getByRole('link', { name: 'Kembali ke halaman 1' }).click();
    await page.waitForURL((url) => url.searchParams.get('status') === 'DETECTED' && !url.searchParams.has('page'), { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 7, null, { timeout: 10000 });
    check('state.pageOutOfRangeFilteredReset', true, 'filtered page 1');
    await context.close();
  }

  /* ---------- Read errors, API 400, forbidden, 401 ---------- */
  for (const [scenario, name, description, shot] of [
    ['payments_read_error', 'readError', 'Muat ulang daftar pembayaran.', 'state_read_error_1280x800'],
    ['payments_read_network', 'readNetwork', 'Muat ulang daftar pembayaran.', 'state_read_network_1280x800'],
    ['payments_read_429', 'read429', 'Terlalu banyak percobaan. Coba lagi nanti.', 'state_read_429_1280x800'],
  ]) {
    const { context, page } = await authed(scenario);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#payments-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      rows: document.querySelectorAll('#payments-list ul[role="list"] > li').length,
      retry: [...document.querySelectorAll('#payments-list button')].find((b) => b.textContent?.trim() === 'Coba lagi')?.getAttribute('data-variant') ?? null,
      filter: Boolean(document.querySelector('section[aria-label="Filter daftar pembayaran"]')),
      h1: document.querySelector('h1')?.textContent?.trim(),
    }));
    report.states[name] = state;
    check(`state.${name}`, state.alerts.some((a) => a?.includes('Daftar pembayaran belum bisa dimuat') && a?.includes(description)) && state.rows === 0 && state.retry === 'soft' && state.filter && state.h1 === 'Payments', state);
    await capture(page, shot);
    if (name === 'readError') {
      const g = await page.evaluate(geometry);
      check('geometry.readError', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
      await setFixture('payments_filled');
      await page.getByRole('button', { name: 'Coba lagi' }).click();
      await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 20, null, { timeout: 15000 });
      await page.waitForTimeout(300);
      const after = await page.evaluate(rowInfo);
      check('state.readRetry', after.rows === 20 && after.texts[0] === `Transfer manual Tercatat Rp 1.800.000 ${ROW1_META} Buka invoice untuk pembayaran Transfer manual Rp 1.800.000`, { rows: after.rows, first: after.texts[0] });
    }
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filter_400', { target: `${PATHNAME}?status=DETECTED` });
    const base = await page.evaluate(rowInfo);
    const alerts = await page.evaluate(() => [...document.querySelectorAll('#payments-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()));
    const state = { ...base, alerts };
    report.states.api400 = { url: state.url, alerts: state.alerts, listText: state.listText, resets: state.resets, filterPresent: state.filterPresent, statusValue: state.statusValue };
    check('state.api400',
      state.filterPresent && state.rows === 0 && state.statusValue === 'Terdeteksi'
      && state.listText?.includes('Filter tidak valid. Hapus filter untuk melanjutkan.')
      && state.resets.length === 2 && state.resets.some((r) => r.scope === 'empty' && r.href === '/payments') && state.resets.some((r) => r.scope === 'filter' && r.href === '/payments'),
      report.states.api400);
    await capture(page, 'state_invalid_filter_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.api400', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await setFixture('payments_filled');
    await page.locator('#payments-list').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    const after = await page.evaluate(rowInfo);
    check('state.api400Reset', after.rows === 20 && after.texts[0] === `Transfer manual Tercatat Rp 1.800.000 ${ROW1_META} Buka invoice untuk pembayaran Transfer manual Rp 1.800.000`, { rows: after.rows });
    await context.close();
  }
  {
    const { context, page } = await authed('payments_forbidden', { wait: 'main h1' });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim(),
      back: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Kembali ke dashboard')?.getAttribute('href'),
      primary: [...document.querySelectorAll('main a')].filter((a) => a.getAttribute('data-variant') === 'primary').length,
      list: Boolean(document.querySelector('#payments-list')),
      filter: Boolean(document.querySelector('section[aria-label="Filter daftar pembayaran"]')),
      rows: document.querySelectorAll('#payments-list ul[role="list"] > li').length,
      buttons: document.querySelectorAll('main button').length,
    }));
    report.states.forbidden = state;
    check('state.forbidden', state.h1 === 'Anda tidak memiliki akses ke data ini' && state.text?.includes('Akunmu tidak punya izin untuk membuka data ini.') && state.text?.includes('Kembali ke dashboard') && state.back === '/' && state.primary === 1 && !state.list && !state.filter && state.rows === 0 && state.buttons === 0, state);
    await capture(page, 'state_forbidden_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.forbidden', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Anda tidak memiliki akses ke data ini' && g.filledPrimary === 1 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled');
    await setFixture('payments_read_401');
    await page.goto(`${APP}${PATHNAME}?status=DETECTED`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 20000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim() }));
    report.states.read401 = state;
    check('state.read401', state.url === '/login?returnTo=%2Fpayments%3Fstatus%3DDETECTED&expired=1' && state.text?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.'), state);
    await capture(page, 'state_session_expired_login_1280x800');
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await page.goto(`${APP}${PATHNAME}?source=MANUAL_TRANSFER`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, email: Boolean(document.querySelector('#login-email')) }));
    report.states.unauthenticated = state;
    check('state.unauthenticatedRedirect', state.url === '/login?returnTo=%2Fpayments%3Fsource%3DMANUAL_TRANSFER' && state.email, state);
    await context.close();
  }

  /* ---------- Invalid URL params (client-side parse) ---------- */
  for (const [name, target] of [
    ['status', `${PATHNAME}?status=PAID`],
    ['source', `${PATHNAME}?source=BANK_TRANSFER`],
    ['invoiceId', `${PATHNAME}?invoiceId=not-a-uuid`],
    ['page0', `${PATHNAME}?page=0`],
    ['limit500', `${PATHNAME}?limit=500`],
  ]) {
    const { context, page } = await authed('payments_filled', { target });
    const state = await page.evaluate(() => ({
      listText: document.querySelector('#payments-list')?.innerText.replace(/\s+/g, ' ').trim(),
      alerts: [...document.querySelectorAll('#payments-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      link: [...document.querySelectorAll('#payments-list a')].find((a) => a.textContent?.trim() === 'Hapus filter')?.getAttribute('href'),
      linkVariant: [...document.querySelectorAll('#payments-list a')].find((a) => a.textContent?.trim() === 'Hapus filter')?.getAttribute('data-variant'),
      rows: document.querySelectorAll('#payments-list ul[role="list"] > li').length,
      filter: Boolean(document.querySelector('section[aria-label="Filter daftar pembayaran"]')),
      resets: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus filter').length,
    }));
    report.states[`invalid_${name}`] = state;
    check(`state.invalidParams.${name}`, state.alerts.length === 1 && state.listText?.includes('Filter tidak valid. Hapus filter untuk melanjutkan.') && state.link === '/payments' && state.linkVariant === 'soft' && state.rows === 0 && !state.filter && state.resets === 1, state);
    if (name === 'status') {
      await capture(page, 'state_invalid_params_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.invalidParams', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
      await page.locator('#payments-list').getByRole('link', { name: 'Hapus filter' }).click();
      await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
      await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
      const after = await page.evaluate(rowInfo);
      check('state.invalidParamsReset', after.rows === 20 && after.filterPresent && after.texts[0] === `Transfer manual Tercatat Rp 1.800.000 ${ROW1_META} Buka invoice untuk pembayaran Transfer manual Rp 1.800.000`, { rows: after.rows, filter: after.filterPresent });
    }
    await context.close();
  }

  /* ---------- Empty ---------- */
  {
    const { context, page } = await authed('payments_empty');
    const empty = await page.evaluate(() => {
      const text = (el) => el?.innerText?.replace(/\s+/g, ' ').trim();
      const links = [...document.querySelectorAll('#payments-list a')];
      return {
        text: text(document.querySelector('#payments-list')),
        count: document.querySelector('#payments-list h2 [data-tone]')?.textContent?.trim(),
        ctas: links.map((a) => ({ text: a.textContent?.trim(), href: a.getAttribute('href'), variant: a.getAttribute('data-variant'), height: Math.round(a.getBoundingClientRect().height) })),
        resets: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus filter').length,
        rows: document.querySelectorAll('#payments-list ul[role="list"] > li').length,
        pagination: Boolean(document.querySelector('nav[aria-label="Halaman daftar pembayaran"]')),
        filters: Boolean(document.querySelector('section[aria-label="Filter daftar pembayaran"]')),
      };
    });
    report.states.empty = empty;
    check('state.empty',
      empty.text?.includes('Belum ada pembayaran') && empty.text?.includes('Pembayaran yang terdeteksi atau tercatat akan muncul di sini.') && empty.text?.includes('Buka invoice')
      && empty.count === '0' && empty.rows === 0 && empty.resets === 0 && !empty.pagination && empty.filters
      && empty.ctas.length === 1 && empty.ctas[0].text === 'Buka invoice' && empty.ctas[0].href === '/invoices' && empty.ctas[0].variant === 'soft' && empty.ctas[0].height === 44,
      empty);
    await capture(page, 'state_empty_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.empty', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_empty_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.empty360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0 && g360.filterCols === 1, { overflow: g360.overflowX, targets: g360.smallTargets, contrast: g360.contrastMin, failures: g360.contrastFailures.slice(0, 3), cols: g360.filterCols });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.locator('#payments-list').getByRole('link', { name: 'Buka invoice' }).click();
    await page.waitForURL((url) => url.pathname === '/invoices', { timeout: 15000 });
    await page.waitForSelector('#invoices-list', { timeout: 15000 });
    const landed = await page.evaluate(() => ({ path: location.pathname, h1: document.querySelector('h1')?.textContent?.trim(), hasList: Boolean(document.querySelector('#invoices-list')) }));
    check('state.emptyToInvoices', landed.path === '/invoices' && landed.h1 === 'Invoices' && landed.hasList, landed);
    await context.close();
  }

  /* ---------- Loading ---------- */
  {
    await setFixture('payments_filled', { readsDelayMs: 1500 });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('payments_filled', { readsDelayMs: 1500 });
    await page.goto(`${APP}${PATHNAME}`, { waitUntil: 'commit' });
    let loadingSeen = false;
    let info = null;
    try {
      await page.waitForSelector('[aria-busy="true"]', { timeout: 8000 });
      loadingSeen = true;
      info = await page.evaluate(() => ({
        statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()).filter(Boolean),
        skeletons: document.querySelectorAll('[class*="animate-"]').length,
        buttons: document.querySelectorAll('main button').length,
        filter: Boolean(document.querySelector('section[aria-label="Filter daftar pembayaran"]')),
        list: Boolean(document.querySelector('#payments-list')),
        h1: document.querySelector('h1')?.textContent?.trim(),
        description: document.querySelector('main > [aria-busy="true"] > header')?.innerText.replace(/\s+/g, ' ').trim(),
        busy: Boolean(document.querySelector('main [aria-busy="true"]')),
      }));
      await capture(page, 'state_loading_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.loading', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Payments' && g.filledPrimary === 0 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3), h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    } catch {
      loadingSeen = false;
    }
    report.states.loading = { loadingSeen, ...info };
    check('state.loading', loadingSeen && info.skeletons > 0 && info.statuses.includes('Sedang memuat daftar pembayaran.') && info.buttons === 0 && info.filter === false && info.list === false && info.h1 === 'Payments' && info.description?.includes(HDR_DESC) && info.busy, report.states.loading);
    await page.waitForSelector('#payments-list ul[role="list"] > li', { timeout: 20000 });
    await setFixture('payments_filled');
    await context.close();
  }

  /* ---------- Keyboard ---------- */
  {
    const { context, page } = await authed('payments_filled');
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

    await page.locator('#payment-filter-status').focus();
    const statusStyle = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { id: el?.id, h: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    check('keyboard.statusFocus', statusStyle.id === 'payment-filter-status' && statusStyle.h === 44 && statusStyle.outlineStyle === 'solid' && statusStyle.outlineWidth === '2px', statusStyle);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    const opened = await page.evaluate(() => ({
      open: Boolean(document.querySelector('[role="listbox"]')),
      highlighted: document.querySelector('[role="option"][data-highlighted]')?.textContent?.trim(),
    }));
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(150);
    const moved = await page.evaluate(() => document.querySelector('[role="option"][data-highlighted]')?.textContent?.trim());
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    const selected = await page.evaluate(() => ({ text: document.querySelector('#payment-filter-status')?.innerText.replace(/\s+/g, ' ').trim(), focus: document.activeElement?.id, url: location.pathname + location.search }));
    report.keyboard.selectStatus = { opened, moved, selected };
    check('keyboard.selectStatus', opened.open && opened.highlighted === 'Semua status' && moved === 'Terdeteksi' && selected.text === 'Terdeteksi' && selected.focus === 'payment-filter-status' && selected.url === '/payments', { opened, moved, selected });

    await page.keyboard.press('Tab');
    const sourceFocus = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { id: el?.id, h: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    check('keyboard.tabToSource', sourceFocus.id === 'payment-filter-source' && sourceFocus.h === 44 && sourceFocus.outlineStyle === 'solid' && sourceFocus.outlineWidth === '2px', sourceFocus);
    await page.keyboard.press('Tab');
    const applyFocus = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { text: el?.textContent?.trim(), type: el?.getAttribute('type'), h: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    await page.keyboard.press('Tab');
    const linkFocus = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { tag: el?.tagName, text: el?.textContent?.replace(/\s+/g, ' ').trim(), href: el?.getAttribute('href'), h: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    report.keyboard.tabOrder = { sourceFocus, applyFocus, linkFocus };
    check('keyboard.tabOrder',
      applyFocus.text === 'Terapkan' && applyFocus.type === 'submit' && applyFocus.h === 44 && applyFocus.outlineStyle === 'solid' && applyFocus.outlineWidth === '2px'
      && linkFocus.tag === 'A' && linkFocus.text?.startsWith('Buka invoice untuk pembayaran Transfer manual Rp 1.800.000') && linkFocus.href === INVOICE_PATH && linkFocus.h === 44 && linkFocus.outlineStyle === 'solid' && linkFocus.outlineWidth === '2px',
      { sourceFocus, applyFocus, linkFocus });
    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.pathname === INVOICE_PATH, { timeout: 15000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    const detail = await page.evaluate(() => ({ h1: document.querySelector('main h1')?.textContent?.trim(), badges: [...document.querySelectorAll('main [data-tone]')].map((b) => b.textContent?.trim()) }));
    check('keyboard.openInvoiceByEnter', detail.h1 === 'INV-2026-018' && detail.badges.includes('Belum dibayar'), detail);
    await context.close();
  }
  {
    const { context, page } = await authed('payments_filled');
    await page.locator('#payment-filter-status').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const focusText = await page.evaluate(() => document.activeElement?.textContent?.trim());
    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.searchParams.get('status') === 'DETECTED', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#payments-list ul[role="list"] > li').length === 7, null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(rowInfo);
    report.keyboard.filterByEnter = { focusText, url: state.url, rows: state.rows, statusValue: state.statusValue, badges: state.data.map((d) => d.badge) };
    check('keyboard.filterByEnter', focusText === 'Terapkan' && state.url === '/payments?status=DETECTED' && state.rows === 7 && state.statusValue === 'Terdeteksi' && state.data.every((d) => d.badge === 'Terdeteksi'), report.keyboard.filterByEnter);
    await context.close();
  }

  /* ---------- Reduced motion ---------- */
  {
    await setFixture('payments_filled');
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('payments_filled', { readsDelayMs: 900 });
    await page.goto(`${APP}${PATHNAME}`, { waitUntil: 'commit' });
    let skeleton = null;
    try {
      await page.waitForSelector('[aria-busy="true"]', { timeout: 8000 });
      skeleton = await page.evaluate(() => {
        const block = [...document.querySelectorAll('main [aria-hidden="true"] div')].find((el) => el.className.includes('bg-surface-muted'));
        const s = block ? getComputedStyle(block) : null;
        return { found: Boolean(block), animation: s?.animationName ?? null, opacity: s?.opacity ?? null };
      });
      await capture(page, 'state_loading_reduced_1280x800');
    } catch {
      skeleton = { found: false };
    }
    await page.waitForSelector('#payments-list ul[role="list"] > li', { timeout: 20000 });
    const base = await page.evaluate(() => ({
      pageAnimation: getComputedStyle(document.querySelector('.page-enter')).animationName,
    }));
    report.reducedMotion = { skeleton, ...base };
    check('reducedMotion.skeleton', skeleton.found && skeleton.animation === 'none', skeleton);
    check('reducedMotion.pageEnter', base.pageAnimation === 'none', base);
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
console.log(`\nPG-WS-9 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
