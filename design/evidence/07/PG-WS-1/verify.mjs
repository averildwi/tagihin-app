/* PG-WS-1 Dashboard 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-WS-1/verify.mjs
 * Requires the synthetic fixture (fixture.mjs on :3998) and the app build (next start on :3002).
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

const report = {
  pg: 'PG-WS-1',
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
    body: JSON.stringify({ name, delayMs: 0, readsDelayMs: 0, agentDelayMs: 0, ...extra }),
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

async function login(context) {
  const page = await context.newPage();
  watch(page, report.consoleErrors);
  await page.goto(`${APP}/login`, { waitUntil: 'networkidle' });
  await page.fill('#login-email', 'demo@tagihin.test');
  await page.fill('#login-password', 'rahasia123');
  await Promise.all([
    page.waitForURL((url) => url.pathname === '/', { timeout: 20000 }),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForSelector('main h1', { timeout: 20000 });
  return page;
}

async function goto(page, path = '/') {
  await page.goto(`${APP}${path}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('main h1', { timeout: 20000 });
  await page.waitForTimeout(150);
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
  const interactive = [...document.querySelectorAll('a[href], button, input, select, textarea, [role="button"], [role="tab"]')]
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
    return { r: 246, g: 246, b: 243, a: 1 };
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
    return { top: round(r.top), bottom: round(r.bottom), height: round(r.height), width: round(r.width) };
  };

  return {
    viewport: { w: window.innerWidth, h: window.innerHeight },
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    h1: document.querySelectorAll('h1').length,
    filledPrimary,
    smallTargets,
    minFont,
    tinyTexts,
    contrastMin: Math.min(...contrast.map((c) => c.ratio)),
    contrastFailures,
    nestedCards: nested,
    folds: {
      h1: rect('main h1'),
      moneyPanel: rect('section[aria-labelledby="summary-title"] > div.shadow-panel'),
      firstQueueRow: rect('main ol > li'),
      previewCard: rect('#pending-proposals'),
    },
    rows: document.querySelectorAll('main ol > li').length,
    previewRows: document.querySelectorAll('#pending-proposals li').length,
  };
};

const browser = await chromium.launch();

try {
  /* ---------- Default: captures + geometry at four viewports ---------- */
  await setFixture('default');
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await login(desktop);

  for (const [name, width, height] of [
    ['1280x800', 1280, 800],
    ['1024x768', 1024, 768],
    ['768x1024', 768, 1024],
    ['360x640', 360, 640],
  ]) {
    await page.setViewportSize({ width, height });
    await goto(page, '/');
    await capture(page, `dashboard_default_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.nestedCards`, g.nestedCards === 0, g.nestedCards);
    check(`geometry.${name}.onePrimary`, g.filledPrimary === 1, g.filledPrimary);
    check(`geometry.${name}.oneH1`, g.h1 === 1, g.h1);
    check(`geometry.${name}.rows`, g.rows === 5 && g.previewRows === 3, { rows: g.rows, preview: g.previewRows });
  }
  const fold360 = report.metrics['360x640'].folds;
  check('fold.360.summary', fold360.moneyPanel && fold360.moneyPanel.bottom <= 640, fold360.moneyPanel);
  const shell1024 = await (async () => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await goto(page, '/');
    return page.evaluate(() => {
      const aside = document.querySelector('aside[aria-label="Sidebar workspace"]');
      const trigger = document.querySelector('[data-sidebar="trigger"]');
      const header = document.querySelector('header#workspace-header');
      const r = aside?.getBoundingClientRect();
      const tr = trigger?.getBoundingClientRect();
      const hr = header?.getBoundingClientRect();
      const crumb = document.querySelector('#workspace-breadcrumb');
      return {
        aside: Boolean(aside) && getComputedStyle(aside).visibility === 'visible' && Math.round(r.width) === 256 && Math.round(r.height) === 768 && Math.round(r.x) === 0,
        trigger: Boolean(trigger) && trigger.getAttribute('aria-label') === 'Ciutkan sidebar' && Math.round(tr.width) === 44 && Math.round(tr.height) === 44,
        header: Boolean(header) && Math.round(hr.height) === 56 && Math.round(hr.top) === 0 && getComputedStyle(header).position === 'sticky',
        crumb: crumb?.textContent?.replace(/\s+/g, ' ').trim(),
        oldMenu: [...document.querySelectorAll('button')].some((b) => b.textContent?.trim() === 'Menu'),
      };
    });
  })();
  report.shell = { desktop1024: shell1024 };
  check('shell.1024.sidebar', shell1024.aside && shell1024.trigger && shell1024.header && shell1024.crumb === 'WorkspaceDashboard' && !shell1024.oldMenu, shell1024);

  const crumbDetail = await (async () => {
    await setFixture('proposal_filled');
    await page.setViewportSize({ width: 1280, height: 800 });
    await goto(page, '/proposals/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
    const detail = await page.evaluate(() => ({
      items: [...document.querySelectorAll('#workspace-breadcrumb li')].map((li) => li.textContent?.replace(/\s+/g, ' ').trim()).filter(Boolean),
      links: [...document.querySelectorAll('#workspace-breadcrumb a')].map((a) => ({ text: a.textContent?.trim(), href: a.getAttribute('href') })),
      current: document.querySelector('#workspace-breadcrumb [aria-current="page"]')?.textContent?.trim(),
      chip: [...document.querySelectorAll('header#workspace-header span')].map((s) => s.textContent?.trim()).find((t) => t === 'Studio Averil') ?? null,
    }));
    await setFixture('default');
    await goto(page, '/');
    return detail;
  })();
  report.shell.breadcrumbDetail = crumbDetail;
  check('shell.breadcrumb.detail', JSON.stringify(crumbDetail.items) === JSON.stringify(['Workspace', 'Proposal', 'Tinjau proposal']) && JSON.stringify(crumbDetail.links) === JSON.stringify([{ text: 'Workspace', href: '/' }, { text: 'Proposal', href: '/proposals' }]) && crumbDetail.current === 'Tinjau proposal' && crumbDetail.chip === 'Studio Averil', crumbDetail);

  const sticky = await (async () => {
    await page.setViewportSize({ width: 360, height: 640 });
    await goto(page, '/');
    await page.evaluate(() => window.scrollTo(0, 420));
    await page.waitForTimeout(180);
    const info = await page.evaluate(() => {
      const header = document.querySelector('header#workspace-header');
      const r = header.getBoundingClientRect();
      const crumb = document.querySelector('#workspace-breadcrumb')?.getBoundingClientRect();
      return {
        scrollY: Math.round(window.scrollY),
        top: Math.round(r.top),
        height: Math.round(r.height),
        position: getComputedStyle(header).position,
        crumbVisible: Boolean(crumb && crumb.top >= 0 && crumb.bottom <= window.innerHeight),
        crumbLinksVisible: [...document.querySelectorAll('#workspace-breadcrumb a')].filter((a) => a.getClientRects().length > 0).length,
        current: document.querySelector('#workspace-breadcrumb [aria-current="page"]')?.textContent?.trim(),
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    await capture(page, 'state_header_sticky_scrolled_360x640', { fullPage: false });
    return info;
  })();
  report.shell.sticky = sticky;
  check('shell.sticky', sticky.scrollY > 100 && sticky.top === 0 && sticky.height === 56 && sticky.position === 'sticky' && sticky.crumbVisible && sticky.crumbLinksVisible === 0 && sticky.current === 'Dashboard' && sticky.overflowX <= 0, sticky);

  const tablet = await (async () => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await goto(page, '/');
    await page.waitForTimeout(150);
    return page.evaluate(() => {
      const trigger = document.querySelector('[data-sidebar="trigger"]');
      const crumb = document.querySelector('#workspace-breadcrumb');
      const visibleLinks = [...crumb.querySelectorAll('a')].filter((a) => a.getClientRects().length > 0).length;
      const chip = [...document.querySelectorAll('header#workspace-header span')].filter((s) => s.textContent?.trim() === 'Studio Averil' && s.getClientRects().length > 0).length;
      const tr = trigger?.getBoundingClientRect();
      return {
        asides: document.querySelectorAll('aside').length,
        triggerLabel: trigger?.getAttribute('aria-label'),
        triggerBox: trigger ? [Math.round(tr.width), Math.round(tr.height)] : null,
        breadcrumbLinksVisible: visibleLinks,
        current: crumb?.querySelector('[aria-current="page"]')?.textContent?.trim(),
        chipVisible: chip,
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
  })();
  report.shell.tablet = tablet;
  check('shell.768.sheetMode', tablet.asides === 0 && tablet.triggerLabel === 'Buka menu navigasi' && JSON.stringify(tablet.triggerBox) === JSON.stringify([44, 44]) && tablet.breadcrumbLinksVisible === 1 && tablet.current === 'Dashboard' && tablet.chipVisible === 0 && tablet.overflowX <= 0, tablet);

  const collapse = await (async () => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await goto(page, '/');
    await page.locator('[data-sidebar="trigger"]').click();
    await page.waitForTimeout(250);
    const collapsed = await page.evaluate(() => {
      const aside = document.querySelector('aside[aria-label="Sidebar workspace"]');
      const trigger = document.querySelector('[data-sidebar="trigger"]');
      const links = [...aside.querySelectorAll('nav a[href]')].filter((a) => a.getClientRects().length > 0);
      return {
        width: Math.round(aside.getBoundingClientRect().width),
        state: document.querySelector('[data-slot="sidebar"]')?.getAttribute('data-state'),
        cookie: document.cookie,
        triggerLabel: trigger?.getAttribute('aria-label'),
        triggerExpanded: trigger?.getAttribute('aria-expanded'),
        railLinks: links.map((a) => {
          const r = a.getBoundingClientRect();
          return { text: a.textContent?.trim(), w: Math.round(r.width), h: Math.round(r.height) };
        }),
        labelsHidden: links.every((a) => getComputedStyle(a.querySelector('span')).display === 'none'),
        brandMark: aside.querySelectorAll('svg[viewBox="0 0 40 40"]').length,
        logoutIcon: Boolean(aside.querySelector('button[aria-label="Keluar dari perangkat ini"]')),
      };
    });
    await capture(page, 'state_sidebar_collapsed_1280x800');
    await page.locator('aside nav a[href="/clients"]').hover();
    await page.waitForTimeout(350);
    const tooltip = await page.evaluate(() => {
      const tip = document.querySelector('[data-slot="tooltip-content"]');
      const s = tip ? getComputedStyle(tip) : null;
      return tip ? { text: tip.textContent?.trim(), hidden: tip.hasAttribute('hidden'), state: tip.getAttribute('data-state'), display: s.display, color: s.color, background: s.backgroundColor } : null;
    });
    await capture(page, 'state_sidebar_collapsed_tooltip_1280x800', { fullPage: false });
    await page.mouse.move(900, 600);
    await page.waitForTimeout(250);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('main h1');
    await page.waitForTimeout(150);
    const reload = await page.evaluate(() => ({
      width: Math.round(document.querySelector('aside[aria-label="Sidebar workspace"]')?.getBoundingClientRect().width ?? 0),
      state: document.querySelector('[data-slot="sidebar"]')?.getAttribute('data-state'),
    }));
    await page.keyboard.press('Control+b');
    await page.waitForTimeout(200);
    const expanded = await page.evaluate(() => ({
      width: Math.round(document.querySelector('aside[aria-label="Sidebar workspace"]')?.getBoundingClientRect().width ?? 0),
      state: document.querySelector('[data-slot="sidebar"]')?.getAttribute('data-state'),
      cookie: document.cookie,
      triggerExpanded: document.querySelector('[data-sidebar="trigger"]')?.getAttribute('aria-expanded'),
    }));
    return { collapsed, tooltip, reload, expanded };
  })();
  report.shell.collapse = collapse;
  check('shell.collapse.rail', collapse.collapsed.width === 48 && collapse.collapsed.state === 'collapsed' && collapse.collapsed.cookie.includes('sidebar_state=false') && collapse.collapsed.triggerLabel === 'Lebarkan sidebar' && collapse.collapsed.triggerExpanded === 'false' && collapse.collapsed.labelsHidden && collapse.collapsed.railLinks.length === 8 && collapse.collapsed.railLinks.every((l) => l.w === 44 && l.h === 44) && collapse.collapsed.brandMark >= 1 && collapse.collapsed.logoutIcon, collapse.collapsed);
  check('shell.collapse.tooltip', Boolean(collapse.tooltip) && collapse.tooltip.text === 'Klien' && !collapse.tooltip.hidden && collapse.tooltip.state === 'delayed-open' && collapse.tooltip.display !== 'none', collapse.tooltip);
  check('shell.collapse.cookie', collapse.reload.width === 48 && collapse.reload.state === 'collapsed', collapse.reload);
  check('shell.collapse.shortcut', collapse.expanded.width === 256 && collapse.expanded.state === 'expanded' && collapse.expanded.cookie.includes('sidebar_state=true') && collapse.expanded.triggerExpanded === 'true', collapse.expanded);

  await page.setViewportSize({ width: 1280, height: 800 });
  await goto(page, '/');
  const brand = await page.evaluate(() => {
    const active = document.querySelector('aside nav a[aria-current="page"]');
    return {
      asideMark: document.querySelectorAll('aside svg[viewBox="0 0 40 40"]').length,
      asideText: document.querySelector('aside a')?.textContent?.replace(/\s+/g, ' ').trim(),
      bodyFont: getComputedStyle(document.body).fontFamily,
      jakartaFaces: [...document.fonts].map((f) => f.family).filter((f) => /jakarta/i.test(f)),
      canvas: getComputedStyle(document.body).backgroundColor,
      navActiveBg: active ? getComputedStyle(active).backgroundColor : null,
      iconHref: document.querySelector('link[rel~="icon"]')?.getAttribute('href') ?? null,
    };
  });
  report.brand = brand;
  check('brand.mark', brand.asideMark >= 1 && brand.asideText === 'Tagihin', brand);
  check('brand.font', /jakarta/i.test(brand.bodyFont) || brand.jakartaFaces.length > 0, brand);
  check('brand.theme', brand.canvas === 'rgb(248, 250, 252)' && brand.navActiveBg === 'rgb(238, 240, 255)' && (brand.iconHref ?? '').includes('icon.svg'), brand);

  const labels = await page.evaluate(() => {
    const aside = document.querySelector('aside[aria-label="Sidebar workspace"]');
    const measure = (el) => {
      const cs = el ? getComputedStyle(el) : null;
      const r = el?.getBoundingClientRect();
      return el && cs && r
        ? { text: el.textContent?.trim(), font: parseFloat(cs.fontSize), line: parseFloat(cs.lineHeight), box: Math.round(r.height), overflow: cs.overflow }
        : null;
    };
    return {
      items: [...(aside?.querySelectorAll('nav a[href]') ?? [])].map((a) => measure(a.querySelector('span'))).filter(Boolean),
      crumb: measure(document.querySelector('#workspace-breadcrumb [aria-current="page"]')),
    };
  });
  const hasDescenderRoom = (m) => Boolean(m) && m.line >= m.font * 1.25 && m.box >= m.font * 1.25;
  report.shell.labels = labels;
  check('shell.labels.descenders', labels.items.length === 8 && labels.items.every((m) => hasDescenderRoom(m) && m.overflow === 'hidden' && Math.round(m.line) === 20) && hasDescenderRoom(labels.crumb) && Math.round(labels.crumb.line) === 18, labels);
  const hover = await page.evaluate(() => {
    const row = document.querySelector('main ol > li');
    const action = row.querySelector('a');
    return { rowRadius: getComputedStyle(row).borderRadius, actionRadius: getComputedStyle(action).borderRadius };
  });
  check('geometry.row.radius', hover.rowRadius === '16px' && hover.actionRadius === '11px', hover);
  await page.hover('main ol > li');
  await page.waitForTimeout(180);
  const hoverShadow = await page.evaluate(() => getComputedStyle(document.querySelector('main ol > li')).boxShadow);
  check('interaction.row.hoverRing', hoverShadow.includes('rgb(203, 213, 225)'), hoverShadow.slice(-160));

  /* ---------- Interactions ---------- */
  await page.getByRole('button', { name: 'Jalankan cek agent' }).waitFor();
  const initialFilterLabel = (await page.locator('#queue-kind').textContent())?.trim();
  report.interactions.filterInitialLabel = initialFilterLabel;
  check('filter.initialLabel', initialFilterLabel === 'Semua jenis', initialFilterLabel);
  await page.locator('#queue-kind').click();
  await page.getByRole('option', { name: /Tinjau proposal/i }).click();
  await Promise.all([
    page.waitForURL((url) => url.searchParams.get('kind') === 'REVIEW_PROPOSAL'),
    page.getByRole('button', { name: 'Terapkan' }).click(),
  ]);
  await page.waitForTimeout(300);
  const afterFilter = await page.evaluate(() => ({
    rows: document.querySelectorAll('main ol > li').length,
    reset: [...document.querySelectorAll('a')].some((a) => a.textContent?.trim() === 'Hapus filter'),
    count: document.querySelector('section[aria-labelledby="queue-title"] h2')?.textContent,
  }));
  report.interactions.filter = { url: page.url(), ...afterFilter };
  check('interaction.filter', afterFilter.rows === 1 && afterFilter.reset && afterFilter.count?.includes('1'), report.interactions.filter);
  await capture(page, 'state_filtered_1280x800');
  await Promise.all([
    page.waitForURL((url) => url.pathname === '/' && !url.search),
    page.getByRole('link', { name: 'Hapus filter' }).click(),
  ]);
  await page.waitForTimeout(300);
  check('interaction.filterReset', (await page.locator('main ol > li').count()) === 5, await page.locator('main ol > li').count());

  await goto(page, '/?limit=2&page=2');
  const page2 = await page.evaluate(() => ({
    rows: document.querySelectorAll('main ol > li').length,
    info: document.querySelector('nav[aria-label="Halaman antrean tindakan"] p')?.textContent,
  }));
  report.interactions.pagination = page2;
  check('interaction.pagination.page2', page2.rows === 2 && page2.info === 'Halaman 2 dari 3', page2);
  await page.locator('#queue-kind').click();
  await page.getByRole('option', { name: /Tinjau proposal/i }).click();
  await Promise.all([
    page.waitForURL((url) => url.searchParams.get('kind') === 'REVIEW_PROPOSAL'),
    page.getByRole('button', { name: 'Terapkan' }).click(),
  ]);
  await page.waitForTimeout(300);
  const resetPage = new URL(page.url());
  check('interaction.filterResetsPage', !resetPage.searchParams.has('page') && resetPage.searchParams.get('limit') === '2' && resetPage.searchParams.get('kind') === 'REVIEW_PROPOSAL', page.url());
  await goto(page, '/?limit=2');
  await Promise.all([
    page.waitForURL((url) => url.searchParams.get('page') === '2'),
    page.getByRole('link', { name: 'Halaman berikutnya' }).click(),
  ]);
  await page.waitForTimeout(300);
  check('interaction.pagination.next', (await page.locator('main ol > li').count()) === 2 && (await page.locator('nav[aria-label="Halaman antrean tindakan"] p').textContent()) === 'Halaman 2 dari 3', page.url());
  await Promise.all([
    page.waitForURL((url) => url.searchParams.get('page') === '3'),
    page.getByRole('link', { name: 'Halaman 3' }).click(),
  ]);
  await page.waitForTimeout(300);
  const page3 = await page.evaluate(() => ({
    rows: document.querySelectorAll('main ol > li').length,
    info: document.querySelector('nav[aria-label="Halaman antrean tindakan"] p')?.textContent,
    disabledNext: Boolean(document.querySelector('nav[aria-label="Halaman antrean tindakan"] span[aria-disabled="true"][aria-label="Halaman berikutnya"]')),
  }));
  report.interactions.pagination.page3 = page3;
  check('interaction.pagination.page3', page3.rows === 1 && page3.info === 'Halaman 3 dari 3' && page3.disabledNext, page3);
  await capture(page, 'state_pagination_page3_1280x800');

  /* ---------- Agent check: submitting, result, failures ---------- */
  await setFixture('default', { agentDelayMs: 900 });
  await goto(page, '/');
  await page.getByRole('button', { name: 'Jalankan cek agent' }).click();
  await page.waitForTimeout(200);
  const busy = await page.evaluate(() => {
    const btn = [...document.querySelectorAll('main button')].find((b) => b.textContent?.includes('Sedang mengevaluasi'));
    if (!btn) return null;
    const spinner = btn.querySelector('svg');
    return {
      text: btn.textContent?.trim(),
      disabled: btn.disabled,
      ariaBusy: btn.getAttribute('aria-busy'),
      ariaDisabled: btn.getAttribute('aria-disabled'),
      spinner: spinner ? getComputedStyle(spinner).animationName : null,
    };
  });
  report.states.submitting = busy;
  check('state.submitting', busy && busy.text === 'Sedang mengevaluasi.' && busy.disabled && busy.ariaBusy === 'true' && busy.ariaDisabled === 'true' && busy.spinner === 'spin', busy);
  await capture(page, 'state_submitting_1280x800');
  await page.getByText('Cek selesai.').waitFor({ timeout: 15000 });
  const result = await page.evaluate(() => {
    const banner = [...document.querySelectorAll('div')].find((d) => d.textContent?.includes('Cek selesai.') && d.className.includes('bg-accent-soft'));
    const link = banner?.querySelector('a');
    return {
      text: banner?.textContent?.replace(/\s+/g, ' ').trim(),
      traceItems: banner?.querySelectorAll('ul li').length,
      adviceHref: link?.getAttribute('href'),
    };
  });
  report.states.checkResult = result;
  check('state.checkResult', result.text?.includes('2 proposal dibuat, 1 saran basi dibuang.') && result.traceItems === 2 && result.adviceHref === '/proposals?status=ADVISORY', result);
  await capture(page, 'state_check_result_1280x800');
  await setFixture('default');

  for (const [scenario, name, expected, toneClass] of [
    ['agent_503', 'check503', 'Cek agent belum bisa dijalankan.', 'bg-danger-soft'],
    ['agent_uncertain', 'checkUncertain', 'Hasil cek agent belum bisa dipastikan. Periksa proposal dan antrean terbaru.', 'bg-warning-soft'],
    ['agent_429', 'check429', 'Terlalu banyak percobaan. Coba lagi nanti.', 'bg-danger-soft'],
  ]) {
    await setFixture(scenario);
    await goto(page, '/');
    await page.getByRole('button', { name: 'Jalankan cek agent' }).click();
    await page.getByRole('alert').waitFor({ timeout: 15000 });
    await page.waitForTimeout(600);
    const alert = await page.evaluate(() => {
      const el = document.querySelector('main [role="alert"]');
      return el ? { text: el.textContent?.replace(/\s+/g, ' ').trim(), cls: el.className } : null;
    });
    report.states[name] = alert;
    check(`state.${name}`, Boolean(alert && alert.text?.includes(expected) && alert.cls.includes(toneClass)), alert);
    await capture(page, `state_${name}_1280x800`);
  }
  await setFixture('default');

  /* ---------- Empty state and CTA ---------- */
  await setFixture('empty', { agentDelayMs: 500 });
  await goto(page, '/');
  const empty = await page.evaluate(() => ({
    totals: [...document.querySelectorAll('[data-fit]')].map((el) => el.textContent?.trim()),
    queueTitle: [...document.querySelectorAll('p')].find((p) => p.textContent?.includes('Belum ada aksi yang perlu ditinjau'))?.textContent,
    previewTitle: [...document.querySelectorAll('p')].find((p) => p.textContent?.includes('Belum ada proposal menunggu'))?.textContent,
    queueCta: [...document.querySelectorAll('main button')].some((b) => b.textContent?.trim() === 'Jalankan cek agent' && b.closest('main section[aria-labelledby="queue-title"]')),
  }));
  report.states.empty = empty;
  check('state.empty', empty.totals.length === 5 && empty.totals.every((t) => t === 'Rp 0') && Boolean(empty.queueTitle && empty.previewTitle && empty.queueCta), empty);
  await capture(page, 'state_empty_1280x800');
  await page.setViewportSize({ width: 360, height: 640 });
  await capture(page, 'state_empty_360x640');
  const queueCta = page.locator('section[aria-labelledby="queue-title"]').getByRole('button', { name: 'Jalankan cek agent', exact: true });
  await queueCta.click();
  await page.getByText('Cek selesai.').waitFor({ timeout: 15000 });
  const emptyCheck = await page.evaluate(() => ({
    result: [...document.querySelectorAll('p')].some((p) => p.textContent?.includes('Cek selesai.')),
    busyText: [...document.querySelectorAll('button')].some((b) => b.textContent?.includes('Sedang mengevaluasi')),
  }));
  report.states.emptyCtaCheck = emptyCheck;
  check('state.emptyCtaRunsCheck', emptyCheck.result, emptyCheck);
  await page.setViewportSize({ width: 1280, height: 800 });
  await setFixture('default');

  /* ---------- Read failures and recovery ---------- */
  await setFixture('error_summary');
  await goto(page, '/');
  const partial = await page.evaluate(() => ({
    alerts: [...document.querySelectorAll('[role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
    rows: document.querySelectorAll('main ol > li').length,
    preview: document.querySelectorAll('#pending-proposals li').length,
    hasMoneyPanel: Boolean(document.querySelector('section[aria-labelledby="summary-title"] > div.shadow-panel')),
    zero: document.body.innerText.includes('Rp 0'),
  }));
  report.states.partial = partial;
  check('state.partial.summary', partial.alerts.some((a) => a?.includes('Muat ulang ringkasan nominal.')) && partial.rows === 5 && partial.preview === 3 && !partial.hasMoneyPanel && !partial.zero, partial);
  await capture(page, 'state_partial_summary_1280x800');
  await setFixture('default');
  await page.getByRole('button', { name: 'Coba lagi' }).first().click();
  await page.waitForSelector('section[aria-labelledby="summary-title"] > div.shadow-panel', { timeout: 15000 });
  await page.waitForTimeout(400);
  const recovered = await page.evaluate(() => document.querySelector('[data-fit]')?.textContent?.trim());
  check('state.partial.retryRecovers', recovered === 'Rp 18.400.000', recovered);

  await setFixture('error_preview');
  await goto(page, '/');
  const previewError = await page.evaluate(() => ({
    previewAlert: document.querySelector('#pending-proposals [role="alert"]')?.textContent?.replace(/\s+/g, ' ').trim(),
    rows: document.querySelectorAll('main ol > li').length,
    money: Boolean(document.querySelector('section[aria-labelledby="summary-title"] > div.shadow-panel')),
  }));
  report.states.errorPreview = previewError;
  check('state.error.preview', Boolean(previewError.previewAlert?.includes('Muat ulang proposal menunggu.') && previewError.rows === 5 && previewError.money), previewError);
  await capture(page, 'state_error_preview_1280x800');

  await setFixture('error_all');
  await goto(page, '/');
  const errorAll = await page.evaluate(() => ({
    alerts: document.querySelectorAll('main [role="alert"]').length,
    rows: document.querySelectorAll('main ol > li').length,
    zero: document.body.innerText.includes('Rp 0'),
  }));
  report.states.errorAll = errorAll;
  check('state.error.all', errorAll.alerts === 3 && errorAll.rows === 0 && !errorAll.zero, errorAll);
  await capture(page, 'state_error_all_1280x800');

  await setFixture('rate_limit');
  await goto(page, '/');
  const throttled = await page.evaluate(() => ({
    alerts: [...document.querySelectorAll('main [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
    preview: document.querySelectorAll('#pending-proposals li').length,
  }));
  report.states.rateLimit = throttled;
  check('state.rateLimit', throttled.alerts.length === 2 && throttled.alerts.every((a) => a?.includes('Terlalu banyak percobaan. Coba lagi nanti.')) && throttled.preview === 3, throttled);
  await capture(page, 'state_rate_limit_1280x800');

  await setFixture('forbidden');
  await goto(page, '/');
  const forbidden = await page.evaluate(() => ({
    h1: document.querySelector('main h1')?.textContent,
    money: Boolean(document.querySelector('section[aria-labelledby="summary-title"]')),
    rows: document.querySelectorAll('main ol > li').length,
    logout: [...document.querySelectorAll('button')].some((b) => b.textContent?.includes('Keluar dari perangkat ini')),
  }));
  report.states.forbidden = forbidden;
  check('state.forbidden', forbidden.h1 === 'Anda tidak memiliki akses ke Dashboard' && !forbidden.money && forbidden.rows === 0 && forbidden.logout, forbidden);
  await capture(page, 'state_forbidden_1280x800');

  await setFixture('default');
  await goto(page, '/?kind=BOGUS');
  const invalid = await page.evaluate(() => ({
    alert: document.querySelector('section[aria-labelledby="queue-title"] [role="alert"]')?.textContent?.replace(/\s+/g, ' ').trim(),
    resetHref: [...document.querySelectorAll('a')].find((a) => a.textContent?.trim() === 'Hapus filter')?.getAttribute('href'),
    money: Boolean(document.querySelector('section[aria-labelledby="summary-title"] > div.shadow-panel')),
    rows: document.querySelectorAll('main ol > li').length,
  }));
  report.states.invalidFilter = invalid;
  check('state.invalidFilter', Boolean(invalid.alert?.includes('Filter tidak valid. Hapus filter untuk melanjutkan.') && invalid.resetHref === '/' && invalid.money && invalid.rows === 0), invalid);
  await capture(page, 'state_invalid_filter_1280x800');
  await Promise.all([
    page.waitForURL((url) => !url.searchParams.has('kind')),
    page.getByRole('link', { name: 'Hapus filter' }).click(),
  ]);
  await page.waitForTimeout(300);
  check('state.invalidFilter.reset', (await page.locator('main ol > li').count()) === 5, await page.locator('main ol > li').count());

  /* ---------- Loading skeleton ---------- */
  await setFixture('default', { readsDelayMs: 1600 });
  await page.goto(`${APP}/`, { waitUntil: 'commit' });
  let loadingSeen = false;
  let loadingInfo = null;
  try {
    await page.waitForSelector('[aria-busy="true"]', { timeout: 8000 });
    loadingSeen = true;
    loadingInfo = await page.evaluate(() => ({
      statuses: [...document.querySelectorAll('[role="status"]')].map((s) => s.textContent?.trim()),
      skeletons: document.querySelectorAll('[class*="skeleton-pulse"]').length,
      rows: document.querySelectorAll('main ol > li').length,
    }));
    await capture(page, 'state_loading_1280x800');
  } catch {
    loadingSeen = false;
  }
  report.states.loading = { loadingSeen, ...loadingInfo };
  check('state.loading', loadingSeen && loadingInfo.skeletons > 0 && loadingInfo.statuses.some((s) => s?.includes('Memuat ringkasan nominal.')), report.states.loading);
  await page.waitForLoadState('networkidle');
  await page.waitForSelector('section[aria-labelledby="summary-title"] > div.shadow-panel', { timeout: 15000 });
  await setFixture('default');

  /* ---------- Long amounts fit at 360 ---------- */
  await setFixture('long_amounts');
  await page.setViewportSize({ width: 360, height: 640 });
  await goto(page, '/');
  const fit = await page.evaluate(() => {
    const items = [...document.querySelectorAll('[data-fit]')].map((el) => ({
      value: el.textContent?.trim(),
      font: getComputedStyle(el).fontSize,
      scrollWidth: el.scrollWidth,
      container: el.parentElement?.clientWidth,
      fits: el.scrollWidth <= (el.parentElement?.clientWidth ?? 0) + 1,
      lines: Math.round(el.getBoundingClientRect().height / Number.parseFloat(getComputedStyle(el).lineHeight || '1')),
    }));
    return { overflow: document.documentElement.scrollWidth - window.innerWidth, items };
  });
  report.metrics.longAmounts360 = fit;
  check('amounts.fit360', fit.overflow <= 0 && fit.items.length >= 5 && fit.items.every((i) => i.fits), fit.items.filter((i) => !i.fits));
  await capture(page, 'state_long_amounts_360x640');
  await page.setViewportSize({ width: 1280, height: 800 });
  await goto(page, '/');
  await capture(page, 'state_long_amounts_1280x800');
  await setFixture('default');

  /* ---------- Keyboard ---------- */
  await setFixture('default');
  await page.setViewportSize({ width: 1280, height: 800 });
  await goto(page, '/');
  await page.keyboard.press('Tab');
  const skip = await page.evaluate(() => {
    const el = document.activeElement;
    const r = el?.getBoundingClientRect();
    return { text: el?.textContent?.trim(), h: r ? Math.round(r.height) : 0, w: r ? Math.round(r.width) : 0, visible: r ? r.width > 1 && r.height > 1 : false };
  });
  report.keyboard.skipLink = skip;
  check('keyboard.skipLink', skip.text === 'Lewati ke konten' && skip.visible && skip.h >= 44, skip);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  const focusedContent = await page.evaluate(() => document.activeElement?.id);
  report.keyboard.skipTarget = focusedContent;
  check('keyboard.skipTarget', focusedContent === 'workspace-content', focusedContent);

  await page.focus('#queue-kind');
  await page.keyboard.press('Enter');
  await page.getByRole('listbox').waitFor({ timeout: 5000 });
  await page.waitForTimeout(100);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(100);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  const selected = (await page.locator('#queue-kind').textContent())?.trim();
  report.keyboard.select = { selected };
  check('keyboard.select', selected === 'Rekonsiliasi pembayaran', selected);
  await page.keyboard.press('Escape');

  await goto(page, '/?limit=2');
  await page.focus('a[aria-label="Halaman berikutnya"]');
  await page.keyboard.press('Enter');
  await page.waitForURL((url) => url.searchParams.get('page') === '2');
  await page.waitForTimeout(300);
  report.keyboard.pagination = page.url();
  check('keyboard.pagination', (await page.locator('main ol > li').count()) === 2, page.url());

  /* ---------- Mobile sheet ---------- */
  const mobileCtx = await browser.newContext({ viewport: { width: 360, height: 640 } });
  const mobile = await login(mobileCtx);
  await goto(mobile, '/');
  const mobileTrigger = mobile.locator('[data-sidebar="trigger"]');
  const initialMobile = await mobile.evaluate(() => ({
    asides: document.querySelectorAll('aside').length,
    label: document.querySelector('[data-sidebar="trigger"]')?.getAttribute('aria-label'),
  }));
  await mobileTrigger.click();
  await mobile.waitForTimeout(320);
  const openState = await mobile.evaluate(() => {
    const aside = document.querySelector('aside[aria-label="Sidebar workspace"]');
    const s = aside ? getComputedStyle(aside) : null;
    const r = aside?.getBoundingClientRect();
    const overlay = document.querySelector('[data-slot="sheet-overlay"]');
    const dialog = document.querySelector('[role="dialog"]');
    return {
      asides: document.querySelectorAll('aside').length,
      visibility: s?.visibility,
      display: s?.display,
      x: r ? Math.round(r.x) : null,
      w: r ? Math.round(r.width) : null,
      h: r ? Math.round(r.height) : null,
      overlay: Boolean(overlay) && getComputedStyle(overlay).backgroundColor === 'rgba(15, 23, 42, 0.45)',
      dialog: Boolean(dialog),
      expanded: document.querySelector('[data-sidebar="trigger"]')?.getAttribute('aria-expanded'),
      locked: document.body.getAttribute('data-scroll-locked'),
      focusInAside: Boolean(aside?.contains(document.activeElement)),
      active: document.activeElement?.textContent?.trim().slice(0, 20),
      title: document.querySelector('[data-slot="sheet-title"]')?.textContent,
      logout: [...(aside?.querySelectorAll('button') ?? [])].some((b) => b.textContent?.includes('Keluar dari perangkat ini')),
    };
  });
  report.keyboard.mobileOpen = { initial: initialMobile, ...openState };
  check('keyboard.mobileOpen', initialMobile.asides === 0 && initialMobile.label === 'Buka menu navigasi' && openState.asides === 1 && openState.visibility === 'visible' && openState.x === 0 && openState.w === 288 && openState.h === 640 && openState.overlay && openState.dialog && openState.expanded === 'true' && openState.locked === '1' && openState.focusInAside && openState.active === 'Dashboard' && openState.title === 'Navigasi workspace' && openState.logout, report.keyboard.mobileOpen);
  await capture(mobile, 'state_mobile_menu_360x640', { fullPage: false });

  const trap = await mobile.evaluate(() => {
    const aside = document.querySelector('aside');
    const items = [...aside.querySelectorAll('a[href], button:not([disabled])')].filter((el) => el.getClientRects().length > 0);
    items[items.length - 1].focus();
    return items.length;
  });
  await mobile.keyboard.press('Tab');
  const trapped = await mobile.evaluate(() => {
    const aside = document.querySelector('aside');
    const items = [...aside.querySelectorAll('a[href], button:not([disabled])')].filter((el) => el.getClientRects().length > 0);
    return document.activeElement === items[0];
  });
  check('keyboard.mobileFocusTrap', trap > 2 && trapped, { focusables: trap, trapped });

  await mobile.keyboard.press('Escape');
  await mobile.waitForTimeout(420);
  const closed = await mobile.evaluate(() => ({
    asides: document.querySelectorAll('aside').length,
    expanded: document.querySelector('[data-sidebar="trigger"]')?.getAttribute('aria-expanded'),
    label: document.querySelector('[data-sidebar="trigger"]')?.getAttribute('aria-label'),
    locked: document.body.getAttribute('data-scroll-locked'),
    focusOnTrigger: document.activeElement === document.querySelector('[data-sidebar="trigger"]'),
  }));
  report.keyboard.mobileEscape = closed;
  check('keyboard.mobileEscape', closed.asides === 0 && closed.expanded === 'false' && closed.locked === null && closed.focusOnTrigger && closed.label === 'Buka menu navigasi', closed);

  await mobileTrigger.click();
  await mobile.waitForTimeout(320);
  await mobile.mouse.click(345, 300);
  await mobile.waitForTimeout(420);
  const scrimClosed = await mobile.evaluate(() => ({
    asides: document.querySelectorAll('aside').length,
    expanded: document.querySelector('[data-sidebar="trigger"]')?.getAttribute('aria-expanded'),
    focusOnTrigger: document.activeElement === document.querySelector('[data-sidebar="trigger"]'),
  }));
  report.keyboard.mobileScrim = scrimClosed;
  check('keyboard.mobileScrim', scrimClosed.asides === 0 && scrimClosed.expanded === 'false' && scrimClosed.focusOnTrigger, scrimClosed);

  await mobileTrigger.click();
  await mobile.waitForTimeout(320);
  await mobile.locator('aside').getByRole('link', { name: 'Dashboard' }).click();
  await mobile.waitForTimeout(420);
  const linkClosed = await mobile.evaluate(() => ({
    asides: document.querySelectorAll('aside').length,
    expanded: document.querySelector('[data-sidebar="trigger"]')?.getAttribute('aria-expanded'),
  }));
  report.keyboard.mobileLinkClose = linkClosed;
  check('keyboard.mobileLinkClose', linkClosed.asides === 0 && linkClosed.expanded === 'false', linkClosed);
  await mobileCtx.close();

  /* ---------- Reduced motion ---------- */
  await setFixture('default', { agentDelayMs: 800 });
  const rmCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const rm = await login(rmCtx);
  await goto(rm, '/');
  const rmBase = await rm.evaluate(() => ({
    pageAnimation: getComputedStyle(document.querySelector('.page-enter')).animationName,
    transition: getComputedStyle(document.querySelector('main ol > li a')).transitionDuration,
  }));
  await rm.getByRole('button', { name: 'Jalankan cek agent' }).click();
  await rm.waitForTimeout(200);
  const rmBusy = await rm.evaluate(() => {
    const btn = [...document.querySelectorAll('main button')].find((b) => b.textContent?.includes('Sedang mengevaluasi'));
    const svg = btn?.querySelector('svg');
    const s = svg ? getComputedStyle(svg) : null;
    return { animation: s?.animationName, duration: s?.animationDuration, iteration: s?.animationIterationCount };
  });
  report.reducedMotion = { ...rmBase, spinner: rmBusy };
  check('reducedMotion.pageEnter', rmBase.pageAnimation === 'none', rmBase);
  check('reducedMotion.spinner', rmBusy.animation === 'spin' && rmBusy.duration === '0.7s' && rmBusy.iteration === 'infinite', rmBusy);
  await rm.getByText('Cek selesai.').waitFor({ timeout: 10000 });
  await rmCtx.close();
  await setFixture('default');

  await desktop.close();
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
console.log(`\nPG-WS-1 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
