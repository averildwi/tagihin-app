/* PG-WS-7 Proposals 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-WS-7/verify.mjs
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
const PATHNAME = '/proposals';
const PROPOSAL_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const INV = '11111111-1111-4111-8111-111111111111';
const MS = 'd00d0000-0000-4000-8000-000000000202';
const UNKNOWN = 'c9999999-9999-4999-8999-999999999999';

const EXPECTED_TYPES_20 = [
  'Terbitkan invoice', 'Kirim pengingat', 'Pencatatan pembayaran', 'Terbitkan invoice',
  'Tunggu', 'Kirim pengingat', 'Terbitkan invoice', 'Pencatatan pembayaran',
  'Kirim pengingat', 'Terbitkan invoice', 'Kirim pengingat', 'Terbitkan invoice',
  'Pencatatan pembayaran', 'Terbitkan invoice', 'Terbitkan invoice', 'Tunggu',
  'Kirim pengingat', 'Kirim pengingat', 'Pencatatan pembayaran', 'Terbitkan invoice',
];
const EXPECTED_VERSIONS_20 = ['v1', 'v2', 'v1', 'v2', 'v1', 'v2', 'v2', 'v1', 'v1', 'v1', 'v3', 'v2', 'v1', 'v1', 'v1', 'v2', 'v1', 'v2', 'v1', 'v1'];
const EXPECTED_BADGES_20 = [
  'Menunggu tinjauan', 'Menunggu tinjauan', 'Menunggu tinjauan', 'Menunggu tinjauan',
  'Saran', 'Email diterima penyedia untuk dikirim', 'Email diterima penyedia untuk dikirim', 'Pembayaran tercatat',
  'Dilewati', 'Menunggu tinjauan', 'Menunggu tinjauan', 'Disetujui, sedang diproses',
  'Disetujui, sedang diproses', 'Dilewati', 'Dibatalkan', 'Saran',
  'Saran', 'Hasil pengiriman email belum terkonfirmasi', 'Menunggu tinjauan', 'Email gagal dikirim',
];
const ROW1 = 'Terbitkan invoice v1 Menunggu tinjauan Revisi sudah dikonfirmasi; termin Rp 2.400.000 siap ditagihkan. Tentukan jatuh tempo invoice sebelum menyetujui penerbitan. Dibuat 30 Des 2026 Tinjau proposal Terbitkan invoice versi 1';
const ROW2 = 'Kirim pengingat v2 Menunggu tinjauan Invoice INV-2026-018 lewat jatuh tempo 3 hari dan belum ada janji pembayaran. Jatuh tempo 28 Des 2026 Dibuat 29 Des 2026 Tinjau proposal Kirim pengingat versi 2';
const ROW3 = 'Pencatatan pembayaran v1 Menunggu tinjauan Pembayaran QRIS uji coba Rp 1.800.000 terdeteksi untuk INV-2026-019. Dibuat 28 Des 2026 Tinjau proposal Pencatatan pembayaran versi 1';
const ROW4 = 'Terbitkan invoice v2 Menunggu tinjauan Revisi siap ditagihkan; jatuh tempo disepakati 12 Jan 2027. Jatuh tempo 12 Jan 2027 Dibuat 27 Des 2026 Tinjau proposal Terbitkan invoice versi 2';
const HDR_DESC = 'Review rekomendasi agent sebelum ada invoice atau email yang dikirim.';

const report = {
  pg: 'PG-WS-7',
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
  const rows = [...document.querySelectorAll('#proposals-list ul[role="list"] > li')];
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
    filterCols: colCount('section[aria-label="Filter daftar proposal"] form > div'),
    headerRect: rect('main .page-enter > header'),
    filterRect: rect('section[aria-label="Filter daftar proposal"]'),
    noticeRect: rect('section[aria-label="Filter daftar proposal"] [data-tone="info"]'),
    listRect: rect('#proposals-list'),
    rowRect: rect('#proposals-list ul[role="list"] > li'),
    paginationRect: rect('nav[aria-label="Halaman daftar proposal"]'),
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

async function authed(scenario, { viewport = { width: 1280, height: 800 }, contextOptions = {}, target = PATHNAME, wait = '#proposals-list' } = {}) {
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
  const rows = [...document.querySelectorAll('#proposals-list ul[role="list"] > li')];
  const data = rows.map((li) => {
    const reasonEl = li.querySelector('p.line-clamp-2');
    const link = li.querySelector('a');
    return {
      type: li.querySelector('div > span')?.textContent?.trim(),
      version: li.querySelector('.font-mono')?.textContent?.trim(),
      badge: li.querySelector('[data-tone]')?.textContent?.trim(),
      clamp: reasonEl ? getComputedStyle(reasonEl).webkitLineClamp : null,
      href: link?.getAttribute('href'),
      action: link?.textContent?.replace(/\s+/g, ' ').trim(),
      height: Math.round(li.getBoundingClientRect().height * 10) / 10,
    };
  });
  const resets = [...document.querySelectorAll('main a, main button')]
    .filter((el) => el.textContent?.trim() === 'Hapus filter')
    .map((el) => ({ tag: el.tagName, href: el.getAttribute('href'), variant: el.getAttribute('data-variant'), scope: el.closest('#proposals-list') ? 'empty' : el.closest('[data-tone="info"]') ? 'context' : 'filter' }));
  const notice = document.querySelector('section[aria-label="Filter daftar proposal"] [data-tone="info"]');
  return {
    url: location.pathname + location.search,
    rows: rows.length,
    data,
    texts: rows.map((li) => text(li)),
    count: document.querySelector('#proposals-list h2 [data-tone]')?.textContent?.trim() ?? null,
    listText: text(document.querySelector('#proposals-list')),
    filterPresent: Boolean(document.querySelector('section[aria-label="Filter daftar proposal"]')),
    statusValue: text(document.querySelector('#proposal-filter-status')),
    typeValue: text(document.querySelector('#proposal-filter-type')),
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
    pagination: text(document.querySelector('nav[aria-label="Halaman daftar proposal"] p')),
    current: document.querySelector('nav[aria-label="Halaman daftar proposal"] [aria-current="page"]')?.textContent?.trim() ?? null,
    pageIds: [...document.querySelectorAll('nav[aria-label="Halaman daftar proposal"] li')].map((li) => text(li)),
    prev: document.querySelector('nav[aria-label="Halaman daftar proposal"] a[aria-label="Halaman sebelumnya"]')?.getAttribute('href') ?? null,
    next: document.querySelector('nav[aria-label="Halaman daftar proposal"] a[aria-label="Halaman berikutnya"]')?.getAttribute('href') ?? null,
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
    const { context, page } = await authed('proposals_filled', { viewport: { width, height } });
    await capture(page, `proposals_filled_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.nestedCards`, g.nestedCards === 0, g.nestedCards);
    check(`geometry.${name}.oneH1`, g.h1 === 1 && g.h1Text === 'Proposals', { h1: g.h1, text: g.h1Text });
    check(`geometry.${name}.noPrimary`, g.filledPrimary === 0, g.filledPrimary);
    check(`geometry.${name}.activeNav`, width >= 1024 ? g.activeNav.length === 1 && g.activeNav[0] === 'Proposal:page' : g.activeNav.length === 0, g.activeNav);
    check(`geometry.${name}.rows`, g.rows === 20, g.rows);
    check(`geometry.${name}.filterCols`, g.filterCols === (width >= 768 ? 2 : 1), { filterCols: g.filterCols });
    check(`geometry.${name}.order`, Boolean(g.headerRect && g.filterRect && g.listRect && g.rowRect && g.paginationRect && g.headerRect.bottom <= g.filterRect.top + 1 && g.filterRect.bottom <= g.listRect.top + 1 && g.listRect.top <= g.rowRect.top + 1 && g.rowRect.bottom <= g.paginationRect.top + 1), { header: g.headerRect, filter: g.filterRect, list: g.listRect, row: g.rowRect, pagination: g.paginationRect });
    if (name === '1280x800') {
      check('layout.1280.card', g.listRect && Math.round(g.listRect.width) === 952 && g.listRect.radius === '18px' && Math.round(g.listRect.left) === 292, g.listRect);
    }
    if (name === '1024x768' || name === '768x1024') {
      check(`layout.${name}.card`, g.listRect && Math.round(g.listRect.width) === 696 && g.listRect.radius === '18px', g.listRect);
    }
    if (name === '360x640') {
      check('layout.360.card', g.listRect && Math.round(g.listRect.width) === 328 && g.listRect.radius === '18px' && Math.round(g.listRect.left) === 16, g.listRect);
      const clamp360 = await page.evaluate(() => {
        const row = document.querySelectorAll('#proposals-list ul[role="list"] > li')[10];
        const p = row?.querySelector('p.line-clamp-2');
        if (!p) return null;
        const s = getComputedStyle(p);
        return { height: Math.round(p.getBoundingClientRect().height * 10) / 10, lineHeight: Number.parseFloat(s.lineHeight), clamp: s.webkitLineClamp, overflow: s.overflow, textLen: p.textContent?.length ?? 0 };
      });
      report.metrics.clamp360 = clamp360;
      check('layout.360.reasonClamp', Boolean(clamp360 && clamp360.clamp === '2' && clamp360.overflow === 'hidden' && clamp360.textLen > 150 && clamp360.height <= clamp360.lineHeight * 2 + 1), clamp360);
    }
    await context.close();
  }

  /* ---------- Filled content (23 proposals, page 1 = 20 rows) ---------- */
  {
    const { context, page } = await authed('proposals_filled');
    const content = await page.evaluate(() => {
      const text = (el) => el?.innerText?.replace(/\s+/g, ' ').trim();
      const rows = [...document.querySelectorAll('#proposals-list ul[role="list"] > li')];
      const data = rows.map((li) => {
        const reasonEl = li.querySelector('p.line-clamp-2');
        const link = li.querySelector('a');
        return {
          type: li.querySelector('div > span')?.textContent?.trim(),
          version: li.querySelector('.font-mono')?.textContent?.trim(),
          badge: li.querySelector('[data-tone]')?.textContent?.trim(),
          clamp: reasonEl ? getComputedStyle(reasonEl).webkitLineClamp : null,
          href: link?.getAttribute('href'),
          action: link?.textContent?.replace(/\s+/g, ' ').trim(),
          linkHeight: link ? Math.round(link.getBoundingClientRect().height) : 0,
          height: Math.round(li.getBoundingClientRect().height * 10) / 10,
          hasDue: /Jatuh tempo \d{1,2} \w{3} \d{4}/.test(li.innerText),
        };
      });
      const section = document.querySelector('section[aria-label="Filter daftar proposal"]');
      const header = document.querySelector('main .page-enter > header');
      return {
        title: text(header),
        headerActions: header ? header.querySelectorAll('button, a').length : -1,
        filterLabels: [...document.querySelectorAll('section[aria-label="Filter daftar proposal"] label')].map((l) => l.textContent?.trim()),
        statusValue: text(document.querySelector('#proposal-filter-status')),
        typeValue: text(document.querySelector('#proposal-filter-type')),
        apply: [...document.querySelectorAll('section[aria-label="Filter daftar proposal"] button[data-variant]')].map((b) => ({ text: b.textContent?.trim(), variant: b.getAttribute('data-variant') })),
        filterReset: [...document.querySelectorAll('section[aria-label="Filter daftar proposal"] a')].filter((a) => a.textContent?.trim() === 'Hapus filter').length,
        notices: document.querySelectorAll('section[aria-label="Filter daftar proposal"] [data-tone="info"]').length,
        cardTitle: text(document.querySelector('#proposals-list h2')),
        count: document.querySelector('#proposals-list h2 [data-tone]')?.textContent?.trim(),
        data,
        texts: rows.map((li) => text(li)),
        firstHref: rows[0]?.querySelector('a')?.getAttribute('href'),
        linkCount: rows.reduce((sum, li) => sum + li.querySelectorAll('a').length, 0),
        pagination: text(document.querySelector('nav[aria-label="Halaman daftar proposal"] p')),
        current: document.querySelector('nav[aria-label="Halaman daftar proposal"] [aria-current="page"]')?.textContent?.trim(),
        next: document.querySelector('nav[aria-label="Halaman daftar proposal"] a[aria-label="Halaman berikutnya"]')?.getAttribute('href'),
        posts: document.querySelectorAll('form[method="post"], textarea, [aria-busy="true"]').length,
        applyOnlyButton: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()).filter((t) => t !== 'Terapkan' && t !== 'Semua status' && t !== 'Semua jenis'),
        filterWidths: section ? [...section.querySelectorAll('form > div > div button')].map((b) => Math.round(b.getBoundingClientRect().width)) : [],
      };
    });
    report.states.filled = { ...content, data: content.data.slice(0, 4), texts: content.texts.slice(0, 4) };
    const types = content.data.map((d) => d.type);
    const versions = content.data.map((d) => d.version);
    const badges = content.data.map((d) => d.badge);
    check('state.filled.content',
      content.title?.includes('Proposals') && content.title?.includes(HDR_DESC) && content.headerActions === 0
      && JSON.stringify(content.filterLabels) === JSON.stringify(['Status', 'Jenis'])
      && content.statusValue === 'Semua status' && content.typeValue === 'Semua jenis'
      && content.apply?.length === 1 && content.apply[0].text === 'Terapkan' && content.apply[0].variant === 'soft'
      && content.filterReset === 0 && content.notices === 0
      && content.cardTitle?.startsWith('Daftar proposal') && content.count === '23' && content.data.length === 20
      && content.texts[0] === ROW1 && content.texts[1] === ROW2 && content.texts[2] === ROW3 && content.texts[3] === ROW4
      && JSON.stringify(types) === JSON.stringify(EXPECTED_TYPES_20)
      && JSON.stringify(versions) === JSON.stringify(EXPECTED_VERSIONS_20)
      && JSON.stringify(badges) === JSON.stringify(EXPECTED_BADGES_20)
      && content.firstHref === `/proposals/${PROPOSAL_ID}`
      && content.data[1].href === '/proposals/b0b0b0b0-0000-4000-8000-000000000101'
      && content.data[19].href === '/proposals/b0b0b0b0-0000-4000-8000-000000000119'
      && content.linkCount === 20 && content.data.every((d) => d.linkHeight === 44 && d.clamp === '2' && d.action?.startsWith('Tinjau'))
      && content.data[0].hasDue === false && content.data[1].hasDue === true && content.data[3].hasDue === true
      && content.data[10].height > content.data[0].height && content.data[10].height <= content.data[0].height + 21
      && content.pagination?.startsWith('Halaman 1 dari 2') && content.current === '1' && content.next === '/proposals?page=2'
      && content.posts === 0 && content.applyOnlyButton.length === 0
      && content.filterWidths.length === 2 && content.filterWidths[0] === content.filterWidths[1] && content.filterWidths[0] === 470,
      content);
    await context.close();
  }

  /* ---------- Row -> PG-WS-8 ---------- */
  {
    const { context, page } = await authed('proposals_filled');
    await page.locator('#proposals-list ul[role="list"] > li').first().getByRole('link', { name: /^Tinjau/ }).click();
    await page.waitForURL((url) => url.pathname === `/proposals/${PROPOSAL_ID}`, { timeout: 15000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      url: location.pathname + location.search,
      h1: document.querySelector('main h1')?.textContent?.trim(),
      summary: [...document.querySelectorAll('main header p')].map((p) => p.textContent?.replace(/\s+/g, ' ').trim()),
      reviewLinks: [...document.querySelectorAll('main a')].filter((a) => a.textContent?.replace(/\s+/g, ' ').trim().startsWith('Semua proposal')).map((a) => a.getAttribute('href')),
    }));
    report.states.rowToReview = state;
    check('state.rowToReview', state.url === `/proposals/${PROPOSAL_ID}` && state.h1 === 'Tinjau proposal' && state.summary.some((s) => s?.includes('Terbitkan invoice · Versi 1 · Menunggu tinjauan')), state);
    await capture(page, 'state_row_to_review_1280x800');
    await context.close();
  }

  /* ---------- Filters (status/type), reset, Dashboard ADVISORY entry ---------- */
  {
    const { context, page } = await authed('proposals_filled');
    await choose(page, 'proposal-filter-status', 'Saran');
    const afterChoose = await page.evaluate(() => ({ statusValue: document.querySelector('#proposal-filter-status')?.innerText.replace(/\s+/g, ' ').trim(), url: location.pathname + location.search, rows: document.querySelectorAll('#proposals-list ul[role="list"] > li').length }));
    check('filter.chooseUpdatesControlOnly', afterChoose.statusValue === 'Saran' && afterChoose.url === '/proposals' && afterChoose.rows === 20, afterChoose);
    await page.locator('section[aria-label="Filter daftar proposal"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('status') === 'ADVISORY', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 5, null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const filtered = await page.evaluate(rowInfo);
    report.interactions.filterStatus = filtered;
    check('filter.applyStatus',
      filtered.url === '/proposals?status=ADVISORY' && filtered.rows === 5 && filtered.count === '5'
      && JSON.stringify(filtered.data.map((d) => d.type)) === JSON.stringify(['Tunggu', 'Tunggu', 'Kirim pengingat', 'Butuh konteks', 'Butuh konteks'])
      && JSON.stringify(filtered.data.map((d) => d.version)) === JSON.stringify(['v1', 'v2', 'v1', 'v1', 'v1'])
      && filtered.data.every((d) => d.badge === 'Saran')
      && filtered.texts[0]?.includes('Tunggu konfirmasi klien sebelum mengingatkan kembali.') && filtered.texts[0]?.includes('Dibuat 26 Des 2026')
      && filtered.texts[3]?.includes('Butuh konteks biaya proyek untuk menilai margin sebelum menagih.') && filtered.texts[3]?.includes('Dibuat 10 Des 2026')
      && filtered.statusValue === 'Saran' && filtered.typeValue === 'Semua jenis'
      && filtered.resets.length === 1 && filtered.resets[0].scope === 'filter' && filtered.resets[0].variant === 'ghost' && filtered.resets[0].href === '/proposals'
      && !filtered.pagination && filtered.notice === null,
      filtered);
    await capture(page, 'state_filtered_status_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.filteredStatus', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.rows === 5, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await page.locator('section[aria-label="Filter daftar proposal"]').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const cleared = await page.evaluate(rowInfo);
    report.interactions.filterClear = { url: cleared.url, rows: cleared.rows, count: cleared.count, statusValue: cleared.statusValue, typeValue: cleared.typeValue, resets: cleared.resets };
    check('filter.clear', cleared.url === '/proposals' && cleared.rows === 20 && cleared.count === '23' && cleared.statusValue === 'Semua status' && cleared.typeValue === 'Semua jenis' && cleared.resets.length === 0, report.interactions.filterClear);
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled');
    await choose(page, 'proposal-filter-status', 'Menunggu tinjauan');
    await choose(page, 'proposal-filter-type', 'Terbitkan invoice');
    await page.locator('section[aria-label="Filter daftar proposal"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('status') === 'PENDING' && url.searchParams.get('type') === 'ISSUE_INVOICE', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 3, null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const combined = await page.evaluate(rowInfo);
    report.interactions.filterCombined = { ...combined, data: combined.data, texts: combined.texts };
    check('filter.combined',
      combined.url === '/proposals?status=PENDING&type=ISSUE_INVOICE' && combined.rows === 3 && combined.count === '3'
      && combined.texts[0] === ROW1
      && combined.texts[1]?.startsWith('Terbitkan invoice v2 Menunggu tinjauan Revisi siap ditagihkan; jatuh tempo disepakati 12 Jan 2027. Jatuh tempo 12 Jan 2027 Dibuat 27 Des 2026')
      && combined.texts[2]?.startsWith('Terbitkan invoice v1 Menunggu tinjauan Milestone Pemeliharaan selesai; siap ditagihkan. Jatuh tempo 18 Jan 2027 Dibuat 21 Des 2026')
      && combined.statusValue === 'Menunggu tinjauan' && combined.typeValue === 'Terbitkan invoice'
      && combined.resets.length === 1 && combined.resets[0].scope === 'filter' && combined.resets[0].href === '/proposals'
      && !combined.pagination,
      combined);
    await capture(page, 'state_filtered_combined_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?type=SETTLE_PAYMENT` });
    const state = await page.evaluate(rowInfo);
    report.states.typeFilter = { url: state.url, types: state.data.map((d) => d.type), versions: state.data.map((d) => d.version), badges: state.data.map((d) => d.badge), count: state.count, typeValue: state.typeValue, resets: state.resets };
    check('state.typeFilterDirect',
      state.url === '/proposals?type=SETTLE_PAYMENT' && state.rows === 5 && state.count === '5'
      && state.data.every((d) => d.type === 'Pencatatan pembayaran')
      && JSON.stringify(state.data.map((d) => d.badge)) === JSON.stringify(['Menunggu tinjauan', 'Pembayaran tercatat', 'Disetujui, sedang diproses', 'Menunggu tinjauan', 'Dibatalkan'])
      && state.typeValue === 'Pencatatan pembayaran' && state.statusValue === 'Semua status'
      && state.resets.length === 1 && state.resets[0].href === '/proposals' && !state.pagination,
      report.states.typeFilter);
    await capture(page, 'state_filtered_type_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled', { target: '/', wait: '#pending-proposals' });
    const entry = await page.evaluate(() => {
      const link = [...document.querySelectorAll('#pending-proposals a')].find((a) => a.textContent?.replace(/\s+/g, ' ').trim() === 'Lihat saran agent');
      return { href: link?.getAttribute('href') ?? null };
    });
    await page.getByRole('link', { name: 'Lihat saran agent' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.searchParams.get('status') === 'ADVISORY', { timeout: 15000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 5, null, { timeout: 15000 });
    await page.waitForTimeout(300);
    const landed = await page.evaluate(rowInfo);
    report.interactions.dashboardAdvisory = { entry: entry.href, url: landed.url, rows: landed.rows, badges: landed.data.map((d) => d.badge), statusValue: landed.statusValue };
    check('entry.dashboardAdvisory', entry.href === '/proposals?status=ADVISORY' && landed.url === '/proposals?status=ADVISORY' && landed.rows === 5 && landed.data.every((d) => d.badge === 'Saran') && landed.statusValue === 'Saran', report.interactions.dashboardAdvisory);
    await context.close();
  }

  /* ---------- Context filters (invoiceId / milestoneId) ---------- */
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?invoiceId=${INV}` });
    const state = await page.evaluate(rowInfo);
    report.states.contextInvoice = { url: state.url, notice: state.notice, types: state.data.map((d) => d.type), versions: state.data.map((d) => d.version), badges: state.data.map((d) => d.badge), count: state.count, resets: state.resets, texts: state.texts };
    check('context.invoice',
      state.url === `/proposals?invoiceId=${INV}` && state.rows === 2 && state.count === '2'
      && state.notice?.title === 'Untuk invoice ini' && state.notice.tone === 'info' && state.notice.resetHref === '/proposals' && state.notice.resetVariant === 'soft'
      && JSON.stringify(state.data.map((d) => d.type)) === JSON.stringify(['Kirim pengingat', 'Pencatatan pembayaran'])
      && JSON.stringify(state.data.map((d) => d.badge)) === JSON.stringify(['Menunggu tinjauan', 'Pembayaran tercatat'])
      && state.texts[1]?.includes('Dibuat 23 Des 2026')
      && state.resets.length === 1 && state.resets[0].scope === 'context' && state.resets[0].href === '/proposals'
      && state.statusValue === 'Semua status' && state.typeValue === 'Semua jenis' && !state.pagination,
      report.states.contextInvoice);
    await capture(page, 'state_context_invoice_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.contextInvoice', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && Boolean(g.noticeRect) && g.filterRect && g.noticeRect.bottom <= g.filterRect.bottom + 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3), filter: g.filterRect, notice: g.noticeRect });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_context_invoice_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.contextInvoice360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0 && g360.filterCols === 1 && Boolean(g360.noticeRect), { overflow: g360.overflowX, targets: g360.smallTargets, contrast: g360.contrastMin, failures: g360.contrastFailures.slice(0, 3), cols: g360.filterCols, notice: g360.noticeRect });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.locator('section[aria-label="Filter daftar proposal"] [data-tone="info"]').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const cleared = await page.evaluate(rowInfo);
    check('context.clearInvoice', cleared.url === '/proposals' && cleared.rows === 20 && cleared.notice === null && cleared.resets.length === 0, { url: cleared.url, rows: cleared.rows, notice: cleared.notice });
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?milestoneId=${MS}` });
    const state = await page.evaluate(rowInfo);
    report.states.contextMilestone = { url: state.url, notice: state.notice, types: state.data.map((d) => d.type), versions: state.data.map((d) => d.version), count: state.count, resets: state.resets, texts: state.texts };
    check('context.milestone',
      state.url === `/proposals?milestoneId=${MS}` && state.rows === 2 && state.count === '2'
      && state.notice?.title === 'Untuk milestone ini' && state.notice.resetHref === '/proposals'
      && JSON.stringify(state.data.map((d) => d.type)) === JSON.stringify(['Terbitkan invoice', 'Terbitkan invoice'])
      && JSON.stringify(state.data.map((d) => d.version)) === JSON.stringify(['v2', 'v1'])
      && state.texts[0]?.includes('Dibuat 27 Des 2026') && state.texts[1]?.includes('Jatuh tempo 18 Jan 2027')
      && state.resets.length === 1 && state.resets[0].scope === 'context' && state.resets[0].href === '/proposals',
      report.states.contextMilestone);
    await capture(page, 'state_context_milestone_1280x800');
    await page.locator('section[aria-label="Filter daftar proposal"] [data-tone="info"]').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    check('context.clearMilestone', true, 'reset to full list');
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?invoiceId=${INV}&status=EXECUTED` });
    const combined = await page.evaluate(rowInfo);
    report.interactions.contextCombined = { url: combined.url, notice: combined.notice, types: combined.data.map((d) => d.type), badges: combined.data.map((d) => d.badge), count: combined.count, statusValue: combined.statusValue, typeValue: combined.typeValue, resets: combined.resets };
    check('context.combined',
      combined.url === `/proposals?invoiceId=${INV}&status=EXECUTED` && combined.rows === 1 && combined.count === '1'
      && combined.notice?.title === 'Untuk invoice ini' && combined.notice.resetHref === '/proposals?status=EXECUTED'
      && combined.data[0].type === 'Pencatatan pembayaran' && combined.data[0].badge === 'Pembayaran tercatat' && combined.data[0].version === 'v1'
      && combined.statusValue === 'Tindakan selesai' && combined.typeValue === 'Semua jenis'
      && combined.resets.length === 2
      && combined.resets.some((r) => r.scope === 'filter' && r.variant === 'ghost' && r.href === `/proposals?invoiceId=${INV}`)
      && combined.resets.some((r) => r.scope === 'context' && r.variant === 'soft' && r.href === '/proposals?status=EXECUTED'),
      report.interactions.contextCombined);
    await capture(page, 'state_context_combined_1280x800');
    await page.locator('section[aria-label="Filter daftar proposal"] [data-tone="info"]').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.searchParams.get('status') === 'EXECUTED' && !url.searchParams.has('invoiceId'), { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 3, null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const afterContextClear = await page.evaluate(rowInfo);
    report.interactions.clearContextKeepsFilter = { url: afterContextClear.url, types: afterContextClear.data.map((d) => d.type), badges: afterContextClear.data.map((d) => d.badge), notice: afterContextClear.notice, resets: afterContextClear.resets, statusValue: afterContextClear.statusValue };
    check('context.clearContextKeepsFilter',
      afterContextClear.url === '/proposals?status=EXECUTED' && afterContextClear.rows === 3 && afterContextClear.notice === null
      && JSON.stringify(afterContextClear.data.map((d) => d.badge)) === JSON.stringify(['Email diterima penyedia untuk dikirim', 'Email diterima penyedia untuk dikirim', 'Pembayaran tercatat'])
      && afterContextClear.statusValue === 'Tindakan selesai'
      && afterContextClear.resets.length === 1 && afterContextClear.resets[0].scope === 'filter' && afterContextClear.resets[0].href === '/proposals',
      report.interactions.clearContextKeepsFilter);
    await page.goto(`${APP}${PATHNAME}?invoiceId=${INV}&status=EXECUTED`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#proposals-list ul[role="list"] > li', { timeout: 20000 });
    await page.waitForTimeout(250);
    await page.locator('section[aria-label="Filter daftar proposal"] form').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.searchParams.get('invoiceId') === INV && !url.searchParams.has('status'), { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 2, null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const afterFilterClear = await page.evaluate(rowInfo);
    report.interactions.clearFilterKeepsContext = { url: afterFilterClear.url, rows: afterFilterClear.rows, notice: afterFilterClear.notice, statusValue: afterFilterClear.statusValue, typeValue: afterFilterClear.typeValue, resets: afterFilterClear.resets };
    check('context.clearFilterKeepsContext',
      afterFilterClear.url === `/proposals?invoiceId=${INV}` && afterFilterClear.rows === 2 && afterFilterClear.notice?.title === 'Untuk invoice ini'
      && afterFilterClear.statusValue === 'Semua status' && afterFilterClear.typeValue === 'Semua jenis'
      && afterFilterClear.resets.length === 1 && afterFilterClear.resets[0].scope === 'context' && afterFilterClear.resets[0].href === '/proposals',
      report.interactions.clearFilterKeepsContext);
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?invoiceId=${INV}` });
    await choose(page, 'proposal-filter-type', 'Kirim pengingat');
    await page.locator('section[aria-label="Filter daftar proposal"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('type') === 'SEND_REMINDER' && url.searchParams.get('invoiceId') === INV, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 1, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(rowInfo);
    report.interactions.filterKeepsContext = { url: state.url, rows: state.rows, typeValue: state.typeValue, notice: state.notice, resets: state.resets, text: state.texts[0] };
    check('filter.keepsContext',
      state.url === `/proposals?type=SEND_REMINDER&invoiceId=${INV}` && state.rows === 1 && state.typeValue === 'Kirim pengingat'
      && state.notice?.title === 'Untuk invoice ini' && state.notice.resetHref === '/proposals?type=SEND_REMINDER'
      && state.resets.length === 2
      && state.resets.some((r) => r.scope === 'filter' && r.href === `/proposals?invoiceId=${INV}`)
      && state.resets.some((r) => r.scope === 'context' && r.href === '/proposals?type=SEND_REMINDER')
      && state.texts[0]?.startsWith('Kirim pengingat v2 Menunggu tinjauan Invoice INV-2026-018 lewat jatuh tempo 3 hari'),
      report.interactions.filterKeepsContext);
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?limit=10&invoiceId=${INV}&status=EXECUTED` });
    const state = await page.evaluate(rowInfo);
    report.interactions.resetsKeepLimit = { url: state.url, resets: state.resets, notice: state.notice };
    check('filter.resetsKeepLimit',
      state.url === `/proposals?limit=10&invoiceId=${INV}&status=EXECUTED` && state.rows === 1
      && state.resets.some((r) => r.scope === 'filter' && r.href === `/proposals?invoiceId=${INV}&limit=10`)
      && state.resets.some((r) => r.scope === 'context' && r.href === '/proposals?status=EXECUTED&limit=10'),
      report.interactions.resetsKeepLimit);
    await context.close();
  }

  /* ---------- Filtered empty (filters, context) ---------- */
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?status=ADVISORY&type=SETTLE_PAYMENT` });
    const state = await page.evaluate(rowInfo);
    report.states.filteredEmpty = { url: state.url, listText: state.listText, count: state.count, statusValue: state.statusValue, typeValue: state.typeValue, resets: state.resets, pagination: state.pagination };
    check('state.filteredEmpty',
      state.url === '/proposals?status=ADVISORY&type=SETTLE_PAYMENT' && state.rows === 0 && state.count === '0'
      && state.listText?.includes('Tidak ada proposal yang cocok') && state.listText?.includes('Coba ubah atau hapus filter untuk melihat proposal lain.') && state.listText?.includes('Hapus filter')
      && state.statusValue === 'Saran' && state.typeValue === 'Pencatatan pembayaran'
      && state.resets.length === 1 && state.resets[0].scope === 'empty' && state.resets[0].variant === 'soft' && state.resets[0].href === '/proposals'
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
    await page.locator('#proposals-list').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    const after = await page.evaluate(rowInfo);
    check('state.filteredEmptyReset', after.url === '/proposals' && after.rows === 20 && after.statusValue === 'Semua status' && after.typeValue === 'Semua jenis', { url: after.url, rows: after.rows, statusValue: after.statusValue, typeValue: after.typeValue });
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?invoiceId=${UNKNOWN}` });
    const base = await page.evaluate(rowInfo);
    const leaksId = await page.evaluate((unknown) => document.querySelector('main')?.innerText.includes(unknown), UNKNOWN);
    const state = { ...base, leaksId };
    report.states.unownedContext = { url: state.url, listText: state.listText, count: state.count, notice: state.notice, resets: state.resets, leaksId: state.leaksId };
    check('state.unownedContext',
      state.url === `/proposals?invoiceId=${UNKNOWN}` && state.rows === 0 && state.count === '0'
      && state.listText?.includes('Tidak ada proposal yang cocok')
      && state.notice?.title === 'Untuk invoice ini' && state.notice.resetHref === '/proposals'
      && state.resets.length === 2 && state.resets.every((r) => r.href === '/proposals') && state.resets.some((r) => r.scope === 'context') && state.resets.some((r) => r.scope === 'empty')
      && state.statusValue === 'Semua status' && !state.leaksId,
      report.states.unownedContext);
    await capture(page, 'state_filtered_empty_context_1280x800');
    await context.close();
  }

  /* ---------- Pagination, limit, out-of-range ---------- */
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?page=2` });
    const page2 = await page.evaluate(rowInfo);
    report.interactions.page2 = { url: page2.url, types: page2.data.map((d) => d.type), badges: page2.data.map((d) => d.badge), texts: page2.texts, count: page2.count, info: page2.pagination, current: page2.current, prev: page2.prev, next: page2.next };
    check('pagination.page2',
      page2.url === '/proposals?page=2' && page2.rows === 3 && page2.count === '23'
      && JSON.stringify(page2.data.map((d) => d.type)) === JSON.stringify(['Butuh konteks', 'Pencatatan pembayaran', 'Butuh konteks'])
      && JSON.stringify(page2.data.map((d) => d.badge)) === JSON.stringify(['Saran', 'Dibatalkan', 'Saran'])
      && JSON.stringify(page2.data.map((d) => d.version)) === JSON.stringify(['v1', 'v1', 'v1'])
      && page2.texts[0]?.includes('Dibuat 10 Des 2026') && page2.texts[1]?.includes('Pembayaran ganda dibatalkan setelah dicek manual.') && page2.texts[1]?.includes('Dibuat 9 Des 2026') && page2.texts[2]?.includes('Dibuat 8 Des 2026')
      && page2.pagination === 'Halaman 2 dari 2' && page2.current === '2' && page2.prev === '/proposals?page=1' && page2.next === null,
      report.interactions.page2);
    await capture(page, 'state_page2_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled');
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 3, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const p2 = await page.evaluate(rowInfo);
    check('pagination.nextLink', p2.url === '/proposals?page=2' && p2.pagination === 'Halaman 2 dari 2' && p2.current === '2' && p2.texts[0]?.includes('Dibuat 10 Des 2026'), { url: p2.url, info: p2.pagination, current: p2.current });
    await page.goBack();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(200);
    const back = await page.evaluate(rowInfo);
    check('pagination.backRestores', back.rows === 20 && back.current === '1' && back.texts[0] === ROW1, { rows: back.rows, current: back.current });
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?limit=10` });
    const first = await page.evaluate(rowInfo);
    check('pagination.limit',
      first.rows === 10 && first.pagination === 'Halaman 1 dari 3' && first.next === '/proposals?limit=10&page=2'
      && first.texts[0] === ROW1 && first.data[9]?.type === 'Terbitkan invoice' && first.data[9]?.version === 'v1' && first.data[9]?.badge === 'Menunggu tinjauan',
      { rows: first.rows, info: first.pagination, next: first.next, last: first.data[9] });
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 10, null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const p2 = await page.evaluate(rowInfo);
    report.interactions.limitPage2 = { url: p2.url, rows: p2.rows, info: p2.pagination, first: p2.texts[0], last: p2.texts[9], prev: p2.prev };
    check('pagination.limitPage2',
      p2.url === '/proposals?limit=10&page=2' && p2.rows === 10 && p2.pagination === 'Halaman 2 dari 3'
      && p2.texts[0]?.startsWith('Kirim pengingat v3 Menunggu tinjauan Invoice INV-2026-009') && p2.texts[9]?.startsWith('Terbitkan invoice v1 Email gagal dikirim Penerbitan invoice gagal dikirim')
      && p2.prev === '/proposals?limit=10&page=1',
      report.interactions.limitPage2);
    await capture(page, 'state_limit_page2_1280x800');
    await choose(page, 'proposal-filter-status', 'Saran');
    await page.locator('section[aria-label="Filter daftar proposal"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('status') === 'ADVISORY', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 5, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const withLimit = await page.evaluate(rowInfo);
    report.interactions.limitFilter = { url: withLimit.url, rows: withLimit.rows, count: withLimit.count, resets: withLimit.resets };
    check('filter.keepsLimitResetsPage',
      withLimit.url === '/proposals?limit=10&status=ADVISORY' && withLimit.rows === 5 && withLimit.count === '5'
      && withLimit.resets.length === 1 && withLimit.resets[0].href === '/proposals?limit=10',
      report.interactions.limitFilter);
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?page=2` });
    await choose(page, 'proposal-filter-status', 'Menunggu tinjauan');
    await page.locator('section[aria-label="Filter daftar proposal"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('status') === 'PENDING', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 7, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const afterFilter = await page.evaluate(rowInfo);
    report.interactions.filterResetsPage = { url: afterFilter.url, rows: afterFilter.rows, count: afterFilter.count };
    check('filter.resetsPage', afterFilter.url === '/proposals?status=PENDING' && !afterFilter.url.includes('page=') && afterFilter.rows === 7 && afterFilter.count === '7', report.interactions.filterResetsPage);
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?page=9` });
    const state = await page.evaluate(() => {
      const retry = [...document.querySelectorAll('#proposals-list a')].find((a) => a.textContent?.trim() === 'Kembali ke halaman 1');
      const nav = document.querySelector('nav[aria-label="Halaman daftar proposal"]');
      return {
        url: location.pathname + location.search,
        listText: document.querySelector('#proposals-list')?.innerText.replace(/\s+/g, ' ').trim(),
        count: document.querySelector('#proposals-list h2 [data-tone]')?.textContent?.trim() ?? null,
        rows: document.querySelectorAll('#proposals-list ul[role="list"] > li').length,
        pagination: nav ? nav.innerText.replace(/\s+/g, ' ').trim() : null,
        retryHref: retry?.getAttribute('href') ?? null,
        retryVariant: retry?.getAttribute('data-variant') ?? null,
        retryHeight: retry ? Math.round(retry.getBoundingClientRect().height) : 0,
      };
    });
    report.states.pageOutOfRange = state;
    check('state.pageOutOfRange',
      state.rows === 0 && state.count === null && state.pagination === null
      && state.listText?.includes('Halaman ini di luar jangkauan') && state.listText?.includes('Daftar proposal tidak punya halaman ini.') && state.listText?.includes('Kembali ke halaman 1')
      && state.retryHref === '/proposals' && state.retryVariant === 'soft' && state.retryHeight === 44,
      report.states.pageOutOfRange);
    await capture(page, 'state_page_out_of_range_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.pageOutOfRange', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
    await page.locator('#proposals-list').getByRole('link', { name: 'Kembali ke halaman 1' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(200);
    const back = await page.evaluate(rowInfo);
    check('state.pageOutOfRangeReset', back.rows === 20 && back.texts[0] === ROW1, { rows: back.rows });
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled', { target: `${PATHNAME}?status=ADVISORY&page=3` });
    const base = await page.evaluate(rowInfo);
    const state = await page.evaluate(() => {
      const retry = [...document.querySelectorAll('#proposals-list a')].find((a) => a.textContent?.trim() === 'Kembali ke halaman 1');
      return { retryHref: retry?.getAttribute('href') ?? null, retryVariant: retry?.getAttribute('data-variant') ?? null };
    });
    report.states.pageOutOfRangeFiltered = { listText: base.listText, statusValue: base.statusValue, resets: base.resets, ...state };
    check('state.pageOutOfRangeFiltered',
      base.rows === 0 && base.listText?.includes('Halaman ini di luar jangkauan') && base.statusValue === 'Saran'
      && state.retryHref === '/proposals?status=ADVISORY' && state.retryVariant === 'soft'
      && base.resets.length === 1 && base.resets[0].scope === 'filter' && base.resets[0].href === '/proposals',
      report.states.pageOutOfRangeFiltered);
    await page.locator('#proposals-list').getByRole('link', { name: 'Kembali ke halaman 1' }).click();
    await page.waitForURL((url) => url.searchParams.get('status') === 'ADVISORY' && !url.searchParams.has('page'), { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 5, null, { timeout: 10000 });
    check('state.pageOutOfRangeFilteredReset', true, 'filtered page 1');
    await context.close();
  }

  /* ---------- Read errors, API 400, forbidden, 401 ---------- */
  for (const [scenario, name, description] of [
    ['proposals_read_error', 'readError', 'Muat ulang daftar proposal.'],
    ['proposals_read_network', 'readNetwork', 'Muat ulang daftar proposal.'],
    ['proposals_read_429', 'read429', 'Terlalu banyak percobaan. Coba lagi nanti.'],
  ]) {
    const { context, page } = await authed(scenario);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#proposals-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      rows: document.querySelectorAll('#proposals-list ul[role="list"] > li').length,
      retry: [...document.querySelectorAll('#proposals-list button')].find((b) => b.textContent?.trim() === 'Coba lagi')?.getAttribute('data-variant') ?? null,
      filter: Boolean(document.querySelector('section[aria-label="Filter daftar proposal"]')),
      h1: document.querySelector('h1')?.textContent?.trim(),
    }));
    report.states[name] = state;
    check(`state.${name}`, state.alerts.some((a) => a?.includes('Daftar proposal belum bisa dimuat') && a?.includes(description)) && state.rows === 0 && state.retry === 'soft' && state.filter && state.h1 === 'Proposals', state);
    await capture(page, `state_${name === 'readError' ? 'read_error' : name === 'readNetwork' ? 'read_network' : 'read_429'}_1280x800`);
    if (name === 'readError') {
      const g = await page.evaluate(geometry);
      check('geometry.readError', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
      await setFixture('proposals_filled');
      await page.getByRole('button', { name: 'Coba lagi' }).click();
      await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 20, null, { timeout: 15000 });
      await page.waitForTimeout(300);
      const after = await page.evaluate(rowInfo);
      check('state.readRetry', after.rows === 20 && after.texts[0] === ROW1, { rows: after.rows, first: after.texts[0] });
    }
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filter_400', { target: `${PATHNAME}?status=PENDING` });
    const base = await page.evaluate(rowInfo);
    const alerts = await page.evaluate(() => [...document.querySelectorAll('#proposals-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()));
    const state = { ...base, alerts };
    report.states.api400 = { url: state.url, alerts: state.alerts, listText: state.listText, resets: state.resets, filterPresent: state.filterPresent, statusValue: state.statusValue };
    check('state.api400',
      state.filterPresent && state.rows === 0 && state.statusValue === 'Menunggu tinjauan'
      && state.listText?.includes('Filter tidak valid. Hapus filter untuk melanjutkan.')
      && state.resets.length === 2 && state.resets.some((r) => r.scope === 'empty' && r.href === '/proposals') && state.resets.some((r) => r.scope === 'filter' && r.href === '/proposals'),
      report.states.api400);
    await capture(page, 'state_invalid_filter_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.api400', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await setFixture('proposals_filled');
    await page.locator('#proposals-list').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    const after = await page.evaluate(rowInfo);
    check('state.api400Reset', after.rows === 20 && after.texts[0] === ROW1, { rows: after.rows });
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_forbidden', { wait: 'main h1' });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim(),
      back: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Kembali ke dashboard')?.getAttribute('href'),
      primary: [...document.querySelectorAll('main a')].filter((a) => a.getAttribute('data-variant') === 'primary').length,
      list: Boolean(document.querySelector('#proposals-list')),
      filter: Boolean(document.querySelector('section[aria-label="Filter daftar proposal"]')),
      rows: document.querySelectorAll('#proposals-list ul[role="list"] > li').length,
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
    const { context, page } = await authed('proposals_filled');
    await setFixture('proposals_read_401');
    await page.goto(`${APP}${PATHNAME}?status=ADVISORY`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 20000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim() }));
    report.states.read401 = state;
    check('state.read401', state.url === '/login?returnTo=%2Fproposals%3Fstatus%3DADVISORY&expired=1' && state.text?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.'), state);
    await capture(page, 'state_session_expired_login_1280x800');
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await page.goto(`${APP}${PATHNAME}?status=PENDING`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, email: Boolean(document.querySelector('#login-email')) }));
    report.states.unauthenticated = state;
    check('state.unauthenticatedRedirect', state.url === '/login?returnTo=%2Fproposals%3Fstatus%3DPENDING' && state.email, state);
    await context.close();
  }

  /* ---------- Invalid URL params (client-side parse, no API read) ---------- */
  for (const [name, target] of [
    ['status', `${PATHNAME}?status=DRAFT`],
    ['type', `${PATHNAME}?type=REFUND`],
    ['invoiceId', `${PATHNAME}?invoiceId=not-a-uuid`],
    ['milestoneId', `${PATHNAME}?milestoneId=ms-2`],
    ['page0', `${PATHNAME}?page=0`],
    ['limit500', `${PATHNAME}?limit=500`],
  ]) {
    const { context, page } = await authed('proposals_filled', { target });
    const state = await page.evaluate(() => ({
      listText: document.querySelector('#proposals-list')?.innerText.replace(/\s+/g, ' ').trim(),
      alerts: [...document.querySelectorAll('#proposals-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      link: [...document.querySelectorAll('#proposals-list a')].find((a) => a.textContent?.trim() === 'Hapus filter')?.getAttribute('href'),
      linkVariant: [...document.querySelectorAll('#proposals-list a')].find((a) => a.textContent?.trim() === 'Hapus filter')?.getAttribute('data-variant'),
      rows: document.querySelectorAll('#proposals-list ul[role="list"] > li').length,
      filter: Boolean(document.querySelector('section[aria-label="Filter daftar proposal"]')),
      resets: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus filter').length,
    }));
    report.states[`invalid_${name}`] = state;
    check(`state.invalidParams.${name}`, state.alerts.length === 1 && state.listText?.includes('Filter tidak valid. Hapus filter untuk melanjutkan.') && state.link === '/proposals' && state.linkVariant === 'soft' && state.rows === 0 && !state.filter && state.resets === 1, state);
    if (name === 'status') {
      await capture(page, 'state_invalid_params_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.invalidParams', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
      await page.locator('#proposals-list').getByRole('link', { name: 'Hapus filter' }).click();
      await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
      await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
      const after = await page.evaluate(rowInfo);
      check('state.invalidParamsReset', after.rows === 20 && after.filterPresent && after.texts[0] === ROW1, { rows: after.rows, filter: after.filterPresent });
    }
    await context.close();
  }

  /* ---------- Empty ---------- */
  {
    const { context, page } = await authed('proposals_empty');
    const empty = await page.evaluate(() => {
      const text = (el) => el?.innerText?.replace(/\s+/g, ' ').trim();
      const links = [...document.querySelectorAll('#proposals-list a')];
      return {
        text: text(document.querySelector('#proposals-list')),
        count: document.querySelector('#proposals-list h2 [data-tone]')?.textContent?.trim(),
        ctas: links.map((a) => ({ text: a.textContent?.trim(), href: a.getAttribute('href'), variant: a.getAttribute('data-variant'), height: Math.round(a.getBoundingClientRect().height) })),
        resets: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus filter').length,
        rows: document.querySelectorAll('#proposals-list ul[role="list"] > li').length,
        pagination: Boolean(document.querySelector('nav[aria-label="Halaman daftar proposal"]')),
        filters: Boolean(document.querySelector('section[aria-label="Filter daftar proposal"]')),
      };
    });
    report.states.empty = empty;
    check('state.empty',
      empty.text?.includes('Belum ada proposal') && empty.text?.includes('Jalankan cek agent dari Dashboard untuk membuat proposal baru.') && empty.text?.includes('Buka Dashboard')
      && empty.count === '0' && empty.rows === 0 && empty.resets === 0 && !empty.pagination && empty.filters
      && empty.ctas.length === 1 && empty.ctas[0].text === 'Buka Dashboard' && empty.ctas[0].href === '/' && empty.ctas[0].variant === 'soft' && empty.ctas[0].height === 44,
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
    await page.locator('#proposals-list').getByRole('link', { name: 'Buka Dashboard' }).click();
    await page.waitForURL((url) => url.pathname === '/', { timeout: 15000 });
    await page.waitForSelector('#pending-proposals', { timeout: 15000 });
    const landed = await page.evaluate(() => ({ path: location.pathname, pending: Boolean(document.querySelector('#pending-proposals')) }));
    check('state.emptyToDashboard', landed.path === '/' && landed.pending, landed);
    await context.close();
  }

  /* ---------- Loading ---------- */
  {
    await setFixture('proposals_filled', { readsDelayMs: 1500 });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('proposals_filled', { readsDelayMs: 1500 });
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
        filter: Boolean(document.querySelector('section[aria-label="Filter daftar proposal"]')),
        list: Boolean(document.querySelector('#proposals-list')),
        h1: document.querySelector('h1')?.textContent?.trim(),
        description: document.querySelector('main > [aria-busy="true"] > header')?.innerText.replace(/\s+/g, ' ').trim(),
        busy: Boolean(document.querySelector('main [aria-busy="true"]')),
      }));
      await capture(page, 'state_loading_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.loading', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Proposals' && g.filledPrimary === 0 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3), h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    } catch {
      loadingSeen = false;
    }
    report.states.loading = { loadingSeen, ...info };
    check('state.loading', loadingSeen && info.skeletons > 0 && info.statuses.includes('Sedang memuat daftar proposal.') && info.buttons === 0 && info.filter === false && info.list === false && info.h1 === 'Proposals' && info.description?.includes(HDR_DESC) && info.busy, report.states.loading);
    await page.waitForSelector('#proposals-list ul[role="list"] > li', { timeout: 20000 });
    await setFixture('proposals_filled');
    await context.close();
  }

  /* ---------- Keyboard ---------- */
  {
    const { context, page } = await authed('proposals_filled');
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

    const status = page.locator('#proposal-filter-status');
    await status.focus();
    const statusStyle = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { id: el?.id, h: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    check('keyboard.statusFocus', statusStyle.id === 'proposal-filter-status' && statusStyle.h === 44 && statusStyle.outlineStyle === 'solid' && statusStyle.outlineWidth === '2px', statusStyle);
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
    const selected = await page.evaluate(() => ({ text: document.querySelector('#proposal-filter-status')?.innerText.replace(/\s+/g, ' ').trim(), focus: document.activeElement?.id, url: location.pathname + location.search }));
    report.keyboard.selectStatus = { opened, moved, selected };
    check('keyboard.selectStatus', opened.open && opened.highlighted === 'Semua status' && moved === 'Saran' && selected.text === 'Saran' && selected.focus === 'proposal-filter-status' && selected.url === '/proposals', { opened, moved, selected });

    await page.keyboard.press('Tab');
    const typeFocus = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { id: el?.id, h: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    check('keyboard.tabToType', typeFocus.id === 'proposal-filter-type' && typeFocus.h === 44 && typeFocus.outlineStyle === 'solid' && typeFocus.outlineWidth === '2px', typeFocus);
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
    report.keyboard.tabOrder = { typeFocus, applyFocus, linkFocus };
    check('keyboard.tabOrder',
      applyFocus.text === 'Terapkan' && applyFocus.type === 'submit' && applyFocus.h === 44 && applyFocus.outlineStyle === 'solid' && applyFocus.outlineWidth === '2px'
      && linkFocus.tag === 'A' && linkFocus.text?.startsWith('Tinjau') && linkFocus.href === `/proposals/${PROPOSAL_ID}` && linkFocus.h === 44 && linkFocus.outlineStyle === 'solid' && linkFocus.outlineWidth === '2px',
      { typeFocus, applyFocus, linkFocus });
    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.pathname === `/proposals/${PROPOSAL_ID}`, { timeout: 15000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    const detail = await page.evaluate(() => ({ h1: document.querySelector('main h1')?.textContent?.trim(), summary: [...document.querySelectorAll('main header p')].map((p) => p.textContent?.replace(/\s+/g, ' ').trim()) }));
    check('keyboard.reviewByEnter', detail.h1 === 'Tinjau proposal' && detail.summary.some((s) => s?.includes('Terbitkan invoice · Versi 1 · Menunggu tinjauan')), detail);
    await context.close();
  }
  {
    const { context, page } = await authed('proposals_filled');
    const trigger = page.locator('#proposal-filter-status');
    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const focusText = await page.evaluate(() => document.activeElement?.textContent?.trim());
    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.searchParams.get('status') === 'ADVISORY', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#proposals-list ul[role="list"] > li').length === 5, null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(rowInfo);
    report.keyboard.filterByEnter = { focusText, url: state.url, rows: state.rows, statusValue: state.statusValue, badges: state.data.map((d) => d.badge) };
    check('keyboard.filterByEnter', focusText === 'Terapkan' && state.url === '/proposals?status=ADVISORY' && state.rows === 5 && state.statusValue === 'Saran' && state.data.every((d) => d.badge === 'Saran'), report.keyboard.filterByEnter);
    await context.close();
  }

  /* ---------- Reduced motion ---------- */
  {
    await setFixture('proposals_filled');
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('proposals_filled', { readsDelayMs: 900 });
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
    await page.waitForSelector('#proposals-list ul[role="list"] > li', { timeout: 20000 });
    const base = await page.evaluate(() => ({
      pageAnimation: getComputedStyle(document.querySelector('.page-enter')).animationName,
      skeletonBlocks: document.querySelectorAll('[class*="motion-safe:animate-"]').length,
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
console.log(`\nPG-WS-7 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
