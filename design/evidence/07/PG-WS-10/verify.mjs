/* PG-WS-10 Audit 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-WS-10/verify.mjs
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
const PATHNAME = '/audit';
const PROPOSAL_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const OTHER_A = 'f0f0f0f0-0000-4000-8000-000000000301';
const OTHER_B = 'f0f0f0f0-0000-4000-8000-000000000302';
const OTHER_C = 'f0f0f0f0-0000-4000-8000-000000000303';
const UNKNOWN = 'c9999999-9999-4999-8999-999999999999';
const PROPOSAL_PATH = `/proposals/${PROPOSAL_ID}`;
const HDR_DESC = 'Jejak proposal, persetujuan, pembatalan, dan hasil pengiriman email.';
const MID = ' \u00b7 ';

const EXPECTED_ACTIONS_20 = [
  'Hasil pengajuan email', 'Proposal disetujui', 'Revisi disimpan', 'Janji pembayaran dicatat',
  'Hasil pengajuan email', 'Proposal dibuat', 'Hasil pengajuan email', 'Proposal dilewati',
  'Proposal disetujui', 'Tindakan dijalankan', 'Proposal dibatalkan', 'Janji pembayaran dicatat',
  'Revisi disimpan', 'Proposal dibuat', 'Proposal disetujui', 'Proposal dilewati',
  'Janji pembayaran dicatat', 'Janji pembayaran dicatat', 'Hasil pengajuan email', 'Proposal dibatalkan',
];
const EXPECTED_BADGES_20 = [
  'Email diterima penyedia untuk dikirim', null, null, null, 'Hasil pengiriman email belum terkonfirmasi',
  null, 'Email gagal dikirim', null, null, 'Tindakan selesai',
  null, null, null, null, null,
  null, null, null, 'Email diterima penyedia untuk dikirim', null,
];
const EXPECTED_VERSIONS_20 = [
  'v2', 'v2', 'v2', null, 'v2',
  'v1', 'v1', 'v1', 'v1', 'v1',
  'v1', null, 'v1', 'v1', 'v1',
  'v1', null, null, 'v2', 'v1',
];
const EXPECTED_TIMES_20 = [
  '31 Des 2026, 10.30 WIB', '31 Des 2026, 10.20 WIB', '31 Des 2026, 09.10 WIB', '30 Des 2026, 15.15 WIB', '30 Des 2026, 13.40 WIB',
  '30 Des 2026, 08.42 WIB', '29 Des 2026, 16.05 WIB', '29 Des 2026, 11.30 WIB', '28 Des 2026, 14.20 WIB', '28 Des 2026, 10.15 WIB',
  '27 Des 2026, 15.50 WIB', '27 Des 2026, 09.05 WIB', '26 Des 2026, 13.35 WIB', '26 Des 2026, 08.10 WIB', '25 Des 2026, 14.45 WIB',
  '25 Des 2026, 09.30 WIB', '24 Des 2026, 15.00 WIB', '24 Des 2026, 10.25 WIB', '23 Des 2026, 13.40 WIB', '23 Des 2026, 08.55 WIB',
];
const EXPECTED_HREFS_20 = [
  PROPOSAL_PATH, PROPOSAL_PATH, PROPOSAL_PATH, null, `/proposals/${OTHER_A}`,
  PROPOSAL_PATH, `/proposals/${OTHER_A}`, `/proposals/${OTHER_B}`, `/proposals/${OTHER_B}`, `/proposals/${OTHER_B}`,
  `/proposals/${OTHER_C}`, null, PROPOSAL_PATH, `/proposals/${OTHER_A}`, `/proposals/${OTHER_B}`,
  `/proposals/${OTHER_C}`, null, null, `/proposals/${OTHER_A}`, `/proposals/${OTHER_C}`,
];
const ROW1_TEXT = `Hasil pengajuan email Email diterima penyedia untuk dikirim v2 oleh Sistem${MID}Versi 2 31 Des 2026, 10.30 WIB Buka proposal untuk Hasil pengajuan email 31 Des 2026, 10.30 WIB`;
const ROW4_TEXT = 'Janji pembayaran dicatat oleh Anda 30 Des 2026, 15.15 WIB';
const ROW20_TEXT = `Proposal dibatalkan v1 oleh Anda${MID}Versi 1 23 Des 2026, 08.55 WIB Buka proposal untuk Proposal dibatalkan 23 Des 2026, 08.55 WIB`;

const report = {
  pg: 'PG-WS-10',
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
  const rows = [...document.querySelectorAll('#audit-list ul[role="list"] > li')];
  const firstLink = rows[0]?.querySelector('a');
  const firstTime = rows[0]?.querySelector('time');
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
    rowTimeAlign: firstTime ? getComputedStyle(firstTime).textAlign : null,
    rowLinkWidth: firstLink ? Math.round(firstLink.getBoundingClientRect().width) : 0,
    rowInnerWidth: rows[0] ? Math.round(rows[0].getBoundingClientRect().width) : 0,
    headerRect: rect('main .page-enter > header'),
    noticeRect: rect('main [data-tone="info"]'),
    listRect: rect('#audit-list'),
    rowRect: rect('#audit-list ul[role="list"] > li'),
    paginationRect: rect('nav[aria-label="Halaman riwayat tindakan"]'),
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

async function authed(scenario, { viewport = { width: 1280, height: 800 }, contextOptions = {}, target = PATHNAME, wait = '#audit-list' } = {}) {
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

const rowInfo = () => {
  const text = (el) => el?.innerText?.replace(/\s+/g, ' ').trim();
  const rows = [...document.querySelectorAll('#audit-list ul[role="list"] > li')];
  const data = rows.map((li) => {
    const link = li.querySelector('a');
    const badge = li.querySelector('[data-tone]');
    const chips = [...li.querySelectorAll('span.rounded-pill')].map((s) => s.textContent?.trim());
    return {
      action: text(li.querySelector('div > div > span')),
      badge: badge?.textContent?.trim() ?? null,
      version: chips.find((c) => /^v\d+$/.test(c ?? '')) ?? null,
      sub: text(li.querySelector('p')),
      time: text(li.querySelector('time')),
      href: link?.getAttribute('href') ?? null,
      actionText: link?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
      linkHeight: link ? Math.round(link.getBoundingClientRect().height) : 0,
      linkWidth: link ? Math.round(link.getBoundingClientRect().width) : 0,
      height: Math.round(li.getBoundingClientRect().height * 10) / 10,
      width: Math.round(li.getBoundingClientRect().width),
    };
  });
  const notice = document.querySelector('main [data-tone="info"]');
  const resets = [...document.querySelectorAll('main a, main button')]
    .filter((el) => el.textContent?.trim() === 'Hapus filter')
    .map((el) => ({ tag: el.tagName, href: el.getAttribute('href'), variant: el.getAttribute('data-variant'), scope: el.closest('#audit-list') ? 'empty' : el.closest('[data-tone="info"]') ? 'context' : 'filter', height: Math.round(el.getBoundingClientRect().height) }));
  return {
    url: location.pathname + location.search,
    rows: rows.length,
    data,
    texts: rows.map((li) => text(li)),
    count: document.querySelector('#audit-list h2 [data-tone]')?.textContent?.trim() ?? null,
    listText: text(document.querySelector('#audit-list')),
    mainText: text(document.querySelector('main')),
    filterPresent: Boolean(document.querySelector('section[aria-label], main form')),
    notice: notice
      ? {
          title: text(notice.querySelector('p')),
          role: notice.getAttribute('role'),
          tone: notice.getAttribute('data-tone'),
          resetHref: notice.querySelector('a')?.getAttribute('href'),
          resetVariant: notice.querySelector('a')?.getAttribute('data-variant'),
          resetHeight: Math.round(notice.querySelector('a')?.getBoundingClientRect().height ?? 0),
        }
      : null,
    resets,
    pagination: text(document.querySelector('nav[aria-label="Halaman riwayat tindakan"] p')) ?? null,
    current: document.querySelector('nav[aria-label="Halaman riwayat tindakan"] [aria-current="page"]')?.textContent?.trim() ?? null,
    prev: document.querySelector('nav[aria-label="Halaman riwayat tindakan"] a[aria-label="Halaman sebelumnya"]')?.getAttribute('href') ?? null,
    next: document.querySelector('nav[aria-label="Halaman riwayat tindakan"] a[aria-label="Halaman berikutnya"]')?.getAttribute('href') ?? null,
    buttons: document.querySelectorAll('main button').length,
    forms: document.querySelectorAll('main form, main input, main textarea, main select').length,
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
    const { context, page } = await authed('audit_filled', { viewport: { width, height } });
    await capture(page, `audit_filled_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.nestedCards`, g.nestedCards === 0, g.nestedCards);
    check(`geometry.${name}.oneH1`, g.h1 === 1 && g.h1Text === 'Audit', { h1: g.h1, text: g.h1Text });
    check(`geometry.${name}.noPrimary`, g.filledPrimary === 0, g.filledPrimary);
    check(`geometry.${name}.activeNav`, width >= 1024 ? g.activeNav.length === 1 && g.activeNav[0] === 'Riwayat tindakan:page' : g.activeNav.length === 0, g.activeNav);
    check(`geometry.${name}.rows`, g.rows === 20, g.rows);
    check(`geometry.${name}.rowCols`, g.rowCols === (width >= 1024 ? 2 : 1), { rowCols: g.rowCols });
    check(`geometry.${name}.order`, Boolean(g.headerRect && g.listRect && g.rowRect && g.paginationRect && g.headerRect.bottom <= g.listRect.top + 1 && g.listRect.top <= g.rowRect.top + 1 && g.rowRect.bottom <= g.paginationRect.top + 1), { header: g.headerRect, list: g.listRect, row: g.rowRect, pagination: g.paginationRect });
    if (name === '1280x800') {
      check('layout.1280.card', g.listRect && Math.round(g.listRect.width) === 952 && g.listRect.radius === '18px' && Math.round(g.listRect.left) === 292, g.listRect);
    }
    if (name === '1024x768' || name === '768x1024') {
      check(`layout.${name}.card`, g.listRect && Math.round(g.listRect.width) === 696 && g.listRect.radius === '18px', g.listRect);
    }
    if (name === '360x640') {
      check('layout.360.card', g.listRect && Math.round(g.listRect.width) === 328 && g.listRect.radius === '18px' && Math.round(g.listRect.left) === 16, g.listRect);
    }
    report.metrics[`${name}.row`] = { linkWidth: g.rowLinkWidth, inner: g.rowInnerWidth, timeAlign: g.rowTimeAlign, h: g.rowRect?.height };
    check(`layout.${name}.linkAndTime`, g.rowTimeAlign === (width >= 1024 ? 'right' : 'start') && (width >= 1024 ? g.rowLinkWidth === 140 && g.rowLinkWidth < g.rowInnerWidth : g.rowLinkWidth === g.rowInnerWidth), { linkWidth: g.rowLinkWidth, inner: g.rowInnerWidth, timeAlign: g.rowTimeAlign });
    await context.close();
  }

  /* ---------- Filled content (23 events, page 1 = 20 rows) ---------- */
  {
    const { context, page } = await authed('audit_filled');
    const content = await page.evaluate(() => {
      const text = (el) => el?.innerText?.replace(/\s+/g, ' ').trim();
      const rows = [...document.querySelectorAll('#audit-list ul[role="list"] > li')];
      const data = rows.map((li) => {
        const link = li.querySelector('a');
        const badge = li.querySelector('[data-tone]');
        const chips = [...li.querySelectorAll('span.rounded-pill')].map((s) => s.textContent?.trim());
        return {
          action: text(li.querySelector('div > div > span')),
          badge: badge?.textContent?.trim() ?? null,
          version: chips.find((c) => /^v\d+$/.test(c ?? '')) ?? null,
          sub: text(li.querySelector('p')),
          time: text(li.querySelector('time')),
          href: link?.getAttribute('href') ?? null,
          actionText: link?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
          linkHeight: link ? Math.round(link.getBoundingClientRect().height) : 0,
        };
      });
      const header = document.querySelector('main .page-enter > header');
      return {
        title: text(header),
        headerActions: header ? header.querySelectorAll('button, a').length : -1,
        notices: document.querySelectorAll('main [data-tone="info"]').length,
        cardTitle: text(document.querySelector('#audit-list h2')),
        count: document.querySelector('#audit-list h2 [data-tone]')?.textContent?.trim(),
        data,
        texts: rows.map((li) => text(li)),
        linkCount: rows.reduce((sum, li) => sum + li.querySelectorAll('a').length, 0),
        pagination: text(document.querySelector('nav[aria-label="Halaman riwayat tindakan"] p')),
        current: document.querySelector('nav[aria-label="Halaman riwayat tindakan"] [aria-current="page"]')?.textContent?.trim(),
        next: document.querySelector('nav[aria-label="Halaman riwayat tindakan"] a[aria-label="Halaman berikutnya"]')?.getAttribute('href'),
        prev: document.querySelector('nav[aria-label="Halaman riwayat tindakan"] a[aria-label="Halaman sebelumnya"]')?.getAttribute('href') ?? null,
        buttons: document.querySelectorAll('main button').length,
        forms: document.querySelectorAll('main form, main input, main textarea, main select').length,
      };
    });
    report.states.filled = { ...content, data: content.data.slice(0, 5), texts: content.texts.slice(0, 4) };
    check('state.filled.content',
      content.title?.includes('Audit') && content.title?.includes(HDR_DESC) && content.headerActions === 0
      && content.notices === 0
      && content.cardTitle?.startsWith('Riwayat tindakan') && content.count === '23' && content.data.length === 20
      && JSON.stringify(content.data.map((d) => d.action)) === JSON.stringify(EXPECTED_ACTIONS_20)
      && JSON.stringify(content.data.map((d) => d.badge)) === JSON.stringify(EXPECTED_BADGES_20)
      && JSON.stringify(content.data.map((d) => d.version)) === JSON.stringify(EXPECTED_VERSIONS_20)
      && JSON.stringify(content.data.map((d) => d.time)) === JSON.stringify(EXPECTED_TIMES_20)
      && JSON.stringify(content.data.map((d) => d.href)) === JSON.stringify(EXPECTED_HREFS_20)
      && content.data[0].sub === `oleh Sistem${MID}Versi 2` && content.data[1].sub === `oleh Anda${MID}Versi 2`
      && content.data[3].sub === 'oleh Anda' && content.data[8].sub === `oleh Pemilik workspace${MID}Versi 1`
      && content.data[5].sub === `oleh Agent${MID}Versi 1`
      && content.texts[0] === ROW1_TEXT && content.texts[3] === ROW4_TEXT && content.texts[19] === ROW20_TEXT
      && content.data.every((d) => (d.href ? d.linkHeight === 44 && d.actionText.startsWith('Buka proposal untuk ') : d.actionText === null))
      && content.data.filter((d) => d.href === null).length === 4
      && content.linkCount === 16
      && content.pagination?.startsWith('Halaman 1 dari 2') && content.current === '1' && content.next === '/audit?page=2' && content.prev === null
      && content.buttons === 0 && content.forms === 0,
      content);
    await context.close();
  }

  /* ---------- Row -> PG-WS-8 ---------- */
  {
    const { context, page } = await authed('audit_filled');
    await page.locator('#audit-list ul[role="list"] > li').first().getByRole('link', { name: /^Buka proposal/ }).click();
    await page.waitForURL((url) => url.pathname === PROPOSAL_PATH, { timeout: 15000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await page.waitForTimeout(400);
    const state = await page.evaluate(() => ({
      url: location.pathname + location.search,
      h1: document.querySelector('main h1')?.textContent?.trim(),
      hasHistory: Boolean(document.querySelector('#proposal-history')),
    }));
    report.states.rowToProposal = state;
    check('state.rowToProposal', state.url === PROPOSAL_PATH && state.h1 === 'Tinjau proposal' && state.hasHistory, state);
    await capture(page, 'state_row_to_proposal_1280x800');
    await context.close();
  }

  /* ---------- Context filter (proposalId) ---------- */
  {
    const { context, page } = await authed('audit_filled', { target: `${PATHNAME}?proposalId=${PROPOSAL_ID}` });
    const info = await page.evaluate(rowInfo);
    report.interactions.context = info;
    check('context.noticeAndList',
      info.url === `/audit?proposalId=${PROPOSAL_ID}`
      && info.notice?.title === 'Untuk proposal ini' && info.notice?.role === 'status' && info.notice?.tone === 'info'
      && info.notice?.resetHref === '/audit' && info.notice?.resetVariant === 'soft' && info.notice?.resetHeight === 44
      && info.rows === 6 && info.count === '6'
      && JSON.stringify(info.data.map((d) => d.action)) === JSON.stringify(['Hasil pengajuan email', 'Proposal disetujui', 'Revisi disimpan', 'Proposal dibuat', 'Revisi disimpan', 'Proposal dibuat'])
      && JSON.stringify(info.data.map((d) => d.time)) === JSON.stringify(['31 Des 2026, 10.30 WIB', '31 Des 2026, 10.20 WIB', '31 Des 2026, 09.10 WIB', '30 Des 2026, 08.42 WIB', '26 Des 2026, 13.35 WIB', '22 Des 2026, 14.15 WIB'])
      && info.data.every((d) => d.href === PROPOSAL_PATH && d.linkHeight === 44)
      && info.pagination === null && info.resets.length === 1 && info.resets[0].scope === 'context' && info.resets[0].href === '/audit'
      && info.buttons === 0 && info.forms === 0,
      { notice: info.notice, rows: info.rows, count: info.count, actions: info.data.map((d) => d.action), times: info.data.map((d) => d.time), resets: info.resets });
    await capture(page, 'state_context_proposal_1280x800');
    const g = await page.evaluate(geometry);
    report.metrics.context1280 = g;
    check('geometry.context1280',
      g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1
      && g.noticeRect && g.listRect && g.noticeRect.bottom <= g.listRect.top + 1 && g.noticeRect.width === 952 && g.rows === 6,
      { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3), notice: g.noticeRect, list: g.listRect });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_context_proposal_360x640');
    const g360 = await page.evaluate(geometry);
    report.metrics.context360 = g360;
    check('geometry.context360',
      g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0 && g360.rowCols === 1 && g360.rowTimeAlign === 'start'
      && g360.rowLinkWidth === g360.rowInnerWidth && g360.rows === 6 && g360.noticeRect && g360.noticeRect.width === 328,
      { overflow: g360.overflowX, targets: g360.smallTargets, contrast: g360.contrastMin, failures: g360.contrastFailures.slice(0, 3), cols: g360.rowCols, linkWidth: g360.rowLinkWidth, inner: g360.rowInnerWidth });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.locator('main [data-tone="info"]').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#audit-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const cleared = await page.evaluate(rowInfo);
    report.interactions.contextClear = { url: cleared.url, rows: cleared.rows, count: cleared.count, notice: cleared.notice, resets: cleared.resets };
    check('context.clear', cleared.url === '/audit' && cleared.rows === 20 && cleared.count === '23' && cleared.notice === null && cleared.resets.length === 0 && cleared.texts[0] === ROW1_TEXT, report.interactions.contextClear);
    await context.close();
  }
  {
    const { context, page } = await authed('audit_filled', { target: `${PATHNAME}?proposalId=${PROPOSAL_ID}&limit=2` });
    const first = await page.evaluate(rowInfo);
    report.interactions.contextLimit = { url: first.url, notice: first.notice, count: first.count, rows: first.rows, actions: first.data.map((d) => d.action), pagination: first.pagination, next: first.next, resets: first.resets };
    check('context.keepsLimitPagination',
      first.url === `/audit?proposalId=${PROPOSAL_ID}&limit=2` && first.notice?.resetHref === '/audit?limit=2'
      && first.count === '6' && first.rows === 2
      && JSON.stringify(first.data.map((d) => d.action)) === JSON.stringify(['Hasil pengajuan email', 'Proposal disetujui'])
      && first.pagination?.startsWith('Halaman 1 dari 3') && first.next === `/audit?proposalId=${PROPOSAL_ID}&limit=2&page=2` && first.prev === null
      && first.resets.length === 1 && first.resets[0].scope === 'context' && first.resets[0].href === '/audit?limit=2',
      report.interactions.contextLimit);
    await capture(page, 'state_context_limit_1280x800');
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelector('#audit-list ul[role="list"] > li div > div > span')?.textContent?.trim() === 'Revisi disimpan', null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const p2 = await page.evaluate(rowInfo);
    report.interactions.contextLimitPage2 = { url: p2.url, notice: p2.notice, rows: p2.rows, actions: p2.data.map((d) => d.action), times: p2.data.map((d) => d.time), pagination: p2.pagination, prev: p2.prev, next: p2.next };
    check('context.limitPage2',
      p2.url === `/audit?proposalId=${PROPOSAL_ID}&limit=2&page=2` && p2.notice?.resetHref === '/audit?limit=2'
      && p2.rows === 2 && JSON.stringify(p2.data.map((d) => d.action)) === JSON.stringify(['Revisi disimpan', 'Proposal dibuat'])
      && JSON.stringify(p2.data.map((d) => d.time)) === JSON.stringify(['31 Des 2026, 09.10 WIB', '30 Des 2026, 08.42 WIB'])
      && p2.pagination?.startsWith('Halaman 2 dari 3') && p2.current === '2'
      && p2.prev === `/audit?proposalId=${PROPOSAL_ID}&limit=2&page=1` && p2.next === `/audit?proposalId=${PROPOSAL_ID}&limit=2&page=3`
      && p2.data.every((d) => d.href === PROPOSAL_PATH),
      report.interactions.contextLimitPage2);
    await capture(page, 'state_context_limit_page2_1280x800');
    await page.locator('main [data-tone="info"]').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '?limit=2', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelector('#audit-list ul[role="list"] > li')?.innerText.includes('Hasil pengajuan email') && !document.querySelector('main [data-tone="info"]'), null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const after = await page.evaluate(rowInfo);
    report.interactions.contextClearKeepsLimit = { url: after.url, notice: after.notice, rows: after.rows, count: after.count, pagination: after.pagination, resets: after.resets };
    check('context.clearKeepsLimit',
      after.url === '/audit?limit=2' && after.notice === null && after.rows === 2 && after.count === '23'
      && after.pagination?.startsWith('Halaman 1 dari 12') && after.resets.length === 0 && after.texts[0] === ROW1_TEXT,
      report.interactions.contextClearKeepsLimit);
    await context.close();
  }
  {
    const { context, page } = await authed('audit_filled', { target: `${PATHNAME}?proposalId=${UNKNOWN}&limit=10` });
    const info = await page.evaluate(rowInfo);
    report.states.contextEmpty = { url: info.url, notice: info.notice, count: info.count, rows: info.rows, listText: info.listText, resets: info.resets, hasRawId: info.mainText.includes(UNKNOWN), pagination: info.pagination };
    check('context.empty',
      info.notice?.title === 'Untuk proposal ini' && info.notice?.resetHref === '/audit?limit=10'
      && info.count === '0' && info.rows === 0
      && info.listText?.includes('Belum ada riwayat untuk proposal ini.') && info.listText?.includes('Hapus filter untuk melihat riwayat tindakan lainnya.') && info.listText?.includes('Hapus filter')
      && info.resets.length === 2
      && info.resets.some((r) => r.scope === 'context' && r.href === '/audit?limit=10')
      && info.resets.some((r) => r.scope === 'empty' && r.href === '/audit?limit=10' && r.variant === 'soft' && r.height === 44)
      && !info.mainText.includes(UNKNOWN) && info.pagination === null && info.buttons === 0 && info.forms === 0,
      report.states.contextEmpty);
    await capture(page, 'state_context_empty_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.contextEmpty', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_context_empty_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.contextEmpty360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0 && g360.filledPrimary === 0 && g360.nestedCards === 0, { overflow: g360.overflowX, targets: g360.smallTargets, contrast: g360.contrastMin, failures: g360.contrastFailures.slice(0, 3) });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.locator('#audit-list').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '?limit=10', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#audit-list ul[role="list"] > li').length === 10, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const cleared = await page.evaluate(rowInfo);
    report.states.contextEmptyClear = { url: cleared.url, notice: cleared.notice, rows: cleared.rows, count: cleared.count, pagination: cleared.pagination, resets: cleared.resets };
    check('context.emptyClearKeepsLimit',
      cleared.url === '/audit?limit=10' && cleared.notice === null && cleared.rows === 10 && cleared.count === '23'
      && cleared.pagination?.startsWith('Halaman 1 dari 3') && cleared.resets.length === 0 && cleared.texts[0] === ROW1_TEXT,
      report.states.contextEmptyClear);
    await context.close();
  }

  /* ---------- Pagination, limit, out-of-range ---------- */
  {
    const { context, page } = await authed('audit_filled');
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#audit-list ul[role="list"] > li').length === 3, null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const p2 = await page.evaluate(rowInfo);
    report.interactions.page2 = { url: p2.url, count: p2.count, rows: p2.rows, pagination: p2.pagination, current: p2.current, prev: p2.prev, next: p2.next, actions: p2.data.map((d) => d.action), times: p2.data.map((d) => d.time), hrefs: p2.data.map((d) => d.href), texts: p2.texts };
    check('pagination.page2',
      p2.url === '/audit?page=2' && p2.rows === 3 && p2.count === '23'
      && JSON.stringify(p2.data.map((d) => d.action)) === JSON.stringify(['Proposal dibuat', 'Tindakan dijalankan', 'Proposal disetujui'])
      && JSON.stringify(p2.data.map((d) => d.time)) === JSON.stringify(['22 Des 2026, 14.15 WIB', '22 Des 2026, 09.20 WIB', '21 Des 2026, 12.00 WIB'])
      && JSON.stringify(p2.data.map((d) => d.href)) === JSON.stringify([PROPOSAL_PATH, `/proposals/${OTHER_B}`, `/proposals/${OTHER_C}`])
      && p2.texts[1] === `Tindakan dijalankan Tindakan selesai v1 oleh Anda${MID}Versi 1 22 Des 2026, 09.20 WIB Buka proposal untuk Tindakan dijalankan 22 Des 2026, 09.20 WIB`
      && p2.pagination?.startsWith('Halaman 2 dari 2') && p2.current === '2' && p2.prev === '/audit?page=1' && p2.next === null && p2.notice === null,
      report.interactions.page2);
    await capture(page, 'state_page2_1280x800');
    await page.getByRole('link', { name: 'Halaman sebelumnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '1', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#audit-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const back = await page.evaluate(rowInfo);
    check('pagination.back', back.url === '/audit?page=1' && back.rows === 20 && back.count === '23' && back.current === '1' && back.prev === null && back.next === '/audit?page=2' && back.texts[0] === ROW1_TEXT, { url: back.url, rows: back.rows, current: back.current });
    await context.close();
  }
  {
    const { context, page } = await authed('audit_filled', { target: `${PATHNAME}?limit=10` });
    const first = await page.evaluate(rowInfo);
    check('pagination.limit',
      first.url === '/audit?limit=10' && first.rows === 10 && first.count === '23'
      && first.pagination?.startsWith('Halaman 1 dari 3') && first.current === '1' && first.next === '/audit?limit=10&page=2' && first.prev === null
      && first.data[9]?.action === 'Tindakan dijalankan' && first.data[9]?.time === '28 Des 2026, 10.15 WIB' && first.data[9]?.href === `/proposals/${OTHER_B}`,
      { url: first.url, rows: first.rows, pagination: first.pagination, next: first.next, last: first.data[9] });
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#audit-list ul[role="list"] > li').length === 10 && document.querySelector('#audit-list ul[role="list"] > li div > div > span')?.textContent?.trim() === 'Proposal dibatalkan', null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const p2 = await page.evaluate(rowInfo);
    report.interactions.limitPage2 = { url: p2.url, rows: p2.rows, pagination: p2.pagination, prev: p2.prev, next: p2.next, first: p2.data[0], last: p2.data[9] };
    check('pagination.limitPage2',
      p2.url === '/audit?limit=10&page=2' && p2.rows === 10 && p2.pagination?.startsWith('Halaman 2 dari 3') && p2.current === '2'
      && p2.prev === '/audit?limit=10&page=1' && p2.next === '/audit?limit=10&page=3'
      && p2.data[0]?.action === 'Proposal dibatalkan' && p2.data[0]?.time === '27 Des 2026, 15.50 WIB' && p2.data[0]?.href === `/proposals/${OTHER_C}`
      && p2.data[9]?.action === 'Proposal dibatalkan' && p2.data[9]?.time === '23 Des 2026, 08.55 WIB' && p2.data[9]?.href === `/proposals/${OTHER_C}`,
      report.interactions.limitPage2);
    await capture(page, 'state_limit_page2_1280x800');
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '3', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#audit-list ul[role="list"] > li').length === 3, null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const p3 = await page.evaluate(rowInfo);
    check('pagination.limitPage3',
      p3.url === '/audit?limit=10&page=3' && p3.rows === 3 && p3.pagination?.startsWith('Halaman 3 dari 3') && p3.current === '3'
      && p3.prev === '/audit?limit=10&page=2' && p3.next === null
      && JSON.stringify(p3.data.map((d) => d.action)) === JSON.stringify(['Proposal dibuat', 'Tindakan dijalankan', 'Proposal disetujui']),
      { url: p3.url, rows: p3.rows, pagination: p3.pagination, prev: p3.prev, next: p3.next });
    await context.close();
  }
  {
    const { context, page } = await authed('audit_filled', { target: `${PATHNAME}?page=9` });
    const state = await page.evaluate(() => {
      const retry = [...document.querySelectorAll('#audit-list a')].find((a) => a.textContent?.trim() === 'Kembali ke halaman 1');
      const nav = document.querySelector('nav[aria-label="Halaman riwayat tindakan"]');
      return {
        url: location.pathname + location.search,
        listText: document.querySelector('#audit-list')?.innerText.replace(/\s+/g, ' ').trim(),
        count: document.querySelector('#audit-list h2 [data-tone]')?.textContent?.trim() ?? null,
        rows: document.querySelectorAll('#audit-list ul[role="list"] > li').length,
        pagination: nav ? nav.innerText.replace(/\s+/g, ' ').trim() : null,
        retryHref: retry?.getAttribute('href') ?? null,
        retryVariant: retry?.getAttribute('data-variant') ?? null,
        retryHeight: retry ? Math.round(retry.getBoundingClientRect().height) : 0,
      };
    });
    report.states.pageOutOfRange = state;
    check('state.pageOutOfRange',
      state.rows === 0 && state.count === null && state.pagination === null
      && state.listText?.includes('Halaman ini di luar jangkauan') && state.listText?.includes('Riwayat tindakan tidak punya halaman ini.') && state.listText?.includes('Kembali ke halaman 1')
      && state.retryHref === '/audit' && state.retryVariant === 'soft' && state.retryHeight === 44,
      state);
    await capture(page, 'state_page_out_of_range_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.pageOutOfRange', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
    await page.locator('#audit-list').getByRole('link', { name: 'Kembali ke halaman 1' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#audit-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const back = await page.evaluate(rowInfo);
    check('state.pageOutOfRangeReset', back.rows === 20 && back.count === '23' && back.texts[0] === ROW1_TEXT, { rows: back.rows });
    await context.close();
  }
  {
    const { context, page } = await authed('audit_filled', { target: `${PATHNAME}?proposalId=${PROPOSAL_ID}&page=4` });
    const base = await page.evaluate(rowInfo);
    const retry = await page.evaluate(() => {
      const link = [...document.querySelectorAll('#audit-list a')].find((a) => a.textContent?.trim() === 'Kembali ke halaman 1');
      return { retryHref: link?.getAttribute('href') ?? null, retryVariant: link?.getAttribute('data-variant') ?? null, retryHeight: link ? Math.round(link.getBoundingClientRect().height) : 0 };
    });
    report.states.pageOutOfRangeContext = { listText: base.listText, notice: base.notice, resets: base.resets, ...retry };
    check('state.pageOutOfRangeContext',
      base.rows === 0 && base.count === null && base.notice?.title === 'Untuk proposal ini' && base.notice?.resetHref === '/audit'
      && base.listText?.includes('Halaman ini di luar jangkauan') && base.listText?.includes('Riwayat tindakan tidak punya halaman ini.')
      && retry.retryHref === `/audit?proposalId=${PROPOSAL_ID}` && retry.retryVariant === 'soft' && retry.retryHeight === 44
      && base.resets.length === 1
      && base.resets[0].scope === 'context' && base.resets[0].href === '/audit',
      report.states.pageOutOfRangeContext);
    await capture(page, 'state_page_out_of_range_context_1280x800');
    await page.locator('#audit-list').getByRole('link', { name: 'Kembali ke halaman 1' }).click();
    await page.waitForURL((url) => url.searchParams.get('proposalId') === PROPOSAL_ID && !url.searchParams.has('page'), { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#audit-list ul[role="list"] > li').length === 6, null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const back = await page.evaluate(rowInfo);
    check('state.pageOutOfRangeContextReset', back.url === `/audit?proposalId=${PROPOSAL_ID}` && back.rows === 6 && back.count === '6' && back.notice?.title === 'Untuk proposal ini', { url: back.url, rows: back.rows });
    await context.close();
  }
  {
    const { context, page } = await authed('audit_filled', { target: `${PATHNAME}?proposalId=${PROPOSAL_ID}&limit=2&page=9` });
    const retry = await page.evaluate(() => {
      const link = [...document.querySelectorAll('#audit-list a')].find((a) => a.textContent?.trim() === 'Kembali ke halaman 1');
      return { retryHref: link?.getAttribute('href') ?? null, retryVariant: link?.getAttribute('data-variant') ?? null, listText: document.querySelector('#audit-list')?.innerText.replace(/\s+/g, ' ').trim() };
    });
    report.states.pageOutOfRangeLimitContext = retry;
    check('state.pageOutOfRangeKeepsContextAndLimit',
      retry.listText?.includes('Halaman ini di luar jangkauan') && retry.retryHref === `/audit?proposalId=${PROPOSAL_ID}&limit=2` && retry.retryVariant === 'soft',
      retry);
    await context.close();
  }

  /* ---------- Read errors, API 400, forbidden, 401 ---------- */
  for (const [scenario, name, description, shot] of [
    ['audit_read_error', 'readError', 'Muat ulang riwayat tindakan.', 'state_read_error_1280x800'],
    ['audit_read_network', 'readNetwork', 'Muat ulang riwayat tindakan.', 'state_read_network_1280x800'],
    ['audit_read_429', 'read429', 'Terlalu banyak percobaan. Coba lagi nanti.', 'state_read_429_1280x800'],
  ]) {
    const { context, page } = await authed(scenario);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#audit-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      rows: document.querySelectorAll('#audit-list ul[role="list"] > li').length,
      retry: [...document.querySelectorAll('#audit-list button')].find((b) => b.textContent?.trim() === 'Coba lagi')?.getAttribute('data-variant') ?? null,
      notice: Boolean(document.querySelector('main [data-tone="info"]')),
      h1: document.querySelector('h1')?.textContent?.trim(),
      count: document.querySelector('#audit-list h2 [data-tone]')?.textContent?.trim() ?? null,
    }));
    report.states[name] = state;
    check(`state.${name}`, state.alerts.some((a) => a?.includes('Riwayat tindakan belum bisa dimuat') && a?.includes(description)) && state.rows === 0 && state.retry === 'soft' && !state.notice && state.h1 === 'Audit' && state.count === null, state);
    await capture(page, shot);
    if (name === 'readError') {
      const g = await page.evaluate(geometry);
      check('geometry.readError', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
      await setFixture('audit_filled');
      await page.getByRole('button', { name: 'Coba lagi' }).click();
      await page.waitForFunction(() => document.querySelectorAll('#audit-list ul[role="list"] > li').length === 20, null, { timeout: 15000 });
      await page.waitForTimeout(300);
      const after = await page.evaluate(rowInfo);
      check('state.readRetry', after.rows === 20 && after.count === '23' && after.texts[0] === ROW1_TEXT, { rows: after.rows, first: after.texts[0] });
    }
    await context.close();
  }
  {
    const { context, page } = await authed('audit_filter_400', { target: `${PATHNAME}?proposalId=${PROPOSAL_ID}` });
    const base = await page.evaluate(rowInfo);
    const state = { ...base };
    report.states.api400 = { url: state.url, notice: state.notice, listText: state.listText, resets: state.resets, rows: state.rows, count: state.count, hasRawId: state.mainText.includes(PROPOSAL_ID) };
    check('state.api400',
      state.notice?.title === 'Untuk proposal ini' && state.notice?.resetHref === '/audit' && state.rows === 0 && state.count === null
      && state.listText?.includes('Filter tidak valid. Hapus filter untuk melanjutkan.')
      && !state.mainText.includes(PROPOSAL_ID)
      && state.resets.length === 2
      && state.resets.some((r) => r.scope === 'empty' && r.href === '/audit' && r.variant === 'soft' && r.height === 44)
      && state.resets.some((r) => r.scope === 'context' && r.href === '/audit'),
      report.states.api400);
    await capture(page, 'state_invalid_filter_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.api400', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await setFixture('audit_filled');
    await page.locator('#audit-list').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#audit-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const after = await page.evaluate(rowInfo);
    check('state.api400Reset', after.url === '/audit' && after.rows === 20 && after.count === '23' && after.notice === null && after.texts[0] === ROW1_TEXT, { url: after.url, rows: after.rows, notice: after.notice });
    await context.close();
  }
  {
    const { context, page } = await authed('audit_forbidden', { wait: 'main h1' });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim(),
      back: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Kembali ke dashboard')?.getAttribute('href'),
      primary: [...document.querySelectorAll('main a')].filter((a) => a.getAttribute('data-variant') === 'primary').length,
      list: Boolean(document.querySelector('#audit-list')),
      notice: Boolean(document.querySelector('main [data-tone="info"]')),
      rows: document.querySelectorAll('#audit-list ul[role="list"] > li').length,
      buttons: document.querySelectorAll('main button').length,
    }));
    report.states.forbidden = state;
    check('state.forbidden', state.h1 === 'Anda tidak memiliki akses ke data ini' && state.text?.includes('Akunmu tidak punya izin untuk membuka data ini.') && state.text?.includes('Kembali ke dashboard') && state.back === '/' && state.primary === 1 && !state.list && !state.notice && state.rows === 0 && state.buttons === 0, state);
    await capture(page, 'state_forbidden_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.forbidden', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Anda tidak memiliki akses ke data ini' && g.filledPrimary === 1 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    await context.close();
  }
  {
    const { context, page } = await authed('audit_filled');
    await setFixture('audit_read_401');
    await page.goto(`${APP}${PATHNAME}?proposalId=${PROPOSAL_ID}`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 20000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim() }));
    report.states.read401 = state;
    check('state.read401', state.url === `/login?returnTo=%2Faudit%3FproposalId%3D${PROPOSAL_ID}&expired=1` && state.text?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.'), state);
    await capture(page, 'state_session_expired_login_1280x800');
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await page.goto(`${APP}${PATHNAME}?proposalId=${PROPOSAL_ID}`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, email: Boolean(document.querySelector('#login-email')) }));
    report.states.unauthenticated = state;
    check('state.unauthenticatedRedirect', state.url === `/login?returnTo=%2Faudit%3FproposalId%3D${PROPOSAL_ID}` && state.email, state);
    await context.close();
  }

  /* ---------- Invalid URL params (client-side parse) ---------- */
  for (const [name, target] of [
    ['proposalId', `${PATHNAME}?proposalId=not-a-uuid`],
    ['page0', `${PATHNAME}?page=0`],
    ['limit500', `${PATHNAME}?limit=500`],
    ['pageArray', `${PATHNAME}?page=1&page=2`],
  ]) {
    const { context, page } = await authed('audit_filled', { target });
    const state = await page.evaluate(() => {
      const link = [...document.querySelectorAll('#audit-list a')].find((a) => a.textContent?.trim() === 'Hapus filter');
      return {
        listText: document.querySelector('#audit-list')?.innerText.replace(/\s+/g, ' ').trim(),
        alerts: [...document.querySelectorAll('#audit-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
        link: link?.getAttribute('href') ?? null,
        linkVariant: link?.getAttribute('data-variant') ?? null,
        linkHeight: link ? Math.round(link.getBoundingClientRect().height) : 0,
        rows: document.querySelectorAll('#audit-list ul[role="list"] > li').length,
        notice: Boolean(document.querySelector('main [data-tone="info"]')),
        resets: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus filter').length,
        count: document.querySelector('#audit-list h2 [data-tone]')?.textContent?.trim() ?? null,
        mainText: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim(),
      };
    });
    report.states[`invalid_${name}`] = { ...state, mainText: undefined };
    check(`state.invalidParams.${name}`, state.alerts.length === 1 && state.listText?.includes('Filter tidak valid. Hapus filter untuk melanjutkan.') && state.link === '/audit' && state.linkVariant === 'soft' && state.linkHeight === 44 && state.rows === 0 && state.count === null && !state.notice && state.resets === 1 && !state.mainText.includes('not-a-uuid'), state);
    if (name === 'proposalId') {
      await capture(page, 'state_invalid_params_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.invalidParams', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
      await page.locator('#audit-list').getByRole('link', { name: 'Hapus filter' }).click();
      await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
      await page.waitForFunction(() => document.querySelectorAll('#audit-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
      await page.waitForTimeout(250);
      const after = await page.evaluate(rowInfo);
      check('state.invalidParamsReset', after.rows === 20 && after.count === '23' && after.texts[0] === ROW1_TEXT, { rows: after.rows, count: after.count });
    }
    await context.close();
  }

  /* ---------- Empty ---------- */
  {
    const { context, page } = await authed('audit_empty');
    const empty = await page.evaluate(() => {
      const text = (el) => el?.innerText?.replace(/\s+/g, ' ').trim();
      const links = [...document.querySelectorAll('#audit-list a')];
      return {
        text: text(document.querySelector('#audit-list')),
        count: document.querySelector('#audit-list h2 [data-tone]')?.textContent?.trim(),
        ctas: links.map((a) => ({ text: a.textContent?.trim(), href: a.getAttribute('href'), variant: a.getAttribute('data-variant'), height: Math.round(a.getBoundingClientRect().height) })),
        resets: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus filter').length,
        rows: document.querySelectorAll('#audit-list ul[role="list"] > li').length,
        pagination: Boolean(document.querySelector('nav[aria-label="Halaman riwayat tindakan"]')),
        notice: Boolean(document.querySelector('main [data-tone="info"]')),
        buttons: document.querySelectorAll('main button').length,
        forms: document.querySelectorAll('main form, main input, main textarea, main select').length,
      };
    });
    report.states.empty = empty;
    check('state.empty',
      empty.text?.includes('Belum ada riwayat tindakan.') && empty.text?.includes('Tindakan agent, persetujuan, dan pengiriman akan tercatat di sini.') && empty.text?.includes('Buka Dashboard')
      && empty.count === '0' && empty.rows === 0 && empty.resets === 0 && !empty.pagination && !empty.notice && empty.buttons === 0 && empty.forms === 0
      && empty.ctas.length === 1 && empty.ctas[0].text === 'Buka Dashboard' && empty.ctas[0].href === '/' && empty.ctas[0].variant === 'soft' && empty.ctas[0].height === 44,
      empty);
    await capture(page, 'state_empty_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.empty', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_empty_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.empty360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0 && g360.filledPrimary === 0 && g360.nestedCards === 0, { overflow: g360.overflowX, targets: g360.smallTargets, contrast: g360.contrastMin, failures: g360.contrastFailures.slice(0, 3) });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.locator('#audit-list').getByRole('link', { name: 'Buka Dashboard' }).click();
    await page.waitForURL((url) => url.pathname === '/', { timeout: 15000 });
    await page.waitForSelector('main h1', { timeout: 15000 });
    const landed = await page.evaluate(() => ({ path: location.pathname, h1: document.querySelector('h1')?.textContent?.trim() }));
    check('state.emptyToDashboard', landed.path === '/' && landed.h1 === 'Dashboard', landed);
    await context.close();
  }

  /* ---------- Loading ---------- */
  {
    await setFixture('audit_filled', { readsDelayMs: 1500 });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('audit_filled', { readsDelayMs: 1500 });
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
        notice: Boolean(document.querySelector('main [data-tone="info"]')),
        list: Boolean(document.querySelector('#audit-list')),
        h1: document.querySelector('h1')?.textContent?.trim(),
        description: document.querySelector('main > [aria-busy="true"] > header')?.innerText.replace(/\s+/g, ' ').trim(),
        busy: Boolean(document.querySelector('main [aria-busy="true"]')),
      }));
      await capture(page, 'state_loading_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.loading', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Audit' && g.filledPrimary === 0 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3), h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    } catch {
      loadingSeen = false;
    }
    report.states.loading = { loadingSeen, ...info };
    check('state.loading', loadingSeen && info.skeletons > 0 && info.statuses.includes('Sedang memuat riwayat tindakan.') && info.buttons === 0 && info.notice === false && info.list === false && info.h1 === 'Audit' && info.description?.includes(HDR_DESC) && info.busy, report.states.loading);
    await page.waitForSelector('#audit-list ul[role="list"] > li', { timeout: 20000 });
    await context.close();
  }
  {
    await setFixture('audit_filled');
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('audit_filled', { readsDelayMs: 1500 });
    await page.goto(`${APP}${PATHNAME}?proposalId=${PROPOSAL_ID}`, { waitUntil: 'commit' });
    let loadingContext = null;
    try {
      await page.waitForSelector('[aria-busy="true"]', { timeout: 8000 });
      loadingContext = await page.evaluate(() => {
        const notice = document.querySelector('main [data-tone="info"]');
        const link = notice?.querySelector('a');
        return {
          noticeTitle: notice?.querySelector('p')?.textContent?.trim() ?? null,
          resetHref: link?.getAttribute('href') ?? null,
          resetVariant: link?.getAttribute('data-variant') ?? null,
          resetHeight: link ? Math.round(link.getBoundingClientRect().height) : 0,
          statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()).filter(Boolean),
          skeletons: document.querySelectorAll('[class*="animate-"]').length,
          buttons: document.querySelectorAll('main button').length,
          list: Boolean(document.querySelector('#audit-list')),
          busy: Boolean(document.querySelector('main [aria-busy="true"]')),
          h1: document.querySelector('h1')?.textContent?.trim(),
        };
      });
      await capture(page, 'state_loading_context_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.loadingContext', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Audit' && g.filledPrimary === 0 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    } catch {
      loadingContext = null;
    }
    report.states.loadingContext = loadingContext;
    check('state.loadingContext',
      loadingContext && loadingContext.noticeTitle === 'Untuk proposal ini' && loadingContext.resetHref === '/audit' && loadingContext.resetVariant === 'soft' && loadingContext.resetHeight === 44
      && loadingContext.skeletons > 0 && loadingContext.statuses.includes('Sedang memuat riwayat tindakan.') && loadingContext.buttons === 0
      && loadingContext.list === false && loadingContext.busy && loadingContext.h1 === 'Audit',
      loadingContext);
    await page.waitForSelector('#audit-list ul[role="list"] > li', { timeout: 20000 });
    await page.waitForTimeout(250);
    const loaded = await page.evaluate(rowInfo);
    check('state.loadingContextCompletes', loaded.rows === 6 && loaded.notice?.title === 'Untuk proposal ini' && loaded.count === '6', { rows: loaded.rows, notice: loaded.notice?.title });
    await context.close();
  }

  /* ---------- Keyboard ---------- */
  {
    const { context, page } = await authed('audit_filled');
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

    const activeLink = () => {
      const el = document.activeElement;
      const s = el ? getComputedStyle(el) : null;
      return {
        tag: el?.tagName,
        text: el?.textContent?.replace(/\s+/g, ' ').trim(),
        href: el?.getAttribute('href') ?? null,
        h: el ? Math.round(el.getBoundingClientRect().height) : 0,
        outlineStyle: s?.outlineStyle ?? null,
        outlineWidth: s?.outlineWidth ?? null,
      };
    };
    await page.keyboard.press('Tab');
    const firstLink = await page.evaluate(activeLink);
    check('keyboard.firstLinkFocus', firstLink.tag === 'A' && firstLink.href === PROPOSAL_PATH && firstLink.text === 'Buka proposal untuk Hasil pengajuan email 31 Des 2026, 10.30 WIB' && firstLink.h === 44 && firstLink.outlineStyle === 'solid' && firstLink.outlineWidth === '2px', firstLink);
    await page.keyboard.press('Tab');
    const secondLink = await page.evaluate(activeLink);
    await page.keyboard.press('Tab');
    const thirdLink = await page.evaluate(activeLink);
    await page.keyboard.press('Tab');
    const fifthRowLink = await page.evaluate(activeLink);
    report.keyboard.tabOrder = { secondLink, thirdLink, fifthRowLink };
    check('keyboard.tabOrder',
      secondLink.href === PROPOSAL_PATH && secondLink.text?.startsWith('Buka proposal untuk Proposal disetujui 31 Des 2026, 10.20 WIB')
      && thirdLink.href === PROPOSAL_PATH && thirdLink.text?.startsWith('Buka proposal untuk Revisi disimpan 31 Des 2026, 09.10 WIB')
      && fifthRowLink.href === `/proposals/${OTHER_A}` && fifthRowLink.text?.startsWith('Buka proposal untuk Hasil pengajuan email 30 Des 2026, 13.40 WIB') && fifthRowLink.h === 44,
      { secondLink, thirdLink, fifthRowLink });

    await page.locator('#audit-list ul[role="list"] > li').first().getByRole('link', { name: /^Buka proposal/ }).focus();
    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.pathname === PROPOSAL_PATH, { timeout: 15000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    const detail = await page.evaluate(() => ({ h1: document.querySelector('main h1')?.textContent?.trim(), hasHistory: Boolean(document.querySelector('#proposal-history')) }));
    check('keyboard.openProposalByEnter', detail.h1 === 'Tinjau proposal' && detail.hasHistory, detail);
    await context.close();
  }
  {
    const { context, page } = await authed('audit_filled', { target: `${PATHNAME}?proposalId=${PROPOSAL_ID}` });
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    await page.keyboard.press('Tab');
    const focus = await page.evaluate(() => {
      const el = document.activeElement;
      const s = el ? getComputedStyle(el) : null;
      return {
        tag: el?.tagName,
        text: el?.textContent?.replace(/\s+/g, ' ').trim(),
        href: el?.getAttribute('href') ?? null,
        variant: el?.getAttribute('data-variant') ?? null,
        h: el ? Math.round(el.getBoundingClientRect().height) : 0,
        outlineStyle: s?.outlineStyle ?? null,
        outlineWidth: s?.outlineWidth ?? null,
      };
    });
    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#audit-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(rowInfo);
    report.keyboard.contextReset = { focus, url: state.url, rows: state.rows, notice: state.notice };
    check('keyboard.contextReset',
      focus.tag === 'A' && focus.text === 'Hapus filter' && focus.href === '/audit' && focus.variant === 'soft' && focus.h === 44 && focus.outlineStyle === 'solid' && focus.outlineWidth === '2px'
      && state.url === '/audit' && state.rows === 20 && state.notice === null && state.texts[0] === ROW1_TEXT,
      report.keyboard.contextReset);
    await context.close();
  }

  /* ---------- Reduced motion ---------- */
  {
    await setFixture('audit_filled');
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('audit_filled', { readsDelayMs: 900 });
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
    await page.waitForSelector('#audit-list ul[role="list"] > li', { timeout: 20000 });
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
console.log(`\nPG-WS-10 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
