/* PG-WS-3 Projects 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-WS-3/verify.mjs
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
const PATHNAME = '/projects';
const PC1 = 'a1111111-1111-4111-8111-111111111111';
const PC2 = 'a2222222-2222-4222-8222-222222222222';
const PC4 = 'a4444444-4444-4444-8444-444444444444';
const UNKNOWN = 'a9999999-9999-4999-8999-999999999999';
const CREATED_ID = 'c0ffee00-0000-4000-8000-000000000901';
const DETAIL_PATH = `/projects/${CREATED_ID}`;
const C2_TITLES = ['Rebranding Kopi Senja', 'Foto produk musiman', 'Video profil singkat', 'Paket foto katalog', 'Konten sosial bulanan', 'Sesi foto tim', 'Kalender konten', 'Optimasi halaman produk'];

const report = {
  pg: 'PG-WS-3',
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
    body: JSON.stringify({ name, delayMs: 0, readsDelayMs: 0, agentDelayMs: 0, authDelayMs: 0, proposalDelayMs: 0, publicDelayMs: 0, clientsDelayMs: 0, projectsDelayMs: 0, ...extra }),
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
  const rows = [...document.querySelectorAll('#projects-list ul[role="list"] > li')];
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
    filterRect: rect('section[aria-label="Filter daftar project"]'),
    listRect: rect('#projects-list'),
    formRect: rect('#project-create'),
    rowRect: rect('#projects-list ul[role="list"] > li'),
    paginationRect: rect('nav[aria-label="Halaman daftar project"]'),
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

async function authed(scenario, { extra = {}, viewport = { width: 1280, height: 800 }, contextOptions = {}, target = PATHNAME, wait = '#projects-list' } = {}) {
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
const rowTexts = (page) => page.evaluate(() => [...document.querySelectorAll('#projects-list ul[role="list"] > li')].map((li) => li.innerText.replace(/\s+/g, ' ').trim()));

function instrument(page) {
  const log = { posts: [], rsc: [] };
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().startsWith(`${APP}/api/proxy/clients/`) && r.url().endsWith('/projects')) {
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
  await page.waitForSelector('#project-create');
  await page.mouse.move(0, 0);
  await page.waitForTimeout(250);
}

async function fillValidProject(page, { client = 'Studio Averil', title = 'Aplikasi kasir', label = 'DP 50%', amount = '1200000', ready = '2027-01-10', due = '' } = {}) {
  if (client) await choose(page, 'project-client', client);
  await page.fill('#project-title', title);
  await page.fill('#milestone-0-label', label);
  await page.fill('#milestone-0-amount', amount);
  await page.fill('#milestone-0-ready', ready);
  if (due) await page.fill('#milestone-0-due', due);
}

try {
  /* ---------- Filled list at four viewports ---------- */
  for (const [name, width, height] of [
    ['1280x800', 1280, 800],
    ['1024x768', 1024, 768],
    ['768x1024', 768, 1024],
    ['360x640', 360, 640],
  ]) {
    const { context, page } = await authed('projects_filled', { viewport: { width, height } });
    await capture(page, `projects_filled_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.nestedCards`, g.nestedCards === 0, g.nestedCards);
    check(`geometry.${name}.oneH1`, g.h1 === 1 && g.h1Text === 'Projects', { h1: g.h1, text: g.h1Text });
    check(`geometry.${name}.onePrimary`, g.filledPrimary === 1, g.filledPrimary);
    check(`geometry.${name}.activeNav`, width >= 1024 ? g.activeNav.length === 1 && g.activeNav[0] === 'Proyek:page' : g.activeNav.length === 0, g.activeNav);
    check(`geometry.${name}.rows`, g.rows === 20 && g.firstRowCols === (width >= 1024 ? 2 : 1), { rows: g.rows, cols: g.firstRowCols });
    check(`geometry.${name}.order`, Boolean(g.headerRect && g.filterRect && g.listRect && g.rowRect && g.paginationRect && g.headerRect.bottom <= g.filterRect.top + 1 && g.filterRect.bottom <= g.listRect.top + 1 && g.listRect.top <= g.rowRect.top + 1 && g.rowRect.bottom <= g.paginationRect.top + 1), { header: g.headerRect, filter: g.filterRect, list: g.listRect, row: g.rowRect, pagination: g.paginationRect });
    if (name === '1280x800') {
      check('layout.1280.card', g.listRect && Math.round(g.listRect.width) === 952 && g.listRect.radius === '18px' && Math.round(g.listRect.left) === 292, g.listRect);
    }
    if (name === '360x640') {
      check('layout.360.card', g.listRect && Math.round(g.listRect.width) === 328 && g.listRect.radius === '18px' && Math.round(g.listRect.left) === 16, g.listRect);
    }
    await context.close();
  }

  /* ---------- Filled content ---------- */
  {
    const { context, page } = await authed('projects_filled');
    const content = await page.evaluate(() => ({
      title: document.querySelector('main .page-enter > header')?.innerText?.replace(/\s+/g, ' ').trim(),
      headerButton: document.querySelector('main .page-enter > header button')?.textContent?.trim(),
      expanded: document.querySelector('main .page-enter > header button')?.getAttribute('aria-expanded'),
      filterLabel: document.querySelector('label[for="project-filter-client"]')?.textContent?.trim(),
      filterValue: document.querySelector('#project-filter-client')?.innerText.replace(/\s+/g, ' ').trim(),
      apply: [...document.querySelectorAll('section[aria-label="Filter daftar project"] button')].map((b) => ({ text: b.textContent?.trim(), variant: b.getAttribute('data-variant') })),
      filterReset: [...document.querySelectorAll('section[aria-label="Filter daftar project"] a')].filter((a) => a.textContent?.trim() === 'Hapus filter').length,
      cardTitle: document.querySelector('#projects-list h2')?.innerText?.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#projects-list h2 [data-tone]')?.textContent?.trim(),
      first: document.querySelector('#projects-list ul[role="list"] > li')?.innerText?.replace(/\s+/g, ' ').trim(),
      firstHref: document.querySelector('#projects-list ul[role="list"] > li a')?.getAttribute('href'),
      linkHeight: Math.round(document.querySelector('#projects-list ul[role="list"] > li a')?.getBoundingClientRect().height ?? 0),
      last: [...document.querySelectorAll('#projects-list ul[role="list"] > li')].at(-1)?.innerText?.replace(/\s+/g, ' ').trim(),
      pagination: document.querySelector('nav[aria-label="Halaman daftar project"]')?.textContent?.replace(/\s+/g, ' ').trim(),
      current: document.querySelector('nav[aria-label="Halaman daftar project"] [aria-current="page"]')?.textContent?.trim(),
    }));
    report.states.filled = content;
    check('state.filled.content', content.title?.includes('Projects') && content.title?.includes('Daftar project dan termin dalam workspace kamu.') && content.headerButton === 'Tambah project' && content.expanded === 'false' && content.filterLabel === 'Client' && content.filterValue?.includes('Semua client') && content.apply?.some((b) => b.text === 'Terapkan' && b.variant === 'soft') && content.filterReset === 0 && content.cardTitle?.includes('Daftar project') && content.count === '23' && content.first === 'Website company profile Studio Averil Dibuat 30 Des 2026' && content.firstHref === `/projects/c0ffee00-0000-4000-8000-000000000101` && content.linkHeight === 44 && content.last === 'Kalender konten Kopi Senja Dibuat 24 Nov 2026' && content.pagination?.includes('Halaman 1 dari 2') && content.current === '1', content);
    await context.close();
  }

  /* ---------- Form open, toggle, close ---------- */
  {
    const { context, page } = await authed('projects_filled');
    await openForm(page);
    const open = await page.evaluate(() => {
      const form = document.querySelector('#project-create');
      const filter = document.querySelector('section[aria-label="Filter daftar project"]');
      const list = document.querySelector('#projects-list');
      const toggle = document.querySelector('main .page-enter > header button');
      const submit = form?.querySelector('button[type="submit"]');
      const cancel = [...(form?.querySelectorAll('button') ?? [])].find((b) => b.textContent?.trim() === 'Batal');
      const add = [...(form?.querySelectorAll('button') ?? [])].find((b) => b.textContent?.trim() === 'Tambah termin');
      return {
        expanded: toggle?.getAttribute('aria-expanded'),
        controls: toggle?.getAttribute('aria-controls'),
        focus: document.activeElement?.id,
        formTitle: form?.querySelector('h2')?.textContent?.trim(),
        labels: [...(form?.querySelectorAll('label') ?? [])].map((l) => l.textContent?.trim()),
        legend: form?.querySelector('[role="group"] h4')?.textContent?.trim(),
        removeButtons: [...(form?.querySelectorAll('button') ?? [])].filter((b) => b.textContent?.includes('Hapus termin')).length,
        formBeforeFilter: Boolean(form && filter && form.getBoundingClientRect().bottom <= filter.getBoundingClientRect().top + 1 && filter.getBoundingClientRect().bottom <= list.getBoundingClientRect().top + 1),
        submit: submit ? { text: submit.textContent?.trim(), variant: submit.getAttribute('data-variant'), bg: getComputedStyle(submit).backgroundColor, h: Math.round(submit.getBoundingClientRect().height) } : null,
        cancel: cancel ? { variant: cancel.getAttribute('data-variant'), h: Math.round(cancel.getBoundingClientRect().height) } : null,
        add: add ? { variant: add.getAttribute('data-variant'), h: Math.round(add.getBoundingClientRect().height) } : null,
        primary: [...document.querySelectorAll('main button')].filter((b) => getComputedStyle(b).backgroundColor === 'rgb(79, 70, 229)').length,
        toggleText: document.querySelector('#project-client')?.textContent?.trim(),
      };
    });
    report.states.formOpen = open;
    check('state.formOpen', open.expanded === 'true' && open.controls === 'project-create' && open.focus === 'project-client' && open.formTitle === 'Tambah project' && open.labels.includes('Client') && open.labels.includes('Judul project') && open.labels.includes('Termin') && open.labels.includes('Nominal') && open.labels.includes('Pemicu') && open.labels.includes('Tanggal siap') && open.labels.includes('Jatuh tempo invoice (opsional)') && open.legend === 'Termin 1' && open.removeButtons === 0 && open.formBeforeFilter && open.submit?.text === 'Simpan project' && open.submit.bg === 'rgb(241, 245, 249)' && open.submit.h === 44 && open.cancel?.variant === 'ghost' && open.cancel.h === 44 && open.add?.variant === 'ghost' && open.add.h === 44 && open.primary === 1 && open.toggleText?.includes('Pilih client'), open);
    await capture(page, 'state_form_open_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.formOpen', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.nestedCards === 0 && g.filledPrimary === 1 && g.formRect && g.filterRect && g.listRect && g.formRect.bottom <= g.filterRect.top + 1 && g.filterRect.bottom <= g.listRect.top + 1 && g.formRect.radius === '18px', { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, nested: g.nestedCards, form: g.formRect, filter: g.filterRect });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_form_open_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.formOpen360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0 && g360.formRect && g360.filterRect && g360.formRect.bottom <= g360.filterRect.top + 1, { overflow: g360.overflowX, targets: g360.smallTargets, form: g360.formRect });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(150);
    await page.fill('#project-title', 'Draf sementara');
    await page.fill('#milestone-0-label', 'DP');
    await page.getByRole('button', { name: 'Batal' }).click();
    await page.waitForTimeout(250);
    const closed = await page.evaluate(() => ({
      form: Boolean(document.querySelector('#project-create')),
      expanded: document.querySelector('main .page-enter > header button')?.getAttribute('aria-expanded'),
      focus: document.activeElement?.textContent?.trim(),
    }));
    report.states.formClosed = closed;
    check('state.formClosed', !closed.form && closed.expanded === 'false' && closed.focus === 'Tambah project', closed);
    await openForm(page);
    const reopened = await page.evaluate(() => ({ title: document.querySelector('#project-title')?.value, label: document.querySelector('#milestone-0-label')?.value, groups: document.querySelectorAll('#project-create [role="group"]').length, focus: document.activeElement?.id }));
    check('state.formReopenedCleared', reopened.title === '' && reopened.label === '' && reopened.groups === 1 && reopened.focus === 'project-client', reopened);
    await headerToggle(page).click();
    await page.waitForTimeout(200);
    check('state.formToggleCloses', (await page.locator('#project-create').count()) === 0, 'closed by header toggle');
    await context.close();
  }

  /* ---------- Milestone builder: add, conditional field, remove, max 50 ---------- */
  {
    const { context, page } = await authed('projects_filled');
    await openForm(page);
    await page.fill('#project-title', 'Draf');
    await page.getByRole('button', { name: 'Tambah termin' }).click();
    await page.waitForTimeout(150);
    const two = await page.evaluate(() => ({
      legends: [...document.querySelectorAll('#project-create [role="group"] h4')].map((h) => h.textContent?.trim()),
      remove: [...document.querySelectorAll('#project-create button')].filter((b) => b.textContent?.includes('Hapus termin')).map((b) => b.getAttribute('aria-label')),
      ready: document.querySelectorAll('#project-create [id$="-ready"]').length,
      condition: document.querySelectorAll('#project-create [id$="-condition"]').length,
    }));
    report.states.twoMilestones = two;
    check('builder.twoRows', JSON.stringify(two.legends) === JSON.stringify(['Termin 1', 'Termin 2']) && JSON.stringify(two.remove) === JSON.stringify(['Hapus termin 1', 'Hapus termin 2']) && two.ready === 2 && two.condition === 0, two);
    await page.fill('#milestone-0-label', 'DP 50%');
    await page.fill('#milestone-0-amount', '1200000');
    await page.fill('#milestone-0-ready', '2027-01-10');
    await page.fill('#milestone-0-due', '2027-01-15');
    await page.fill('#milestone-1-label', 'Pelunasan');
    await page.fill('#milestone-1-amount', '1800000');
    await choose(page, 'milestone-1-trigger', 'Progres');
    const switched = await page.evaluate(() => ({
      trigger0: document.querySelector('#milestone-0-trigger')?.innerText.replace(/\s+/g, ' ').trim(),
      trigger1: document.querySelector('#milestone-1-trigger')?.innerText.replace(/\s+/g, ' ').trim(),
      ready0: Boolean(document.querySelector('#milestone-0-ready')),
      condition0: Boolean(document.querySelector('#milestone-0-condition')),
      ready1: Boolean(document.querySelector('#milestone-1-ready')),
      condition1: Boolean(document.querySelector('#milestone-1-condition')),
      conditionTag: document.querySelector('#milestone-1-condition')?.tagName,
    }));
    report.states.triggerSwitch = switched;
    check('builder.conditionalFields', switched.trigger0?.includes('Tanggal') && switched.trigger1?.includes('Progres') && switched.ready0 && !switched.condition0 && !switched.ready1 && switched.condition1 && switched.conditionTag === 'TEXTAREA', switched);
    await page.fill('#milestone-1-condition', 'Revisi disetujui');
    await capture(page, 'state_form_milestones_1280x800');
    const gm = await page.evaluate(geometry);
    check('geometry.milestones', gm.overflowX <= 0 && gm.smallTargets.length === 0 && gm.contrastFailures.length === 0 && gm.filledPrimary === 1 && gm.nestedCards === 0, { overflow: gm.overflowX, targets: gm.smallTargets, contrast: gm.contrastMin });

    await page.getByRole('button', { name: 'Hapus termin 1' }).click();
    await page.waitForTimeout(200);
    const removed = await page.evaluate(() => ({
      legends: [...document.querySelectorAll('#project-create [role="group"] h4')].map((h) => h.textContent?.trim()),
      label: document.querySelector('#milestone-0-label')?.value,
      amount: document.querySelector('#milestone-0-amount')?.value,
      condition: document.querySelector('#milestone-0-condition')?.value,
      trigger: document.querySelector('#milestone-0-trigger')?.innerText.replace(/\s+/g, ' ').trim(),
      ready: Boolean(document.querySelector('#milestone-0-ready')),
      title: document.querySelector('#project-title')?.value,
      remove: [...document.querySelectorAll('#project-create button')].filter((b) => b.textContent?.includes('Hapus termin')).length,
    }));
    report.states.afterRemove = removed;
    check('builder.removeKeepsValues', JSON.stringify(removed.legends) === JSON.stringify(['Termin 1']) && removed.label === 'Pelunasan' && removed.amount === '1800000' && removed.condition === 'Revisi disetujui' && removed.trigger?.includes('Progres') && !removed.ready && removed.title === 'Draf' && removed.remove === 0, removed);
    await capture(page, 'state_form_after_remove_1280x800');

    const add = page.getByRole('button', { name: 'Tambah termin' });
    for (let count = 1; count < 50; count += 1) {
      await add.click();
    }
    await page.waitForTimeout(350);
    const fifty = await page.evaluate(() => ({
      groups: document.querySelectorAll('#project-create [role="group"]').length,
      disabled: [...document.querySelectorAll('#project-create button')].find((b) => b.textContent?.trim() === 'Tambah termin')?.disabled,
      helper: [...document.querySelectorAll('#project-create span')].some((s) => s.textContent?.trim() === 'Maksimal 50 termin.'),
    }));
    report.states.fifty = fifty;
    check('builder.max50', fifty.groups === 50 && fifty.disabled === true && fifty.helper === true, fifty);
    await capture(page, 'state_form_50_1280x800');
    const g50 = await page.evaluate(geometry);
    check('geometry.form50', g50.overflowX <= 0 && g50.smallTargets.length === 0 && g50.contrastFailures.length === 0 && g50.filledPrimary === 1, { overflow: g50.overflowX, targets: g50.smallTargets.slice(0, 4), contrast: g50.contrastMin });
    await page.getByRole('button', { name: 'Hapus termin 50' }).click();
    await page.waitForTimeout(250);
    const fortyNine = await page.evaluate(() => ({
      groups: document.querySelectorAll('#project-create [role="group"]').length,
      disabled: [...document.querySelectorAll('#project-create button')].find((b) => b.textContent?.trim() === 'Tambah termin')?.disabled,
    }));
    check('builder.removeBelow50', fortyNine.groups === 49 && fortyNine.disabled === false, fortyNine);
    await context.close();
  }

  /* ---------- Create success: payload, pending, single flight, navigate, list reread ---------- */
  {
    const { context, page } = await authed('projects_filled');
    const log = instrument(page);
    await openForm(page);
    await choose(page, 'project-client', 'Studio Averil');
    await page.fill('#project-title', 'Aplikasi kasir');
    await page.fill('#milestone-0-label', 'DP 50%');
    await page.fill('#milestone-0-amount', '1200000');
    await page.fill('#milestone-0-ready', '2027-01-10');
    await page.fill('#milestone-0-due', '2027-01-15');
    await page.getByRole('button', { name: 'Tambah termin' }).click();
    await page.waitForTimeout(150);
    await page.fill('#milestone-1-label', 'Pelunasan');
    await page.fill('#milestone-1-amount', '1800000');
    await choose(page, 'milestone-1-trigger', 'Progres');
    await page.fill('#milestone-1-condition', 'Revisi disetujui');

    await adjustFixture({ projectsDelayMs: 800 });
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForTimeout(200);
    const busy = await page.evaluate(() => {
      const btn = document.querySelector('#project-create button[type="submit"]');
      const svg = btn?.querySelector('svg');
      return {
        text: btn?.textContent?.trim(),
        disabled: btn?.disabled,
        ariaBusy: btn?.getAttribute('aria-busy'),
        spinner: svg ? getComputedStyle(svg).animationName : null,
        titleDisabled: document.querySelector('#project-title')?.disabled,
        labelDisabled: document.querySelector('#milestone-0-label')?.disabled,
        clientDisabled: document.querySelector('#project-client')?.disabled,
        addDisabled: [...document.querySelectorAll('#project-create button')].find((b) => b.textContent?.trim() === 'Tambah termin')?.disabled,
        removeDisabled: [...document.querySelectorAll('#project-create button')].find((b) => b.getAttribute('aria-label') === 'Hapus termin 2')?.disabled,
        cancelDisabled: [...document.querySelectorAll('#project-create button')].find((b) => b.textContent?.trim() === 'Batal')?.disabled,
        live: [...document.querySelectorAll('#project-create [role="status"]')].map((el) => el.textContent?.trim()).filter(Boolean),
      };
    });
    report.states.createSubmitting = busy;
    check('state.createSubmitting', busy.text === 'Menyimpan project…' && busy.disabled && busy.ariaBusy === 'true' && busy.spinner === 'spin' && busy.titleDisabled && busy.labelDisabled && busy.clientDisabled && busy.addDisabled && busy.removeDisabled && busy.cancelDisabled && busy.live.includes('Menyimpan project.'), busy);
    await page.evaluate(() => {
      const form = document.querySelector('#project-create form');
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
      back: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Kembali ke projects')?.getAttribute('href'),
    }));
    report.states.createdDetail = { url: detail.url, h1: detail.h1, back: detail.back, hasMilestones: detail.text.includes('DP 50%') && detail.text.includes('Pelunasan') && detail.text.includes('Rp 1.200.000') && detail.text.includes('Rp 1.800.000') };
    check('state.createNavigatesToProject', detail.url === DETAIL_PATH && detail.h1 === 'Aplikasi kasir' && detail.back === '/projects' && report.states.createdDetail.hasMilestones, report.states.createdDetail);
    check('state.createSingleFlight', log.posts.length === 1, log.posts.length);
    const posted = log.posts[0]?.body;
    report.states.createPayload = posted;
    check('state.createPayload', posted?.title === 'Aplikasi kasir' && Array.isArray(posted?.milestones) && posted.milestones.length === 2 && posted.milestones[0].label === 'DP 50%' && posted.milestones[0].amountIdr === '1200000' && posted.milestones[0].trigger === 'DATE' && posted.milestones[0].readyOn === '2027-01-10' && posted.milestones[0].agreedDueOn === '2027-01-15' && !('progressCondition' in posted.milestones[0]) && posted.milestones[1].label === 'Pelunasan' && posted.milestones[1].amountIdr === '1800000' && posted.milestones[1].trigger === 'PROGRESS' && posted.milestones[1].progressCondition === 'Revisi disetujui' && !('readyOn' in posted.milestones[1]) && !('agreedDueOn' in posted.milestones[1]), posted);
    await capture(page, 'state_created_detail_1280x800');
    await adjustFixture({ projectsDelayMs: 0 });

    await page.getByRole('link', { name: 'Kembali ke projects' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME, { timeout: 20000 });
    await page.waitForFunction(() => document.querySelectorAll('#projects-list ul[role="list"] > li').length === 20 && document.querySelector('#projects-list h2 [data-tone]')?.textContent?.trim() === '24', null, { timeout: 20000 });
    await page.waitForTimeout(350);
    const back = await page.evaluate(() => ({
      first: document.querySelector('#projects-list ul[role="list"] > li')?.innerText.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#projects-list h2 [data-tone]')?.textContent?.trim(),
      rows: document.querySelectorAll('#projects-list ul[role="list"] > li').length,
    }));
    report.states.afterCreateList = back;
    check('state.afterCreateListReread', /^Aplikasi kasir Studio Averil Dibuat \d{1,2} \w{3} \d{4}$/.test(back.first ?? '') && back.count === '24' && back.rows === 20, back);
    await capture(page, 'state_after_create_list_1280x800');
    await context.close();
  }

  /* ---------- Create 400 validation ---------- */
  {
    const { context, page } = await authed('projects_filled');
    await openForm(page);
    await choose(page, 'project-client', 'Studio Averil');
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForSelector('#project-title-error');
    await page.waitForTimeout(300);
    const required = await page.evaluate(() => ({
      title: document.querySelector('#project-title-error')?.textContent?.trim(),
      label: document.querySelector('#milestone-0-label-error')?.textContent?.trim(),
      amount: document.querySelector('#milestone-0-amount-error')?.textContent?.trim(),
      ready: document.querySelector('#milestone-0-ready-error')?.textContent?.trim(),
      titleInvalid: document.querySelector('#project-title')?.getAttribute('aria-invalid'),
      labelInvalid: document.querySelector('#milestone-0-label')?.getAttribute('aria-invalid'),
      amountInvalid: document.querySelector('#milestone-0-amount')?.getAttribute('aria-invalid'),
      readyInvalid: document.querySelector('#milestone-0-ready')?.getAttribute('aria-invalid'),
      titleDescribed: document.querySelector('#project-title')?.getAttribute('aria-describedby'),
      focus: document.activeElement?.id,
      role: document.querySelector('#project-title-error')?.getAttribute('role'),
      alerts: [...document.querySelectorAll('#project-create [role="alert"]')].length,
    }));
    report.states.create400Required = required;
    check('state.create400Required', required.title === 'Judul wajib diisi.' && required.label === 'Termin wajib diisi.' && required.amount === 'Nominal harus berupa angka rupiah bulat lebih dari 0.' && required.ready === 'Tanggal siap wajib diisi.' && required.titleInvalid === 'true' && required.labelInvalid === 'true' && required.amountInvalid === 'true' && required.readyInvalid === 'true' && required.titleDescribed === 'project-title-error' && required.focus === 'project-title' && required.role === 'alert' && required.alerts === 4, required);
    await capture(page, 'state_create_400_required_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.create400', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });

    await page.fill('#project-title', 'Proyek Valid');
    await page.fill('#milestone-0-label', 'Termin Valid');
    await page.fill('#milestone-0-amount', 'abc');
    await page.fill('#milestone-0-ready', '2027-01-12');
    const cleared = await page.evaluate(() => ({ title: Boolean(document.querySelector('#project-title-error')), label: Boolean(document.querySelector('#milestone-0-label-error')), amount: Boolean(document.querySelector('#milestone-0-amount-error')), ready: Boolean(document.querySelector('#milestone-0-ready-error')), focus: document.activeElement?.id }));
    check('state.createErrorClearsOnType', !cleared.title && !cleared.label && !cleared.amount && !cleared.ready && cleared.focus === 'milestone-0-ready', cleared);
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForSelector('#milestone-0-amount-error');
    await page.waitForTimeout(300);
    const amount = await page.evaluate(() => ({
      errors: [...document.querySelectorAll('#project-create [role="alert"]')].map((el) => el.textContent?.trim()),
      title: document.querySelector('#project-title')?.value,
      label: document.querySelector('#milestone-0-label')?.value,
      amountValue: document.querySelector('#milestone-0-amount')?.value,
      ready: document.querySelector('#milestone-0-ready')?.value,
      focus: document.activeElement?.id,
    }));
    report.states.create400Amount = amount;
    check('state.create400Amount', JSON.stringify(amount.errors) === JSON.stringify(['Nominal harus berupa angka rupiah bulat lebih dari 0.']) && amount.title === 'Proyek Valid' && amount.label === 'Termin Valid' && amount.amountValue === 'abc' && amount.ready === '2027-01-12' && amount.focus === 'milestone-0-amount', amount);
    await capture(page, 'state_create_400_amount_1280x800');

    await page.fill('#milestone-0-amount', '12.5');
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForSelector('#milestone-0-amount-error');
    await page.waitForTimeout(300);
    const fraction = await page.evaluate(() => ({ error: document.querySelector('#milestone-0-amount-error')?.textContent?.trim(), value: document.querySelector('#milestone-0-amount')?.value }));
    check('state.create400AmountFraction', fraction.error === 'Nominal harus berupa angka rupiah bulat lebih dari 0.' && fraction.value === '12.5', fraction);

    await page.fill('#project-title', `Proyek ${'p'.repeat(114)}`);
    await page.fill('#milestone-0-label', `Termin ${'t'.repeat(114)}`);
    await page.fill('#milestone-0-amount', '500000');
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForFunction(() => document.querySelector('#project-title-error')?.textContent?.trim() === 'Judul maksimal 120 karakter.', null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const lengths = await page.evaluate(() => ({
      title: document.querySelector('#project-title-error')?.textContent?.trim(),
      label: document.querySelector('#milestone-0-label-error')?.textContent?.trim(),
      amount: document.querySelector('#milestone-0-amount-error')?.textContent?.trim() ?? null,
      titleValue: document.querySelector('#project-title')?.value.length,
      labelValue: document.querySelector('#milestone-0-label')?.value.length,
      focus: document.activeElement?.id,
    }));
    report.states.create400Lengths = lengths;
    check('state.create400Lengths', lengths.title === 'Judul maksimal 120 karakter.' && lengths.label === 'Termin maksimal 120 karakter.' && lengths.amount === null && lengths.titleValue === 121 && lengths.labelValue === 121 && lengths.focus === 'project-title', lengths);
    await capture(page, 'state_create_400_lengths_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('projects_filled');
    const log = instrument(page);
    await openForm(page);
    await page.fill('#project-title', 'Tanpa client');
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForSelector('#project-client-error');
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => ({
      error: document.querySelector('#project-client-error')?.textContent?.trim(),
      invalid: document.querySelector('#project-client')?.getAttribute('aria-invalid'),
      described: document.querySelector('#project-client')?.getAttribute('aria-describedby'),
      focus: document.activeElement?.id,
    }));
    report.states.create400Client = { ...state, posts: log.posts.length };
    check('state.create400Client', state.error === 'Client wajib dipilih.' && state.invalid === 'true' && state.described === 'project-client-error' && state.focus === 'project-client' && log.posts.length === 0, report.states.create400Client);
    await capture(page, 'state_create_400_client_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('projects_filled');
    await openForm(page);
    await choose(page, 'project-client', 'Studio Averil');
    await page.fill('#project-title', 'Proyek Progres');
    await page.fill('#milestone-0-label', 'Termin progres');
    await page.fill('#milestone-0-amount', '500000');
    await choose(page, 'milestone-0-trigger', 'Progres');
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForSelector('#milestone-0-condition-error');
    await page.waitForTimeout(300);
    const required = await page.evaluate(() => ({
      error: document.querySelector('#milestone-0-condition-error')?.textContent?.trim(),
      ready: Boolean(document.querySelector('#milestone-0-ready')),
      focus: document.activeElement?.id,
      invalid: document.querySelector('#milestone-0-condition')?.getAttribute('aria-invalid'),
      alerts: [...document.querySelectorAll('#project-create [role="alert"]')].map((el) => el.textContent?.trim()),
    }));
    report.states.create400ProgressRequired = required;
    check('state.create400ProgressRequired', required.error === 'Syarat progres wajib diisi.' && !required.ready && required.focus === 'milestone-0-condition' && required.invalid === 'true' && JSON.stringify(required.alerts) === JSON.stringify(['Syarat progres wajib diisi.']), required);
    await capture(page, 'state_create_400_progress_1280x800');

    const longCondition = 's'.repeat(501);
    await page.fill('#milestone-0-condition', longCondition);
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForFunction(() => document.querySelector('#milestone-0-condition-error')?.textContent?.trim() === 'Syarat progres maksimal 500 karakter.', null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const length = await page.evaluate(() => ({
      error: document.querySelector('#milestone-0-condition-error')?.textContent?.trim(),
      value: document.querySelector('#milestone-0-condition')?.value.length,
      focus: document.activeElement?.id,
    }));
    check('state.create400ProgressLength', length.error === 'Syarat progres maksimal 500 karakter.' && length.value === 501 && length.focus === 'milestone-0-condition', length);

    await choose(page, 'milestone-0-trigger', 'Tanggal');
    await page.waitForTimeout(150);
    const back = await page.evaluate(() => ({ conditionError: Boolean(document.querySelector('#milestone-0-condition-error')), ready: Boolean(document.querySelector('#milestone-0-ready')), condition: Boolean(document.querySelector('#milestone-0-condition')) }));
    check('state.triggerErrorCleared', !back.conditionError && back.ready && !back.condition, back);
    await context.close();
  }
  {
    const { context, page } = await authed('projects_create_date_invalid');
    await openForm(page);
    await fillValidProject(page, { title: 'Proyek Tanggal', label: 'Termin tanggal', amount: '500000', ready: '2027-01-10', due: '2027-01-15' });
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForSelector('#milestone-0-ready-error');
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      ready: document.querySelector('#milestone-0-ready-error')?.textContent?.trim(),
      due: document.querySelector('#milestone-0-due-error')?.textContent?.trim(),
      focus: document.activeElement?.id,
      readyValue: document.querySelector('#milestone-0-ready')?.value,
      dueValue: document.querySelector('#milestone-0-due')?.value,
      alerts: [...document.querySelectorAll('#project-create [role="alert"]')].map((el) => el.textContent?.trim()),
    }));
    report.states.create400DateInvalid = state;
    check('state.create400DateInvalid', state.ready === 'Tanggal siap tidak valid.' && state.due === 'Jatuh tempo invoice tidak valid.' && state.focus === 'milestone-0-ready' && state.readyValue === '2027-01-10' && state.dueValue === '2027-01-15' && state.alerts.length === 2, state);
    await capture(page, 'state_create_400_date_invalid_1280x800');
    await context.close();
  }

  /* ---------- Create failures: 429, 404, 403, ambiguous 500/network, 401 ---------- */
  {
    const { context, page } = await authed('projects_create_429');
    await openForm(page);
    await fillValidProject(page);
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForSelector('#project-create [role="alert"]');
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#project-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      title: document.querySelector('#project-title')?.value,
      label: document.querySelector('#milestone-0-label')?.value,
      amount: document.querySelector('#milestone-0-amount')?.value,
      disabled: document.querySelector('#project-create button[type="submit"]')?.disabled,
      text: document.querySelector('#project-create button[type="submit"]')?.textContent?.trim(),
    }));
    report.states.create429 = state;
    check('state.create429', state.alerts.includes('Terlalu banyak percobaan. Coba lagi nanti.') && state.title === 'Aplikasi kasir' && state.label === 'DP 50%' && state.amount === '1200000' && state.disabled === false && state.text === 'Simpan project', state);
    await capture(page, 'state_create_429_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('projects_create_404');
    const log = instrument(page);
    await openForm(page);
    await fillValidProject(page);
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForSelector('#project-create [role="alert"]');
    await page.waitForFunction(() => document.querySelector('#project-create button[type="submit"]')?.textContent?.trim() === 'Simpan project', null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#project-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      title: document.querySelector('#project-title')?.value,
      disabled: document.querySelector('#project-create button[type="submit"]')?.disabled,
      formOpen: Boolean(document.querySelector('#project-create')),
    }));
    report.states.create404 = { ...state, rsc: log.rsc.length };
    check('state.create404', state.alerts.includes('Client tidak ditemukan.') && state.title === 'Aplikasi kasir' && state.disabled === false && state.formOpen && log.rsc.length >= 1, report.states.create404);
    await capture(page, 'state_create_404_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('projects_create_403');
    const log = instrument(page);
    await openForm(page);
    await fillValidProject(page);
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForSelector('#project-create [role="alert"]');
    await page.waitForFunction(() => document.querySelector('#project-create button[type="submit"]')?.textContent?.trim() === 'Simpan project', null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#project-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      title: document.querySelector('#project-title')?.value,
      listStillVisible: Boolean(document.querySelector('#projects-list ul[role="list"]')),
    }));
    report.states.create403 = { ...state, rsc: log.rsc.length };
    check('state.create403', state.alerts.includes('Anda tidak memiliki akses ke client ini.') && state.title === 'Aplikasi kasir' && state.listStillVisible && log.rsc.length >= 1, report.states.create403);
    await capture(page, 'state_create_403_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('projects_create_500');
    const log = instrument(page);
    await openForm(page);
    await fillValidProject(page);
    await adjustFixture({ readsDelayMs: 700 });
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForSelector('#project-create [role="alert"]');
    await page.waitForTimeout(150);
    const during = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#project-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      button: document.querySelector('#project-create button[type="submit"]')?.textContent?.trim(),
      disabled: document.querySelector('#project-create button[type="submit"]')?.disabled,
      spinner: (() => { const svg = document.querySelector('#project-create button[type="submit"] svg'); return svg ? getComputedStyle(svg).animationName : null; })(),
      title: document.querySelector('#project-title')?.value,
      label: document.querySelector('#milestone-0-label')?.value,
      formOpen: Boolean(document.querySelector('#project-create')),
    }));
    report.states.create500During = { ...during, rsc: log.rsc.length };
    check('state.create500During', during.alerts.includes('Project belum bisa dipastikan tersimpan. Periksa daftar sebelum mencoba lagi.') && during.button === 'Memuat daftar…' && during.disabled === true && during.spinner === 'spin' && during.title === 'Aplikasi kasir' && during.label === 'DP 50%' && during.formOpen, during);
    await capture(page, 'state_create_ambiguous_1280x800');
    await page.waitForFunction(() => document.querySelector('#project-create button[type="submit"]')?.textContent?.trim() === 'Simpan project', null, { timeout: 10000 });
    await page.waitForTimeout(250);
    const after = await page.evaluate(() => ({
      button: document.querySelector('#project-create button[type="submit"]')?.textContent?.trim(),
      disabled: document.querySelector('#project-create button[type="submit"]')?.disabled,
      rows: document.querySelectorAll('#projects-list ul[role="list"] > li').length,
      count: document.querySelector('#projects-list h2 [data-tone]')?.textContent?.trim(),
    }));
    report.states.create500After = { ...after, rsc: log.rsc.length };
    check('state.create500Reread', after.disabled === false && after.button === 'Simpan project' && log.rsc.length >= 1 && after.rows === 20 && after.count === '23', report.states.create500After);
    await adjustFixture({ readsDelayMs: 0 });
    await context.close();
  }
  {
    const { context, page } = await authed('projects_create_network');
    const log = instrument(page);
    await openForm(page);
    await fillValidProject(page);
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForSelector('#project-create [role="alert"]');
    await page.waitForTimeout(200);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#project-create [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      title: document.querySelector('#project-title')?.value,
    }));
    report.states.createNetwork = state;
    check('state.createNetwork', state.alerts.includes('Project belum bisa dipastikan tersimpan. Periksa daftar sebelum mencoba lagi.') && state.title === 'Aplikasi kasir', state);
    await page.waitForFunction(() => document.querySelector('#project-create button[type="submit"]')?.textContent?.trim() === 'Simpan project', null, { timeout: 10000 });
    await page.waitForTimeout(250);
    check('state.createNetworkReread', log.rsc.length >= 1 && (await page.evaluate(() => document.querySelector('#project-create button[type="submit"]')?.disabled)) === false, { rsc: log.rsc.length });
    await context.close();
  }
  {
    const { context, page } = await authed('projects_create_401', { target: `${PATHNAME}?clientId=${PC1}`, wait: '#projects-list ul[role="list"]' });
    await openForm(page);
    await fillValidProject(page);
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForSelector('#login-email', { timeout: 15000 });
    await page.waitForTimeout(400);
    const login = await page.evaluate(() => ({
      url: location.pathname + location.search,
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 180),
      email: document.querySelector('#login-email')?.value,
    }));
    report.states.create401 = login;
    check('state.create401', login.url === `/login?returnTo=%2Fprojects%3FclientId%3D${PC1}&expired=1` && login.text?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.') && login.email === '', login);
    await capture(page, 'state_create_401_login_1280x800');
    await context.close();
  }

  /* ---------- Read errors, retry, 403, 401 ---------- */
  for (const [scenario, name, description] of [
    ['projects_read_error', 'readError', 'Muat ulang daftar project.'],
    ['projects_read_network', 'readNetwork', 'Muat ulang daftar project.'],
    ['projects_read_429', 'read429', 'Terlalu banyak percobaan. Coba lagi nanti.'],
  ]) {
    const { context, page } = await authed(scenario);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#projects-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      rows: document.querySelectorAll('#projects-list ul[role="list"] > li').length,
      header: document.querySelector('main .page-enter > header button')?.textContent?.trim(),
      headerDisabled: document.querySelector('main .page-enter > header button')?.disabled,
      retry: [...document.querySelectorAll('#projects-list button')].some((b) => b.textContent?.trim() === 'Coba lagi'),
      filter: Boolean(document.querySelector('section[aria-label="Filter daftar project"]')),
      h1: document.querySelector('h1')?.textContent?.trim(),
    }));
    report.states[name] = state;
    check(`state.${name}`, state.alerts.some((a) => a?.includes('Daftar project belum bisa dimuat') && a?.includes(description)) && state.rows === 0 && state.header === 'Tambah project' && state.headerDisabled === false && state.retry && state.filter && state.h1 === 'Projects', state);
    if (name === 'readError') {
      await capture(page, 'state_read_error_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.readError', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
      await setFixture('projects_filled');
      await page.getByRole('button', { name: 'Coba lagi' }).click();
      await page.waitForFunction(() => document.querySelectorAll('#projects-list ul[role="list"] > li').length === 20, null, { timeout: 15000 });
      await page.waitForTimeout(300);
      check('state.readRetry', (await page.locator('#projects-list').innerText()).includes('Website company profile'), 'retry recovered');
    }
    if (name === 'read429') await capture(page, 'state_read_429_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('projects_clients_error');
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#projects-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      rows: document.querySelectorAll('#projects-list ul[role="list"] > li').length,
      headerDisabled: document.querySelector('main .page-enter > header button')?.disabled,
      retry: [...document.querySelectorAll('#projects-list button')].some((b) => b.textContent?.trim() === 'Coba lagi'),
      filterOptions: document.querySelector('#project-filter-client')?.innerText.replace(/\s+/g, ' ').trim(),
    }));
    report.states.clientsError = state;
    check('state.clientsError', state.alerts.some((a) => a?.includes('Daftar project belum bisa dimuat') && a?.includes('Muat ulang daftar project.')) && state.rows === 0 && state.headerDisabled === true && state.retry && state.filterOptions?.includes('Semua client'), state);
    await capture(page, 'state_clients_error_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('projects_forbidden', { wait: 'main h1' });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      text: document.querySelector('main')?.textContent?.replace(/\s+/g, ' ').trim(),
      back: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Kembali ke dashboard')?.getAttribute('href'),
      list: Boolean(document.querySelector('#projects-list')),
      filter: Boolean(document.querySelector('section[aria-label="Filter daftar project"]')),
      addButtons: [...document.querySelectorAll('main button')].filter((b) => b.textContent?.trim() === 'Tambah project').length,
      rows: document.querySelectorAll('#projects-list ul li').length,
    }));
    report.states.forbidden = state;
    check('state.forbidden', state.h1 === 'Anda tidak memiliki akses ke data ini' && state.text?.includes('Akunmu tidak punya izin untuk membuka data ini.') && state.back === '/' && !state.list && !state.filter && state.addButtons === 0 && state.rows === 0, state);
    await capture(page, 'state_forbidden_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.forbidden', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Anda tidak memiliki akses ke data ini' && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    await context.close();
  }
  {
    const { context, page } = await authed('projects_filled');
    await setFixture('clients_read_401');
    await page.goto(`${APP}${PATHNAME}?limit=10`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForSelector('#login-email', { timeout: 15000 });
    await page.waitForTimeout(500);
    const state = await page.evaluate(() => ({
      url: location.pathname + location.search,
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 200),
    }));
    report.states.read401 = state;
    check('state.read401', state.url === '/login?returnTo=%2Fprojects%3Flimit%3D10&expired=1' && state.text?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.'), state);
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
    check('state.unauthenticatedRedirect', state.url === '/login?returnTo=%2Fprojects' && state.email, state);
    await context.close();
  }

  /* ---------- Empty / no clients ---------- */
  {
    const { context, page } = await authed('projects_empty');
    const empty = await page.evaluate(() => ({
      text: document.querySelector('#projects-list')?.innerText.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#projects-list h2 [data-tone]')?.textContent?.trim(),
      cta: [...document.querySelectorAll('#projects-list button')].map((b) => ({ text: b.textContent?.trim(), variant: b.getAttribute('data-variant') })),
      primary: [...document.querySelectorAll('main button')].filter((b) => getComputedStyle(b).backgroundColor === 'rgb(79, 70, 229)').length,
    }));
    report.states.empty = empty;
    check('state.empty', empty.text?.includes('Belum ada project') && empty.text?.includes('Buat project pertama untuk mulai menyusun termin penagihan.') && empty.count === '0' && empty.cta.length === 1 && empty.cta[0].text === 'Tambah project' && empty.cta[0].variant === 'soft' && empty.primary === 1, empty);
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
    await page.locator('#projects-list').getByRole('button', { name: 'Tambah project' }).click();
    await page.mouse.move(0, 0);
    await page.waitForSelector('#project-create');
    await page.waitForTimeout(250);
    const opened = await page.evaluate(() => ({
      focus: document.activeElement?.id,
      emptyCta: [...document.querySelectorAll('#projects-list button')].filter((b) => b.textContent?.trim() === 'Tambah project').length,
      formBeforeFilter: document.querySelector('#project-create').getBoundingClientRect().bottom <= document.querySelector('section[aria-label="Filter daftar project"]').getBoundingClientRect().top + 1,
    }));
    report.states.emptyFormOpen = opened;
    check('state.emptyFormOpen', opened.focus === 'project-client' && opened.emptyCta === 0 && opened.formBeforeFilter, opened);
    await capture(page, 'state_empty_form_1280x800');
    await fillValidProject(page, { title: 'Proyek Pertama', label: 'DP', amount: '750000', ready: '2027-01-12' });
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForURL((url) => url.pathname === DETAIL_PATH, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    check('state.emptyCreateNavigates', (await page.locator('main h1').textContent())?.trim() === 'Proyek Pertama' && (await page.evaluate(() => location.pathname)) === DETAIL_PATH, 'created from empty state');
    await context.close();
  }
  {
    const { context, page } = await authed('projects_no_clients');
    const empty = await page.evaluate(() => ({
      text: document.querySelector('#projects-list')?.innerText.replace(/\s+/g, ' ').trim(),
      options: null,
    }));
    await page.locator('#project-filter-client').click();
    await page.waitForTimeout(200);
    const options = await page.evaluate(() => [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent?.trim()));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    report.states.noClients = { ...empty, options };
    check('state.noClients.list', empty.text?.includes('Belum ada project') && empty.text?.includes('Tambah project') && JSON.stringify(options) === JSON.stringify(['Semua client']), { text: empty.text?.slice(0, 140), options });
    await page.locator('#projects-list').getByRole('button', { name: 'Tambah project' }).click();
    await page.mouse.move(0, 0);
    await page.waitForSelector('#project-create');
    await page.waitForTimeout(250);
    const form = await page.evaluate(() => ({
      select: Boolean(document.querySelector('#project-client')),
      notice: [...document.querySelectorAll('#project-create span')].find((s) => s.textContent?.trim() === 'Belum ada client')?.textContent?.trim(),
      link: [...document.querySelectorAll('#project-create a')].find((a) => a.textContent?.trim() === 'Tambah client')?.getAttribute('href'),
      linkHeight: Math.round([...document.querySelectorAll('#project-create a')].find((a) => a.textContent?.trim() === 'Tambah client')?.getBoundingClientRect().height ?? 0),
      submitDisabled: document.querySelector('#project-create button[type="submit"]')?.disabled,
      titleField: Boolean(document.querySelector('#project-title')),
      focus: document.activeElement?.id,
    }));
    report.states.noClientsForm = form;
    check('state.noClients.form', !form.select && form.notice === 'Belum ada client' && form.link === '/clients' && form.linkHeight >= 44 && form.submitDisabled === true && form.titleField && form.focus === 'project-title', form);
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
    await page.locator('#project-create').getByRole('link', { name: 'Tambah client' }).click();
    await page.waitForURL((url) => url.pathname === '/clients', { timeout: 15000 });
    await page.waitForSelector('#clients-list', { timeout: 15000 });
    check('state.noClients.linkToClients', (await page.locator('main h1').textContent())?.trim() === 'Clients', 'navigated to PG-WS-2');
    await context.close();
  }

  /* ---------- Filter, pagination, invalid filter ---------- */
  {
    const { context, page } = await authed('projects_filled');
    await choose(page, 'project-filter-client', 'Kopi Senja');
    await page.locator('section[aria-label="Filter daftar project"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('clientId') === PC2, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#projects-list ul[role="list"] > li').length === 8, null, { timeout: 10000 });
    await page.waitForTimeout(350);
    const filtered = await page.evaluate(() => ({
      url: location.pathname + location.search,
      titles: [...document.querySelectorAll('#projects-list ul[role="list"] > li a')].map((a) => a.textContent?.trim()),
      count: document.querySelector('#projects-list h2 [data-tone]')?.textContent?.trim(),
      filterValue: document.querySelector('#project-filter-client')?.innerText.replace(/\s+/g, ' ').trim(),
      resets: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus filter').map((el) => ({ tag: el.tagName, href: el.getAttribute('href') })),
      pagination: Boolean(document.querySelector('nav[aria-label="Halaman daftar project"]')),
    }));
    report.interactions.filter = filtered;
    check('filter.apply', filtered.url === `/projects?clientId=${PC2}` && JSON.stringify(filtered.titles) === JSON.stringify(C2_TITLES) && filtered.count === '8' && filtered.filterValue?.includes('Kopi Senja') && filtered.resets.length === 1 && filtered.resets[0].href === '/projects' && !filtered.pagination, filtered);
    await capture(page, 'state_filtered_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.filtered', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1 && g.rows === 8, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
    await page.locator('section[aria-label="Filter daftar project"]').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#projects-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const cleared = await page.evaluate(() => ({ rows: document.querySelectorAll('#projects-list ul[role="list"] > li').length, count: document.querySelector('#projects-list h2 [data-tone]')?.textContent?.trim(), filterValue: document.querySelector('#project-filter-client')?.innerText.replace(/\s+/g, ' ').trim() }));
    check('filter.clear', cleared.rows === 20 && cleared.count === '23' && cleared.filterValue?.includes('Semua client'), cleared);
    await context.close();
  }
  {
    const { context, page } = await authed('projects_filled', { target: `${PATHNAME}?page=2` });
    const page2 = await page.evaluate(() => ({
      titles: [...document.querySelectorAll('#projects-list ul[role="list"] > li a')].map((a) => a.textContent?.trim()),
      info: document.querySelector('nav[aria-label="Halaman daftar project"] p')?.textContent?.trim(),
      current: document.querySelector('nav[aria-label="Halaman daftar project"] [aria-current="page"]')?.textContent?.trim(),
      prev: document.querySelector('nav[aria-label="Halaman daftar project"] a[aria-label="Halaman sebelumnya"]')?.getAttribute('href'),
    }));
    report.interactions.page2 = page2;
    check('pagination.page2', JSON.stringify(page2.titles) === JSON.stringify(['Microsite event', 'Eksplorasi warna kemasan', 'Optimasi halaman produk']) && page2.info === 'Halaman 2 dari 2' && page2.current === '2' && page2.prev === '/projects?page=1', page2);
    await capture(page, 'state_page2_1280x800');
    await choose(page, 'project-filter-client', 'Kopi Senja');
    await page.locator('section[aria-label="Filter daftar project"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('clientId') === PC2, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#projects-list ul[role="list"] > li').length === 8, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const afterFilter = await page.evaluate(() => ({ url: location.pathname + location.search, rows: document.querySelectorAll('#projects-list ul[role="list"] > li').length }));
    report.interactions.filterResetsPage = afterFilter;
    check('filter.resetsPage', afterFilter.url === `/projects?clientId=${PC2}` && !afterFilter.url.includes('page=') && afterFilter.rows === 8, afterFilter);
    await context.close();
  }
  {
    const { context, page } = await authed('projects_filled');
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#projects-list ul[role="list"] > li').length === 3, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const p2 = await page.evaluate(() => ({ url: location.pathname + location.search, info: document.querySelector('nav[aria-label="Halaman daftar project"] p')?.textContent?.trim(), current: document.querySelector('nav[aria-label="Halaman daftar project"] [aria-current="page"]')?.textContent?.trim() }));
    check('pagination.nextLink', p2.url === '/projects?page=2' && p2.info === 'Halaman 2 dari 2' && p2.current === '2', p2);
    await page.goBack();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#projects-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    check('pagination.backRestores', true, 'back to page 1');
    await context.close();
  }
  {
    const { context, page } = await authed('projects_filled', { target: `${PATHNAME}?limit=10` });
    const first = await page.evaluate(() => ({
      rows: document.querySelectorAll('#projects-list ul[role="list"] > li').length,
      info: document.querySelector('nav[aria-label="Halaman daftar project"] p')?.textContent?.trim(),
      next: document.querySelector('nav[aria-label="Halaman daftar project"] a[aria-label="Halaman berikutnya"]')?.getAttribute('href'),
    }));
    check('pagination.limit', first.rows === 10 && first.info === 'Halaman 1 dari 3' && first.next === '/projects?limit=10&page=2', first);
    await page.getByRole('link', { name: 'Halaman berikutnya' }).click();
    await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
    await page.waitForTimeout(450);
    const p2 = await page.evaluate(() => ({ url: location.pathname + location.search, rows: document.querySelectorAll('#projects-list ul[role="list"] > li').length, info: document.querySelector('nav[aria-label="Halaman daftar project"] p')?.textContent?.trim() }));
    check('pagination.limitPage2', p2.url === '/projects?limit=10&page=2' && p2.rows === 10 && p2.info === 'Halaman 2 dari 3', p2);
    await choose(page, 'project-filter-client', 'Kopi Senja');
    await page.locator('section[aria-label="Filter daftar project"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('clientId') === PC2, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#projects-list ul[role="list"] > li').length === 8, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const withLimit = await page.evaluate(() => ({ url: location.pathname + location.search, rows: document.querySelectorAll('#projects-list ul[role="list"] > li').length, count: document.querySelector('#projects-list h2 [data-tone]')?.textContent?.trim() }));
    report.interactions.limitFilter = withLimit;
    check('filter.keepsLimitResetsPage', withLimit.url === `/projects?limit=10&clientId=${PC2}` && withLimit.rows === 8 && withLimit.count === '8', withLimit);
    await context.close();
  }
  {
    const { context, page } = await authed('projects_filled');
    await choose(page, 'project-filter-client', 'Rumah Anyam');
    await page.locator('section[aria-label="Filter daftar project"]').getByRole('button', { name: 'Terapkan' }).click();
    await page.waitForURL((url) => url.searchParams.get('clientId') === PC4, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelector('#projects-list')?.innerText.includes('Belum ada project untuk client ini'), null, { timeout: 10000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      url: location.pathname + location.search,
      text: document.querySelector('#projects-list')?.innerText.replace(/\s+/g, ' ').trim(),
      count: document.querySelector('#projects-list h2 [data-tone]')?.textContent?.trim(),
      resets: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus filter').map((el) => ({ tag: el.tagName, href: el.getAttribute('href') })),
      filterValue: document.querySelector('#project-filter-client')?.innerText.replace(/\s+/g, ' ').trim(),
    }));
    report.states.filteredEmpty = state;
    check('state.filteredEmpty', state.url === `/projects?clientId=${PC4}` && state.text?.includes('Belum ada project untuk client ini') && state.text?.includes('Tidak ada project yang tercatat untuk client ini.') && state.count === '0' && state.resets.length === 1 && state.resets[0].href === '/projects' && state.filterValue?.includes('Rumah Anyam'), state);
    await capture(page, 'state_filtered_empty_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.filteredEmpty', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_filtered_empty_360x640');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);
    await page.locator('#projects-list').getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
    await page.waitForFunction(() => document.querySelectorAll('#projects-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
    check('state.filteredEmptyReset', true, 'reset to full list');
    await context.close();
  }
  {
    const { context, page } = await authed('projects_filled', { target: `${PATHNAME}?clientId=${UNKNOWN}` });
    const state = await page.evaluate(() => ({
      text: document.querySelector('#projects-list')?.innerText.replace(/\s+/g, ' ').trim(),
      body: document.querySelector('main')?.innerText,
      filterValue: document.querySelector('#project-filter-client')?.innerText.replace(/\s+/g, ' ').trim(),
      resets: [...document.querySelectorAll('main a, main button')].filter((el) => el.textContent?.trim() === 'Hapus filter').map((el) => el.getAttribute('href')),
    }));
    report.states.unownedFilter = { text: state.text?.slice(0, 160), filterValue: state.filterValue, resets: state.resets, leaksId: state.body?.includes(UNKNOWN) };
    check('state.unownedFilter', state.text?.includes('Belum ada project untuk client ini') && state.filterValue?.includes('Semua client') && !state.body?.includes(UNKNOWN) && state.resets.length === 1 && state.resets[0] === '/projects', report.states.unownedFilter);
    await capture(page, 'state_unowned_filter_1280x800');
    await context.close();
  }
  for (const [name, target] of [
    ['clientId', `${PATHNAME}?clientId=not-a-uuid`],
    ['page0', `${PATHNAME}?page=0`],
    ['limit500', `${PATHNAME}?limit=500`],
  ]) {
    const { context, page } = await authed('projects_filled', { target });
    const state = await page.evaluate(() => ({
      text: document.querySelector('#projects-list')?.innerText.replace(/\s+/g, ' ').trim(),
      link: [...document.querySelectorAll('#projects-list a')].find((a) => a.textContent?.trim() === 'Hapus filter')?.getAttribute('href'),
      rows: document.querySelectorAll('#projects-list ul[role="list"] > li').length,
      alerts: [...document.querySelectorAll('#projects-list [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      filter: Boolean(document.querySelector('section[aria-label="Filter daftar project"]')),
    }));
    report.states[`invalid_${name}`] = state;
    check(`state.invalidFilter.${name}`, state.alerts.some((a) => a?.includes('Filter tidak valid. Hapus filter untuk melanjutkan.')) && state.link === '/projects' && state.rows === 0 && !state.filter, state);
    if (name === 'clientId') {
      await capture(page, 'state_invalid_filter_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.invalidFilter', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
      await page.getByRole('link', { name: 'Hapus filter' }).click();
      await page.waitForURL((url) => url.pathname === PATHNAME && url.search === '', { timeout: 10000 });
      await page.waitForFunction(() => document.querySelectorAll('#projects-list ul[role="list"] > li').length === 20, null, { timeout: 10000 });
      check('state.invalidFilterReset', (await page.locator('#projects-list').innerText()).includes('Website company profile'), 'reset to full list');
    }
    await context.close();
  }
  {
    const { context, page } = await authed('projects_many_clients');
    const rows = await rowTexts(page);
    await page.locator('#project-filter-client').click();
    await page.waitForTimeout(250);
    const options = await page.evaluate(() => [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent?.trim()));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    report.states.manyClients = { rows, optionCount: options.length, has105: options.includes('Client 105'), has005: options.includes('Client 005'), hasSemua: options.includes('Semua client') };
    check('state.manyClientsLookup', rows.length === 2 && rows[0].startsWith('Audit konten Client 105 Dibuat 29 Des 2026') && rows[1].startsWith('Peta situs lama Rumah Anyam Dibuat 21 Des 2026') && options.length === 106 && options.includes('Client 105') && options.includes('Client 005') && options.includes('Semua client'), report.states.manyClients);
    await capture(page, 'state_many_clients_1280x800');
    await context.close();
  }

  /* ---------- Loading ---------- */
  {
    await setFixture('projects_filled', { readsDelayMs: 1500 });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('projects_filled', { readsDelayMs: 1500 });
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
          filter: Boolean(document.querySelector('section[aria-label="Filter daftar project"]')),
          h1: document.querySelector('h1')?.textContent?.trim(),
        };
      });
      await capture(page, 'state_loading_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.loading', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Projects' && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    } catch {
      loadingSeen = false;
    }
    report.states.loading = { loadingSeen, ...info };
    check('state.loading', loadingSeen && info.skeletons > 0 && info.statuses.includes('Sedang memuat daftar project.') && info.toggle === 'Tambah project' && info.toggleDisabled === true && info.filter === false && info.h1 === 'Projects', report.states.loading);
    await page.waitForSelector('#projects-list ul[role="list"] > li', { timeout: 20000 });
    await setFixture('projects_filled');
    await context.close();
  }

  /* ---------- Keyboard ---------- */
  {
    const { context, page } = await authed('projects_filled');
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
    await page.waitForSelector('#project-create');
    await page.waitForTimeout(250);
    const opened = await page.evaluate(() => ({ focus: document.activeElement?.id, tag: document.activeElement?.tagName }));
    check('keyboard.openForm', toggleStyle.h === 44 && toggleStyle.outlineStyle === 'solid' && toggleStyle.outlineWidth === '2px' && toggleStyle.expanded === 'false' && opened.focus === 'project-client' && opened.tag === 'BUTTON', { toggleStyle, opened });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    const listboxOpen = await page.evaluate(() => ({
      open: Boolean(document.querySelector('[role="listbox"]')),
      highlighted: document.querySelector('[role="option"][data-highlighted]')?.textContent?.trim(),
    }));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    const selected = await page.evaluate(() => ({ text: document.querySelector('#project-client')?.innerText.replace(/\s+/g, ' ').trim(), focus: document.activeElement?.id }));
    check('keyboard.selectClient', listboxOpen.open && Boolean(listboxOpen.highlighted) && selected.text === listboxOpen.highlighted && selected.focus === 'project-client', { listboxOpen, selected });
    await page.keyboard.press('Tab');
    const titleFocus = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { id: el?.id, h: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    check('keyboard.tabToTitle', titleFocus.id === 'project-title' && titleFocus.h === 44 && titleFocus.outlineStyle === 'solid' && titleFocus.outlineWidth === '2px', titleFocus);
    await page.keyboard.type('Proyek Keyboard');
    await page.keyboard.press('Tab');
    await page.keyboard.type('DP');
    await page.keyboard.press('Tab');
    await page.keyboard.type('500000');
    await page.keyboard.press('Tab');
    const triggerFocus = await page.evaluate(() => document.activeElement?.id);
    await page.keyboard.press('Tab');
    const readyFocus = await page.evaluate(() => document.activeElement?.id);
    check('keyboard.tabMilestoneFields', triggerFocus === 'milestone-0-trigger' && readyFocus === 'milestone-0-ready', { triggerFocus, readyFocus });
    // Native date inputs keep focus on the input while Tab steps through day/month/year segments.
    const tabPast = async (fromId) => {
      for (let presses = 1; presses <= 6; presses += 1) {
        await page.keyboard.press('Tab');
        const info = await page.evaluate(() => ({ id: document.activeElement?.id ?? '', text: document.activeElement?.textContent?.trim() ?? '' }));
        if (info.id !== fromId) return { presses, ...info };
      }
      return { presses: 6, id: fromId, text: '' };
    };
    const fromReady = await tabPast('milestone-0-ready');
    const fromDue = await tabPast('milestone-0-due');
    await page.keyboard.press('Tab');
    const cancelFocus = await page.evaluate(() => document.activeElement?.textContent?.trim());
    await page.keyboard.press('Tab');
    const submitFocus = await page.evaluate(() => ({ text: document.activeElement?.textContent?.trim(), type: document.activeElement?.getAttribute('type') }));
    check('keyboard.tabOrder', fromReady.id === 'milestone-0-due' && fromReady.presses <= 4 && fromDue.text === 'Tambah termin' && fromDue.presses <= 4 && cancelFocus === 'Batal' && submitFocus.text === 'Simpan project' && submitFocus.type === 'submit', { fromReady, fromDue, cancelFocus, submitFocus });
    await page.fill('#milestone-0-ready', '2027-01-12');
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).focus();
    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.pathname === DETAIL_PATH, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    check('keyboard.createByEnter', (await page.locator('main h1').textContent())?.trim() === 'Proyek Keyboard', await page.locator('main h1').textContent());
    await context.close();
  }

  /* ---------- Reduced motion ---------- */
  {
    await setFixture('projects_filled');
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('projects_filled', { projectsDelayMs: 800 });
    await page.goto(`${APP}${PATHNAME}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#projects-list ul[role="list"] > li', { timeout: 20000 });
    const base = await page.evaluate(() => ({ pageAnimation: getComputedStyle(document.querySelector('.page-enter')).animationName }));
    await openForm(page);
    await fillValidProject(page, { title: 'Proyek Gerak', label: 'DP', amount: '100000', ready: '2027-01-12' });
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForTimeout(200);
    const rm = await page.evaluate(() => {
      const btn = document.querySelector('#project-create button[type="submit"]');
      const svg = btn?.querySelector('svg');
      const s = svg ? getComputedStyle(svg) : null;
      return { text: btn?.textContent?.trim(), animation: s?.animationName, duration: s?.animationDuration, iteration: s?.animationIterationCount };
    });
    report.reducedMotion = { ...base, spinner: rm };
    check('reducedMotion.pageEnter', base.pageAnimation === 'none', base);
    check('reducedMotion.spinner', rm.text === 'Menyimpan project…' && rm.animation === 'spin' && rm.duration === '0.7s' && rm.iteration === 'infinite', rm);
    await page.waitForURL((url) => url.pathname === DETAIL_PATH, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    check('reducedMotion.createCompletes', (await page.locator('main h1').textContent())?.trim() === 'Proyek Gerak', 'created under reduced motion');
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
console.log(`\nPG-WS-3 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
