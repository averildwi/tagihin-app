/* Page-region entrance and loading→loaded swap verification (DESIGN r4 / FIX-P, built on FIX-L / FIX-L2).
 * Proves every workspace route animates the page region once, keeps the same region node across the
 * Suspense skeleton→content swap (no second entrance), and starts the skeleton pulse at full opacity.
 * Usage: node design/evidence/07/enter-motion/verify.mjs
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

const report = {
  suite: 'enter-motion',
  generatedAt: new Date().toISOString(),
  app: APP,
  checks: [],
  failures: [],
  routes: [],
  queryNavigation: null,
  reducedMotion: null,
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

function watch(page) {
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) {
      report.consoleErrors.push(`console: ${m.text().slice(0, 200)}`);
    }
  });
  page.on('pageerror', (e) => report.consoleErrors.push(`pageerror: ${String(e).slice(0, 200)}`));
}

async function login(context) {
  await setFixture('default');
  const page = await context.newPage();
  watch(page);
  await page.goto(`${APP}/login`, { waitUntil: 'networkidle' });
  await page.fill('#login-email', 'demo@tagihin.test');
  await page.fill('#login-password', 'rahasia123');
  await Promise.all([
    page.waitForURL((u) => u.pathname === '/', { timeout: 20000 }),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForSelector('main h1', { timeout: 20000 });
  await page.close();
}

const ROUTES = [
  { key: 'dashboard', path: '/', scenario: 'default', delay: { readsDelayMs: 1600 } },
  { key: 'clients', path: '/clients', scenario: 'clients_filled', delay: { readsDelayMs: 1600 } },
  { key: 'projects', path: '/projects', scenario: 'projects_filled', delay: { readsDelayMs: 1600 } },
  { key: 'project_detail', path: '/projects/c0ffee00-0000-4000-8000-000000000201', scenario: 'project_detail', delay: { readsDelayMs: 1600 } },
  { key: 'invoices', path: '/invoices', scenario: 'invoices_filled', delay: { readsDelayMs: 1600 } },
  { key: 'invoice_manage', path: '/invoices/manage/11111111-1111-4111-8111-111111111111', scenario: 'invoice_open', delay: { readsDelayMs: 1600 } },
  { key: 'proposals', path: '/proposals', scenario: 'proposals_filled', delay: { readsDelayMs: 1600 } },
  { key: 'proposal_review', path: '/proposals/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', scenario: 'proposal_filled', delay: { readsDelayMs: 1600 } },
  { key: 'payments', path: '/payments', scenario: 'payments_filled', delay: { readsDelayMs: 1600 } },
  { key: 'audit', path: '/audit', scenario: 'audit_filled', delay: { readsDelayMs: 1600 } },
  // The workspace layout awaits /auth/me, so the security fallback is only observable on client-side navigation (as in PG-WS-11).
  { key: 'security', path: '/settings/security', scenario: 'security_filled', delay: { securityDelayMs: 1600 }, clientNav: true },
];

async function readRegion(page) {
  return page.evaluate(() => {
    const region = document.querySelector('main .page-enter');
    if (!region) return null;
    region.setAttribute('data-enter-probe', 'region');
    const style = getComputedStyle(region);
    return {
      tag: region.tagName.toLowerCase(),
      animationName: style.animationName,
      animationDuration: style.animationDuration,
      count: document.querySelectorAll('main .page-enter').length,
    };
  });
}

async function readLoading(page) {
  return page.evaluate(() => {
    const loading = document.querySelector('main [aria-busy="true"]');
    if (!loading) return null;
    const region = document.querySelector('main .page-enter');
    loading.setAttribute('data-enter-probe', 'loading');
    const style = getComputedStyle(loading);
    const skeleton = document.querySelector('main [class*="skeleton-pulse"]');
    const skeletonStyle = skeleton ? getComputedStyle(skeleton) : null;
    return {
      tag: loading.tagName.toLowerCase(),
      hasPageEnter: loading.classList.contains('page-enter'),
      insideRegion: Boolean(region && region.contains(loading)),
      animationName: style.animationName,
      animationDuration: style.animationDuration,
      skeletons: document.querySelectorAll('main [class*="skeleton-pulse"]').length,
      skeletonAnimation: skeletonStyle?.animationName ?? null,
      skeletonOpacity: skeletonStyle ? Number(Number.parseFloat(skeletonStyle.opacity).toFixed(3)) : null,
    };
  });
}

async function readResolved(page) {
  // Let the 400 ms page-region entrance finish before reading.
  await page.waitForTimeout(520);
  return page.evaluate(() => {
    const region = document.querySelector('main .page-enter');
    const probeRegion = document.querySelector('[data-enter-probe="region"]');
    const style = region ? getComputedStyle(region) : null;
    const pageEnterEls = [...document.querySelectorAll('main, main *')]
      .filter((el) => getComputedStyle(el).animationName === 'page-enter')
      .map((el) => `${el.tagName.toLowerCase()}:${(el.getAttribute('class') || '').slice(0, 40)}`);
    const loading = document.querySelector('[data-enter-probe="loading"]');
    return {
      count: document.querySelectorAll('main .page-enter').length,
      regionSameNode: Boolean(region && probeRegion && region === probeRegion),
      regionAnimation: style?.animationName ?? null,
      pageEnterEls,
      loadingGone: !loading,
      h1: document.querySelector('main h1')?.textContent?.trim() ?? null,
      busyPageEnter: document.querySelectorAll('main .page-enter[aria-busy="true"]').length,
    };
  });
}

async function waitForResolved(page) {
  await page.waitForFunction(() => {
    const loading = document.querySelector('[data-enter-probe="loading"]');
    return !loading && Boolean(document.querySelector('main h1'));
  }, null, { timeout: 15000 });
}

const browser = await chromium.launch();
try {
  await setFixture('default');
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await login(context);

  for (const route of ROUTES) {
    await setFixture(route.scenario, route.delay);
    const page = await context.newPage();
    watch(page);
    let region = null;
    let loading = null;
    let resolved = null;
    let error = null;
    try {
      if (route.clientNav) {
        await page.goto(`${APP}/`, { waitUntil: 'networkidle' });
        await page.waitForSelector('main h1', { timeout: 15000 });
        await page.locator(`aside a[href="${route.path}"]`).click();
      } else {
        await page.goto(`${APP}${route.path}`, { waitUntil: 'commit' });
      }
      await page.waitForSelector('main [aria-busy="true"]', { timeout: 8000 });
      region = await readRegion(page);
      loading = await readLoading(page);
      await waitForResolved(page);
      resolved = await readResolved(page);
    } catch (e) {
      error = String(e).slice(0, 240);
    }
    await page.close();
    const pass = Boolean(
      region &&
        loading &&
        resolved &&
        region.count === 1 &&
        region.animationName === 'page-enter' &&
        !loading.hasPageEnter &&
        loading.insideRegion &&
        loading.animationName === 'none' &&
        resolved.count === 1 &&
        resolved.regionSameNode &&
        resolved.regionAnimation === 'page-enter' &&
        resolved.pageEnterEls.length === 1 &&
        resolved.loadingGone &&
        resolved.busyPageEnter === 0 &&
        resolved.h1,
    );
    report.routes.push({ route: route.key, path: route.path, scenario: route.scenario, pass, region, loading, resolved, error });
    check(`route.${route.key}`, pass, { region, loading, resolved, error });
  }

  // The loading skeleton must not fade in before the content swap: its pulse starts at full opacity.
  const pulses = report.routes.map((r) => ({
    route: r.route,
    animation: r.loading?.skeletonAnimation ?? null,
    opacity: r.loading?.skeletonOpacity ?? null,
  }));
  check(
    'skeleton.pulseStartsFull',
    pulses.every((p) => p.animation === 'skeleton-pulse' && p.opacity !== null && p.opacity >= 0.85),
    pulses,
  );

  // Same-pathname query navigation keeps the page region mounted (no second entrance on filter/pagination).
  await setFixture('default');
  {
    const page = await context.newPage();
    watch(page);
    let info = null;
    try {
      await page.goto(`${APP}/?limit=2`, { waitUntil: 'networkidle' });
      await page.waitForSelector('main h1', { timeout: 15000 });
      await page.waitForTimeout(250);
      const before = await readRegion(page);
      await page.evaluate(() => {
        window.__pageEnterStarts = 0;
        document.addEventListener('animationstart', (event) => {
          if (event.animationName === 'page-enter') window.__pageEnterStarts += 1;
        }, true);
      });
      await page.locator('a[aria-label="Halaman berikutnya"]').click();
      await page.waitForURL((url) => url.searchParams.get('page') === '2', { timeout: 10000 });
      await page.waitForTimeout(900);
      const after = await page.evaluate(() => {
        const region = document.querySelector('main .page-enter');
        const probe = document.querySelector('[data-enter-probe="region"]');
        return {
          count: document.querySelectorAll('main .page-enter').length,
          regionSameNode: Boolean(region && probe && region === probe),
          pageEnterStarts: window.__pageEnterStarts ?? null,
          rowCount: document.querySelectorAll('main ol > li').length,
          pageText: document.querySelector('nav[aria-label="Halaman antrean tindakan"] p')?.textContent?.trim() ?? null,
        };
      });
      info = { before, after, url: page.url() };
    } catch (e) {
      info = { error: String(e).slice(0, 240) };
    }
    await page.close();
    report.queryNavigation = info;
    check(
      'queryNavigation.keepsRegion',
      Boolean(
        info.before &&
          info.after &&
          info.before.count === 1 &&
          info.after.count === 1 &&
          info.after.regionSameNode &&
          info.after.pageEnterStarts === 0 &&
          info.after.rowCount === 2 &&
          info.url?.includes('page=2'),
      ),
      info,
    );
  }

  // Reduced motion: the page-region entrance and skeleton pulse are skipped; the swap still never replays.
  const rmContext = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  await login(rmContext);
  await setFixture('default', { readsDelayMs: 1600 });
  const rmPage = await rmContext.newPage();
  watch(rmPage);
  await rmPage.goto(`${APP}/`, { waitUntil: 'commit' });
  await rmPage.waitForSelector('main [aria-busy="true"]', { timeout: 8000 });
  const rmRegion = await readRegion(rmPage);
  const rmLoading = await readLoading(rmPage);
  await waitForResolved(rmPage);
  const rmResolved = await readResolved(rmPage);
  report.reducedMotion = { region: rmRegion, loading: rmLoading, resolved: rmResolved };
  check(
    'reducedMotion.noEntrance',
    Boolean(
      rmRegion &&
        rmLoading &&
        rmResolved &&
        rmRegion.animationName === 'none' &&
        rmLoading.animationName === 'none' &&
        rmLoading.insideRegion &&
        rmLoading.skeletonAnimation === 'none' &&
        rmResolved.regionSameNode &&
        rmResolved.count === 1 &&
        rmResolved.regionAnimation === 'none' &&
        rmResolved.pageEnterEls.length === 0 &&
        rmResolved.loadingGone,
    ),
    report.reducedMotion,
  );
  await rmContext.close();
  await context.close();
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
console.log(`\nenter-motion 07: ${report.passed}/${report.total} checks passed, failures=${failures}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
