/* PG-WS-11 Security 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-WS-11/verify.mjs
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
const PATHNAME = '/settings/security';
const HDR_DESC = 'Kelola kata sandi dan sesi akun kamu.';
const PASSWORD_CONSEQUENCE = 'Mengganti kata sandi mengakhiri sesi lama di perangkat lain.';
const LOGOUT_ALL_CONSEQUENCE = 'Semua sesi, termasuk perangkat ini, akan berakhir.';
const LOCAL_CONSEQUENCE = 'Hanya mengakhiri sesi di perangkat ini.';
const PASSWORD_UPDATED = 'Kata sandi diperbarui. Sesi lama tidak berlaku lagi.';
const ACTION_UNCERTAIN = 'Hasil tindakan belum bisa dipastikan. Periksa status terbaru.';
const LOGOUT_ALL_UNCERTAIN = 'Belum bisa memastikan semua sesi berakhir.';
const ALL_SESSIONS_ENDED = 'Semua sesi telah berakhir';
const TOO_MANY = 'Terlalu banyak percobaan. Coba lagi nanti.';
const EXPIRED = 'Sesi berakhir. Masuk lagi untuk melanjutkan.';
const LOCAL_FAILED = 'Gagal keluar dari perangkat ini. Coba lagi.';
const DATA_UNAVAILABLE = 'Data belum bisa dimuat. Coba lagi.';
const FORBIDDEN = 'Anda tidak memiliki akses ke data ini.';

const report = {
  pg: 'PG-WS-11',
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
    body: JSON.stringify({ name, delayMs: 0, readsDelayMs: 0, securityDelayMs: 0, agentDelayMs: 0, authDelayMs: 0, proposalDelayMs: 0, publicDelayMs: 0, clientsDelayMs: 0, projectsDelayMs: 0, invoicesDelayMs: 0, ...extra }),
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

function trackPosts(page, pathname) {
  const hits = [];
  page.on('request', (req) => {
    try {
      if (req.method() === 'POST' && new URL(req.url()).pathname === pathname) hits.push(req.url());
    } catch {
      // ignore malformed request URLs
    }
  });
  return hits;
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
  const filledDanger = interactive.filter((el) => getComputedStyle(el).backgroundColor === 'rgb(156, 38, 55)').length;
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
  const dl = document.querySelector('#account-card dl');
  return {
    viewport: { w: window.innerWidth, h: window.innerHeight },
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    h1: document.querySelectorAll('h1').length,
    h1Text: document.querySelector('h1')?.textContent?.trim(),
    filledPrimary,
    filledDanger,
    smallTargets,
    minFont,
    tinyTexts,
    contrastMin: Math.min(...contrast.map((c) => c.ratio)),
    contrastFailures,
    nestedCards: nested,
    activeNav: [...document.querySelectorAll('nav[aria-label="Navigasi workspace"] a[aria-current]')].map((a) => `${a.textContent.trim()}:${a.getAttribute('aria-current')}`),
    buttons: [...document.querySelectorAll('main button')].map((b) => ({ text: b.textContent?.trim(), w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height) })),
    dlCols: dl ? getComputedStyle(dl).gridTemplateColumns.split(' ').filter(Boolean).length : 0,
    headerRect: rect('main .page-enter > header'),
    accountRect: rect('#account-card'),
    passwordRect: rect('#password-card'),
    sessionRect: rect('#session-card'),
    errorRect: rect('#security-error'),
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

async function authed(scenario, { viewport = { width: 1280, height: 800 }, contextOptions = {}, target = PATHNAME, wait = '#account-card' } = {}) {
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

const securityInfo = () => {
  const text = (el) => el?.innerText?.replace(/\s+/g, ' ').trim();
  const round = (n) => Math.round(n * 10) / 10;
  const header = document.querySelector('main .page-enter > header');
  const dialog = document.querySelector('[role="dialog"]');
  return {
    url: location.pathname + location.search,
    h1: [...document.querySelectorAll('h1')].map((h) => text(h)),
    header: text(header),
    headerActions: header ? header.querySelectorAll('button, a').length : -1,
    h2s: [...document.querySelectorAll('main h2')].map((h) => text(h)),
    h3s: [...document.querySelectorAll('main h3')].map((h) => text(h)),
    cardIds: [...document.querySelectorAll('main section[id$="-card"]')].map((s) => s.id),
    dl: [...document.querySelectorAll('#account-card dl > div')].map((d) => ({ label: text(d.querySelector('dt')), value: text(d.querySelector('dd')) })),
    inputs: [...document.querySelectorAll('main input')].map((i) => ({
      id: i.id,
      type: i.type,
      value: i.value,
      disabled: i.disabled,
      invalid: i.getAttribute('aria-invalid'),
      describedBy: i.getAttribute('aria-describedby'),
      autocomplete: i.getAttribute('autocomplete'),
      minLength: i.minLength,
      maxLength: i.maxLength,
      required: i.required,
      h: Math.round(i.getBoundingClientRect().height),
    })),
    buttons: [...document.querySelectorAll('main button')].map((b) => ({
      text: text(b),
      variant: b.getAttribute('data-variant'),
      type: b.getAttribute('type'),
      disabled: b.disabled,
      busy: b.getAttribute('aria-busy'),
      h: Math.round(b.getBoundingClientRect().height),
      w: Math.round(b.getBoundingClientRect().width),
      describedBy: b.getAttribute('aria-describedby'),
    })),
    alerts: [...document.querySelectorAll('main [data-tone]')].map((el) => ({ tone: el.getAttribute('data-tone'), role: el.getAttribute('role'), text: text(el) })),
    alertRegions: [...document.querySelectorAll('main [role="alert"]')].map((el) => text(el)),
    helper: text(document.querySelector('#security-new-password-helper')) ?? null,
    passwordConsequence: text(document.querySelector('#password-consequence')),
    logoutAllConsequence: text(document.querySelector('#logout-all-consequence')),
    localConsequence: text(document.querySelector('#local-logout-consequence')),
    statuses: [...document.querySelectorAll('main [role="status"]')].map((el) => text(el)).filter(Boolean),
    mainText: text(document.querySelector('main')),
    dialog: dialog
      ? {
          title: text(dialog.querySelector('h2')),
          text: text(dialog),
          tone: dialog.getAttribute('data-tone'),
          rect: (() => { const r = dialog.getBoundingClientRect(); const s = getComputedStyle(dialog); return { w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), top: Math.round(r.top), radius: s.borderRadius }; })(),
          buttons: [...dialog.querySelectorAll('button')].map((b) => ({
            text: text(b),
            label: b.getAttribute('aria-label'),
            variant: b.getAttribute('data-variant'),
            disabled: b.disabled,
            busy: b.getAttribute('aria-busy'),
            h: Math.round(b.getBoundingClientRect().height),
            w: Math.round(b.getBoundingClientRect().width),
            bg: getComputedStyle(b).backgroundColor,
            color: getComputedStyle(b).color,
            spinner: (() => { const svg = b.querySelector('svg'); return svg ? getComputedStyle(svg).animationName : null; })(),
          })),
        }
      : null,
    active: (() => {
      const el = document.activeElement;
      return el ? { tag: el.tagName, id: el.id, text: el.textContent?.replace(/\s+/g, ' ').trim(), label: el.getAttribute('aria-label'), href: el.getAttribute('href') } : null;
    })(),
    smallTargets: [...document.querySelectorAll('a[href], button, input')]
      .filter((el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !el.closest('[inert]') && !/\bsr-only\b/.test(el.className); })
      .map((el) => { const r = el.getBoundingClientRect(); return { text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 32), w: Math.round(r.width * 10) / 10, h: round(r.height) }; })
      .filter((t) => t.h < 44 || t.w < 44),
  };
};

const sessionCookie = async (context) => (await context.cookies()).find((c) => c.name === 'tagihin_session')?.value ?? null;
const fillPassword = async (page, current, next) => {
  await page.fill('#security-current-password', current);
  await page.fill('#security-new-password', next);
};
const submitPassword = async (page) => {
  await page.locator('#password-card').getByRole('button', { name: 'Simpan kata sandi' }).click();
};
const logoutAllTrigger = (page) => page.locator('#session-card section').first().getByRole('button', { name: 'Keluar dari semua perangkat' });
const localLogoutButton = (page) => page.locator('#session-card').getByRole('button', { name: 'Keluar dari perangkat ini' });

try {
  /* ---------- Filled page at four viewports ---------- */
  for (const [name, width, height] of [
    ['1280x800', 1280, 800],
    ['1024x768', 1024, 768],
    ['768x1024', 768, 1024],
    ['360x640', 360, 640],
  ]) {
    const { context, page } = await authed('security_filled', { viewport: { width, height } });
    await capture(page, `security_filled_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.nestedCards`, g.nestedCards === 0, g.nestedCards);
    check(`geometry.${name}.oneH1`, g.h1 === 1 && g.h1Text === 'Keamanan akun', { h1: g.h1, text: g.h1Text });
    check(`geometry.${name}.noPrimary`, g.filledPrimary === 0, g.filledPrimary);
    check(`geometry.${name}.noSolidDanger`, g.filledDanger === 0, g.filledDanger);
    check(`geometry.${name}.activeNav`, width >= 1024 ? g.activeNav.length === 1 && g.activeNav[0] === 'Keamanan akun:page' : g.activeNav.length === 0, g.activeNav);
    check(`geometry.${name}.order`, Boolean(g.headerRect && g.accountRect && g.passwordRect && g.sessionRect && g.headerRect.bottom <= g.accountRect.top + 1 && g.accountRect.bottom <= g.passwordRect.top + 1 && g.passwordRect.bottom <= g.sessionRect.top + 1), { header: g.headerRect, account: g.accountRect, password: g.passwordRect, session: g.sessionRect });
    const expectWidth = width >= 1080 ? 768 : width >= 740 ? 696 : 328;
    const expectLeft = width >= 1080 ? 384 : width >= 740 ? (width >= 1024 ? 292 : 36) : 16;
    check(`layout.${name}.cards`, [g.accountRect, g.passwordRect, g.sessionRect].every((r) => r && Math.round(r.width) === expectWidth && Math.round(r.left) === expectLeft && r.radius === '18px'), { account: g.accountRect, password: g.passwordRect, session: g.sessionRect, expectWidth, expectLeft });
    check(`layout.${name}.dlCols`, g.dlCols === (width >= 768 ? 2 : 1), g.dlCols);
    const btnWidths = g.buttons.map((b) => b.w);
    check(`layout.${name}.buttons`, g.buttons.length === 3 && g.buttons.every((b) => b.h === 44) && (width < 768 ? btnWidths.every((w) => w === expectWidth - 32) : btnWidths.every((w) => w > 44 && w < 400)), g.buttons);
    await context.close();
  }

  /* ---------- Filled content ---------- */
  {
    const { context, page } = await authed('security_filled');
    const info = await page.evaluate(securityInfo);
    report.states.filled = info;
    const account = info.inputs.find((i) => i.id === 'security-current-password');
    const next = info.inputs.find((i) => i.id === 'security-new-password');
    check('state.filled.content',
      info.url === PATHNAME && info.h1.length === 1 && info.h1[0] === 'Keamanan akun' && info.header === `Keamanan akun ${HDR_DESC}` && info.headerActions === 0
      && JSON.stringify(info.h2s) === JSON.stringify(['Akun', 'Ganti kata sandi', 'Sesi'])
      && JSON.stringify(info.h3s) === JSON.stringify(['Keluar dari semua perangkat', 'Keluar dari perangkat ini'])
      && JSON.stringify(info.cardIds) === JSON.stringify(['account-card', 'password-card', 'session-card'])
      && JSON.stringify(info.dl) === JSON.stringify([{ label: 'Email', value: 'demo@tagihin.test' }, { label: 'Peran', value: 'Freelancer' }])
      && account && account.type === 'password' && account.autocomplete === 'current-password' && account.required && account.maxLength === 128 && account.minLength === -1 && account.value === '' && account.describedBy === null && account.invalid === 'false' && account.h === 44
      && next && next.type === 'password' && next.autocomplete === 'new-password' && next.required && next.maxLength === 128 && next.minLength === 8 && next.value === '' && next.describedBy === 'security-new-password-helper' && next.invalid === 'false' && next.h === 44
      && info.helper === 'Minimal 8 karakter.'
      && info.passwordConsequence === PASSWORD_CONSEQUENCE && info.logoutAllConsequence === LOGOUT_ALL_CONSEQUENCE && info.localConsequence === LOCAL_CONSEQUENCE
      && JSON.stringify(info.buttons.map((b) => [b.text, b.variant, b.type])) === JSON.stringify([['Simpan kata sandi', 'soft', 'submit'], ['Keluar dari semua perangkat', 'soft', 'button'], ['Keluar dari perangkat ini', 'ghost', 'button']])
      && info.buttons.every((b) => !b.disabled && b.h === 44)
      && info.buttons[0].describedBy === 'password-consequence' && info.buttons[1].describedBy === 'logout-all-consequence' && info.buttons[2].describedBy === 'local-logout-consequence'
      && info.alerts.length === 0 && info.dialog === null && info.smallTargets.length === 0,
      info);
    await context.close();
  }

  /* ---------- Password local validation ---------- */
  {
    const { context, page } = await authed('security_filled');
    const posts = trackPosts(page, '/api/auth/change-password');
    await submitPassword(page);
    await page.waitForSelector('#security-current-password-error', { timeout: 5000 });
    await page.waitForTimeout(200);
    const emptyState = await page.evaluate(securityInfo);
    report.states.passwordLocalEmpty = emptyState;
    check('password.localEmpty',
      emptyState.inputs.every((i) => i.invalid === 'true' && i.describedBy === `${i.id}-error` && !i.disabled)
      && emptyState.inputs[0].describedBy === 'security-current-password-error' && emptyState.inputs[1].describedBy === 'security-new-password-error'
      && emptyState.alerts.length === 0 && emptyState.active?.id === 'security-current-password'
      && emptyState.mainText?.includes('Kata sandi saat ini wajib diisi.') && emptyState.mainText?.includes('Kata sandi baru wajib diisi.')
      && emptyState.helper === null && emptyState.mainText?.includes('Kata sandi baru wajib diisi.')
      && posts.length === 0,
      { inputs: emptyState.inputs, active: emptyState.active, alerts: emptyState.alerts, posts: posts.length });
    await capture(page, 'state_password_local_errors_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.passwordLocalErrors', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });

    await page.fill('#security-current-password', 'rahasia123');
    await page.fill('#security-new-password', 'pendek');
    const afterFill = await page.evaluate(securityInfo);
    check('password.clearsErrorOnInput', afterFill.inputs[0].invalid === 'false' && afterFill.inputs[0].describedBy === null && afterFill.inputs[1].invalid === 'false', afterFill.inputs);
    await submitPassword(page);
    await page.waitForFunction(() => document.querySelector('#security-new-password-error')?.textContent?.includes('minimal 8 karakter'), null, { timeout: 5000 });
    await page.waitForTimeout(200);
    const shortState = await page.evaluate(securityInfo);
    report.states.passwordLocalShort = shortState;
    check('password.localShort',
      shortState.inputs[0].invalid === 'false' && shortState.inputs[0].describedBy === null && shortState.inputs[0].value === 'rahasia123'
      && shortState.inputs[1].invalid === 'true' && shortState.inputs[1].describedBy === 'security-new-password-error' && shortState.inputs[1].value === 'pendek'
      && shortState.alerts.length === 0 && shortState.active?.id === 'security-new-password'
      && shortState.mainText?.includes('Kata sandi baru minimal 8 karakter.') && !shortState.mainText?.includes('Kata sandi saat ini wajib diisi.')
      && posts.length === 0,
      { inputs: shortState.inputs, active: shortState.active, posts: posts.length });
    await page.fill('#security-new-password', 'rahasiaBaru123');
    await page.waitForTimeout(150);
    const helperBack = await page.evaluate(securityInfo);
    check('password.helperReturns', helperBack.helper === 'Minimal 8 karakter.' && helperBack.inputs[1].describedBy === 'security-new-password-helper' && helperBack.inputs[1].invalid === 'false', { helper: helperBack.helper, input: helperBack.inputs[1] });
    await context.close();
  }

  /* ---------- Password wrong current then success ---------- */
  {
    const { context, page } = await authed('security_filled');
    const posts = trackPosts(page, '/api/auth/change-password');
    const cookieBefore = await sessionCookie(context);
    await fillPassword(page, 'salah-sandi', 'rahasiaBaru123');
    await submitPassword(page);
    await page.waitForSelector('#security-current-password-error', { timeout: 10000 });
    await page.waitForTimeout(250);
    const wrong = await page.evaluate(securityInfo);
    report.states.passwordWrong = { inputs: wrong.inputs, alerts: wrong.alerts, active: wrong.active, posts: posts.length };
    check('password.wrongCurrent',
      wrong.inputs[0].invalid === 'true' && wrong.inputs[0].describedBy === 'security-current-password-error' && wrong.inputs[0].value === 'salah-sandi' && !wrong.inputs[0].disabled
      && wrong.inputs[1].invalid === 'false' && wrong.inputs[1].describedBy === 'security-new-password-helper' && wrong.inputs[1].value === 'rahasiaBaru123' && !wrong.inputs[1].disabled
      && wrong.alerts.length === 0 && wrong.active?.id === 'security-current-password'
      && wrong.mainText?.includes('Kata sandi saat ini tidak sesuai.') && wrong.helper === 'Minimal 8 karakter.'
      && posts.length === 1 && (await sessionCookie(context)) === cookieBefore,
      report.states.passwordWrong);
    await capture(page, 'state_password_wrong_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.passwordWrong', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });

    await page.fill('#security-current-password', 'rahasia123');
    await page.waitForTimeout(150);
    const cleared = await page.evaluate(securityInfo);
    check('password.wrongClearsOnInput', cleared.inputs[0].invalid === 'false' && cleared.inputs[0].describedBy === null && !cleared.mainText?.includes('Kata sandi saat ini tidak sesuai.'), { input: cleared.inputs[0] });
    await submitPassword(page);
    await page.waitForSelector('#password-card [data-tone="success"]', { timeout: 10000 });
    await page.waitForTimeout(250);
    const success = await page.evaluate(securityInfo);
    const cookieAfter = await sessionCookie(context);
    report.states.passwordSuccess = { url: success.url, inputs: success.inputs, alerts: success.alerts, active: success.active, cookieBefore, cookieAfter, posts: posts.length };
    check('password.success',
      success.url === PATHNAME && success.alerts.length === 1 && success.alerts[0].tone === 'success' && success.alerts[0].role === 'status' && success.alerts[0].text === PASSWORD_UPDATED
      && success.inputs.every((i) => i.value === '' && !i.disabled && i.invalid === 'false')
      && success.inputs[1].describedBy === 'security-new-password-helper' && success.helper === 'Minimal 8 karakter.'
      && success.cardIds.length === 3 && posts.length === 2 && cookieBefore === 'fixture-token-abc' && cookieAfter === 'fixture-token-def',
      report.states.passwordSuccess);
    await context.close();
  }

  /* ---------- Password submitting + success (delayed) ---------- */
  {
    const { context, page } = await authed('security_filled');
    const posts = trackPosts(page, '/api/auth/change-password');
    const idleSubmitWidth = await page.locator('#password-card button[type="submit"]').evaluate((el) => Math.round(el.getBoundingClientRect().width));
    await setFixture('security_filled', { securityDelayMs: 1200 });
    await fillPassword(page, 'rahasia123', 'rahasiaBaru123');
    await submitPassword(page);
    await page.waitForTimeout(300);
    const pending = await page.evaluate(securityInfo);
    const formBusy = await page.evaluate(() => document.querySelector('#password-card form')?.getAttribute('aria-busy'));
    const submitBtn = pending.buttons.find((b) => b.text === 'Simpan kata sandi');
    const logoutBtn = pending.buttons.find((b) => b.text === 'Keluar dari semua perangkat');
    const localBtn = pending.buttons.find((b) => b.text === 'Keluar dari perangkat ini');
    const spinner = await page.evaluate(() => {
      const btn = [...document.querySelectorAll('#password-card button')].find((b) => b.textContent?.includes('Simpan kata sandi'));
      const svg = btn?.querySelector('svg');
      return { found: Boolean(btn), spinner: svg ? getComputedStyle(svg).animationName : null, text: btn?.textContent?.trim() };
    });
    report.states.passwordSubmitting = { formBusy, idleSubmitWidth, inputs: pending.inputs.map((i) => ({ id: i.id, value: i.value, disabled: i.disabled })), submitBtn, logoutBtn, localBtn, statuses: pending.statuses, spinner, alerts: pending.alerts };
    check('password.submitting',
      formBusy === 'true' && pending.inputs.every((i) => i.disabled && i.value.length > 0)
      && submitBtn?.disabled && submitBtn?.busy === 'true' && submitBtn?.text === 'Simpan kata sandi' && spinner.spinner === 'spin' && submitBtn?.w === idleSubmitWidth
      && logoutBtn?.disabled && localBtn?.disabled
      && pending.statuses?.includes('Sedang menyimpan kata sandi.') && pending.alerts.length === 0 && pending.dialog === null,
      report.states.passwordSubmitting);
    await capture(page, 'state_password_submitting_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.passwordSubmitting', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await page.waitForSelector('#password-card [data-tone="success"]', { timeout: 10000 });
    await page.waitForTimeout(250);
    const done = await page.evaluate(securityInfo);
    const cookie = await sessionCookie(context);
    check('password.submittingCompletes',
      done.alerts.length === 1 && done.alerts[0].tone === 'success' && done.alerts[0].text === PASSWORD_UPDATED
      && done.inputs.every((i) => i.value === '' && !i.disabled)
      && done.buttons.every((b) => !b.disabled) && !done.statuses.includes('Sedang menyimpan kata sandi.')
      && cookie === 'fixture-token-def' && done.url === PATHNAME && posts.length === 1,
      { alerts: done.alerts, inputs: done.inputs.map((i) => ({ id: i.id, value: i.value, disabled: i.disabled })), buttons: done.buttons, cookie, posts: posts.length });
    await capture(page, 'state_password_success_1280x800');
    await setFixture('security_filled');
    await context.close();
  }

  /* ---------- Password server 400 field errors ---------- */
  {
    const { context, page } = await authed('security_change_400_fields');
    const posts = trackPosts(page, '/api/auth/change-password');
    await fillPassword(page, 'rahasia123', 'rahasiaBaru123');
    await submitPassword(page);
    await page.waitForSelector('#security-current-password-error', { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(securityInfo);
    report.states.passwordServerFields = { inputs: state.inputs, alerts: state.alerts, active: state.active, posts: posts.length };
    check('password.serverFieldErrors',
      state.inputs[0].invalid === 'true' && state.inputs[0].describedBy === 'security-current-password-error' && state.inputs[0].value === 'rahasia123'
      && state.inputs[1].invalid === 'true' && state.inputs[1].describedBy === 'security-new-password-error' && state.inputs[1].value === 'rahasiaBaru123'
      && state.alerts.length === 0 && state.active?.id === 'security-current-password'
      && state.mainText?.includes('Kata sandi saat ini maksimal 128 karakter.') && state.mainText?.includes('Kata sandi baru minimal 8 karakter.')
      && state.inputs.every((i) => !i.disabled) && state.buttons.every((b) => !b.disabled)
      && posts.length === 1 && state.helper === null,
      report.states.passwordServerFields);
    await capture(page, 'state_password_server_fields_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.passwordServerFields', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await context.close();
  }

  /* ---------- Password generic 400 + 429 ---------- */
  {
    const { context, page } = await authed('security_change_400_generic');
    await fillPassword(page, 'rahasia123', 'rahasiaBaru123');
    await submitPassword(page);
    await page.waitForSelector('#password-card [data-tone="danger"]', { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(securityInfo);
    report.states.password400Generic = { alerts: state.alerts, inputs: state.inputs, active: state.active };
    check('password.serverGeneric400',
      state.alerts.length === 1 && state.alerts[0].tone === 'danger' && state.alerts[0].role === 'alert' && state.alerts[0].text === 'Periksa isian yang ditandai.'
      && state.inputs.every((i) => !i.disabled && i.value.length > 0 && i.invalid === 'false')
      && state.buttons.every((b) => !b.disabled),
      report.states.password400Generic);
    await capture(page, 'state_password_error_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.password400Generic', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await context.close();
  }
  {
    const { context, page } = await authed('security_change_429');
    const posts = trackPosts(page, '/api/auth/change-password');
    await fillPassword(page, 'rahasia123', 'rahasiaBaru123');
    await submitPassword(page);
    await page.waitForSelector('#password-card [data-tone="danger"]', { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(securityInfo);
    report.states.password429 = { alerts: state.alerts, inputs: state.inputs, posts: posts.length };
    check('password.tooMany',
      state.alerts.length === 1 && state.alerts[0].tone === 'danger' && state.alerts[0].role === 'alert' && state.alerts[0].text === TOO_MANY
      && state.inputs.every((i) => !i.disabled && i.value.length > 0) && state.buttons.every((b) => !b.disabled)
      && state.alerts.some((a) => !a.text.includes('Muat ulang status')) && posts.length === 1,
      report.states.password429);
    await capture(page, 'state_password_429_1280x800');
    await context.close();
  }

  /* ---------- Password uncertain (500, network, protocol) + reread ---------- */
  {
    const { context, page } = await authed('security_change_500');
    const posts = trackPosts(page, '/api/auth/change-password');
    await fillPassword(page, 'rahasia123', 'rahasiaBaru123');
    await submitPassword(page);
    await page.waitForSelector('#password-card [data-tone="warning"]', { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(securityInfo);
    const reloadBtn = state.buttons.find((b) => b.text === 'Muat ulang status');
    const logoutBtn = state.buttons.find((b) => b.text === 'Keluar dari semua perangkat');
    const localBtn = state.buttons.find((b) => b.text === 'Keluar dari perangkat ini');
    report.states.passwordUncertain = { alerts: state.alerts, inputs: state.inputs, reloadBtn, logoutBtn, localBtn, posts: posts.length };
    check('password.uncertain',
      state.alerts.length === 1 && state.alerts[0].tone === 'warning' && state.alerts[0].role === 'alert' && state.alerts[0].text === `${ACTION_UNCERTAIN} Muat ulang status`
      && state.inputs.every((i) => i.disabled && i.value.length > 0)
      && state.buttons.find((b) => b.text === 'Simpan kata sandi')?.disabled === true
      && reloadBtn?.variant === 'soft' && reloadBtn?.h === 44 && !reloadBtn?.disabled
      && logoutBtn?.disabled === false && localBtn?.disabled === false
      && state.url === PATHNAME && posts.length === 1 && state.active?.text !== undefined,
      report.states.passwordUncertain);
    await capture(page, 'state_password_uncertain_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.passwordUncertain', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await setFixture('security_filled');
    await Promise.all([
      page.waitForEvent('load', { timeout: 15000 }),
      page.getByRole('button', { name: 'Muat ulang status' }).click(),
    ]);
    await page.waitForSelector('#account-card', { timeout: 15000 });
    await page.waitForTimeout(300);
    const reread = await page.evaluate(securityInfo);
    check('password.uncertainReread',
      reread.alerts.length === 0 && reread.inputs.every((i) => !i.disabled && i.value === '') && reread.cardIds.length === 3 && reread.helper === 'Minimal 8 karakter.',
      { alerts: reread.alerts, inputs: reread.inputs.map((i) => ({ id: i.id, value: i.value, disabled: i.disabled })) });
    await context.close();
  }
  for (const scenario of ['security_change_network', 'security_change_protocol']) {
    const { context, page } = await authed(scenario);
    await fillPassword(page, 'rahasia123', 'rahasiaBaru123');
    await submitPassword(page);
    await page.waitForSelector('#password-card [data-tone="warning"]', { timeout: 10000 });
    await page.waitForTimeout(200);
    const state = await page.evaluate(securityInfo);
    report.states[`passwordUncertain_${scenario}`] = { alerts: state.alerts, inputs: state.inputs.map((i) => ({ id: i.id, disabled: i.disabled, value: i.value })) };
    check(`password.uncertain.${scenario}`,
      state.alerts.length === 1 && state.alerts[0].tone === 'warning' && state.alerts[0].role === 'alert' && state.alerts[0].text === `${ACTION_UNCERTAIN} Muat ulang status`
      && state.inputs.every((i) => i.disabled && i.value.length > 0)
      && state.buttons.some((b) => b.text === 'Muat ulang status' && b.variant === 'soft' && b.h === 44)
      && state.url === PATHNAME,
      report.states[`passwordUncertain_${scenario}`]);
    await context.close();
  }

  /* ---------- Password 401 and 403 ---------- */
  {
    const { context, page } = await authed('security_filled');
    const posts = trackPosts(page, '/api/auth/change-password');
    await setFixture('security_change_401');
    await fillPassword(page, 'rahasia123', 'rahasiaBaru123');
    await submitPassword(page);
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 20000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim() }));
    report.states.password401 = { ...state, posts: posts.length };
    check('password.401',
      state.url === '/login?returnTo=%2Fsettings%2Fsecurity&expired=1' && state.text?.includes(EXPIRED) && posts.length === 1,
      report.states.password401);
    await capture(page, 'state_session_expired_login_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('security_change_403');
    await fillPassword(page, 'rahasia123', 'rahasiaBaru123');
    await submitPassword(page);
    await page.waitForSelector('main section[role="alert"]', { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(securityInfo);
    report.states.password403 = { h1: state.h1, h2s: state.h2s, cardIds: state.cardIds, buttons: state.buttons, alerts: state.alerts, mainText: state.mainText };
    check('password.403',
      JSON.stringify(state.h1) === JSON.stringify(['Keamanan akun'])
      && JSON.stringify(state.h2s) === JSON.stringify([FORBIDDEN]) && state.cardIds.length === 0 && state.inputs.length === 0 && state.buttons.length === 0
      && state.mainText?.includes('Akunmu tidak punya izin untuk membuka data ini.') && state.mainText?.includes('Kembali ke dashboard')
      && !state.mainText?.includes('demo@tagihin.test') && !state.mainText?.includes('Ganti kata sandi')
      && state.alertRegions.length === 1 && state.alerts.length === 0,
      report.states.password403);
    await capture(page, 'state_forbidden_1280x800');
    const g = await page.evaluate(geometry);
    report.metrics.forbidden = g;
    check('geometry.forbidden', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Keamanan akun' && g.filledPrimary === 1 && g.filledDanger === 0 && g.nestedCards === 0 && !g.accountRect && !g.passwordRect && !g.sessionRect, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3), h1: g.h1, primary: g.filledPrimary });
    await page.getByRole('link', { name: 'Kembali ke dashboard' }).click();
    await page.waitForURL((url) => url.pathname === '/', { timeout: 15000 });
    await page.waitForSelector('main h1', { timeout: 15000 });
    const landed = await page.evaluate(() => ({ path: location.pathname, h1: document.querySelector('h1')?.textContent?.trim() }));
    check('password.403BackToDashboard', landed.path === '/' && landed.h1 === 'Dashboard', landed);
    await context.close();
  }

  /* ---------- Logout-all dialog: open, cancel, Escape, trap, 360 ---------- */
  {
    const { context, page } = await authed('security_filled');
    const posts = trackPosts(page, '/api/auth/logout-all');
    await logoutAllTrigger(page).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await page.waitForTimeout(250);
    const info = await page.evaluate(securityInfo);
    const d = info.dialog;
    report.states.logoutDialog = d;
    check('dialog.open',
      d && d.title === 'Keluar dari semua perangkat?' && d.tone === 'destructive'
      && d.text === 'Keluar dari semua perangkat? Semua sesi, termasuk perangkat ini, akan berakhir. Kamu perlu masuk lagi. Batal Keluar dari semua perangkat'
      && d.rect.w === 420 && d.rect.radius === '20px'
      && d.buttons.length === 3
      && d.buttons[0].label === 'Tutup dialog' && d.buttons[0].h === 44 && d.buttons[0].w === 44
      && d.buttons[1].text === 'Batal' && d.buttons[1].variant === 'soft' && d.buttons[1].h === 44 && d.buttons[1].bg === 'rgb(241, 245, 249)'
      && d.buttons[2].text === 'Keluar dari semua perangkat' && d.buttons[2].variant === 'danger' && d.buttons[2].h === 44 && d.buttons[2].bg === 'rgb(156, 38, 55)' && d.buttons[2].color === 'rgb(255, 255, 255)'
      && info.smallTargets.length === 0 && posts.length === 0,
      { dialog: d, posts: posts.length });
    await capture(page, 'state_logout_dialog_1280x800');
    await dialog.getByRole('button', { name: 'Batal' }).click();
    await page.waitForTimeout(300);
    const afterCancel = await page.evaluate(securityInfo);
    check('dialog.cancel',
      afterCancel.dialog === null && afterCancel.active?.tag === 'BUTTON' && afterCancel.active?.text?.includes('Keluar dari semua perangkat')
      && afterCancel.alerts.length === 0 && afterCancel.url === PATHNAME && posts.length === 0,
      { active: afterCancel.active, posts: posts.length });

    await logoutAllTrigger(page).focus();
    await page.keyboard.press('Enter');
    await dialog.waitFor();
    await page.waitForTimeout(200);
    const trap = await dialog.evaluate((node) => {
      const items = [...node.querySelectorAll('a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])')].filter((el) => el.getClientRects().length > 0);
      items[items.length - 1].focus();
      return items.length;
    });
    await page.keyboard.press('Tab');
    const wrapped = await page.evaluate(() => {
      const node = document.querySelector('[role="dialog"]');
      const items = [...node.querySelectorAll('a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])')].filter((el) => el.getClientRects().length > 0);
      return document.activeElement === items[0];
    });
    report.keyboard.dialogTrap = { focusables: trap, wrapped };
    check('keyboard.dialogTrap', trap >= 3 && wrapped, report.keyboard.dialogTrap);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const afterEsc = await page.evaluate(securityInfo);
    report.keyboard.dialogEscape = { active: afterEsc.active, dialog: afterEsc.dialog };
    check('keyboard.dialogEscape', afterEsc.dialog === null && afterEsc.active?.text?.includes('Keluar dari semua perangkat') && posts.length === 0, report.keyboard.dialogEscape);
    await context.close();
  }
  {
    const { context, page } = await authed('security_filled', { viewport: { width: 360, height: 640 } });
    await logoutAllTrigger(page).click();
    await page.getByRole('dialog').waitFor();
    await page.waitForTimeout(250);
    const info = await page.evaluate(securityInfo);
    const d = info.dialog;
    report.states.logoutDialog360 = d;
    check('dialog.360',
      d && d.rect.w === 328 && d.rect.left === 16 && d.rect.radius === '20px'
      && d.buttons.find((b) => b.text === 'Batal')?.w === 280 && d.buttons.find((b) => b.text === 'Batal')?.h === 44
      && d.buttons.find((b) => b.text === 'Keluar dari semua perangkat')?.w === 280 && d.buttons.find((b) => b.text === 'Keluar dari semua perangkat')?.h === 44
      && d.buttons.every((b) => b.h === 44)
      && info.smallTargets.length === 0 && info.dialog !== null,
      d);
    await capture(page, 'state_logout_dialog_360x640');
    const g = await page.evaluate(geometry);
    check('geometry.dialog360', g.overflowX <= 0, g.overflowX);
    await page.getByRole('dialog').getByRole('button', { name: 'Batal' }).click();
    await page.waitForTimeout(300);
    check('dialog.360Cancel', (await page.getByRole('dialog').count()) === 0, await page.getByRole('dialog').count());
    await context.close();
  }

  /* ---------- Logout-all pending + success ---------- */
  {
    const { context, page } = await authed('security_filled');
    const posts = trackPosts(page, '/api/auth/logout-all');
    await setFixture('security_filled', { securityDelayMs: 1200 });
    await logoutAllTrigger(page).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await dialog.getByRole('button', { name: 'Keluar dari semua perangkat' }).click();
    await page.waitForTimeout(300);
    const pending = await page.evaluate(securityInfo);
    const d = pending.dialog;
    const confirmBtn = d?.buttons.find((b) => b.variant === 'danger');
    const cancelBtn = d?.buttons.find((b) => b.text === 'Batal');
    report.states.logoutPending = { dialog: d, inputs: pending.inputs.map((i) => ({ id: i.id, disabled: i.disabled })), buttons: pending.buttons, statuses: pending.statuses };
    check('logoutAll.pending',
      d && confirmBtn?.text === 'Memproses.' && confirmBtn?.disabled && confirmBtn?.busy === 'true' && confirmBtn?.spinner === 'spin'
      && cancelBtn?.disabled === true
      && pending.inputs.every((i) => i.disabled)
      && pending.buttons.filter((b) => b.text === 'Keluar dari semua perangkat').every((b) => b.disabled)
      && pending.buttons.find((b) => b.text === 'Keluar dari perangkat ini')?.disabled === true
      && pending.statuses?.includes('Sedang mengakhiri semua sesi.')
      && pending.url === PATHNAME && posts.length === 1,
      report.states.logoutPending);
    await capture(page, 'state_logout_pending_1280x800');
    await page.waitForSelector('#session-card [data-tone="success"]', { timeout: 10000 });
    const success = await page.evaluate(securityInfo);
    const cookie = await sessionCookie(context);
    report.states.logoutAllSuccess = { url: success.url, alerts: success.alerts, dialog: Boolean(success.dialog), cookie };
    check('logoutAll.success',
      success.alerts.length === 1 && success.alerts[0].tone === 'success' && success.alerts[0].role === 'status' && success.alerts[0].text === ALL_SESSIONS_ENDED
      && cookie === null && posts.length === 1,
      report.states.logoutAllSuccess);
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 10000 });
    await page.waitForTimeout(300);
    const landed = await page.evaluate(() => ({ url: location.pathname + location.search, h1: document.querySelector('h1')?.textContent?.trim(), email: Boolean(document.querySelector('#login-email')) }));
    check('logoutAll.redirect', landed.url === '/login' && landed.h1 === 'Masuk ke Tagihin' && landed.email, landed);
    await setFixture('security_filled');
    await context.close();
  }

  /* ---------- Logout-all uncertain (500, network, protocol) + 429 ---------- */
  for (const [scenario, shot] of [
    ['security_logout_all_500', 'state_logout_uncertain_1280x800'],
    ['security_logout_all_network', null],
    ['security_logout_all_protocol', null],
  ]) {
    const { context, page } = await authed(scenario);
    const posts = trackPosts(page, '/api/auth/logout-all');
    await logoutAllTrigger(page).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await dialog.getByRole('button', { name: 'Keluar dari semua perangkat' }).click();
    await page.waitForSelector('#session-card [data-tone="warning"]', { timeout: 10000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(securityInfo);
    const cookie = await sessionCookie(context);
    report.states[`logoutAllUncertain_${scenario}`] = { url: state.url, alerts: state.alerts, dialog: state.dialog, cardIds: state.cardIds, buttons: state.buttons, cookie, posts: posts.length };
    check(`logoutAll.uncertain.${scenario}`,
      state.url === PATHNAME && state.dialog === null && state.cardIds.length === 3
      && state.alerts.length === 1 && state.alerts[0].tone === 'warning' && state.alerts[0].role === 'alert' && state.alerts[0].text === LOGOUT_ALL_UNCERTAIN
      && state.buttons.find((b) => b.text === 'Keluar dari semua perangkat')?.disabled === false
      && state.buttons.find((b) => b.text === 'Keluar dari perangkat ini')?.disabled === false
      && state.inputs.every((i) => !i.disabled) && cookie === 'fixture-token-abc' && posts.length === 1,
      report.states[`logoutAllUncertain_${scenario}`]);
    if (shot) {
      await capture(page, shot);
      const g = await page.evaluate(geometry);
      check('geometry.logoutUncertain', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.filledDanger === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    }
    await context.close();
  }
  {
    const { context, page } = await authed('security_logout_all_429');
    const posts = trackPosts(page, '/api/auth/logout-all');
    await logoutAllTrigger(page).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await dialog.getByRole('button', { name: 'Keluar dari semua perangkat' }).click();
    await page.waitForSelector('#session-card [data-tone="danger"]', { timeout: 10000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(securityInfo);
    const cookie = await sessionCookie(context);
    report.states.logoutAll429 = { url: state.url, alerts: state.alerts, dialog: state.dialog, cookie, posts: posts.length };
    check('logoutAll.429',
      state.url === PATHNAME && state.dialog === null && state.alerts.length === 1 && state.alerts[0].tone === 'danger' && state.alerts[0].role === 'alert' && state.alerts[0].text === TOO_MANY
      && state.buttons.find((b) => b.text === 'Keluar dari semua perangkat')?.disabled === false
      && state.buttons.find((b) => b.text === 'Keluar dari perangkat ini')?.disabled === false
      && cookie === 'fixture-token-abc' && posts.length === 1,
      report.states.logoutAll429);
    await capture(page, 'state_logout_429_1280x800');
    await context.close();
  }

  /* ---------- Logout-all 401 and 403 ---------- */
  {
    const { context, page } = await authed('security_filled');
    const posts = trackPosts(page, '/api/auth/logout-all');
    await setFixture('security_logout_all_401');
    await logoutAllTrigger(page).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await dialog.getByRole('button', { name: 'Keluar dari semua perangkat' }).click();
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 20000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim() }));
    report.states.logoutAll401 = { ...state, posts: posts.length };
    check('logoutAll.401', state.url === '/login?returnTo=%2Fsettings%2Fsecurity&expired=1' && state.text?.includes(EXPIRED) && posts.length === 1, report.states.logoutAll401);
    await context.close();
  }
  {
    const { context, page } = await authed('security_logout_all_403');
    await logoutAllTrigger(page).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await dialog.getByRole('button', { name: 'Keluar dari semua perangkat' }).click();
    await page.waitForSelector('main section[role="alert"]', { timeout: 10000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(securityInfo);
    const cookie = await sessionCookie(context);
    report.states.logoutAll403 = { h1: state.h1, h2s: state.h2s, cardIds: state.cardIds, buttons: state.buttons, mainText: state.mainText, cookie };
    check('logoutAll.403',
      JSON.stringify(state.h1) === JSON.stringify(['Keamanan akun']) && JSON.stringify(state.h2s) === JSON.stringify([FORBIDDEN])
      && state.cardIds.length === 0 && state.inputs.length === 0 && state.buttons.length === 0
      && state.mainText?.includes('Kembali ke dashboard') && !state.mainText?.includes('demo@tagihin.test')
      && state.dialog === null && cookie === 'fixture-token-abc',
      report.states.logoutAll403);
    await context.close();
  }

  /* ---------- Local logout success + failure ---------- */
  {
    const { context, page } = await authed('security_filled');
    const localPosts = trackPosts(page, '/api/auth/logout');
    const allPosts = trackPosts(page, '/api/auth/logout-all');
    await localLogoutButton(page).click();
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForSelector('#login-email', { timeout: 15000 });
    await page.waitForTimeout(300);
    const cookie = await sessionCookie(context);
    const landed = await page.evaluate(() => ({ url: location.pathname + location.search, h1: document.querySelector('h1')?.textContent?.trim(), email: Boolean(document.querySelector('#login-email')) }));
    report.states.localLogout = { ...landed, cookie, localPosts: localPosts.length, allPosts: allPosts.length };
    check('localLogout.success', landed.url === '/login' && landed.h1 === 'Masuk ke Tagihin' && landed.email && cookie === null && localPosts.length === 1 && allPosts.length === 0, report.states.localLogout);
    await capture(page, 'state_local_logout_login_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('security_filled');
    await page.route('**/api/auth/logout', (route) => route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ statusCode: 500, message: LOCAL_FAILED, data: null, error: 'Internal Server Error', timestamp: new Date().toISOString() }),
    }));
    await localLogoutButton(page).click();
    await page.waitForSelector('#session-card [data-tone="danger"]', { timeout: 10000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate(securityInfo);
    const cookie = await sessionCookie(context);
    report.states.localLogoutError = { url: state.url, alerts: state.alerts, cardIds: state.cardIds, buttons: state.buttons, cookie };
    check('localLogout.error',
      state.url === PATHNAME && state.alerts.length === 1 && state.alerts[0].tone === 'danger' && state.alerts[0].role === 'alert' && state.alerts[0].text === LOCAL_FAILED
      && state.cardIds.length === 3 && cookie === 'fixture-token-abc'
      && state.buttons.find((b) => b.text === 'Keluar dari perangkat ini')?.disabled === false
      && state.buttons.find((b) => b.text === 'Keluar dari semua perangkat')?.disabled === false
      && state.inputs.every((i) => !i.disabled),
      report.states.localLogoutError);
    await capture(page, 'state_local_logout_error_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.localLogoutError', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });
    await page.unroute('**/api/auth/logout');
    await context.close();
  }

  /* ---------- Page read error / network / 401 / unauthenticated ---------- */
  {
    await setFixture('security_filled');
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('security_read_error');
    await page.locator('nav[aria-label="Navigasi workspace"] a[href="/settings/security"]').click();
    await page.waitForSelector('#security-error', { timeout: 10000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(securityInfo);
    report.states.readError = { url: state.url, h1: state.h1, alerts: state.alerts, buttons: state.buttons, cardIds: state.cardIds, inputs: state.inputs.length };
    check('read.error',
      state.url === PATHNAME && JSON.stringify(state.h1) === JSON.stringify(['Keamanan akun'])
      && state.alerts.length === 1 && state.alerts[0].tone === 'danger' && state.alerts[0].role === 'alert' && state.alerts[0].text.includes(DATA_UNAVAILABLE)
      && state.buttons.length === 1 && state.buttons[0].text === 'Coba lagi' && state.buttons[0].variant === 'soft' && state.buttons[0].h === 44
      && state.cardIds.length === 0 && state.inputs.length === 0,
      report.states.readError);
    await capture(page, 'state_read_error_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.readError', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.h1 === 1 && g.h1Text === 'Keamanan akun' && Boolean(g.errorRect), { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3), errorRect: g.errorRect });
    await setFixture('security_filled');
    await page.getByRole('button', { name: 'Coba lagi' }).click();
    await page.waitForSelector('#account-card', { timeout: 15000 });
    await page.waitForTimeout(300);
    const recovered = await page.evaluate(securityInfo);
    check('read.retryRecovers',
      recovered.cardIds.length === 3 && recovered.alerts.length === 0 && recovered.inputs.length === 2 && recovered.inputs.every((i) => !i.disabled && i.value === '')
      && recovered.dl[0]?.value === 'demo@tagihin.test',
      { cardIds: recovered.cardIds, alerts: recovered.alerts, dl: recovered.dl });
    await context.close();
  }
  {
    await setFixture('security_filled');
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('security_read_network');
    await page.locator('nav[aria-label="Navigasi workspace"] a[href="/settings/security"]').click();
    await page.waitForSelector('#security-error', { timeout: 10000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(securityInfo);
    report.states.readNetwork = { url: state.url, h1: state.h1, alerts: state.alerts, buttons: state.buttons };
    check('read.network',
      state.url === PATHNAME && JSON.stringify(state.h1) === JSON.stringify(['Keamanan akun'])
      && state.alerts.length === 1 && state.alerts[0].tone === 'danger' && state.alerts[0].text.includes(DATA_UNAVAILABLE)
      && state.buttons.length === 1 && state.buttons[0].text === 'Coba lagi' && state.buttons[0].variant === 'soft',
      report.states.readNetwork);
    await capture(page, 'state_read_network_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('security_filled');
    await setFixture('security_read_401');
    await page.goto(`${APP}${PATHNAME}`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 20000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim() }));
    report.states.read401 = state;
    check('read.401', state.url === '/login?returnTo=%2Fsettings%2Fsecurity&expired=1' && state.text?.includes(EXPIRED), state);
    await capture(page, 'state_read_401_login_1280x800');
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await page.goto(`${APP}${PATHNAME}`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, email: Boolean(document.querySelector('#login-email')), text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim() }));
    report.states.unauthenticated = { url: state.url, email: state.email };
    check('read.unauthenticated', state.url === '/login?returnTo=%2Fsettings%2Fsecurity' && state.email && !state.text?.includes(EXPIRED), state);
    await context.close();
  }

  /* ---------- Loading ---------- */
  {
    await setFixture('security_filled');
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('security_filled', { securityDelayMs: 1800 });
    await page.locator('nav[aria-label="Navigasi workspace"] a[href="/settings/security"]').click();
    let loadingSeen = false;
    let info = null;
    try {
      await page.waitForSelector('[aria-busy="true"]', { timeout: 8000 });
      loadingSeen = true;
      info = await page.evaluate(() => ({
        h1: document.querySelector('h1')?.textContent?.trim(),
        description: document.querySelector('main [aria-busy="true"] > header')?.innerText.replace(/\s+/g, ' ').trim(),
        statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()).filter(Boolean),
        skeletons: document.querySelectorAll('[class*="animate-"]').length,
        buttons: document.querySelectorAll('main button').length,
        inputs: document.querySelectorAll('main input').length,
        cards: document.querySelectorAll('main section[id]').length,
        busy: Boolean(document.querySelector('main [aria-busy="true"]')),
      }));
      await capture(page, 'state_loading_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.loading', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Keamanan akun' && g.filledPrimary === 0 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3), h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    } catch {
      loadingSeen = false;
    }
    report.states.loading = { loadingSeen, ...info };
    check('state.loading', loadingSeen && info.skeletons > 0 && info.statuses.includes('Sedang memuat data akun.') && info.buttons === 0 && info.inputs === 0 && info.cards === 0 && info.h1 === 'Keamanan akun' && info.description?.includes(HDR_DESC) && info.busy, report.states.loading);
    await page.waitForSelector('#account-card', { timeout: 15000 });
    await setFixture('security_filled');
    await context.close();
  }

  /* ---------- Keyboard ---------- */
  {
    const { context, page } = await authed('security_filled');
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

    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { id: el?.id, tag: el?.tagName, h: Math.round(r.height), radius: s.borderRadius, outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    await page.keyboard.press('Tab');
    const second = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { id: el?.id, tag: el?.tagName, h: Math.round(r.height), radius: s.borderRadius, outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    await page.keyboard.press('Tab');
    const third = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { id: el?.id, tag: el?.tagName, text: el?.textContent?.trim(), type: el?.getAttribute('type'), h: Math.round(r.height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    report.keyboard.tabOrder = { first, second, third };
    check('keyboard.tabOrder',
      first.id === 'security-current-password' && first.h === 44 && first.radius === '12px'
      && second.id === 'security-new-password' && second.h === 44 && second.radius === '12px'
      && third.tag === 'BUTTON' && third.text === 'Simpan kata sandi' && third.type === 'submit' && third.h === 44 && third.outlineStyle === 'solid' && third.outlineWidth === '2px',
      { first, second, third });

    await fillPassword(page, 'rahasia123', 'rahasiaBaru123');
    await page.locator('#security-new-password').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#password-card [data-tone="success"]', { timeout: 10000 });
    await page.waitForTimeout(250);
    const keyboardSuccess = await page.evaluate(securityInfo);
    const cookie = await sessionCookie(context);
    report.keyboard.enterSubmits = { alerts: keyboardSuccess.alerts, url: keyboardSuccess.url, cookie };
    check('keyboard.enterSubmits',
      keyboardSuccess.url === PATHNAME && keyboardSuccess.alerts[0]?.text === PASSWORD_UPDATED && cookie === 'fixture-token-def'
      && keyboardSuccess.inputs.every((i) => i.value === ''),
      report.keyboard.enterSubmits);
    await context.close();
  }

  /* ---------- Reduced motion ---------- */
  {
    await setFixture('security_filled');
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('security_filled', { securityDelayMs: 900 });
    await page.locator('nav[aria-label="Navigasi workspace"] a[href="/settings/security"]').click();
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
    await page.waitForSelector('#account-card', { timeout: 15000 });
    const base = await page.evaluate(() => ({
      pageAnimation: getComputedStyle(document.querySelector('.page-enter')).animationName,
    }));
    report.reducedMotion = { skeleton, ...base };
    check('reducedMotion.skeleton', skeleton.found && skeleton.animation === 'none', skeleton);
    check('reducedMotion.pageEnter', base.pageAnimation === 'none', base);
    await context.close();
    await setFixture('security_filled');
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
console.log(`\nPG-WS-11 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
