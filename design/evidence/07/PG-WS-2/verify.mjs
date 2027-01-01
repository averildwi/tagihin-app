/* PG-WS-2 Clients 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-WS-2/verify.mjs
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
const TODAY_WIB = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date());
const PATHNAME = '/clients';

const report = {
  pg: 'PG-WS-2',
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
    body: JSON.stringify({ name, delayMs: 0, readsDelayMs: 0, agentDelayMs: 0, authDelayMs: 0, proposalDelayMs: 0, publicDelayMs: 0, clientsDelayMs: 0, ...extra }),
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
    if (el.closest('[aria-disabled="true"], [disabled]')) continue;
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
  const rows = [...document.querySelectorAll('#clients-list ul[role="list"] > li')];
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
    headerRect: rect('main .page-enter > header'),
    listRect: rect('#clients-list'),
    formRect: rect('#client-create'),
    searchRect: rect('#client-search'),
    rowRect: rect('#clients-list ul[role="list"] > li'),
    paginationRect: rect('nav[aria-label="Halaman daftar client"]'),
  };
};

const browser = await chromium.launch();

async function authed(scenario, { extra = {}, viewport = { width: 1280, height: 800 }, contextOptions = {}, target = PATHNAME, wait = '#clients-list' } = {}) {
  await setFixture(scenario);
  const context = await browser.newContext({ viewport, ...contextOptions });
  const page = await context.newPage();
  watch(page, report.consoleErrors);
  await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
  await page.fill('#login-email', 'demo@tagihin.test');
  await page.fill('#login-password', 'rahasia123');
  await Promise.all([
    page.waitForURL((url) => url.pathname === '/', { timeout: 20000 }),
    page.getByRole('button', { name: 'Masuk' }).click(),
  ]);
  await page.waitForSelector('main h1', { timeout: 20000 });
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
    if (r.method() === 'POST' && r.url() === `${APP}/api/proxy/clients`) log.posts.push(r.url());
    const h = r.headers();
    if (r.url().startsWith(`${APP}${PATHNAME}`) && (h.rsc === '1' || r.url().includes('_rsc='))) log.rsc.push(r.url().replace(APP, ''));
  });
  return log;
}

try {
  /* ---------- Filled list at four viewports ---------- */
  for (const [name, width, height] of [
    ['1280x800', 1280, 800],
    ['1024x768', 1024, 768],
    ['768x1024', 768, 1024],
    ['360x640', 360, 640],
  ]) {
    const { context, page } = await authed('clients_filled', { viewport: { width, height } });
    await capture(page, `clients_filled_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.nestedCards`, g.nestedCards === 0, g.nestedCards);
    check(`geometry.${name}.oneH1`, g.h1 === 1 && g.h1Text === 'Clients', { h1: g.h1, text: g.h1Text });
    check(`geometry.${name}.onePrimary`, g.filledPrimary === 1, g.filledPrimary);
    check(`geometry.${name}.activeNav`, width >= 1024 ? g.activeNav.length === 1 && g.activeNav[0] === 'Klien:page' : g.activeNav.length === 0, g.activeNav);
    check(`geometry.${name}.rows`, g.rows === 20 && g.firstRowCols === (width >= 1024 ? 2 : 1), { rows: g.rows, cols: g.firstRowCols });
    check(`geometry.${name}.order`, Boolean(g.headerRect && g.listRect && g.searchRect && g.rowRect && g.paginationRect && g.headerRect.bottom <= g.listRect.top + 1 && g.searchRect.bottom <= g.rowRect.top + 1 && g.rowRect.bottom <= g.paginationRect.top + 1), { header: g.headerRect, list: g.listRect, search: g.searchRect, row: g.rowRect, pagination: g.paginationRect });
    if (name === '1280x800') {
      check('layout.1280.card', g.listRect && Math.round(g.listRect.width) === 952 && g.listRect.radius === '18px', g.listRect);
    }
    if (name === '360x640') {
      check('layout.360.card', g.listRect && Math.round(g.listRect.width) === 328 && g.listRect.radius === '18px' && Math.round(g.listRect.left) === 16, g.listRect);
    }
    await context.close();
  }

  /* ---------- Filled content ---------- */
  {
    const { context, page } = await authed('clients_filled');
    const content = await page.evaluate(() => ({
      title: document.querySelector('main .page-enter > header')?.innerText?.replace(/\s+/g, ' ').trim(),
      headerButton: document.querySelector('main .page-enter > header button')?.textContent?.trim(),
      expanded: document.querySelector('main .page-enter > header button')?.getAttribute('aria-expanded'),
      cardTitle: document.querySelector('#clients-list h2')?.innerText?.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#clients-list h2 [data-tone]')?.textContent?.trim(),
      searchLabel: document.querySelector('label[for="client-search"]')?.textContent?.trim(),
      searchValue: document.querySelector('#client-search')?.value,
      first: document.querySelector('#clients-list ul[role="list"] > li')?.innerText?.replace(/\s+/g, ' ').trim(),
      last: [...document.querySelectorAll('#clients-list ul[role="list"] > li')].at(-1)?.innerText?.replace(/\s+/g, ' ').trim(),
      pagination: document.querySelector('nav[aria-label="Halaman daftar client"]')?.textContent?.replace(/\s+/g, ' ').trim(),
      current: document.querySelector('nav[aria-label="Halaman daftar client"] [aria-current="page"]')?.textContent?.trim(),
      clearButtons: [...document.querySelectorAll('main button')].filter((b) => b.textContent?.trim() === 'Hapus pencarian').length,
    }));
    report.states.filled = content;
    check('state.filled.content', content.title?.includes('Clients') && content.title?.includes('Daftar client dalam workspace kamu.') && content.headerButton === 'Tambah client' && content.expanded === 'false' && content.cardTitle?.includes('Daftar client') && content.count === '23' && content.searchLabel === 'Cari nama atau email' && content.searchValue === '' && content.first === 'Studio Averil halo@studioaveril.test Dibuat 30 Des 2026' && content.last === 'Pagi Cerah tagihan@pagicerah.test Dibuat 24 Nov 2026' && content.pagination?.includes('Halaman 1 dari 2') && content.current === '1' && content.clearButtons === 0, content);
    await context.close();
  }

  /* ---------- Form open, toggle, close ---------- */
  {
    const { context, page } = await authed('clients_filled');
    await headerToggle(page).click();
    await page.waitForSelector('#client-create');
    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);
    const open = await page.evaluate(() => {
      const form = document.querySelector('#client-create');
      const list = document.querySelector('#clients-list');
      const toggle = document.querySelector('main .page-enter > header button');
      const submit = form?.querySelector('button[type="submit"]');
      const cancel = [...(form?.querySelectorAll('button') ?? [])].find((b) => b.textContent?.trim() === 'Batal');
      return {
        expanded: toggle?.getAttribute('aria-expanded'),
        controls: toggle?.getAttribute('aria-controls'),
        focus: document.activeElement?.id,
        formTitle: form?.querySelector('h2')?.textContent?.trim(),
        labels: [...(form?.querySelectorAll('label') ?? [])].map((l) => l.textContent?.trim()),
        formBeforeList: Boolean(form && list && form.getBoundingClientRect().bottom <= list.getBoundingClientRect().top + 1),
        submit: submit ? { text: submit.textContent?.trim(), variant: submit.getAttribute('data-variant'), bg: getComputedStyle(submit).backgroundColor, h: Math.round(submit.getBoundingClientRect().height) } : null,
        cancel: cancel ? { variant: cancel.getAttribute('data-variant'), h: Math.round(cancel.getBoundingClientRect().height) } : null,
        primary: [...document.querySelectorAll('main button')].filter((b) => getComputedStyle(b).backgroundColor === 'rgb(79, 70, 229)').length,
      };
    });
    report.states.formOpen = open;
    check('state.formOpen', open.expanded === 'true' && open.controls === 'client-create' && open.focus === 'client-name' && open.formTitle === 'Tambah client' && JSON.stringify(open.labels) === JSON.stringify(['Nama', 'Email']) && open.formBeforeList && open.submit?.text === 'Simpan client' && open.submit.bg === 'rgb(241, 245, 249)' && open.submit.h === 44 && open.cancel?.variant === 'ghost' && open.cancel.h === 44 && open.primary === 1, open);
    await capture(page, 'state_form_open_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.formOpen', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.nestedCards === 0 && g.filledPrimary === 1 && g.formRect && g.listRect && g.formRect.bottom <= g.listRect.top + 1 && g.formRect.radius === '18px', { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, nested: g.nestedCards, form: g.formRect, list: g.listRect });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_form_open_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.formOpen360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0 && g360.formRect && g360.listRect && g360.formRect.bottom <= g360.listRect.top + 1, { overflow: g360.overflowX, targets: g360.smallTargets, form: g360.formRect });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(150);
    await page.fill('#client-name', 'Draf sementara');
    await page.getByRole('button', { name: 'Batal' }).click();
    await page.waitForTimeout(250);
    const closed = await page.evaluate(() => ({
      form: Boolean(document.querySelector('#client-create')),
      expanded: document.querySelector('main .page-enter > header button')?.getAttribute('aria-expanded'),
      focus: document.activeElement?.textContent?.trim(),
    }));
    report.states.formClosed = closed;
    check('state.formClosed', !closed.form && closed.expanded === 'false' && closed.focus === 'Tambah client', closed);
    await headerToggle(page).click();
    await page.waitForSelector('#client-create');
    await page.waitForTimeout(200);
    const reopened = await page.evaluate(() => ({ name: document.querySelector('#client-name')?.value, focus: document.activeElement?.id }));
    check('state.formReopenedCleared', reopened.name === '' && reopened.focus === 'client-name', reopened);
    await headerToggle(page).click();
    await page.waitForTimeout(200);
    check('state.formToggleCloses', (await page.locator('#client-create').count()) === 0, 'closed by header toggle');
    await context.close();
  }

  /* ---------- Search: debounce, pending, results, miss, clear ---------- */
  {
    const { context, page } = await authed('clients_filled');
    const log = instrument(page);
    await page.locator('#client-search').click();
    await page.locator('#client-search').pressSequentially('studio', { delay: 50 });
    await page.waitForURL((url) => url.searchParams.get('search') === 'studio', { timeout: 10000 });
    await page.waitForTimeout(600);
    const result = await page.evaluate(() => ({
      url: location.pathname + location.search,
      value: document.querySelector('#client-search')?.value,
      focus: document.activeElement?.id,
      names: [...document.querySelectorAll('#clients-list ul[role="list"] > li')].map((li) => li.querySelector('p')?.textContent?.trim()),
      count: document.querySelector('#clients-list h2 [data-tone]')?.textContent?.trim(),
      pagination: Boolean(document.querySelector('nav[aria-label="Halaman daftar client"]')),
      clear: [...document.querySelectorAll('main button')].filter((b) => b.textContent?.trim() === 'Hapus pencarian').length,
      status: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()).filter(Boolean),
    }));
    report.interactions.search = { ...result, rsc: log.rsc.filter((u) => u.includes('search=studio')), posts: log.posts.length };
    check('search.debounced', log.rsc.filter((u) => u.includes('search=studio')).length === 1, log.rsc);
    check('search.results', result.url === '/clients?search=studio' && result.value === 'studio' && result.focus === 'client-search' && JSON.stringify(result.names) === JSON.stringify(['Studio Averil', 'Kano Studio', 'Nadya Studio']) && result.count === '3' && !result.pagination && result.clear === 1 && result.status.length === 0, result);
    await capture(page, 'state_search_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.search', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1 && g.rows === 3, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, primary: g.filledPrimary });

    await page.getByRole('button', { name: 'Hapus pencarian' }).click();
    await page.waitForURL((url) => url.pathname === '/clients' && url.search === '', { timeout: 10000 });
    await page.waitForTimeout(500);
    const cleared = await page.evaluate(() => ({
      url: location.pathname + location.search,
      value: document.querySelector('#client-search')?.value,
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
      count: document.querySelector('#clients-list h2 [data-tone]')?.textContent?.trim(),
      clear: [...document.querySelectorAll('main button')].filter((b) => b.textContent?.trim() === 'Hapus pencarian').length,
    }));
    report.interactions.searchCleared = cleared;
    check('search.clearBesideField', cleared.url === '/clients' && cleared.value === '' && cleared.rows === 20 && cleared.count === '23' && cleared.clear === 0, cleared);

    await page.locator('#client-search').fill('tidakada');
    await page.waitForURL((url) => url.searchParams.get('search') === 'tidakada', { timeout: 10000 });
    await page.waitForTimeout(500);
    const miss = await page.evaluate(() => ({
      url: location.pathname + location.search,
      value: document.querySelector('#client-search')?.value,
      text: document.querySelector('#clients-list')?.textContent?.replace(/\s+/g, ' ').trim(),
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
      count: document.querySelector('#clients-list h2 [data-tone]')?.textContent?.trim(),
      clear: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus pencarian').map((el) => ({ tag: el.tagName, href: el.getAttribute('href') })),
      status: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()).filter(Boolean),
    }));
    report.states.searchMiss = miss;
    check('state.searchMiss', miss.url === '/clients?search=tidakada' && miss.value === 'tidakada' && miss.text?.includes('Client tidak ditemukan') && miss.text?.includes('Tidak ada client yang cocok dengan pencarian ini.') && miss.rows === 0 && miss.clear.length === 1 && miss.clear[0].href === '/clients' && miss.count === '0', miss);
    await capture(page, 'state_search_miss_1280x800');
    const gm = await page.evaluate(geometry);
    check('geometry.searchMiss', gm.overflowX <= 0 && gm.smallTargets.length === 0 && gm.contrastFailures.length === 0 && gm.filledPrimary === 1, { overflow: gm.overflowX, targets: gm.smallTargets, contrast: gm.contrastMin });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_search_miss_360x640');
    const gm360 = await page.evaluate(geometry);
    check('geometry.searchMiss360', gm360.overflowX <= 0 && gm360.smallTargets.length === 0 && gm360.contrastFailures.length === 0, { overflow: gm360.overflowX, targets: gm360.smallTargets, contrast: gm360.contrastMin });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.getByRole('link', { name: 'Hapus pencarian' }).click();
    await page.waitForURL((url) => url.pathname === '/clients' && url.search === '', { timeout: 10000 });
    await page.waitForTimeout(500);
    const afterMissClear = await page.evaluate(() => ({
      value: document.querySelector('#client-search')?.value,
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
      empty: document.querySelector('#clients-list')?.textContent?.includes('Client tidak ditemukan'),
    }));
    check('search.clearFromMiss', afterMissClear.value === '' && afterMissClear.rows === 20 && !afterMissClear.empty, afterMissClear);
    await context.close();
  }

  /* ---------- Search pending with slow reads + no remount ---------- */
  {
    const { context, page } = await authed('clients_filled');
    await page.locator('#client-search').click();
    await adjustFixture({ readsDelayMs: 900 });
    await page.locator('#client-search').fill('kopi');
    await page.waitForTimeout(480);
    const pending = await page.evaluate(() => ({
      url: location.pathname + location.search,
      value: document.querySelector('#client-search')?.value,
      focus: document.activeElement?.id,
      status: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()).filter(Boolean),
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
      skeleton: document.querySelectorAll('[class*="skeleton-pulse"]').length,
    }));
    report.states.searchPending = pending;
    check('search.pending', pending.value === 'kopi' && pending.focus === 'client-search' && pending.status.includes('Mencari client.') && pending.rows === 20 && pending.skeleton === 0, pending);
    await capture(page, 'state_search_pending_1280x800');
    await page.waitForURL((url) => url.searchParams.get('search') === 'kopi', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#clients-list ul[role="list"] > li').length === 1, null, { timeout: 10000 });
    await page.waitForTimeout(400);
    const settled = await page.evaluate(() => ({
      value: document.querySelector('#client-search')?.value,
      focus: document.activeElement?.id,
      name: document.querySelector('#clients-list ul[role="list"] > li p')?.textContent?.trim(),
      status: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()).filter(Boolean),
    }));
    check('search.pendingSettled', settled.value === 'kopi' && settled.focus === 'client-search' && settled.name === 'Kopi Senja' && settled.status.length === 0, settled);
    await adjustFixture({ readsDelayMs: 0 });
    await context.close();
  }

  /* ---------- Search resets page, preserves limit, back sync ---------- */
  {
    const { context, page } = await authed('clients_filled', { target: `${PATHNAME}?page=2` });
    const page2 = await page.evaluate(() => ({
      names: [...document.querySelectorAll('#clients-list ul[role="list"] > li')].map((li) => li.querySelector('p')?.textContent?.trim()),
      info: document.querySelector('nav[aria-label="Halaman daftar client"] p')?.textContent?.trim(),
      current: document.querySelector('nav[aria-label="Halaman daftar client"] [aria-current="page"]')?.textContent?.trim(),
    }));
    report.interactions.page2 = page2;
    check('pagination.page2', JSON.stringify(page2.names) === JSON.stringify(['Ruang Reka', 'Tiga Warna', 'Nadya Studio']) && page2.info === 'Halaman 2 dari 2' && page2.current === '2', page2);
    await capture(page, 'state_page2_1280x800');

    await page.locator('#client-search').fill('studio');
    await page.waitForURL((url) => url.searchParams.get('search') === 'studio', { timeout: 10000 });
    await page.waitForTimeout(500);
    const afterSearch = await page.evaluate(() => ({
      url: location.pathname + location.search,
      names: [...document.querySelectorAll('#clients-list ul[role="list"] > li')].map((li) => li.querySelector('p')?.textContent?.trim()),
    }));
    report.interactions.searchResetsPage = afterSearch;
    check('search.resetsPage', afterSearch.url === '/clients?search=studio' && !afterSearch.url.includes('page=') && afterSearch.names.length === 3, afterSearch);

    await page.goto(`${APP}${PATHNAME}?search=kopi`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#clients-list ul[role="list"] > li', { timeout: 15000 });
    await page.waitForTimeout(300);
    const deepLink = await page.evaluate(() => ({
      value: document.querySelector('#client-search')?.value,
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
      name: document.querySelector('#clients-list ul[role="list"] > li p')?.textContent?.trim(),
      clear: [...document.querySelectorAll('main button')].filter((b) => b.textContent?.trim() === 'Hapus pencarian').length,
    }));
    report.interactions.searchDeepLink = deepLink;
    check('search.deepLink', deepLink.value === 'kopi' && deepLink.rows === 1 && deepLink.name === 'Kopi Senja' && deepLink.clear === 1, deepLink);
    await context.close();
  }
  {
    const { context, page } = await authed('clients_filled', { target: `${PATHNAME}?limit=10` });
    const first = await page.evaluate(() => ({
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
      info: document.querySelector('nav[aria-label="Halaman daftar client"] p')?.textContent?.trim(),
      next: document.querySelector('nav[aria-label="Halaman daftar client"] a[aria-label="Halaman berikutnya"]')?.getAttribute('href'),
    }));
    report.interactions.limit10 = first;
    check('pagination.limit', first.rows === 10 && first.info === 'Halaman 1 dari 3' && first.next === '/clients?limit=10&page=2', first);
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForTimeout(500);
    const p2 = await page.evaluate(() => ({
      url: location.pathname + location.search,
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
      info: document.querySelector('nav[aria-label="Halaman daftar client"] p')?.textContent?.trim(),
      current: document.querySelector('nav[aria-label="Halaman daftar client"] [aria-current="page"]')?.textContent?.trim(),
      prev: document.querySelector('nav[aria-label="Halaman daftar client"] a[aria-label="Halaman sebelumnya"]')?.getAttribute('href'),
    }));
    check('pagination.limitPage2', p2.url === '/clients?limit=10&page=2' && p2.rows === 10 && p2.info === 'Halaman 2 dari 3' && p2.current === '2' && p2.prev === '/clients?limit=10&page=1', p2);
    await page.goBack();
    await page.waitForFunction(() => location.search === '?limit=10', null, { timeout: 10000 });
    await page.waitForTimeout(500);
    const back = await page.evaluate(() => ({
      url: location.pathname + location.search,
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
      info: document.querySelector('nav[aria-label="Halaman daftar client"] p')?.textContent?.trim(),
    }));
    report.interactions.paginationBack = back;
    check('pagination.backRestores', back.url === '/clients?limit=10' && back.rows === 10 && back.info === 'Halaman 1 dari 3', back);
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForTimeout(500);
    await page.locator('#client-search').fill('studio');
    await page.waitForURL((url) => url.searchParams.get('search') === 'studio', { timeout: 10000 });
    await page.waitForTimeout(500);
    const searched = await page.evaluate(() => ({ url: location.pathname + location.search, rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length }));
    report.interactions.limitSearch = searched;
    check('search.keepsLimitResetsPage', searched.url === '/clients?search=studio&limit=10' && searched.rows === 3, searched);
    await page.getByRole('button', { name: 'Hapus pencarian' }).click();
    await page.waitForURL((url) => url.pathname === '/clients' && url.search === '?limit=10', { timeout: 10000 });
    await page.waitForTimeout(500);
    const cleared = await page.evaluate(() => ({ rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length, value: document.querySelector('#client-search')?.value }));
    check('search.clearKeepsLimit', cleared.rows === 10 && cleared.value === '', cleared);
    await context.close();
  }

  /* ---------- Empty list, empty CTA opens form, create first client ---------- */
  {
    const { context, page } = await authed('clients_empty');
    const empty = await page.evaluate(() => ({
      text: document.querySelector('#clients-list')?.textContent?.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#clients-list h2 [data-tone]')?.textContent?.trim(),
      headerToggle: document.querySelector('main .page-enter > header button')?.textContent?.trim(),
      cta: [...document.querySelectorAll('#clients-list button')].map((b) => ({ text: b.textContent?.trim(), variant: b.getAttribute('data-variant') })),
      primary: [...document.querySelectorAll('main button')].filter((b) => getComputedStyle(b).backgroundColor === 'rgb(79, 70, 229)').length,
    }));
    report.states.empty = empty;
    check('state.empty', empty.text?.includes('Belum ada client') && empty.text?.includes('Tambahkan client pertama untuk mulai membuat project dan invoice.') && empty.count === '0' && empty.headerToggle === 'Tambah client' && empty.cta.length === 1 && empty.cta[0].text === 'Tambah client' && empty.cta[0].variant === 'soft' && empty.primary === 1, empty);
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
    await page.locator('#clients-list').getByRole('button', { name: 'Tambah client' }).click();
    await page.waitForSelector('#client-create');
    await page.waitForTimeout(250);
    const opened = await page.evaluate(() => ({
      focus: document.activeElement?.id,
      emptyCta: [...document.querySelectorAll('#clients-list button')].filter((b) => b.textContent?.trim() === 'Tambah client').length,
      formBeforeList: document.querySelector('#client-create').getBoundingClientRect().bottom <= document.querySelector('#clients-list').getBoundingClientRect().top + 1,
    }));
    report.states.emptyFormOpen = opened;
    check('state.emptyFormOpen', opened.focus === 'client-name' && opened.emptyCta === 0 && opened.formBeforeList, opened);
    await capture(page, 'state_empty_form_1280x800');
    await page.fill('#client-name', 'Klien Pertama');
    await page.fill('#client-email', 'pertama@contoh.test');
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.getByText('Client ditambahkan.').waitFor({ timeout: 15000 });
    await page.waitForFunction(() => document.querySelectorAll('#clients-list ul[role="list"] > li').length === 1, null, { timeout: 15000 });
    await page.waitForTimeout(400);
    const created = await page.evaluate(() => ({
      row: document.querySelector('#clients-list ul[role="list"] > li')?.textContent?.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#clients-list h2 [data-tone]')?.textContent?.trim(),
      empty: document.querySelector('#clients-list')?.textContent?.includes('Belum ada client'),
      notice: document.querySelector('#client-create [role="status"]')?.textContent?.replace(/\s+/g, ' ').trim(),
      name: document.querySelector('#client-name')?.value,
      email: document.querySelector('#client-email')?.value,
      toggle: document.querySelector('main .page-enter > header button')?.getAttribute('aria-expanded'),
    }));
    report.states.createdFirst = created;
    check('state.createdFirst', created.row?.includes('Klien Pertama') && created.row?.includes('pertama@contoh.test') && created.count === '1' && !created.empty && created.notice === 'Client ditambahkan.' && created.name === '' && created.email === '' && created.toggle === 'true', created);
    await capture(page, 'state_empty_created_1280x800');
    await context.close();
  }

  /* ---------- Out of range page + invalid filters ---------- */
  {
    const { context, page } = await authed('clients_filled', { target: `${PATHNAME}?page=99` });
    const range = await page.evaluate(() => ({
      text: document.querySelector('#clients-list')?.textContent?.replace(/\s+/g, ' ').trim(),
      link: [...document.querySelectorAll('#clients-list a')].find((a) => a.textContent?.trim() === 'Kembali ke halaman 1')?.getAttribute('href'),
      count: document.querySelector('#clients-list h2 [data-tone]')?.textContent?.trim(),
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
    }));
    report.states.outOfRange = range;
    check('state.outOfRange', range.text?.includes('Halaman ini di luar jangkauan') && range.text?.includes('Daftar client tidak punya halaman ini.') && range.link === '/clients' && !range.count && range.rows === 0, range);
    await capture(page, 'state_out_of_range_1280x800');
    await page.getByRole('link', { name: 'Kembali ke halaman 1' }).click();
    await page.waitForURL((url) => url.pathname === '/clients' && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#clients-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    check('state.outOfRangeBack', true, 'returned to page 1');
    await context.close();
  }
  for (const [name, target] of [
    ['page0', `${PATHNAME}?page=0`],
    ['limit500', `${PATHNAME}?limit=500`],
    ['searchLong', `${PATHNAME}?search=${'x'.repeat(101)}`],
  ]) {
    const { context, page } = await authed('clients_filled', { target });
    const state = await page.evaluate(() => ({
      text: document.querySelector('#clients-list')?.textContent?.replace(/\s+/g, ' ').trim(),
      link: [...document.querySelectorAll('#clients-list a')].find((a) => a.textContent?.trim() === 'Hapus filter')?.getAttribute('href'),
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
      alerts: [...document.querySelectorAll('#clients-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
    }));
    report.states[`invalid_${name}`] = state;
    check(`state.invalidFilter.${name}`, state.alerts.some((a) => a?.includes('Filter tidak valid. Hapus filter untuk melanjutkan.')) && state.link === '/clients' && state.rows === 0, state);
    if (name === 'page0') {
      await capture(page, 'state_invalid_filter_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.invalidFilter', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
      await page.getByRole('link', { name: 'Hapus filter' }).click();
      await page.waitForURL((url) => url.pathname === '/clients' && url.search === '', { timeout: 10000 });
      await page.waitForFunction(() => document.querySelectorAll('#clients-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
      check('state.invalidFilterReset', (await page.locator('#clients-list').textContent())?.includes('Studio Averil'), 'reset to full list');
    }
    await context.close();
  }

  /* ---------- Create: submitting, single flight, success refresh ---------- */
  {
    const { context, page } = await authed('clients_filled');
    const log = instrument(page);
    await headerToggle(page).click();
    await page.waitForSelector('#client-create');
    await page.fill('#client-name', 'Studio Baru');
    await page.fill('#client-email', 'baru@contoh.test');
    await adjustFixture({ clientsDelayMs: 800 });
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.waitForTimeout(200);
    const busy = await page.evaluate(() => {
      const btn = document.querySelector('#client-create button[type="submit"]');
      const svg = btn?.querySelector('svg');
      return {
        text: btn?.textContent?.trim(),
        disabled: btn?.disabled,
        ariaBusy: btn?.getAttribute('aria-busy'),
        spinner: svg ? getComputedStyle(svg).animationName : null,
        nameDisabled: document.querySelector('#client-name')?.disabled,
        emailDisabled: document.querySelector('#client-email')?.disabled,
        cancelDisabled: [...document.querySelectorAll('#client-create button')].find((b) => b.textContent?.trim() === 'Batal')?.disabled,
        live: [...document.querySelectorAll('#client-create [role="status"]')].map((el) => el.textContent?.trim()).filter(Boolean),
      };
    });
    report.states.createSubmitting = busy;
    check('state.createSubmitting', busy.text === 'Menyimpan client…' && busy.disabled && busy.ariaBusy === 'true' && busy.spinner === 'spin' && busy.nameDisabled && busy.emailDisabled && busy.cancelDisabled && busy.live.includes('Menyimpan client.'), busy);
    await page.evaluate(() => {
      const form = document.querySelector('#client-create form');
      form.requestSubmit();
      form.requestSubmit();
    });
    await capture(page, 'state_create_submitting_1280x800');
    await page.getByText('Client ditambahkan.').waitFor({ timeout: 15000 });
    await page.waitForFunction(() => document.querySelectorAll('#clients-list ul[role="list"] > li').length === 20 && document.querySelector('#clients-list h2 [data-tone]')?.textContent?.trim() === '24', null, { timeout: 15000 });
    await page.waitForTimeout(400);
    const done = await page.evaluate(() => ({
      url: location.pathname + location.search,
      notice: document.querySelector('#client-create [role="status"]')?.textContent?.replace(/\s+/g, ' ').trim(),
      noticeTone: document.querySelector('#client-create [role="status"]')?.getAttribute('data-tone'),
      name: document.querySelector('#client-name')?.value,
      email: document.querySelector('#client-email')?.value,
      first: document.querySelector('#clients-list ul[role="list"] > li')?.innerText?.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#clients-list h2 [data-tone]')?.textContent?.trim(),
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
      button: document.querySelector('#client-create button[type="submit"]')?.textContent?.trim(),
      disabled: document.querySelector('#client-create button[type="submit"]')?.disabled,
      nameDisabled: document.querySelector('#client-name')?.disabled,
    }));
    report.states.createSuccess = { ...done, posts: log.posts.length, rsc: log.rsc };
    check('state.createSuccess', done.url === '/clients' && done.notice === 'Client ditambahkan.' && done.noticeTone === 'success' && done.name === '' && done.email === '' && done.first === `Studio Baru baru@contoh.test Dibuat ${TODAY_WIB}` && done.count === '24' && done.rows === 20 && done.button === 'Simpan client' && done.disabled === false && done.nameDisabled === false, done);
    check('state.createSingleFlight', log.posts.length === 1, log.posts);
    check('state.createRefreshRead', log.rsc.length >= 1, log.rsc);
    await capture(page, 'state_create_success_1280x800');
    await adjustFixture({ clientsDelayMs: 0 });
    await context.close();
  }

  /* ---------- Create 400 field validation ---------- */
  {
    const { context, page } = await authed('clients_filled');
    await headerToggle(page).click();
    await page.waitForSelector('#client-create');
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.waitForSelector('#client-name-error');
    await page.waitForTimeout(250);
    const required = await page.evaluate(() => ({
      nameError: document.querySelector('#client-name-error')?.textContent?.trim(),
      emailError: document.querySelector('#client-email-error')?.textContent?.trim(),
      nameInvalid: document.querySelector('#client-name')?.getAttribute('aria-invalid'),
      emailInvalid: document.querySelector('#client-email')?.getAttribute('aria-invalid'),
      nameDescribed: document.querySelector('#client-name')?.getAttribute('aria-describedby'),
      emailDescribed: document.querySelector('#client-email')?.getAttribute('aria-describedby'),
      focus: document.activeElement?.id,
      role: document.querySelector('#client-name-error')?.getAttribute('role'),
    }));
    report.states.create400Required = required;
    check('state.create400Required', required.nameError === 'Nama wajib diisi.' && required.emailError === 'Email tidak valid.' && required.nameInvalid === 'true' && required.emailInvalid === 'true' && required.nameDescribed === 'client-name-error' && required.emailDescribed === 'client-email-error' && required.focus === 'client-name' && required.role === 'alert', required);
    await capture(page, 'state_create_400_required_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.create400', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });

    const longName = `Studio ${'a'.repeat(114)}`;
    await page.fill('#client-name', longName);
    await page.fill('#client-email', 'valid@contoh.test');
    const clearedOnType = await page.evaluate(() => ({ nameError: Boolean(document.querySelector('#client-name-error')), emailError: Boolean(document.querySelector('#client-email-error')) }));
    check('state.createErrorClearsOnType', !clearedOnType.nameError && !clearedOnType.emailError, clearedOnType);
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.waitForSelector('#client-name-error');
    await page.waitForTimeout(250);
    const long = await page.evaluate(() => ({
      nameError: document.querySelector('#client-name-error')?.textContent?.trim(),
      emailError: document.querySelector('#client-email-error')?.textContent?.trim() ?? null,
      name: document.querySelector('#client-name')?.value,
      email: document.querySelector('#client-email')?.value,
      focus: document.activeElement?.id,
    }));
    report.states.create400LongName = long;
    check('state.create400LongName', long.nameError === 'Nama maksimal 120 karakter.' && long.emailError === null && long.name === `Studio ${'a'.repeat(114)}` && long.email === 'valid@contoh.test' && long.focus === 'client-name', long);
    await capture(page, 'state_create_400_long_name_1280x800');

    await page.fill('#client-name', 'Klien Valid');
    await page.fill('#client-email', 'bukan-email');
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.waitForSelector('#client-email-error');
    await page.waitForTimeout(250);
    const badEmail = await page.evaluate(() => ({
      nameError: document.querySelector('#client-name-error')?.textContent?.trim() ?? null,
      emailError: document.querySelector('#client-email-error')?.textContent?.trim(),
      name: document.querySelector('#client-name')?.value,
      email: document.querySelector('#client-email')?.value,
      focus: document.activeElement?.id,
    }));
    report.states.create400Email = badEmail;
    check('state.create400Email', badEmail.nameError === null && badEmail.emailError === 'Email tidak valid.' && badEmail.name === 'Klien Valid' && badEmail.email === 'bukan-email' && badEmail.focus === 'client-email', badEmail);
    await capture(page, 'state_create_400_email_1280x800');

    await page.fill('#client-name', 'Klien Valid Baru');
    const typing = await page.evaluate(() => ({
      focus: document.activeElement?.id,
      emailError: document.querySelector('#client-email-error')?.textContent?.trim(),
      name: document.querySelector('#client-name')?.value,
    }));
    report.states.createErrorNoFocusSteal = typing;
    check('state.createErrorNoFocusSteal', typing.focus === 'client-name' && typing.emailError === 'Email tidak valid.' && typing.name === 'Klien Valid Baru', typing);

    const longEmail = `${'a'.repeat(250)}@contoh.test`;
    await page.fill('#client-email', longEmail);
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.waitForFunction(() => document.querySelector('#client-email-error')?.textContent?.trim() === 'Email maksimal 254 karakter.', null, { timeout: 10000 });
    await page.waitForTimeout(200);
    const longMail = await page.evaluate(() => ({
      emailError: document.querySelector('#client-email-error')?.textContent?.trim(),
      name: document.querySelector('#client-name')?.value,
      emailLength: document.querySelector('#client-email')?.value.length,
    }));
    report.states.create400LongEmail = longMail;
    check('state.create400LongEmail', longMail.emailError === 'Email maksimal 254 karakter.' && longMail.name === 'Klien Valid Baru' && longMail.emailLength === 262, longMail);
    await context.close();
  }

  /* ---------- Create 429 / 403 / ambiguous / 401 ---------- */
  {
    const { context, page } = await authed('clients_create_429');
    await headerToggle(page).click();
    await page.waitForSelector('#client-create');
    await page.fill('#client-name', 'Klien Uji');
    await page.fill('#client-email', 'uji@contoh.test');
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.waitForSelector('#client-create [role="alert"]');
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#client-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      name: document.querySelector('#client-name')?.value,
      email: document.querySelector('#client-email')?.value,
      disabled: document.querySelector('#client-create button[type="submit"]')?.disabled,
      text: document.querySelector('#client-create button[type="submit"]')?.textContent?.trim(),
    }));
    report.states.create429 = state;
    check('state.create429', state.alerts.includes('Terlalu banyak percobaan. Coba lagi nanti.') && state.name === 'Klien Uji' && state.email === 'uji@contoh.test' && state.disabled === false && state.text === 'Simpan client', state);
    await capture(page, 'state_create_429_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('clients_create_403');
    await headerToggle(page).click();
    await page.waitForSelector('#client-create');
    await page.fill('#client-name', 'Klien Uji');
    await page.fill('#client-email', 'uji@contoh.test');
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.waitForSelector('#client-create [role="alert"]');
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => {
      const alert = document.querySelector('#client-create [role="alert"]');
      return {
        text: alert?.textContent?.replace(/\s+/g, ' ').trim(),
        back: [...(alert?.querySelectorAll('a') ?? [])].find((a) => a.textContent?.trim() === 'Kembali ke dashboard')?.getAttribute('href'),
        name: document.querySelector('#client-name')?.value,
        listStillVisible: Boolean(document.querySelector('#clients-list ul[role="list"]')),
      };
    });
    report.states.create403 = state;
    check('state.create403', state.text?.includes('Anda tidak memiliki akses ke data ini.') && state.back === '/' && state.name === 'Klien Uji' && state.listStillVisible, state);
    await capture(page, 'state_create_403_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('clients_create_500');
    const log = instrument(page);
    await headerToggle(page).click();
    await page.waitForSelector('#client-create');
    await page.fill('#client-name', 'Klien Ambigu');
    await page.fill('#client-email', 'ambigu@contoh.test');
    await adjustFixture({ readsDelayMs: 700 });
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.waitForSelector('#client-create [role="alert"]');
    await page.waitForTimeout(150);
    const during = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#client-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      button: document.querySelector('#client-create button[type="submit"]')?.textContent?.trim(),
      disabled: document.querySelector('#client-create button[type="submit"]')?.disabled,
      spinner: (() => { const svg = document.querySelector('#client-create button[type="submit"] svg'); return svg ? getComputedStyle(svg).animationName : null; })(),
      name: document.querySelector('#client-name')?.value,
      email: document.querySelector('#client-email')?.value,
    }));
    report.states.create500During = { ...during, rsc: log.rsc.length };
    check('state.create500During', during.alerts.includes('Client belum bisa dipastikan tersimpan. Periksa daftar sebelum mencoba lagi.') && during.button === 'Memuat daftar…' && during.disabled === true && during.spinner === 'spin' && during.name === 'Klien Ambigu' && during.email === 'ambigu@contoh.test', during);
    await capture(page, 'state_create_ambiguous_1280x800');
    await page.waitForFunction(() => document.querySelector('#client-create button[type="submit"]')?.textContent?.trim() === 'Simpan client', null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const after = await page.evaluate(() => ({
      button: document.querySelector('#client-create button[type="submit"]')?.textContent?.trim(),
      disabled: document.querySelector('#client-create button[type="submit"]')?.disabled,
      alerts: [...document.querySelectorAll('#client-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
      count: document.querySelector('#clients-list h2 [data-tone]')?.textContent?.trim(),
    }));
    report.states.create500After = { ...after, rsc: log.rsc.length };
    check('state.create500Reread', after.disabled === false && after.button === 'Simpan client' && log.rsc.length >= 1 && after.rows === 20 && after.count === '23' && after.alerts.length === 1, report.states.create500After);
    await adjustFixture({ readsDelayMs: 0 });
    await context.close();
  }
  {
    const { context, page } = await authed('clients_create_network');
    const log = instrument(page);
    await headerToggle(page).click();
    await page.waitForSelector('#client-create');
    await page.fill('#client-name', 'Klien Jaringan');
    await page.fill('#client-email', 'jaringan@contoh.test');
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.waitForSelector('#client-create [role="alert"]');
    await page.waitForTimeout(200);
    const during = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#client-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      name: document.querySelector('#client-name')?.value,
    }));
    report.states.createNetwork = during;
    check('state.createNetwork', during.alerts.includes('Client belum bisa dipastikan tersimpan. Periksa daftar sebelum mencoba lagi.') && during.name === 'Klien Jaringan', during);
    await page.waitForFunction(() => document.querySelector('#client-create button[type="submit"]')?.textContent?.trim() === 'Simpan client', null, { timeout: 10000 });
    await page.waitForTimeout(250);
    check('state.createNetworkReread', log.rsc.length >= 1 && (await page.evaluate(() => document.querySelector('#client-create button[type="submit"]')?.disabled)) === false, { rsc: log.rsc.length });
    await context.close();
  }
  {
    const { context, page } = await authed('clients_create_401', { target: `${PATHNAME}?search=studio`, wait: '#clients-list ul[role="list"]' });
    await headerToggle(page).click();
    await page.waitForSelector('#client-create');
    await page.fill('#client-name', 'Klien Sesi');
    await page.fill('#client-email', 'sesi@contoh.test');
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForTimeout(400);
    const login = await page.evaluate(() => ({
      url: location.pathname + location.search,
      text: document.querySelector('main')?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 160),
      email: document.querySelector('#login-email')?.value,
    }));
    report.states.create401 = login;
    check('state.create401', login.url === '/login?returnTo=%2Fclients%3Fsearch%3Dstudio&expired=1' && login.text?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.') && login.email === '', login);
    await capture(page, 'state_create_401_login_1280x800');
    await context.close();
  }

  /* ---------- Read errors, retry, 403, 401 ---------- */
  for (const [scenario, name, description] of [
    ['clients_read_error', 'readError', 'Muat ulang daftar client.'],
    ['clients_read_network', 'readNetwork', 'Muat ulang daftar client.'],
    ['clients_read_429', 'read429', 'Terlalu banyak percobaan. Coba lagi nanti.'],
  ]) {
    const { context, page } = await authed(scenario);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#clients-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      rows: document.querySelectorAll('#clients-list ul[role="list"] > li').length,
      header: document.querySelector('main .page-enter > header button')?.textContent?.trim(),
      headerDisabled: document.querySelector('main .page-enter > header button')?.disabled,
      retry: [...document.querySelectorAll('#clients-list button')].some((b) => b.textContent?.trim() === 'Coba lagi'),
      search: Boolean(document.querySelector('#client-search')),
      h1: document.querySelector('h1')?.textContent?.trim(),
    }));
    report.states[name] = state;
    check(`state.${name}`, state.alerts.some((a) => a?.includes('Daftar client belum bisa dimuat') && a?.includes(description)) && state.rows === 0 && state.header === 'Tambah client' && state.headerDisabled === false && state.retry && state.search && state.h1 === 'Clients', state);
    if (name === 'readError') {
      await capture(page, 'state_read_error_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.readError', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
      await setFixture('clients_filled');
      await page.getByRole('button', { name: 'Coba lagi' }).click();
      await page.waitForFunction(() => document.querySelectorAll('#clients-list ul[role="list"] > li').length === 20, null, { timeout: 15000 });
      await page.waitForTimeout(300);
      check('state.readRetry', (await page.locator('#clients-list').textContent())?.includes('Studio Averil') && !(await page.locator('#clients-list').textContent())?.includes('Daftar client belum bisa dimuat'), 'retry recovered');
    }
    if (name === 'read429') await capture(page, 'state_read_429_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('clients_forbidden', { wait: 'main h1' });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      text: document.querySelector('main')?.textContent?.replace(/\s+/g, ' ').trim(),
      back: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Kembali ke dashboard')?.getAttribute('href'),
      list: Boolean(document.querySelector('#clients-list')),
      addButtons: [...document.querySelectorAll('main button')].filter((b) => b.textContent?.trim() === 'Tambah client').length,
      rows: document.querySelectorAll('#clients-list ul li').length,
    }));
    report.states.forbidden = state;
    check('state.forbidden', state.h1 === 'Anda tidak memiliki akses ke data ini' && state.text?.includes('Akunmu tidak punya izin untuk membuka data ini.') && state.back === '/' && !state.list && state.addButtons === 0 && state.rows === 0, state);
    await capture(page, 'state_forbidden_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.forbidden', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Anda tidak memiliki akses ke data ini' && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    await context.close();
  }
  {
    const { context, page } = await authed('clients_filled');
    await setFixture('clients_read_401');
    await page.goto(`${APP}${PATHNAME}?limit=10`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForSelector('#login-email', { timeout: 15000 });
    await page.waitForTimeout(500);
    const state = await page.evaluate(() => ({
      url: location.pathname + location.search,
      text: document.querySelector('main')?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 200),
    }));
    report.states.read401 = state;
    check('state.read401', state.url === '/login?returnTo=%2Fclients%3Flimit%3D10&expired=1' && state.text?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.'), state);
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
    check('state.unauthenticatedRedirect', state.url === '/login?returnTo=%2Fclients' && state.email, state);
    await context.close();
  }

  /* ---------- Loading ---------- */
  {
    await setFixture('clients_filled', { readsDelayMs: 1500 });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
    await page.fill('#login-email', 'demo@tagihin.test');
    await page.fill('#login-password', 'rahasia123');
    await Promise.all([
      page.waitForURL((url) => url.pathname === '/', { timeout: 20000 }),
      page.getByRole('button', { name: 'Masuk' }).click(),
    ]);
    await page.waitForSelector('main h1', { timeout: 20000 });
    await setFixture('clients_filled', { readsDelayMs: 1500 });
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
          skeletons: document.querySelectorAll('[class*="skeleton-pulse"]').length,
          toggle: toggle?.textContent?.trim(),
          toggleDisabled: toggle?.disabled,
          search: Boolean(document.querySelector('#client-search')),
          h1: document.querySelector('h1')?.textContent?.trim(),
          paginationPlaceholder: Boolean(document.querySelector('main > [aria-busy="true"] [aria-busy="true"]')),
        };
      });
      await capture(page, 'state_loading_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.loading', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Clients' && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    } catch {
      loadingSeen = false;
    }
    report.states.loading = { loadingSeen, ...info };
    check('state.loading', loadingSeen && info.skeletons > 0 && info.statuses.includes('Sedang memuat daftar client.') && info.toggle === 'Tambah client' && info.toggleDisabled === true && info.h1 === 'Clients' && info.paginationPlaceholder === true, report.states.loading);
    await page.waitForSelector('#clients-list ul[role="list"] > li', { timeout: 20000 });
    await setFixture('clients_filled');
    await context.close();
  }

  /* ---------- Keyboard ---------- */
  {
    const { context, page } = await authed('clients_filled');
    await page.keyboard.press('Tab');
    const skip = await page.evaluate(() => {
      const el = document.activeElement;
      const r = el?.getBoundingClientRect();
      return { text: el?.textContent?.trim(), visible: r ? r.width > 1 && r.height > 1 : false, h: r ? Math.round(r.height) : 0 };
    });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    const target = await page.evaluate(() => document.activeElement?.id);
    check('keyboard.skip', skip.text === 'Lewati ke konten' && skip.visible && skip.h >= 44 && target === 'workspace-content', { skip, target });

    const toggle = headerToggle(page);
    await toggle.focus();
    const toggleStyle = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { h: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth, expanded: el.getAttribute('aria-expanded') };
    });
    await page.keyboard.press('Enter');
    await page.waitForSelector('#client-create');
    await page.waitForTimeout(250);
    const opened = await page.evaluate(() => ({ focus: document.activeElement?.id, tag: document.activeElement?.tagName }));
    check('keyboard.openForm', toggleStyle.h === 44 && toggleStyle.outlineStyle === 'solid' && toggleStyle.outlineWidth === '2px' && toggleStyle.expanded === 'false' && opened.focus === 'client-name' && opened.tag === 'INPUT', { toggleStyle, opened });
    await page.keyboard.type('Klien Keyboard');
    await page.keyboard.press('Tab');
    const second = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { id: el?.id, h: Math.round(r.height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    check('keyboard.tabToEmail', second.id === 'client-email' && second.h === 44 && second.outlineStyle === 'solid', second);
    await page.keyboard.type('keyboard@contoh.test');
    await page.keyboard.press('Tab');
    const third = await page.evaluate(() => document.activeElement?.textContent?.trim());
    await page.keyboard.press('Tab');
    const fourth = await page.evaluate(() => ({ text: document.activeElement?.textContent?.trim(), type: document.activeElement?.getAttribute('type') }));
    check('keyboard.tabOrder', third === 'Batal' && fourth.text === 'Simpan client' && fourth.type === 'submit', { third, fourth });
    await page.keyboard.press('Enter');
    await page.getByText('Client ditambahkan.').waitFor({ timeout: 15000 });
    await page.waitForFunction(() => document.querySelector('#clients-list ul[role="list"] > li p')?.textContent?.trim() === 'Klien Keyboard', null, { timeout: 15000 });
    check('keyboard.createByEnter', true, 'created via keyboard');
    await page.keyboard.press('Escape');
    await context.close();
  }

  /* ---------- Reduced motion ---------- */
  {
    await setFixture('clients_create_429');
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
    await page.fill('#login-email', 'demo@tagihin.test');
    await page.fill('#login-password', 'rahasia123');
    await Promise.all([
      page.waitForURL((url) => url.pathname === '/', { timeout: 20000 }),
      page.getByRole('button', { name: 'Masuk' }).click(),
    ]);
    await page.waitForSelector('main h1', { timeout: 20000 });
    await setFixture('clients_filled', { clientsDelayMs: 800 });
    await page.goto(`${APP}${PATHNAME}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#clients-list ul[role="list"] > li', { timeout: 20000 });
    const base = await page.evaluate(() => ({ pageAnimation: getComputedStyle(document.querySelector('.page-enter')).animationName }));
    await headerToggle(page).click();
    await page.waitForSelector('#client-create');
    await page.fill('#client-name', 'Klien Gerak');
    await page.fill('#client-email', 'gerak@contoh.test');
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.waitForTimeout(200);
    const rm = await page.evaluate(() => {
      const btn = document.querySelector('#client-create button[type="submit"]');
      const svg = btn?.querySelector('svg');
      const s = svg ? getComputedStyle(svg) : null;
      return { text: btn?.textContent?.trim(), animation: s?.animationName, duration: s?.animationDuration, iteration: s?.animationIterationCount };
    });
    report.reducedMotion = { ...base, spinner: rm };
    check('reducedMotion.pageEnter', base.pageAnimation === 'none', base);
    check('reducedMotion.spinner', rm.text === 'Menyimpan client…' && rm.animation === 'spin' && rm.duration === '0.7s' && rm.iteration === 'infinite', rm);
    await page.getByText('Client ditambahkan.').waitFor({ timeout: 15000 });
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
console.log(`\nPG-WS-2 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
