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
    await page.waitForTimeout(340);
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
        labelsFaded: links.every((a) => {
          const span = a.querySelector('span');
          const cs = getComputedStyle(span);
          return cs.display !== 'none' && Number.parseFloat(cs.opacity) === 0;
        }),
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
    await page.waitForTimeout(340);
    const expanded = await page.evaluate(() => ({
      width: Math.round(document.querySelector('aside[aria-label="Sidebar workspace"]')?.getBoundingClientRect().width ?? 0),
      state: document.querySelector('[data-slot="sidebar"]')?.getAttribute('data-state'),
      cookie: document.cookie,
      triggerExpanded: document.querySelector('[data-sidebar="trigger"]')?.getAttribute('aria-expanded'),
    }));
    return { collapsed, tooltip, reload, expanded };
  })();
  report.shell.collapse = collapse;
  check('shell.collapse.rail', collapse.collapsed.width === 48 && collapse.collapsed.state === 'collapsed' && collapse.collapsed.cookie.includes('sidebar_state=false') && collapse.collapsed.triggerLabel === 'Lebarkan sidebar' && collapse.collapsed.triggerExpanded === 'false' && collapse.collapsed.labelsFaded && collapse.collapsed.railLinks.length === 8 && collapse.collapsed.railLinks.every((l) => l.w === 44 && l.h === 44) && collapse.collapsed.brandMark >= 1 && collapse.collapsed.logoutIcon, collapse.collapsed);
  check('shell.collapse.tooltip', Boolean(collapse.tooltip) && collapse.tooltip.text === 'Klien' && !collapse.tooltip.hidden && collapse.tooltip.state === 'delayed-open' && collapse.tooltip.display !== 'none', collapse.tooltip);
  check('shell.collapse.cookie', collapse.reload.width === 48 && collapse.reload.state === 'collapsed', collapse.reload);
  check('shell.collapse.shortcut', collapse.expanded.width === 256 && collapse.expanded.state === 'expanded' && collapse.expanded.cookie.includes('sidebar_state=true') && collapse.expanded.triggerExpanded === 'true', collapse.expanded);

  /* ---------- Sidebar rail motion (DESIGN r5) ---------- */
  const railMotion = await (async () => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await goto(page, '/');
    const stateNow = await page.evaluate(() => document.querySelector('[data-slot="sidebar"]')?.getAttribute('data-state'));
    if (stateNow !== 'expanded') {
      await page.locator('[data-sidebar="trigger"]').click();
      await page.waitForTimeout(360);
    }
    const snapSrc = `
      (() => {
        const q = (s) => document.querySelector(s);
        const brandWrap = document.querySelectorAll('[data-slot="sidebar-header"] .grid > div');
        const aside = q('[data-slot="sidebar-container"]');
        const gap = q('[data-slot="sidebar-gap"]');
        const header = q('[data-slot="sidebar-header"]');
        const group = q('[data-slot="sidebar-group"]');
        const footer = q('[data-slot="sidebar-footer"]');
        const label = q('aside nav a[href="/clients"] span');
        const btn = q('aside nav a[href="/clients"]');
        const compactInner = brandWrap[1] ? brandWrap[1].firstElementChild : null;
        const cs = (el) => getComputedStyle(el);
        const r = (el) => el.getBoundingClientRect();
        return {
          state: q('[data-slot="sidebar"]')?.getAttribute('data-state'),
          asideW: +r(aside).width.toFixed(1),
          gapW: +r(gap).width.toFixed(1),
          labelOpacity: +(+cs(label).opacity).toFixed(3),
          labelDisplay: cs(label).display,
          labelW: +r(label).width.toFixed(1),
          labelText: label.textContent,
          expandedBrandOpacity: +(+cs(brandWrap[0]).opacity).toFixed(3),
          expandedBrandVisibility: cs(brandWrap[0]).visibility,
          compactOpacity: +(+cs(compactInner).opacity).toFixed(3),
          compactVisibility: cs(compactInner).visibility,
          headerX: +r(header).x.toFixed(1),
          groupX: +r(group).x.toFixed(1),
          footerX: +r(footer).x.toFixed(1),
          btnX: +r(btn).x.toFixed(1),
          btnW: +r(btn).width.toFixed(1),
          btnH: +r(btn).height.toFixed(1),
          asideTransitionProperty: cs(aside).transitionProperty,
          asideTransitionDuration: cs(aside).transitionDuration,
          asideTransitionTiming: cs(aside).transitionTimingFunction,
          asideOverflow: cs(aside).overflow,
          gapTransitionProperty: cs(gap).transitionProperty,
          gapTransitionDuration: cs(gap).transitionDuration,
          gapTransitionTiming: cs(gap).transitionTimingFunction,
          gapOverflow: cs(gap).overflow,
          btnTransitionProperty: cs(btn).transitionProperty,
        };
      })()
    `;
    const animsSrc = `
      document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => {
        const tgt = a.effect ? a.effect.target : null;
        const timing = a.effect.getTiming();
        return {
          prop: a.transitionProperty,
          dur: timing.duration,
          delay: timing.delay,
          ease: timing.easing,
          target: tgt ? tgt.getAttribute('data-slot') || tgt.tagName.toLowerCase() : null,
        };
      })
    `;
    const pauseCollapse = await page.evaluate(`new Promise((resolve) => {
      const snap = () => ${snapSrc};
      const list = () => ${animsSrc};
      const initial = snap();
      document.querySelector('[data-sidebar="trigger"]').click();
      requestAnimationFrame(() => {
        const trans = document.getAnimations().filter((a) => a instanceof CSSTransition);
        const anims = list();
        trans.forEach((a) => { a.pause(); a.currentTime = 60; });
        resolve({ initial, anims, at60: snap() });
      });
    })`);
    await capture(page, 'state_sidebar_rail_tween_1280x800', { fullPage: false });
    const finishCollapse = await page.evaluate(`new Promise((resolve) => {
      const snap = () => ${snapSrc};
      const trans = document.getAnimations().filter((a) => a instanceof CSSTransition);
      trans.forEach((a) => { a.currentTime = 140; });
      const at140 = snap();
      trans.forEach((a) => a.finish());
      requestAnimationFrame(() => resolve({ at140, final: snap() }));
    })`);
    const pauseExpand = await page.evaluate(`new Promise((resolve) => {
      const snap = () => ${snapSrc};
      const list = () => ${animsSrc};
      document.querySelector('[data-sidebar="trigger"]').click();
      requestAnimationFrame(() => {
        const trans = document.getAnimations().filter((a) => a instanceof CSSTransition);
        const anims = list();
        trans.forEach((a) => { a.pause(); a.currentTime = 100; });
        resolve({ anims, at100: snap() });
      });
    })`);
    const finishExpand = await page.evaluate(`new Promise((resolve) => {
      const snap = () => ${snapSrc};
      document.getAnimations().filter((a) => a instanceof CSSTransition).forEach((a) => a.finish());
      requestAnimationFrame(() => resolve({ final: snap() }));
    })`);
    return { collapse: { ...pauseCollapse, ...finishCollapse }, expand: { ...pauseExpand, ...finishExpand } };
  })();
  report.shell.railMotion = railMotion;
  const rmo = railMotion;
  const anim = (list, prop, dur, delay) => list.filter((a) => a.prop === prop && a.dur === dur && a.delay === delay && a.ease === 'cubic-bezier(0.2, 0.8, 0.2, 1)');
  const widthTargets = (list) => anim(list, 'width', 200, 0).map((a) => a.target).sort();
  const translateTargets = (list) => anim(list, 'translate', 200, 0).map((a) => a.target).sort();
  const layoutProps = ['width', 'height', 'padding', 'padding-left', 'padding-right', 'padding-top', 'padding-bottom', 'margin', 'top', 'left', 'right'];
  const scopedLayout = (list) =>
    list.every((a) => !layoutProps.includes(a.prop) || (a.prop === 'width' && ['sidebar-container', 'sidebar-gap'].includes(a.target)));
  check(
    'shell.rail.motion',
    rmo.collapse.initial.state === 'expanded' &&
      rmo.collapse.initial.asideW === 256 && rmo.collapse.initial.gapW === 256 &&
      rmo.collapse.initial.labelOpacity === 1 && rmo.collapse.initial.labelDisplay !== 'none' &&
      rmo.collapse.initial.expandedBrandVisibility === 'visible' && rmo.collapse.initial.expandedBrandOpacity === 1 &&
      rmo.collapse.initial.compactVisibility === 'hidden' && rmo.collapse.initial.compactOpacity === 0 &&
      rmo.collapse.initial.asideTransitionProperty === 'width' && rmo.collapse.initial.asideTransitionDuration === '0.2s' &&
      rmo.collapse.initial.asideTransitionTiming === 'cubic-bezier(0.2, 0.8, 0.2, 1)' && rmo.collapse.initial.asideOverflow === 'hidden' &&
      rmo.collapse.initial.gapTransitionProperty === 'width' && rmo.collapse.initial.gapTransitionDuration === '0.2s' &&
      rmo.collapse.initial.gapTransitionTiming === 'cubic-bezier(0.2, 0.8, 0.2, 1)' && rmo.collapse.initial.gapOverflow === 'hidden' &&
      !/\b(width|height|padding)\b/.test(rmo.collapse.initial.btnTransitionProperty) &&
      JSON.stringify(widthTargets(rmo.collapse.anims)) === JSON.stringify(['sidebar-container', 'sidebar-gap']) &&
      JSON.stringify(translateTargets(rmo.collapse.anims)) === JSON.stringify(['sidebar-footer', 'sidebar-group', 'sidebar-header']) &&
      anim(rmo.collapse.anims, 'opacity', 100, 0).length >= 9 &&
      anim(rmo.collapse.anims, 'opacity', 150, 75).length >= 1 &&
      anim(rmo.collapse.anims, 'visibility', 100, 0).length >= 1 &&
      anim(rmo.collapse.anims, 'visibility', 150, 75).length >= 1 &&
      scopedLayout(rmo.collapse.anims) &&
      rmo.collapse.at60.asideW > 60 && rmo.collapse.at60.asideW < 240 && Math.abs(rmo.collapse.at60.asideW - rmo.collapse.at60.gapW) <= 0.2 &&
      rmo.collapse.at60.labelOpacity > 0.02 && rmo.collapse.at60.labelOpacity < 0.98 &&
      rmo.collapse.at60.expandedBrandOpacity > 0.02 && rmo.collapse.at60.expandedBrandOpacity < 0.98 &&
      rmo.collapse.at60.compactOpacity === 0 && rmo.collapse.at60.compactVisibility === 'hidden' &&
      rmo.collapse.at60.headerX < 0 && rmo.collapse.at60.headerX > -14 &&
      rmo.collapse.at60.groupX < 0 && rmo.collapse.at60.groupX > -14 &&
      rmo.collapse.at60.footerX < 0 && rmo.collapse.at60.footerX > -14 &&
      rmo.collapse.at60.btnX < 16 && rmo.collapse.at60.btnX > 2 && rmo.collapse.at60.btnW > 44 && rmo.collapse.at60.btnW < 223 && rmo.collapse.at60.btnH === 44 &&
      rmo.collapse.at140.labelOpacity === 0 && rmo.collapse.at140.labelDisplay === 'block' && rmo.collapse.at140.labelW === 0 &&
      rmo.collapse.at140.compactVisibility === 'visible' && rmo.collapse.at140.compactOpacity > 0.1 &&
      rmo.collapse.at140.expandedBrandVisibility === 'hidden' && rmo.collapse.at140.expandedBrandOpacity === 0 &&
      rmo.collapse.final.state === 'collapsed' && rmo.collapse.final.asideW === 48 && rmo.collapse.final.gapW === 48 &&
      rmo.collapse.final.labelOpacity === 0 && rmo.collapse.final.labelDisplay === 'block' && rmo.collapse.final.labelText === 'Klien' && rmo.collapse.final.labelW === 0 &&
      rmo.collapse.final.expandedBrandVisibility === 'hidden' && rmo.collapse.final.expandedBrandOpacity === 0 &&
      rmo.collapse.final.compactVisibility === 'visible' && rmo.collapse.final.compactOpacity === 1 &&
      rmo.collapse.final.headerX === -14 && rmo.collapse.final.groupX === -14 && rmo.collapse.final.footerX === -14 &&
      rmo.collapse.final.btnX === 2 && rmo.collapse.final.btnW === 44 && rmo.collapse.final.btnH === 44 &&
      JSON.stringify(widthTargets(rmo.expand.anims)) === JSON.stringify(['sidebar-container', 'sidebar-gap']) &&
      JSON.stringify(translateTargets(rmo.expand.anims)) === JSON.stringify(['sidebar-footer', 'sidebar-group', 'sidebar-header']) &&
      anim(rmo.expand.anims, 'opacity', 150, 75).length >= 9 &&
      anim(rmo.expand.anims, 'opacity', 100, 0).length >= 1 &&
      scopedLayout(rmo.expand.anims) &&
      rmo.expand.at100.asideW > 60 && rmo.expand.at100.asideW < 250 && Math.abs(rmo.expand.at100.asideW - rmo.expand.at100.gapW) <= 0.2 &&
      rmo.expand.at100.labelOpacity > 0.02 && rmo.expand.at100.labelOpacity < 0.98 &&
      rmo.expand.at100.expandedBrandOpacity > 0.02 && rmo.expand.at100.expandedBrandOpacity < 0.98 &&
      rmo.expand.at100.headerX < 0 && rmo.expand.at100.headerX > -14 &&
      rmo.expand.at100.btnX < 16 && rmo.expand.at100.btnX > 2 && rmo.expand.at100.btnW > 44 && rmo.expand.at100.btnW < 223 &&
      rmo.expand.final.state === 'expanded' && rmo.expand.final.asideW === 256 && rmo.expand.final.gapW === 256 &&
      rmo.expand.final.labelOpacity === 1 && rmo.expand.final.expandedBrandVisibility === 'visible' && rmo.expand.final.expandedBrandOpacity === 1 &&
      rmo.expand.final.compactVisibility === 'hidden' && rmo.expand.final.compactOpacity === 0 &&
      rmo.expand.final.headerX === 0 && rmo.expand.final.groupX === 0 && rmo.expand.final.footerX === 0 &&
      rmo.expand.final.btnX === 16 && rmo.expand.final.btnW === 223 && rmo.expand.final.btnH === 44,
    { collapse: { anims: rmo.collapse.anims, at60: rmo.collapse.at60, at140: rmo.collapse.at140, final: rmo.collapse.final }, expand: { anims: rmo.expand.anims, at100: rmo.expand.at100, final: rmo.expand.final } },
  );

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
  /* ---------- Shell avatars (DESIGN r6 AvatarApp kit parity + pill radius token) ---------- */
  const avatars = await (async () => {
    const read = () =>
      page.evaluate(() => {
        const measure = (id) => {
          const el = document.getElementById(id);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          const after = getComputedStyle(el, '::after');
          const fb = el.querySelector('[data-slot="avatar-fallback"]');
          const fcs = fb ? getComputedStyle(fb) : null;
          return {
            slot: el.getAttribute('data-slot'),
            uiId: el.getAttribute('data-ui-id'),
            type: el.getAttribute('data-type'),
            size: el.getAttribute('data-size'),
            w: +r.width.toFixed(1),
            h: +r.height.toFixed(1),
            radius: cs.borderRadius,
            bg: cs.backgroundColor,
            color: cs.color,
            ringWidth: after.borderTopWidth,
            ringColor: after.borderTopColor,
            ringRadius: after.borderTopLeftRadius,
            text: fb?.textContent?.trim() ?? null,
            font: fcs ? parseFloat(fcs.fontSize) : null,
            weight: fcs?.fontWeight ?? null,
            fallbackRadius: fcs?.borderRadius ?? null,
          };
        };
        const chip = [...document.querySelectorAll('header span')].find((s) => s.textContent?.trim() === 'Studio Averil');
        return {
          state: document.querySelector('[data-slot="sidebar"]')?.getAttribute('data-state'),
          header: measure('workspace-header-avatar'),
          profile: measure('workspace-profile-avatar'),
          rail: measure('workspace-rail-avatar'),
          chipRadius: chip ? getComputedStyle(chip).borderRadius : null,
        };
      });
    const expanded = await read();
    await page.locator('[data-sidebar="trigger"]').click();
    await page.waitForTimeout(340);
    const collapsed = await read();
    await page.locator('[data-sidebar="trigger"]').click();
    await page.waitForTimeout(340);
    const restored = await read();
    return { expanded, collapsed, restored };
  })();
  report.shell.avatars = avatars;
  const avatarOk = (a, w, size, text) =>
    Boolean(a) &&
    a.slot === 'avatar' &&
    a.type === 'initials' &&
    a.size === size &&
    a.w === w &&
    a.h === w &&
    a.radius === '999px' &&
    a.fallbackRadius === '999px' &&
    a.bg === 'rgb(226, 232, 240)' &&
    a.color === 'rgb(30, 41, 59)' &&
    a.ringWidth === '1px' &&
    a.ringColor === 'rgb(229, 234, 242)' &&
    a.ringRadius === '999px' &&
    a.text === text &&
    a.font === 12 &&
    a.weight === '500';
  check(
    'shell.avatars',
    avatarOk(avatars.expanded.header, 32, 'sm', 'SA') &&
      avatars.expanded.header.uiId === 'workspace-header-avatar' &&
      avatarOk(avatars.expanded.profile, 36, 'default', 'SA') &&
      avatars.expanded.profile.uiId === 'workspace-profile-avatar' &&
      avatars.expanded.rail === null &&
      avatars.expanded.chipRadius === '999px' &&
      avatars.expanded.state === 'expanded' &&
      avatarOk(avatars.collapsed.header, 32, 'sm', 'SA') &&
      avatars.collapsed.profile === null &&
      avatarOk(avatars.collapsed.rail, 36, 'default', 'SA') &&
      avatars.collapsed.rail.uiId === 'workspace-rail-avatar' &&
      avatars.collapsed.chipRadius === '999px' &&
      avatars.collapsed.state === 'collapsed' &&
      avatarOk(avatars.restored.header, 32, 'sm', 'SA') &&
      avatarOk(avatars.restored.profile, 36, 'default', 'SA') &&
      avatars.restored.rail === null &&
      avatars.restored.state === 'expanded',
    avatars,
  );
  /* ---------- DESIGN text role tokens survive cn merges (FIX-C) ---------- */
  const badgeType = await page.evaluate(() => {
    const badge = document.querySelector('main [data-tone]');
    if (!badge) return null;
    const cs = getComputedStyle(badge);
    return {
      text: badge.textContent?.trim() ?? null,
      font: parseFloat(cs.fontSize),
      line: parseFloat(cs.lineHeight),
      weight: cs.fontWeight,
      color: cs.color,
      bg: cs.backgroundColor,
      radius: cs.borderRadius,
    };
  });
  report.typography = { badge: badgeType };
  check(
    'typography.badge',
    Boolean(badgeType) &&
      /^\d+$/.test(badgeType.text ?? '') &&
      badgeType.font === 12 &&
      badgeType.line === 12 &&
      badgeType.weight === '600' &&
      badgeType.color === 'rgb(30, 41, 59)' &&
      badgeType.bg === 'rgb(241, 245, 249)' &&
      badgeType.radius === '999px',
    badgeType,
  );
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
  const rmRail = await rm.evaluate(() => new Promise((resolve) => {
    const q = (s) => document.querySelector(s);
    const read = () => {
      const aside = q('[data-slot="sidebar-container"]');
      const gap = q('[data-slot="sidebar-gap"]');
      const header = q('[data-slot="sidebar-header"]');
      const label = q('aside nav a[href="/clients"] span');
      const btn = q('aside nav a[href="/clients"]');
      const brandWrap = document.querySelectorAll('[data-slot="sidebar-header"] .grid > div');
      const compactInner = brandWrap[1] ? brandWrap[1].firstElementChild : null;
      const cs = (el) => getComputedStyle(el);
      return {
        state: q('[data-slot="sidebar"]')?.getAttribute('data-state'),
        asideW: +aside.getBoundingClientRect().width.toFixed(1),
        gapW: +gap.getBoundingClientRect().width.toFixed(1),
        headerX: +header.getBoundingClientRect().x.toFixed(1),
        btnW: +btn.getBoundingClientRect().width.toFixed(1),
        btnH: +btn.getBoundingClientRect().height.toFixed(1),
        labelOpacity: +(+cs(label).opacity).toFixed(2),
        compactVisibility: cs(compactInner).visibility,
        compactOpacity: +(+cs(compactInner).opacity).toFixed(2),
        asideDuration: cs(aside).transitionDuration,
        asideDelay: cs(aside).transitionDelay,
        gapDuration: cs(gap).transitionDuration,
        gapDelay: cs(gap).transitionDelay,
        labelDuration: cs(label).transitionDuration,
        labelDelay: cs(label).transitionDelay,
        compactDuration: cs(compactInner).transitionDuration,
        compactDelay: cs(compactInner).transitionDelay,
        running: document.getAnimations().filter((a) => a instanceof CSSTransition).length,
      };
    };
    const before = read();
    q('[data-sidebar="trigger"]').click();
    requestAnimationFrame(() => {
      const collapsed = read();
      q('[data-sidebar="trigger"]').click();
      requestAnimationFrame(() => resolve({ before, collapsed, expanded: read() }));
    });
  }));
  await rm.getByRole('button', { name: 'Jalankan cek agent' }).click();
  await rm.waitForTimeout(200);
  const rmBusy = await rm.evaluate(() => {
    const btn = [...document.querySelectorAll('main button')].find((b) => b.textContent?.includes('Sedang mengevaluasi'));
    const svg = btn?.querySelector('svg');
    const s = svg ? getComputedStyle(svg) : null;
    return { animation: s?.animationName, duration: s?.animationDuration, iteration: s?.animationIterationCount };
  });
  report.reducedMotion = { ...rmBase, spinner: rmBusy, rail: rmRail };
  check('reducedMotion.pageEnter', rmBase.pageAnimation === 'none', rmBase);
  check('reducedMotion.spinner', rmBusy.animation === 'spin' && rmBusy.duration === '0.7s' && rmBusy.iteration === 'infinite', rmBusy);
  const rr = rmRail;
  check(
    'reducedMotion.rail',
    rr.before.state === 'expanded' && rr.before.asideW === 256 && rr.before.gapW === 256 &&
      rr.collapsed.state === 'collapsed' && rr.collapsed.asideW === 48 && rr.collapsed.gapW === 48 &&
      rr.collapsed.labelOpacity === 0 && rr.collapsed.compactVisibility === 'visible' && rr.collapsed.compactOpacity === 1 &&
      rr.collapsed.headerX === -14 && rr.collapsed.btnW === 44 && rr.collapsed.btnH === 44 && rr.collapsed.running === 0 &&
      rr.collapsed.asideDuration === '0s' && rr.collapsed.asideDelay === '0s' && rr.collapsed.gapDuration === '0s' && rr.collapsed.gapDelay === '0s' &&
      rr.collapsed.labelDuration === '0s' && rr.collapsed.labelDelay === '0s' && rr.collapsed.compactDuration === '0s' && rr.collapsed.compactDelay === '0s' &&
      rr.before.asideDuration === '0s' && rr.before.gapDuration === '0s' && rr.before.labelDuration === '0s' && rr.before.compactDuration === '0s' &&
      rr.expanded.state === 'expanded' && rr.expanded.asideW === 256 && rr.expanded.gapW === 256 &&
      rr.expanded.labelOpacity === 1 && rr.expanded.compactVisibility === 'hidden' && rr.expanded.headerX === 0 && rr.expanded.running === 0,
    rmRail,
  );
  await rm.getByText('Cek selesai.').waitFor({ timeout: 10000 });
  await rmCtx.close();
  await setFixture('default');

  /* ---------- Rail logout error notice escapes the clipped sidebar (DESIGN r5 overflow) ---------- */
  const logoutCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const lo = await login(logoutCtx);
  await goto(lo, '/');
  const railState = await lo.evaluate(() => document.querySelector('[data-slot="sidebar"]')?.getAttribute('data-state'));
  if (railState !== 'collapsed') {
    await lo.locator('[data-sidebar="trigger"]').click();
    await lo.waitForTimeout(360);
  }
  await lo.route('**/api/auth/logout', (route) =>
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Gagal keluar dari perangkat ini. Coba lagi.' }),
    }),
  );
  await lo.locator('aside button[aria-label="Keluar dari perangkat ini"]').click();
  await lo.waitForSelector('[data-slot="logout-notice"]', { timeout: 5000 });
  const railLogoutNotice = await lo.evaluate(() => {
    const notice = document.querySelector('[data-slot="logout-notice"]');
    const aside = document.querySelector('[data-slot="sidebar-container"]');
    const btn = aside?.querySelector('button[aria-label="Keluar dari perangkat ini"]');
    const r = notice.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    const ar = aside.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return {
      railState: document.querySelector('[data-slot="sidebar"]')?.getAttribute('data-state'),
      text: notice.textContent,
      role: notice.getAttribute('role'),
      parentIsBody: notice.parentElement === document.body,
      position: getComputedStyle(notice).position,
      left: +r.left.toFixed(1),
      top: +r.top.toFixed(1),
      right: +r.right.toFixed(1),
      bottom: +r.bottom.toFixed(1),
      width: +r.width.toFixed(1),
      height: +r.height.toFixed(1),
      buttonRight: +br.right.toFixed(1),
      asideRight: +ar.right.toFixed(1),
      asideOverflow: getComputedStyle(aside).overflow,
      outsideAside: r.left >= ar.right,
      withinViewport: r.left >= 0 && r.top >= 0 && r.right <= window.innerWidth && r.bottom <= window.innerHeight,
      hitInside: Boolean(hit && (hit === notice || notice.contains(hit))),
    };
  });
  await capture(lo, 'state_sidebar_rail_logout_error_1280x800', { fullPage: false });
  report.shell.railLogoutNotice = railLogoutNotice;
  check(
    'shell.rail.logoutNotice',
    railLogoutNotice.railState === 'collapsed' &&
      railLogoutNotice.text === 'Gagal keluar dari perangkat ini. Coba lagi.' &&
      railLogoutNotice.role === 'alert' &&
      railLogoutNotice.parentIsBody &&
      railLogoutNotice.position === 'fixed' &&
      railLogoutNotice.asideOverflow === 'hidden' &&
      railLogoutNotice.outsideAside &&
      railLogoutNotice.withinViewport &&
      railLogoutNotice.hitInside &&
      railLogoutNotice.buttonRight === 46 &&
      railLogoutNotice.left === 54 &&
      railLogoutNotice.width === 240 &&
      railLogoutNotice.height >= 40,
    railLogoutNotice,
  );
  await logoutCtx.close();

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
