/* PG-AUTH-1 Login 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-AUTH-1/verify.mjs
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
  pg: 'PG-AUTH-1',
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
    body: JSON.stringify({ name, delayMs: 0, readsDelayMs: 0, agentDelayMs: 0, authDelayMs: 0, ...extra }),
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
  const rect = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return {
      top: round(r.top), bottom: round(r.bottom), height: round(r.height), width: round(r.width), left: round(r.left),
      radius: s.borderRadius, padding: s.padding,
    };
  };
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
    card: rect('main section'),
    brandMark: document.querySelectorAll('main > svg, main > span svg').length,
    bodyFont: getComputedStyle(document.body).fontFamily,
    canvas: getComputedStyle(document.body).backgroundColor,
  };
};

const browser = await chromium.launch();
async function fresh(viewport = { width: 1280, height: 800 }, options = {}) {
  const context = await browser.newContext({ viewport, ...options });
  const page = await context.newPage();
  watch(page, report.consoleErrors);
  return { context, page };
}

try {
  await setFixture('default');

  /* ---------- Default: captures + geometry at four viewports ---------- */
  for (const [name, width, height] of [
    ['1280x800', 1280, 800],
    ['1024x768', 1024, 768],
    ['768x1024', 768, 1024],
    ['360x640', 360, 640],
  ]) {
    const { context, page } = await fresh({ width, height });
    await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    await capture(page, `login_default_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.oneH1`, g.h1 === 1 && g.h1Text === 'Masuk ke Tagihin', { h1: g.h1, text: g.h1Text });
    check(`geometry.${name}.onePrimary`, g.filledPrimary === 1, g.filledPrimary);
    check(`geometry.${name}.brandFont`, /jakarta/i.test(g.bodyFont) && g.brandMark >= 1 && g.canvas === 'rgb(248, 250, 252)', { font: g.bodyFont, mark: g.brandMark, canvas: g.canvas });
    if (name === '1280x800') {
      check('auth.card', g.card && Math.round(g.card.width) === 424 && g.card.radius === '20px' && g.card.padding === '32px', g.card);
    }
    if (name === '360x640') {
      check('auth.card.mobile', g.card && Math.round(g.card.width) === 328 && g.card.radius === '20px' && g.card.padding === '24px 20px', g.card);
    }
    await context.close();
  }

  /* ---------- Copy + expired notice ---------- */
  {
    const { context, page } = await fresh();
    const requests = [];
    page.on('request', (r) => {
      if (r.url().includes('/api/auth/session-expired')) requests.push(r.url());
    });
    await page.goto(`${APP}/login?expired=1`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    await page.waitForTimeout(300);
    const copy = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      desc: document.querySelector('main section p')?.textContent?.trim(),
      footer: [...document.querySelectorAll('main > p')].map((p) => p.textContent?.trim()).join(' | '),
      notice: document.querySelector('[role="status"]')?.textContent?.replace(/\s+/g, ' ').trim(),
    }));
    report.states.copy = copy;
    check('copy.default', copy.h1 === 'Masuk ke Tagihin' && copy.desc === 'Gunakan email dan kata sandi akun yang diberikan untuk workspace kamu.' && copy.footer.includes('Tagihin · Workspace penagihan untuk freelancer Indonesia.'), copy);
    check('state.expired', copy.notice?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.') && requests.length === 1, { notice: copy.notice, requests: requests.length });
    await capture(page, 'state_expired_1280x800');
    await context.close();
  }

  /* ---------- Local validation ---------- */
  {
    const { context, page } = await fresh();
    await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await page.waitForTimeout(200);
    const empty = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('[role="alert"]')].map((a) => a.textContent?.replace(/\s+/g, ' ').trim()),
      emailInvalid: document.querySelector('#login-email')?.getAttribute('aria-invalid'),
      emailDescribed: document.querySelector('#login-email')?.getAttribute('aria-describedby'),
      focus: document.activeElement?.id,
      passwordCleared: document.querySelector('#login-password')?.value,
    }));
    report.states.localValidation = empty;
    check('state.localRequired', empty.alerts.includes('Email wajib diisi.') && empty.alerts.includes('Kata sandi wajib diisi.') && empty.emailInvalid === 'true' && empty.emailDescribed === 'login-email-error' && empty.focus === 'login-email', empty);
    await capture(page, 'state_validation_1280x800');

    await page.fill('#login-email', 'bukan-email');
    await page.fill('#login-password', 'rahasia');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await page.waitForTimeout(200);
    report.states.localEmail = await page.locator('[role="alert"]').allTextContents();
    check('state.localEmail', report.states.localEmail.some((t) => t.includes('Gunakan alamat email yang valid.')), report.states.localEmail);

    await page.fill('#login-email', 'demo@tagihin.test');
    await page.fill('#login-password', 'a'.repeat(129));
    await page.getByRole('button', { name: 'Masuk' }).click();
    await page.waitForTimeout(200);
    report.states.localPassword = await page.locator('[role="alert"]').allTextContents();
    check('state.localPassword', report.states.localPassword.some((t) => t.includes('Kata sandi maksimal 128 karakter.')), report.states.localPassword);
    await context.close();
  }

  /* ---------- Submitting, success, already-authenticated, returnTo ---------- */
  {
    await setFixture('default', { authDelayMs: 900 });
    const { context, page } = await fresh();
    await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
    await page.fill('#login-email', 'demo@tagihin.test');
    await page.fill('#login-password', 'rahasia123');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await page.waitForTimeout(200);
    const busy = await page.evaluate(() => {
      const btn = document.querySelector('button[type="submit"]');
      const spinner = btn?.querySelector('svg');
      const email = document.querySelector('#login-email');
      return {
        text: btn?.textContent?.trim(),
        disabled: btn?.disabled,
        ariaBusy: btn?.getAttribute('aria-busy'),
        spinner: spinner ? getComputedStyle(spinner).animationName : null,
        inputsDisabled: email?.disabled,
      };
    });
    report.states.submitting = busy;
    check('state.submitting', busy.text === 'Memeriksa.' && busy.disabled && busy.ariaBusy === 'true' && busy.spinner === 'spin' && busy.inputsDisabled === true, busy);
    await capture(page, 'state_submitting_1280x800');
    await page.waitForURL((url) => url.pathname === '/', { timeout: 15000 });
    await page.waitForSelector('main h1');
    await page.waitForLoadState('networkidle');
    check('interaction.loginSuccess', (await page.locator('main h1').textContent())?.trim() === 'Dashboard' && (await page.locator('aside').count()) === 1, page.url());

    await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/', { timeout: 10000 });
    check('interaction.alreadyAuthenticated', new URL(page.url()).pathname === '/', page.url());
    await page.goto(`${APP}/login?returnTo=%2F%3Flimit%3D2`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/' && url.searchParams.get('limit') === '2', { timeout: 10000 });
    check('interaction.alreadyAuthenticatedReturnTo', new URL(page.url()).pathname === '/' && new URL(page.url()).searchParams.get('limit') === '2', page.url());
    await context.close();
  }

  for (const [label, returnTo, expectSearch, expectPath] of [
    ['safe', '/login?returnTo=%2F%3Flimit%3D2', 'limit=2', '/'],
    ['external', '/login?returnTo=https%3A%2F%2Fevil.example', '', '/'],
  ]) {
    await setFixture('default');
    const { context, page } = await fresh();
    await page.goto(`${APP}${returnTo}`, { waitUntil: 'domcontentloaded' });
    await page.fill('#login-email', 'demo@tagihin.test');
    await page.fill('#login-password', 'rahasia123');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await page.waitForURL((url) => url.pathname === expectPath && url.searchParams.get('limit') === (expectSearch ? '2' : null), { timeout: 15000 });
    await page.waitForSelector('main h1');
    if (label === 'safe') await capture(page, 'after_login_returnTo_1280x800');
    check(`interaction.returnTo.${label}`, new URL(page.url()).origin === APP && new URL(page.url()).pathname === expectPath && (expectSearch ? new URL(page.url()).searchParams.get('limit') === '2' : new URL(page.url()).search === ''), page.url());
    await context.close();
  }

  /* ---------- Failure states ---------- */
  const failureCases = [
    ['auth_invalid', 'invalid', 'Tidak bisa masuk. Periksa email dan kata sandi.', { emailKept: true }],
    ['auth_disabled', 'disabled', 'Tidak bisa masuk. Periksa email dan kata sandi.', { emailKept: true }],
    ['auth_429', 'rateLimit', 'Terlalu banyak percobaan. Coba lagi nanti.', {}],
    ['auth_500', 'serverError', 'Belum bisa masuk. Periksa koneksi lalu coba lagi.', {}],
    ['auth_network', 'network', 'Belum bisa masuk. Periksa koneksi lalu coba lagi.', {}],
  ];
  for (const [scenario, name, expected, opts] of failureCases) {
    await setFixture(scenario);
    const { context, page } = await fresh();
    await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
    await page.fill('#login-email', 'demo@tagihin.test');
    await page.fill('#login-password', 'salah-sekali');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await page.getByRole('alert').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(200);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('[role="alert"]')].map((a) => a.textContent?.replace(/\s+/g, ' ').trim()),
      email: document.querySelector('#login-email')?.value,
      password: document.querySelector('#login-password')?.value,
      focus: document.activeElement?.id,
      buttonDisabled: document.querySelector('button[type="submit"]')?.disabled,
    }));
    report.states[name] = state;
    const ok = state.alerts.some((a) => a?.includes(expected)) && state.buttonDisabled === false && (opts.emailKept ? state.email === 'demo@tagihin.test' && state.password === '' && state.focus === 'login-password' : true);
    check(`state.${name}`, ok, state);
    await capture(page, `state_${name}_1280x800`);
    await context.close();
  }
  await setFixture('default');

  {
    await setFixture('auth_400');
    const { context, page } = await fresh();
    await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
    await page.fill('#login-email', 'demo@tagihin.test');
    await page.fill('#login-password', 'rahasia123');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await page.waitForTimeout(600);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('[role="alert"]')].map((a) => a.textContent?.replace(/\s+/g, ' ').trim()),
      emailDescribed: document.querySelector('#login-email')?.getAttribute('aria-describedby'),
      focus: document.activeElement?.id,
    }));
    report.states.serverFields = state;
    check('state.serverFields', state.alerts.some((a) => a?.includes('Gunakan alamat email yang valid.')) && state.emailDescribed === 'login-email-error' && state.focus === 'login-email', state);
    await capture(page, 'state_server_fields_1280x800');
    await context.close();
    await setFixture('default');
  }

  /* ---------- Root 404 ---------- */
  {
    const { context, page } = await fresh();
    await page.goto(`${APP}/halaman-tidak-ada`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    const notFound = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      aside: document.querySelectorAll('aside').length,
      brandMark: document.querySelectorAll('main svg[viewBox="0 0 40 40"]').length,
      backHref: [...document.querySelectorAll('a')].find((a) => a.textContent?.includes('Kembali ke Tagihin'))?.getAttribute('href'),
      soft: [...document.querySelectorAll('a')].some((a) => a.textContent?.includes('Kembali ke Tagihin') && getComputedStyle(a).backgroundColor === 'rgb(241, 245, 249)'),
    }));
    report.states.notFound = notFound;
    check('state.notFound', notFound.h1 === 'Halaman tidak ditemukan' && notFound.aside === 0 && notFound.brandMark >= 1 && notFound.backHref === '/' && notFound.soft, notFound);
    await capture(page, 'state_notfound_1280x800');
    const g = await page.evaluate(geometry);
    report.metrics.notFound1280 = g;
    check('geometry.notFound.overflow', g.overflowX <= 0 && g.smallTargets.length === 0 && g.tinyTexts.length === 0 && g.contrastFailures.length === 0, { overflow: g.overflowX, small: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(200);
    await capture(page, 'state_notfound_360x640');
    const g360 = await page.evaluate(geometry);
    report.metrics.notFound360 = g360;
    check('geometry.notFound.360', g360.overflowX <= 0 && g360.smallTargets.length === 0, { overflow: g360.overflowX, small: g360.smallTargets });
    await context.close();
  }

  /* ---------- Keyboard ---------- */
  {
    const { context, page } = await fresh();
    await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => ({ id: document.activeElement?.id, tag: document.activeElement?.tagName }));
    await page.keyboard.press('Tab');
    const second = await page.evaluate(() => ({ id: document.activeElement?.id }));
    await page.keyboard.press('Tab');
    const third = await page.evaluate(() => ({
      tag: document.activeElement?.tagName,
      text: document.activeElement?.textContent?.trim(),
      outlineStyle: getComputedStyle(document.activeElement).outlineStyle,
      outlineWidth: getComputedStyle(document.activeElement).outlineWidth,
    }));
    report.keyboard.order = { first, second, third };
    check('keyboard.order', first.id === 'login-email' && second.id === 'login-password' && third.tag === 'BUTTON' && third.text === 'Masuk', { first, second, third });
    check('keyboard.focusVisible', third.outlineStyle === 'solid' && third.outlineWidth === '2px', third);
    await page.focus('#login-email');
    // Sample the resting control border (the 140 ms focus border transition must settle first).
    await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : null));
    await page.waitForTimeout(220);
    const inputStyle = await page.evaluate(() => {
      const el = document.querySelector('#login-email');
      const s = getComputedStyle(el);
      return { height: Math.round(el.getBoundingClientRect().height), borderColor: s.borderTopColor, radius: s.borderRadius };
    });
    check('keyboard.inputGeometry', inputStyle.height === 44 && inputStyle.borderColor === 'rgb(100, 116, 139)' && inputStyle.radius === '12px', inputStyle);
    await page.fill('#login-email', 'demo@tagihin.test');
    await page.fill('#login-password', 'rahasia123');
    await page.focus('#login-password');
    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.pathname === '/', { timeout: 15000 });
    await page.waitForSelector('main h1');
    check('keyboard.enterSubmits', (await page.locator('main h1').textContent())?.trim() === 'Dashboard', page.url());
    await context.close();
  }

  /* ---------- Reduced motion ---------- */
  {
    await setFixture('default', { authDelayMs: 800 });
    const { context, page } = await fresh({ width: 1280, height: 800 }, { reducedMotion: 'reduce' });
    await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
    await page.fill('#login-email', 'demo@tagihin.test');
    await page.fill('#login-password', 'rahasia123');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await page.waitForTimeout(200);
    const rm = await page.evaluate(() => {
      const btn = document.querySelector('button[type="submit"]');
      const svg = btn?.querySelector('svg');
      const svgStyle = svg ? getComputedStyle(svg) : null;
      const input = document.querySelector('#login-email');
      return {
        spinner: svgStyle?.animationName,
        duration: svgStyle?.animationDuration,
        iteration: svgStyle?.animationIterationCount,
        inputTransition: input ? getComputedStyle(input).transitionDuration : null,
      };
    });
    report.reducedMotion = rm;
    check('reducedMotion.spinner', rm.spinner === 'spin' && rm.duration === '0.7s' && rm.iteration === 'infinite', rm);
    await page.waitForURL((url) => url.pathname === '/', { timeout: 15000 });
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
console.log(`\nPG-AUTH-1 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
