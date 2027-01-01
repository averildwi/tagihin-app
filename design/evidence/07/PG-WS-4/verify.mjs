/* PG-WS-4 Project & milestones 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-WS-4/verify.mjs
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
const PID = 'c0ffee00-0000-4000-8000-000000000201';
const PATHNAME = `/projects/${PID}`;
const MS = (n) => `d00d0000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const MS202 = MS(202);
const MS203 = MS(203);
const MS204 = MS(204);
const INVOICE_ID = '11111111-1111-4111-8111-111111111111';
const ISSUED_ID = 'f00d0000-0000-4000-8000-000000000901';
const ISSUED_PATH = `/invoices/manage/${ISSUED_ID}`;
const OTHER_UUID = 'c0ffee00-0000-4000-8000-000000000999';
const CONFIRM_HELP = 'Menandai progres selesai membuka kesiapan tagih. Tidak menerbitkan invoice atau mengirim email.';
const ISSUE_HELP = 'Invoice terbit dengan link publik. Email tidak dikirim otomatis.';
const AMBIGUOUS = 'Hasil tindakan belum bisa dipastikan. Periksa project sebelum mencoba lagi.';

const report = {
  pg: 'PG-WS-4',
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
  const rows = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')];
  const firstRowCols = rows[0] ? getComputedStyle(rows[0].querySelector(':scope > div')).gridTemplateColumns.split(' ').filter(Boolean).length : 0;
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
    backRect: rect('main a[href="/projects"]'),
    headerRect: rect('main header'),
    cardRect: rect('#project-milestones'),
    panelRect: rect('#project-milestones [id^="issue-panel-"]'),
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

async function authed(scenario, { viewport = { width: 1280, height: 800 }, contextOptions = {}, target = PATHNAME, wait = '#project-milestones' } = {}) {
  await setFixture(scenario);
  const context = await browser.newContext({ viewport, ...contextOptions });
  const page = await context.newPage();
  watch(page, report.consoleErrors);
  await login(page);
  await page.goto(`${APP}${target}`, { waitUntil: 'domcontentloaded' });
  if (wait) await page.waitForSelector(wait, { timeout: 20000 });
  await page.waitForTimeout(250);
  return { context, page };
}

const rowFor = (page, label) => page.locator('#project-milestones ul[role="list"] > li').filter({ hasText: label });

function instrument(page) {
  const log = { posts: [], rsc: [] };
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().startsWith(`${APP}/api/proxy/`)) {
      let body = null;
      try { body = r.postDataJSON(); } catch { body = null; }
      log.posts.push({ url: r.url().replace(`${APP}/api/proxy`, ''), body });
    }
    const h = r.headers();
    if (r.url().startsWith(`${APP}${PATHNAME}`) && (h.rsc === '1' || r.url().includes('_rsc='))) log.rsc.push(r.url().replace(APP, ''));
  });
  return log;
}

async function waitEnabled(page, locator) {
  await locator.waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForFunction((el) => el && !el.disabled, await locator.elementHandle(), { timeout: 15000 });
}

// After a successful confirm the row re-renders from the confirm fragment to the READY
// trigger, so a handle taken before the reread can be detached; query the DOM fresh instead.
async function waitRowAction(page, label, text) {
  await page.waitForFunction(
    ({ label, text }) => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) =>
        el.textContent?.includes(label),
      );
      const btn = [...(li?.querySelectorAll('button') ?? [])].find((b) => b.textContent?.includes(text));
      return Boolean(btn && !btn.disabled);
    },
    { label, text },
    { timeout: 15000 },
  );
}

try {
  /* ---------- Filled detail at four viewports ---------- */
  for (const [name, width, height] of [
    ['1280x800', 1280, 800],
    ['1024x768', 1024, 768],
    ['768x1024', 768, 1024],
    ['360x640', 360, 640],
  ]) {
    const { context, page } = await authed('project_detail', { viewport: { width, height } });
    await page.waitForSelector('#project-milestones ul[role="list"] > li', { timeout: 20000 });
    await capture(page, `project_detail_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.nestedCards`, g.nestedCards === 0, g.nestedCards);
    check(`geometry.${name}.oneH1`, g.h1 === 1 && g.h1Text === 'Website company profile', { h1: g.h1, text: g.h1Text });
    check(`geometry.${name}.noPrimary`, g.filledPrimary === 0, g.filledPrimary);
    check(`geometry.${name}.activeNav`, width >= 1024 ? g.activeNav.length === 1 && g.activeNav[0] === 'Proyek:location' : g.activeNav.length === 0, g.activeNav);
    check(`geometry.${name}.rows`, g.rows === 5 && g.firstRowCols === (width >= 1024 ? 2 : 1), { rows: g.rows, cols: g.firstRowCols });
    check(`geometry.${name}.order`, Boolean(g.backRect && g.headerRect && g.cardRect && g.backRect.bottom <= g.headerRect.top + 1 && g.headerRect.bottom <= g.cardRect.top + 1 && g.backRect.height === 44), { back: g.backRect, header: g.headerRect, card: g.cardRect });
    if (name === '1280x800') {
      check('layout.1280.card', g.cardRect && Math.round(g.cardRect.width) === 952 && g.cardRect.left === 292 && g.cardRect.radius === '18px', g.cardRect);
    }
    if (name === '360x640') {
      check('layout.360.card', g.cardRect && Math.round(g.cardRect.width) === 328 && g.cardRect.left === 16 && g.cardRect.radius === '18px', g.cardRect);
    }
    await context.close();
  }

  /* ---------- Filled content ---------- */
  {
    const { context, page } = await authed('project_detail');
    await page.waitForSelector('#project-milestones ul[role="list"] > li', { timeout: 20000 });
    const content = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')];
      return {
        back: { text: document.querySelector('main a[href="/projects"]')?.textContent?.replace(/\s+/g, ' ').trim(), href: document.querySelector('main a[href="/projects"]')?.getAttribute('href') },
        header: document.querySelector('main header')?.innerText.replace(/\s+/g, ' ').trim(),
        cardTitle: document.querySelector('#project-milestones h2')?.innerText.replace(/\s+/g, ' ').trim(),
        count: document.querySelector('#project-milestones h2 [data-tone]')?.textContent?.trim(),
        rows: rows.map((li) => ({
          text: li.innerText.replace(/\s+/g, ' ').trim(),
          badge: li.querySelector('[data-tone]')?.textContent?.trim(),
          buttons: [...li.querySelectorAll('button')].map((b) => b.textContent?.trim()),
          links: [...li.querySelectorAll('a')].map((a) => ({ text: a.textContent?.trim(), href: a.getAttribute('href') })),
          help: li.querySelector('[id$="-confirm-help"]')?.textContent?.replace(/\s+/g, ' ').trim(),
        })),
      };
    });
    report.states.filled = content;
    check('state.filled.header', content.back?.text === 'Kembali ke projects' && content.back?.href === '/projects' && content.header === 'PROJECT Website company profile Client Studio Averil Dibuat 30 Des 2026' && content.cardTitle?.includes('Milestone') && content.count === '5', { back: content.back, header: content.header, cardTitle: content.cardTitle, count: content.count });
    const [r0, r1, r2, r3, r4] = content.rows;
    check('state.filled.rowBlockedDate', r0.badge === 'Belum siap ditagih' && r0.text === 'DP 50% Belum siap ditagih Rp 1.200.000 Siap pada 5 Jan 2027' && r0.buttons.length === 0 && r0.links.length === 0, r0);
    check('state.filled.rowConfirm', r1.badge === 'Belum siap ditagih' && r1.text === `Revisi desain Belum siap ditagih Rp 800.000 Syarat progres: Revisi desain disetujui Konfirmasi progres ${CONFIRM_HELP}` && r1.help === CONFIRM_HELP && r1.buttons.length === 1 && r1.buttons[0] === 'Konfirmasi progres' && r1.links.length === 0, r1);
    check('state.filled.rowReadyAgreed', r2.badge === 'Siap ditagih' && r2.text === 'Pelunasan Siap ditagih Rp 1.800.000 Siap pada 20 Des 2026 Jatuh tempo disepakati 15 Jan 2027 Terbitkan invoice' && r2.buttons.length === 1 && r2.links.length === 0, r2);
    check('state.filled.rowReadyProgress', r3.badge === 'Siap ditagih' && r3.text === 'Pemeliharaan Siap ditagih Rp 600.000 Syarat progres: Masa pemeliharaan 30 hari selesai Progres dikonfirmasi 28 Des 2026 Terbitkan invoice' && r3.buttons.length === 1 && r3.buttons[0] === 'Terbitkan invoice', r3);
    check('state.filled.rowInvoiced', r4.badge === 'Sudah ditagih' && r4.text === 'Setup hosting Sudah ditagih Rp 450.000 Siap pada 10 Des 2026 Buka invoice' && r4.buttons.length === 0 && r4.links.length === 1 && r4.links[0].href === `/invoices/manage/${INVOICE_ID}`, r4);
    await context.close();
  }

  /* ---------- Confirm progress: submitting, success, never invoices, repeat idempotent ---------- */
  {
    const { context, page } = await authed('project_detail');
    const log = instrument(page);
    const confirm = rowFor(page, 'Revisi desain').getByRole('button', { name: 'Konfirmasi progres' });
    await adjustFixture({ projectsDelayMs: 700 });
    await confirm.click();
    await page.waitForTimeout(200);
    const busy = await page.evaluate((ms202) => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Revisi desain'));
      const other = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Pelunasan'));
      const btn = li?.querySelector('button');
      const svg = btn?.querySelector('svg');
      return {
        text: btn?.textContent?.trim(),
        disabled: btn?.disabled,
        ariaBusy: btn?.getAttribute('aria-busy'),
        spinner: svg ? getComputedStyle(svg).animationName : null,
        otherDisabled: other?.querySelector('button')?.disabled,
        live: [...(li?.querySelectorAll('p[role="status"]') ?? [])].map((el) => el.textContent?.trim()).filter(Boolean),
        id: ms202,
      };
    }, MS202);
    report.states.confirmSubmitting = busy;
    check('state.confirmSubmitting', busy.text === 'Mengonfirmasi…' && busy.disabled && busy.ariaBusy === 'true' && busy.spinner === 'spin' && busy.otherDisabled === false && busy.live.includes('Mengonfirmasi progres.'), busy);
    await page.evaluate(() => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Revisi desain'));
      const btn = li?.querySelector('button');
      btn?.click();
      btn?.click();
    });
    await capture(page, 'state_confirm_submitting_1280x800');
    await rowFor(page, 'Revisi desain').getByText('Progres dikonfirmasi.').waitFor({ timeout: 15000 });
    await page.waitForFunction((label) => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes(label));
      return Boolean(li && li.innerText.includes('Siap ditagih') && li.querySelector('button')?.textContent?.trim() === 'Terbitkan invoice' && !li.querySelector('button')?.disabled);
    }, 'Revisi desain', { timeout: 15000 });
    await page.waitForTimeout(300);
    const done = await page.evaluate(() => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Revisi desain'));
      return {
        text: li?.innerText.replace(/\s+/g, ' ').trim(),
        badge: li?.querySelector('[data-tone]')?.textContent?.trim(),
        alert: li?.querySelector('[role="status"]')?.textContent?.replace(/\s+/g, ' ').trim(),
        alertTone: li?.querySelector('[role="status"]')?.getAttribute('data-tone'),
        buttons: [...(li?.querySelectorAll('button') ?? [])].map((b) => b.textContent?.trim()),
        live: [...(li?.querySelectorAll('p[role="status"]') ?? [])].map((el) => el.textContent?.trim()).filter(Boolean),
      };
    });
    report.states.confirmSuccess = { ...done, posts: log.posts };
    check('state.confirmSuccess', done.badge === 'Siap ditagih' && done.alert === 'Progres dikonfirmasi.' && done.alertTone === 'success' && done.buttons.length === 1 && done.buttons[0] === 'Terbitkan invoice' && done.text?.includes(`Progres dikonfirmasi ${TODAY_WIB}`) && done.live.length === 0, done);
    check('state.confirmNeverIssues', log.posts.length === 1 && log.posts[0].url === `/milestones/${MS202}/confirm-progress` && !log.posts.some((p) => /issue-invoice|invoices|payments|proposals|agent-checks/.test(p.url)), log.posts);
    await capture(page, 'state_confirm_success_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.confirmSuccess', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, primary: g.filledPrimary });
    await adjustFixture({ projectsDelayMs: 0 });

    const repeat = await page.evaluate(async (ms) => {
      const first = await fetch(`/api/proxy/milestones/${ms}/confirm-progress`, { method: 'POST' });
      const firstBody = await first.json();
      const second = await fetch(`/api/proxy/milestones/${ms}/confirm-progress`, { method: 'POST' });
      const secondBody = await second.json();
      return {
        firstStatus: first.status,
        secondStatus: second.status,
        firstCode: firstBody.statusCode,
        secondCode: secondBody.statusCode,
        id: firstBody.data?.id,
        sameConfirmedAt: firstBody.data?.progressConfirmedAt === secondBody.data?.progressConfirmedAt,
        confirmedAt: firstBody.data?.progressConfirmedAt,
      };
    }, MS202);
    report.interactions.confirmRepeat = repeat;
    check('confirm.repeatIdempotent', repeat.firstStatus === 200 && repeat.secondStatus === 200 && repeat.firstCode === 200 && repeat.secondCode === 200 && repeat.id === MS202 && repeat.sameConfirmedAt && typeof repeat.confirmedAt === 'string' && repeat.confirmedAt.length > 0, repeat);
    await context.close();
  }

  /* ---------- Confirm failures ---------- */
  for (const [scenario, id, expected, reread] of [
    ['project_confirm_400', 'confirm400', 'Status milestone berubah. Muat ulang.', true],
    ['project_confirm_403', 'confirm403', 'Status milestone berubah. Muat ulang.', true],
    ['project_confirm_429', 'confirm429', 'Terlalu banyak percobaan. Coba lagi nanti.', false],
  ]) {
    const { context, page } = await authed(scenario);
    const log = instrument(page);
    await rowFor(page, 'Revisi desain').getByRole('button', { name: 'Konfirmasi progres' }).click();
    await rowFor(page, 'Revisi desain').getByText(expected).waitFor({ timeout: 15000 });
    const btn = rowFor(page, 'Revisi desain').getByRole('button');
    await waitEnabled(page, btn);
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Revisi desain'));
      return {
        alert: li?.querySelector('[role="alert"]')?.textContent?.replace(/\s+/g, ' ').trim(),
        alertTone: li?.querySelector('[role="alert"]')?.getAttribute('data-tone'),
        badge: li?.querySelector('[data-tone]')?.textContent?.trim(),
        button: li?.querySelector('button')?.textContent?.trim(),
        disabled: li?.querySelector('button')?.disabled,
        form: Boolean(li?.querySelector('form')),
      };
    });
    report.states[id] = { ...state, rsc: log.rsc.length };
    check(`state.${id}`, state.alert === expected && state.alertTone === 'danger' && state.badge === 'Belum siap ditagih' && state.button === 'Konfirmasi progres' && state.disabled === false && !state.form && (reread ? log.rsc.length >= 1 : log.rsc.length === 0), report.states[id]);
    if (id === 'confirm400') await capture(page, 'state_confirm_changed_1280x800');
    if (id === 'confirm429') await capture(page, 'state_confirm_429_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('project_confirm_500');
    const log = instrument(page);
    await adjustFixture({ readsDelayMs: 700 });
    await rowFor(page, 'Revisi desain').getByRole('button', { name: 'Konfirmasi progres' }).click();
    await rowFor(page, 'Revisi desain').getByText(AMBIGUOUS).waitFor({ timeout: 15000 });
    await page.waitForTimeout(150);
    const during = await page.evaluate(() => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Revisi desain'));
      const btn = li?.querySelector('button');
      return {
        alert: li?.querySelector('[role="alert"]')?.textContent?.replace(/\s+/g, ' ').trim(),
        button: btn?.textContent?.trim(),
        disabled: btn?.disabled,
        live: [...(li?.querySelectorAll('[role="status"]') ?? [])].map((el) => el.textContent?.trim()).filter(Boolean),
      };
    });
    report.states.confirm500 = { ...during, rsc: log.rsc.length };
    check('state.confirm500', during.alert === AMBIGUOUS && during.disabled === true && during.live.includes('Memuat ulang project.'), during);
    await capture(page, 'state_confirm_ambiguous_1280x800');
    await waitEnabled(page, rowFor(page, 'Revisi desain').getByRole('button'));
    await page.waitForTimeout(250);
    report.states.confirm500After = { rsc: log.rsc.length };
    check('state.confirm500Reread', log.rsc.length >= 1 && (await rowFor(page, 'Revisi desain').getByRole('button').textContent())?.trim() === 'Konfirmasi progres', { rsc: log.rsc.length });
    await adjustFixture({ readsDelayMs: 0 });
    await context.close();
  }
  {
    const { context, page } = await authed('project_confirm_network');
    const log = instrument(page);
    await rowFor(page, 'Revisi desain').getByRole('button', { name: 'Konfirmasi progres' }).click();
    await rowFor(page, 'Revisi desain').getByText(AMBIGUOUS).waitFor({ timeout: 15000 });
    await waitEnabled(page, rowFor(page, 'Revisi desain').getByRole('button'));
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Revisi desain'));
      return { alert: li?.querySelector('[role="alert"]')?.textContent?.replace(/\s+/g, ' ').trim(), button: li?.querySelector('button')?.textContent?.trim(), disabled: li?.querySelector('button')?.disabled };
    });
    report.states.confirmNetwork = { ...state, rsc: log.rsc.length };
    check('state.confirmNetwork', state.alert === AMBIGUOUS && state.button === 'Konfirmasi progres' && state.disabled === false && log.rsc.length >= 1, report.states.confirmNetwork);
    await context.close();
  }

  /* ---------- Issue invoice READY with agreed date: inline confirm, submitting, navigate ---------- */
  {
    const { context, page } = await authed('project_detail');
    const log = instrument(page);
    const row = rowFor(page, 'Pelunasan');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-panel-${MS203}`);
    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);
    const panel = await page.evaluate((id) => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Pelunasan'));
      const panel = li?.querySelector(`#issue-panel-${id}`);
      const submit = panel?.querySelector('button[type="submit"]');
      const cancel = [...(panel?.querySelectorAll('button') ?? [])].find((b) => b.textContent?.trim() === 'Batal');
      const input = panel?.querySelector('input');
      return {
        focus: document.activeElement?.id,
        buttons: [...(li?.querySelectorAll('button') ?? [])].map((b) => b.textContent?.trim()),
        labels: [...(panel?.querySelectorAll('label') ?? [])].map((l) => l.textContent?.trim()),
        input: input ? { id: input.id, value: input.value, readOnly: input.readOnly, readOnlyAttr: input.getAttribute('aria-readonly') } : null,
        helper: panel?.querySelector('[id$="-helper"]')?.textContent?.trim(),
        text: panel?.innerText.replace(/\s+/g, ' ').trim(),
        submit: submit ? { text: submit.textContent?.trim(), bg: getComputedStyle(submit).backgroundColor, h: Math.round(submit.getBoundingClientRect().height) } : null,
        cancel: cancel ? { variant: cancel.getAttribute('data-variant'), h: Math.round(cancel.getBoundingClientRect().height) } : null,
        panelBg: panel ? getComputedStyle(panel).backgroundColor : null,
      };
    }, MS203);
    report.states.issueAgreed = panel;
    check('state.issueAgreed', panel.focus === `issue-submit-${MS203}` && JSON.stringify(panel.buttons) === JSON.stringify(['Batal', 'Terbitkan invoice']) && panel.labels.includes('Jatuh tempo sesuai kesepakatan') && panel.input?.id === `issue-agreed-${MS203}` && panel.input.value === '15 Jan 2027' && panel.input.readOnly === true && panel.input.readOnlyAttr === 'true' && panel.helper === 'Tanggal mengikuti kesepakatan dan tidak diubah di sini.' && panel.text?.includes('Jatuh tempo sesuai kesepakatan') && panel.text?.includes(ISSUE_HELP) && panel.submit?.text === 'Terbitkan invoice' && panel.submit.bg === 'rgb(241, 245, 249)' && panel.submit.h === 44 && panel.cancel?.variant === 'ghost' && panel.cancel.h === 44 && panel.panelBg === 'rgb(241, 245, 249)', panel);
    check('state.issueAgreed.triggerHidden', await row.getByRole('button', { name: 'Terbitkan invoice' }).count() === 1, 'single Terbitkan invoice control');
    await capture(page, 'state_issue_confirm_agreed_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.issueAgreed', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0 && g.nestedCards === 0 && g.panelRect && g.panelRect.top >= g.cardRect.top && g.panelRect.width <= g.cardRect.width, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, primary: g.filledPrimary, panel: g.panelRect, card: g.cardRect });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_issue_confirm_agreed_360x640');
    const g360 = await page.evaluate(geometry);
    check('geometry.issueAgreed360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0 && g360.panelRect && g360.cardRect && g360.panelRect.width <= g360.cardRect.width, { overflow: g360.overflowX, targets: g360.smallTargets, contrast: g360.contrastMin, panel: g360.panelRect });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(200);

    await row.getByRole('button', { name: 'Batal' }).click();
    await page.waitForTimeout(250);
    const closed = await page.evaluate((id) => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Pelunasan'));
      return { panel: Boolean(li?.querySelector(`#issue-panel-${id}`)), focus: document.activeElement?.id, focusText: document.activeElement?.textContent?.trim(), trigger: li?.querySelector('button')?.textContent?.trim() };
    }, MS203);
    report.states.issueClosed = closed;
    check('state.issueCancel', !closed.panel && closed.focus === `issue-trigger-${MS203}` && closed.focusText === 'Terbitkan invoice' && closed.trigger === 'Terbitkan invoice', closed);

    await adjustFixture({ projectsDelayMs: 700 });
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-panel-${MS203}`);
    await page.waitForTimeout(150);
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForTimeout(200);
    const busy = await page.evaluate((id) => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Pelunasan'));
      const panel = li?.querySelector(`#issue-panel-${id}`);
      const submit = panel?.querySelector('button[type="submit"]');
      const svg = submit?.querySelector('svg');
      const cancel = [...(panel?.querySelectorAll('button') ?? [])].find((b) => b.textContent?.trim() === 'Batal');
      return {
        text: submit?.textContent?.trim(),
        disabled: submit?.disabled,
        ariaBusy: submit?.getAttribute('aria-busy'),
        spinner: svg ? getComputedStyle(svg).animationName : null,
        cancelDisabled: cancel?.disabled,
        live: [...(li?.querySelectorAll('[role="status"]') ?? [])].map((el) => el.textContent?.trim()).filter(Boolean),
      };
    }, MS203);
    report.states.issueSubmitting = busy;
    check('state.issueSubmitting', busy.text === 'Menerbitkan…' && busy.disabled && busy.ariaBusy === 'true' && busy.spinner === 'spin' && busy.cancelDisabled === true && busy.live.includes('Menerbitkan invoice.'), busy);
    await page.evaluate((id) => {
      const form = document.querySelector(`#issue-panel-${id} form`);
      form?.requestSubmit();
      form?.requestSubmit();
    }, MS203);
    await capture(page, 'state_issue_submitting_1280x800');
    await page.waitForURL((url) => url.pathname === ISSUED_PATH, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await page.waitForTimeout(500);
    const invoice = await page.evaluate(() => ({
      url: location.pathname,
      h1: document.querySelector('h1')?.textContent?.trim(),
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim(),
    }));
    report.states.issueInvoice = { url: invoice.url, h1: invoice.h1, hasAmount: invoice.text.includes('Rp 1.800.000'), hasDue: invoice.text.includes('Jatuh tempo 15 Jan 2027'), hasClient: invoice.text.includes('Untuk Studio Averil'), hasBadge: invoice.text.includes('Belum dibayar') };
    check('state.issueNavigatesToInvoice', invoice.url === ISSUED_PATH && invoice.h1 === 'INV-2027-001' && report.states.issueInvoice.hasAmount && report.states.issueInvoice.hasDue && report.states.issueInvoice.hasClient && report.states.issueInvoice.hasBadge, report.states.issueInvoice);
    check('state.issuePayload', log.posts.length === 1 && log.posts[0].url === `/milestones/${MS203}/issue-invoice` && log.posts[0].body?.dueOn === '2027-01-15' && Object.keys(log.posts[0].body ?? {}).length === 1, log.posts);
    await capture(page, 'state_issue_invoice_detail_1280x800');
    await adjustFixture({ projectsDelayMs: 0 });
    await context.close();
  }

  /* ---------- Issue READY without agreed date: required date, missing copy, success ---------- */
  {
    const { context, page } = await authed('project_detail');
    const log = instrument(page);
    const row = rowFor(page, 'Pemeliharaan');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-panel-${MS204}`);
    await page.waitForTimeout(250);
    const panel = await page.evaluate((id) => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Pemeliharaan'));
      const panel = li?.querySelector(`#issue-panel-${id}`);
      const input = panel?.querySelector('input');
      return {
        focus: document.activeElement?.id,
        labels: [...(panel?.querySelectorAll('label') ?? [])].map((l) => l.textContent?.trim()),
        input: input ? { id: input.id, type: input.type, value: input.value, required: input.required } : null,
        text: panel?.innerText.replace(/\s+/g, ' ').trim(),
        agreed: Boolean(panel?.querySelector(`#issue-agreed-${id}`)),
      };
    }, MS204);
    report.states.issueRequired = panel;
    check('state.issueRequired', panel.focus === `issue-due-${MS204}` && JSON.stringify(panel.labels) === JSON.stringify(['Jatuh tempo invoice']) && panel.input?.id === `issue-due-${MS204}` && panel.input.type === 'date' && panel.input.value === '' && panel.input.required === true && !panel.agreed && panel.text?.includes(ISSUE_HELP), panel);
    await capture(page, 'state_issue_confirm_required_1280x800');

    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-due-${MS204}-error`);
    await page.waitForTimeout(300);
    const missing = await page.evaluate((id) => {
      const input = document.querySelector(`#issue-due-${id}`);
      return {
        error: document.querySelector(`#issue-due-${id}-error`)?.textContent?.trim(),
        role: document.querySelector(`#issue-due-${id}-error`)?.getAttribute('role'),
        invalid: input?.getAttribute('aria-invalid'),
        described: input?.getAttribute('aria-describedby'),
        focus: document.activeElement?.id,
        panel: Boolean(document.querySelector(`#issue-panel-${id}`)),
        submit: document.querySelector(`#issue-submit-${id}`)?.textContent?.trim(),
        submitDisabled: document.querySelector(`#issue-submit-${id}`)?.disabled,
        alerts: [...document.querySelectorAll(`#issue-panel-${id} [role="alert"]`)].map((el) => el.textContent?.trim()),
      };
    }, MS204);
    report.states.issue400Missing = missing;
    check('state.issue400Missing', missing.error === 'Jatuh tempo invoice wajib diisi.' && missing.role === 'alert' && missing.invalid === 'true' && missing.described === `issue-due-${MS204}-error` && missing.focus === `issue-due-${MS204}` && missing.panel && missing.submit === 'Terbitkan invoice' && missing.submitDisabled === false && JSON.stringify(missing.alerts) === JSON.stringify(['Jatuh tempo invoice wajib diisi.']), missing);
    await capture(page, 'state_issue_400_missing_due_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.issue400', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, failures: g.contrastFailures.slice(0, 3) });

    await page.fill(`#issue-due-${MS204}`, '2027-02-10');
    const cleared = await page.evaluate((id) => ({ error: Boolean(document.querySelector(`#issue-due-${id}-error`)), invalid: document.querySelector(`#issue-due-${id}`)?.getAttribute('aria-invalid'), value: document.querySelector(`#issue-due-${id}`)?.value }), MS204);
    check('state.issueDueErrorClears', !cleared.error && cleared.invalid === 'false' && cleared.value === '2027-02-10', cleared);
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForURL((url) => url.pathname === ISSUED_PATH, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await page.waitForTimeout(500);
    const invoice = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim(),
    }));
    report.states.issueInvoiceRequired = { h1: invoice.h1, hasAmount: invoice.text.includes('Rp 600.000'), hasDue: invoice.text.includes('Jatuh tempo 10 Feb 2027') };
    check('state.issueRequiredNavigates', invoice.h1 === 'INV-2027-001' && report.states.issueInvoiceRequired.hasAmount && report.states.issueInvoiceRequired.hasDue, report.states.issueInvoiceRequired);
    check('state.issueRequiredPayload', log.posts.length === 2 && log.posts[0].url === `/milestones/${MS204}/issue-invoice` && log.posts[0].body && Object.keys(log.posts[0].body).length === 0 && log.posts[1].url === `/milestones/${MS204}/issue-invoice` && log.posts[1].body?.dueOn === '2027-02-10' && Object.keys(log.posts[1].body ?? {}).length === 1, log.posts);
    await context.close();
  }

  /* ---------- Issue failures: conflict, 409, invalid state, 429, ambiguous, 403/404, 401 ---------- */
  {
    const { context, page } = await authed('project_issue_conflict');
    const row = rowFor(page, 'Pelunasan');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-panel-${MS203}`);
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-agreed-${MS203}-error`);
    await page.waitForTimeout(300);
    const state = await page.evaluate((id) => {
      const input = document.querySelector(`#issue-agreed-${id}`);
      return {
        error: document.querySelector(`#issue-agreed-${id}-error`)?.textContent?.trim(),
        invalid: input?.getAttribute('aria-invalid'),
        described: input?.getAttribute('aria-describedby'),
        focus: document.activeElement?.id,
        value: input?.value,
        panel: Boolean(document.querySelector(`#issue-panel-${id}`)),
        submit: document.querySelector(`#issue-submit-${id}`)?.textContent?.trim(),
        alerts: [...document.querySelectorAll(`#issue-panel-${id} [role="alert"]`)].map((el) => el.textContent?.trim()),
      };
    }, MS203);
    report.states.issueConflict = state;
    check('state.issueConflict', state.error === 'Jatuh tempo tidak sesuai kesepakatan.' && state.invalid === 'true' && state.described === `issue-agreed-${MS203}-error` && state.focus === `issue-agreed-${MS203}` && state.value === '15 Jan 2027' && state.panel && state.submit === 'Terbitkan invoice' && JSON.stringify(state.alerts) === JSON.stringify(['Jatuh tempo tidak sesuai kesepakatan.']), state);
    await capture(page, 'state_issue_400_conflict_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('project_issue_409');
    const log = instrument(page);
    const row = rowFor(page, 'Pelunasan');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-panel-${MS203}`);
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForFunction(() => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Pelunasan'));
      return Boolean(li && li.innerText.includes('Sudah ditagih') && li.querySelector('a'));
    }, null, { timeout: 15000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate((id) => {
      const li = [...document.querySelectorAll('#project-milestones ul[role="list"] > li')].find((el) => el.innerText.includes('Pelunasan'));
      const link = [...(li?.querySelectorAll('a') ?? [])].find((a) => a.textContent?.trim() === 'Buka invoice');
      return {
        badge: li?.querySelector('[data-tone]')?.textContent?.trim(),
        alert: li?.querySelector('[role="alert"]')?.textContent?.replace(/\s+/g, ' ').trim(),
        link: link?.getAttribute('href'),
        linkHeight: Math.round(link?.getBoundingClientRect().height ?? 0),
        panel: Boolean(li?.querySelector(`#issue-panel-${id}`)),
        buttons: [...(li?.querySelectorAll('button') ?? [])].map((b) => b.textContent?.trim()),
      };
    }, MS203);
    report.states.issue409 = { ...state, rsc: log.rsc.length };
    check('state.issue409', state.badge === 'Sudah ditagih' && state.alert === 'Milestone ini sudah ditagih.' && state.link === `/invoices/manage/${INVOICE_ID}` && state.linkHeight === 44 && !state.panel && state.buttons.length === 0 && log.rsc.length >= 1, report.states.issue409);
    await capture(page, 'state_issue_409_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.issue409', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
    await row.getByRole('link', { name: 'Buka invoice' }).click();
    await page.waitForURL((url) => url.pathname === `/invoices/manage/${INVOICE_ID}`, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await page.waitForTimeout(300);
    check('state.issue409OpensInvoice', (await page.locator('main h1').textContent())?.trim() === 'INV-2026-018', await page.locator('main h1').textContent());
    await context.close();
  }
  {
    const { context, page } = await authed('project_issue_notready');
    const log = instrument(page);
    const row = rowFor(page, 'Pelunasan');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-panel-${MS203}`);
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await row.getByText('Termin belum bisa ditagih. Periksa kesiapan dan jatuh tempo.').waitFor({ timeout: 15000 });
    await waitEnabled(page, page.locator(`#issue-submit-${MS203}`));
    await page.waitForTimeout(300);
    const state = await page.evaluate((id) => ({
      panel: Boolean(document.querySelector(`#issue-panel-${id}`)),
      alert: document.querySelector(`#issue-panel-${id} [role="alert"]`)?.textContent?.replace(/\s+/g, ' ').trim(),
      submit: document.querySelector(`#issue-submit-${id}`)?.textContent?.trim(),
      disabled: document.querySelector(`#issue-submit-${id}`)?.disabled,
    }), MS203);
    report.states.issueNotReady = { ...state, rsc: log.rsc.length };
    check('state.issueNotReady', state.panel && state.alert === 'Termin belum bisa ditagih. Periksa kesiapan dan jatuh tempo.' && state.submit === 'Terbitkan invoice' && state.disabled === false && log.rsc.length >= 1, report.states.issueNotReady);
    await capture(page, 'state_issue_notready_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('project_issue_429');
    const log = instrument(page);
    const row = rowFor(page, 'Pemeliharaan');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-panel-${MS204}`);
    await page.fill(`#issue-due-${MS204}`, '2027-02-10');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await row.getByText('Terlalu banyak percobaan. Coba lagi nanti.').waitFor({ timeout: 15000 });
    await page.waitForTimeout(250);
    const state = await page.evaluate((id) => ({
      alert: document.querySelector(`#issue-panel-${id} [role="alert"]`)?.textContent?.replace(/\s+/g, ' ').trim(),
      value: document.querySelector(`#issue-due-${id}`)?.value,
      submit: document.querySelector(`#issue-submit-${id}`)?.textContent?.trim(),
      disabled: document.querySelector(`#issue-submit-${id}`)?.disabled,
    }), MS204);
    report.states.issue429 = { ...state, rsc: log.rsc.length };
    check('state.issue429', state.alert === 'Terlalu banyak percobaan. Coba lagi nanti.' && state.value === '2027-02-10' && state.submit === 'Terbitkan invoice' && state.disabled === false && log.rsc.length === 0, report.states.issue429);
    await capture(page, 'state_issue_429_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('project_issue_500');
    const log = instrument(page);
    const row = rowFor(page, 'Pemeliharaan');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-panel-${MS204}`);
    await page.fill(`#issue-due-${MS204}`, '2027-02-10');
    await adjustFixture({ readsDelayMs: 700 });
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await row.getByText(AMBIGUOUS).waitFor({ timeout: 15000 });
    await page.waitForTimeout(150);
    const during = await page.evaluate((id) => {
      const submit = document.querySelector(`#issue-submit-${id}`);
      const svg = submit?.querySelector('svg');
      const li = submit?.closest('li');
      return {
        alert: document.querySelector(`#issue-panel-${id} [role="alert"]`)?.textContent?.replace(/\s+/g, ' ').trim(),
        submit: submit?.textContent?.trim(),
        disabled: submit?.disabled,
        spinner: svg ? getComputedStyle(svg).animationName : null,
        value: document.querySelector(`#issue-due-${id}`)?.value,
        live: [...(li?.querySelectorAll('p[role="status"]') ?? [])].map((el) => el.textContent?.trim()).filter(Boolean),
      };
    }, MS204);
    report.states.issue500 = { ...during, rsc: log.rsc.length };
    check('state.issue500', during.alert === AMBIGUOUS && during.submit === 'Terbitkan invoice' && during.disabled === true && during.value === '2027-02-10' && during.live.includes('Memuat ulang project.'), during);
    await capture(page, 'state_issue_ambiguous_1280x800');
    await waitEnabled(page, page.locator(`#issue-submit-${MS204}`));
    await page.waitForTimeout(250);
    const after = await page.evaluate((id) => ({ submit: document.querySelector(`#issue-submit-${id}`)?.textContent?.trim(), disabled: document.querySelector(`#issue-submit-${id}`)?.disabled, value: document.querySelector(`#issue-due-${id}`)?.value }), MS204);
    report.states.issue500After = { ...after, rsc: log.rsc.length };
    check('state.issue500Reread', after.submit === 'Terbitkan invoice' && after.disabled === false && after.value === '2027-02-10' && log.rsc.length >= 1, report.states.issue500After);
    await adjustFixture({ readsDelayMs: 0 });
    await context.close();
  }
  {
    const { context, page } = await authed('project_issue_network');
    const log = instrument(page);
    const row = rowFor(page, 'Pemeliharaan');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-panel-${MS204}`);
    await page.fill(`#issue-due-${MS204}`, '2027-02-10');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await row.getByText(AMBIGUOUS).waitFor({ timeout: 15000 });
    await waitEnabled(page, page.locator(`#issue-submit-${MS204}`));
    await page.waitForTimeout(250);
    const state = await page.evaluate((id) => ({
      alert: document.querySelector(`#issue-panel-${id} [role="alert"]`)?.textContent?.replace(/\s+/g, ' ').trim(),
      submit: document.querySelector(`#issue-submit-${id}`)?.textContent?.trim(),
      disabled: document.querySelector(`#issue-submit-${id}`)?.disabled,
      value: document.querySelector(`#issue-due-${id}`)?.value,
    }), MS204);
    report.states.issueNetwork = { ...state, rsc: log.rsc.length };
    check('state.issueNetwork', state.alert === AMBIGUOUS && state.submit === 'Terbitkan invoice' && state.disabled === false && state.value === '2027-02-10' && log.rsc.length >= 1, report.states.issueNetwork);
    await context.close();
  }
  for (const [scenario, id] of [
    ['project_issue_404', 'issue404'],
    ['project_issue_403', 'issue403'],
  ]) {
    const { context, page } = await authed(scenario);
    const log = instrument(page);
    const row = rowFor(page, 'Pemeliharaan');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-panel-${MS204}`);
    await page.fill(`#issue-due-${MS204}`, '2027-02-10');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await row.getByText('Status milestone berubah. Muat ulang.').waitFor({ timeout: 15000 });
    await waitEnabled(page, page.locator(`#issue-submit-${MS204}`));
    await page.waitForTimeout(250);
    const state = await page.evaluate((ms) => ({
      alert: document.querySelector(`#issue-panel-${ms} [role="alert"]`)?.textContent?.replace(/\s+/g, ' ').trim(),
      submit: document.querySelector(`#issue-submit-${ms}`)?.textContent?.trim(),
      disabled: document.querySelector(`#issue-submit-${ms}`)?.disabled,
    }), MS204);
    report.states[id] = { ...state, rsc: log.rsc.length };
    check(`state.${id}`, state.alert === 'Status milestone berubah. Muat ulang.' && state.submit === 'Terbitkan invoice' && state.disabled === false && log.rsc.length >= 1, report.states[id]);
    await context.close();
  }
  {
    const { context, page } = await authed('project_issue_401');
    const row = rowFor(page, 'Pemeliharaan');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-panel-${MS204}`);
    await page.fill(`#issue-due-${MS204}`, '2027-02-10');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForSelector('#login-email', { timeout: 15000 });
    await page.waitForTimeout(400);
    const login = await page.evaluate(() => ({
      url: location.pathname + location.search,
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 180),
      email: document.querySelector('#login-email')?.value,
    }));
    report.states.issue401 = login;
    check('state.issue401', login.url === `/login?returnTo=%2Fprojects%2F${PID}&expired=1` && login.text?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.') && login.email === '', login);
    await capture(page, 'state_issue_401_login_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('project_confirm_401');
    await rowFor(page, 'Revisi desain').getByRole('button', { name: 'Konfirmasi progres' }).click();
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForSelector('#login-email', { timeout: 15000 });
    await page.waitForTimeout(400);
    const login = await page.evaluate(() => ({ url: location.pathname + location.search, text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 180) }));
    report.states.confirm401 = login;
    check('state.confirm401', login.url === `/login?returnTo=%2Fprojects%2F${PID}&expired=1` && login.text?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.'), login);
    await context.close();
  }

  /* ---------- INVOICED row link ---------- */
  {
    const { context, page } = await authed('project_detail');
    await rowFor(page, 'Setup hosting').getByRole('link', { name: 'Buka invoice' }).click();
    await page.waitForURL((url) => url.pathname === `/invoices/manage/${INVOICE_ID}`, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ h1: document.querySelector('h1')?.textContent?.trim(), badge: document.querySelector('main [data-tone]')?.textContent?.trim() }));
    report.states.invoicedLink = state;
    check('state.invoicedLink', state.h1 === 'INV-2026-018' && state.badge === 'Belum dibayar', state);
    await context.close();
  }

  /* ---------- Not found, forbidden, read errors, 401 ---------- */
  {
    const { context, page } = await authed('project_notfound', { wait: 'main h1' });
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim(),
      link: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Kembali ke projects')?.getAttribute('href'),
      card: Boolean(document.querySelector('#project-milestones')),
      buttons: document.querySelectorAll('main button').length,
    }));
    report.states.notFound = state;
    check('state.notFound', state.h1 === 'Project tidak ditemukan' && state.text?.includes('Project yang kamu cari tidak tersedia di workspace ini.') && state.link === '/projects' && !state.card && state.buttons === 0, state);
    await capture(page, 'state_notfound_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.notFound', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Project tidak ditemukan' && g.filledPrimary === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, h1: g.h1, primary: g.filledPrimary });
    await page.goto(`${APP}/projects/${OTHER_UUID}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('main h1', { timeout: 15000 });
    const unknown = await page.evaluate(() => ({ h1: document.querySelector('h1')?.textContent?.trim(), text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim() }));
    check('state.notFound.unknownId', unknown.h1 === 'Project tidak ditemukan' && unknown.text === state.text, unknown);
    await page.goto(`${APP}/projects/not-a-uuid`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('main h1', { timeout: 15000 });
    const malformed = await page.evaluate(() => ({ h1: document.querySelector('h1')?.textContent?.trim(), text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim() }));
    check('state.notFound.malformed', malformed.h1 === 'Project tidak ditemukan' && malformed.text === state.text, malformed);
    await context.close();
  }
  {
    const { context, page } = await authed('project_forbidden', { wait: 'main h1' });
    await page.waitForTimeout(250);
    const state = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim(),
      back: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Kembali ke dashboard')?.getAttribute('href'),
      card: Boolean(document.querySelector('#project-milestones')),
      rows: document.querySelectorAll('#project-milestones ul li').length,
    }));
    report.states.forbidden = state;
    check('state.forbidden', state.h1 === 'Anda tidak memiliki akses ke project ini' && state.text?.includes('Akunmu tidak punya izin untuk membuka data ini.') && state.back === '/' && !state.card && state.rows === 0, state);
    await capture(page, 'state_forbidden_1280x800');
    const g = await page.evaluate(geometry);
    check('geometry.forbidden', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Anda tidak memiliki akses ke project ini' && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, h1: g.h1, text: g.h1Text, primary: g.filledPrimary });
    await context.close();
  }
  for (const [scenario, id, description] of [
    ['project_read_error', 'readError', 'Muat ulang data project.'],
    ['project_read_network', 'readNetwork', 'Muat ulang data project.'],
    ['project_read_429', 'read429', 'Terlalu banyak percobaan. Coba lagi nanti.'],
  ]) {
    const { context, page } = await authed(scenario, { wait: '[role="alert"]' });
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('main [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      retry: [...document.querySelectorAll('main button')].some((b) => b.textContent?.trim() === 'Coba lagi'),
      h1: document.querySelectorAll('h1').length,
      card: Boolean(document.querySelector('#project-milestones')),
    }));
    report.states[id] = state;
    check(`state.${id}`, state.alerts.some((a) => a?.includes('Project belum bisa dimuat') && a?.includes(description)) && state.retry && state.h1 === 0 && !state.card, state);
    if (id === 'readError') {
      await capture(page, 'state_read_error_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.readError', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.filledPrimary === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
      await setFixture('project_detail');
      await page.getByRole('button', { name: 'Coba lagi' }).click();
      await page.waitForSelector('#project-milestones ul[role="list"] > li', { timeout: 15000 });
      await page.waitForTimeout(300);
      check('state.readRetry', (await page.locator('main h1').textContent())?.trim() === 'Website company profile' && (await page.locator('#project-milestones ul[role="list"] > li').count()) === 5, 'retry recovered');
    }
    if (id === 'read429') await capture(page, 'state_read_429_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('project_detail');
    await page.waitForSelector('#project-milestones ul[role="list"] > li', { timeout: 20000 });
    await setFixture('project_read_401');
    await page.goto(`${APP}${PATHNAME}`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForSelector('#login-email', { timeout: 15000 });
    await page.waitForTimeout(500);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, text: document.querySelector('main')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 200) }));
    report.states.read401 = state;
    check('state.read401', state.url === `/login?returnTo=%2Fprojects%2F${PID}&expired=1` && state.text?.includes('Sesi berakhir. Masuk lagi untuk melanjutkan.'), state);
    await capture(page, 'state_session_expired_login_1280x800');
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await page.goto(`${APP}${PATHNAME}?tab=milestone`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 15000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ url: location.pathname + location.search, email: Boolean(document.querySelector('#login-email')) }));
    report.states.unauthenticated = state;
    check('state.unauthenticatedRedirect', state.url === `/login?returnTo=%2Fprojects%2F${PID}%3Ftab%3Dmilestone` && state.email, state);
    await context.close();
  }

  /* ---------- Empty milestones ---------- */
  {
    for (const [name, width, height] of [['1280x800', 1280, 800], ['360x640', 360, 640]]) {
      const { context, page } = await authed('project_empty', { viewport: { width, height } });
      await capture(page, `state_empty_milestones_${name}`);
      const g = await page.evaluate(geometry);
      check(`geometry.emptyMilestones.${name}`, g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 1 && g.h1Text === 'Audit merek' && g.filledPrimary === 0 && g.nestedCards === 0 && g.rows === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, h1: g.h1, text: g.h1Text });
      if (name === '1280x800') {
        const state = await page.evaluate(() => ({
          header: document.querySelector('main header')?.innerText.replace(/\s+/g, ' ').trim(),
          cardTitle: document.querySelector('#project-milestones h2')?.innerText.replace(/\s+/g, ' ').trim(),
          text: document.querySelector('#project-milestones')?.innerText.replace(/\s+/g, ' ').trim(),
          controls: document.querySelectorAll('#project-milestones button, #project-milestones a, #project-milestones input').length,
        }));
        report.states.emptyMilestones = state;
        check('state.emptyMilestones', state.header === 'PROJECT Audit merek Client Studio Averil Dibuat 30 Des 2026' && state.cardTitle?.includes('Milestone') && state.text?.includes('Project ini belum memiliki milestone.') && state.text?.includes('Tidak ada tindakan tambah atau ubah milestone di halaman ini.') && state.controls === 0, state);
      }
      await context.close();
    }
  }

  /* ---------- Loading ---------- */
  {
    await setFixture('project_detail', { readsDelayMs: 1500 });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('project_detail', { readsDelayMs: 1500 });
    await page.goto(`${APP}${PATHNAME}`, { waitUntil: 'commit' });
    let loadingSeen = false;
    let info = null;
    try {
      await page.waitForSelector('[aria-busy="true"]', { timeout: 8000 });
      loadingSeen = true;
      info = await page.evaluate(() => ({
        statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()).filter(Boolean),
        skeletons: document.querySelectorAll('[class*="skeleton-pulse"]').length,
        buttons: document.querySelectorAll('main button').length,
        h1: document.querySelectorAll('h1').length,
        card: Boolean(document.querySelector('#project-milestones')),
      }));
      await capture(page, 'state_loading_1280x800');
      const g = await page.evaluate(geometry);
      check('geometry.loading', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.h1 === 0 && g.filledPrimary === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin, h1: g.h1 });
    } catch {
      loadingSeen = false;
    }
    report.states.loading = { loadingSeen, ...info };
    check('state.loading', loadingSeen && info.skeletons > 0 && info.statuses.includes('Sedang memuat project.') && info.buttons === 0 && info.h1 === 0 && info.card === false, report.states.loading);
    await page.waitForSelector('#project-milestones ul[role="list"] > li', { timeout: 20000 });
    await page.waitForFunction(() => document.querySelector('h1')?.textContent?.trim() === 'Website company profile', null, { timeout: 20000 });
    await setFixture('project_detail');
    await context.close();
  }

  /* ---------- Keyboard ---------- */
  {
    const { context, page } = await authed('project_detail');
    await page.waitForSelector('#project-milestones ul[role="list"] > li', { timeout: 20000 });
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

    const back = page.locator('main a[href="/projects"]');
    await back.focus();
    const backStyle = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { h: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth, text: el.textContent?.trim() };
    });
    check('keyboard.backLink', backStyle.text === 'Kembali ke projects' && backStyle.h === 44 && backStyle.outlineStyle === 'solid' && backStyle.outlineWidth === '2px', backStyle);

    const confirm = rowFor(page, 'Revisi desain').getByRole('button', { name: 'Konfirmasi progres' });
    await confirm.focus();
    const confirmStyle = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { h: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    await page.keyboard.press('Enter');
    await rowFor(page, 'Revisi desain').getByText('Progres dikonfirmasi.').waitFor({ timeout: 15000 });
    await waitRowAction(page, 'Revisi desain', 'Terbitkan invoice');
    check('keyboard.confirmEnter', confirmStyle.h === 44 && confirmStyle.outlineStyle === 'solid' && confirmStyle.outlineWidth === '2px' && (await rowFor(page, 'Revisi desain').getByRole('button').textContent())?.trim() === 'Terbitkan invoice', confirmStyle);

    const trigger = rowFor(page, 'Pemeliharaan').getByRole('button', { name: 'Terbitkan invoice' });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector(`#issue-panel-${MS204}`);
    await page.waitForTimeout(250);
    const opened = await page.evaluate(() => ({ focus: document.activeElement?.id, tag: document.activeElement?.tagName, type: document.activeElement?.getAttribute('type') }));
    check('keyboard.openIssue', opened.focus === `issue-due-${MS204}` && opened.tag === 'INPUT' && opened.type === 'date', opened);
    // Native date inputs keep focus on the input while Tab steps through day/month/year segments.
    let afterDue = null;
    for (let presses = 1; presses <= 6; presses += 1) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => ({ id: document.activeElement?.id ?? '', text: document.activeElement?.textContent?.trim() ?? '', variant: document.activeElement?.getAttribute('data-variant') ?? null }));
      if (info.id !== `issue-due-${MS204}`) { afterDue = { presses, ...info }; break; }
    }
    await page.keyboard.press('Tab');
    const submit = await page.evaluate(() => ({ id: document.activeElement?.id, text: document.activeElement?.textContent?.trim(), type: document.activeElement?.getAttribute('type') }));
    check('keyboard.issueTabOrder', afterDue?.text === 'Batal' && afterDue?.variant === 'ghost' && afterDue.presses <= 4 && submit.id === `issue-submit-${MS204}` && submit.text === 'Terbitkan invoice' && submit.type === 'submit', { afterDue, submit });
    await page.fill(`#issue-due-${MS204}`, '2027-02-10');
    await page.locator(`#issue-submit-${MS204}`).focus();
    await page.keyboard.press('Enter');
    await page.waitForURL((url) => url.pathname === ISSUED_PATH, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    check('keyboard.issueEnter', (await page.locator('main h1').textContent())?.trim() === 'INV-2027-001' && (await page.evaluate(() => location.pathname)) === ISSUED_PATH, 'issued via keyboard');
    await context.close();
  }

  /* ---------- Reduced motion ---------- */
  {
    await setFixture('project_detail');
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    watch(page, report.consoleErrors);
    await login(page);
    await setFixture('project_detail', { projectsDelayMs: 800 });
    await page.goto(`${APP}${PATHNAME}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#project-milestones ul[role="list"] > li', { timeout: 20000 });
    const base = await page.evaluate(() => ({ pageAnimation: getComputedStyle(document.querySelector('.page-enter')).animationName }));
    const row = rowFor(page, 'Pelunasan');
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForSelector(`#issue-panel-${MS203}`);
    await page.waitForTimeout(150);
    await row.getByRole('button', { name: 'Terbitkan invoice' }).click();
    await page.waitForTimeout(200);
    const rm = await page.evaluate((id) => {
      const btn = document.querySelector(`#issue-submit-${id}`);
      const svg = btn?.querySelector('svg');
      const s = svg ? getComputedStyle(svg) : null;
      return { text: btn?.textContent?.trim(), animation: s?.animationName, duration: s?.animationDuration, iteration: s?.animationIterationCount };
    }, MS203);
    report.reducedMotion = { ...base, spinner: rm };
    check('reducedMotion.pageEnter', base.pageAnimation === 'none', base);
    check('reducedMotion.spinner', rm.text === 'Menerbitkan…' && rm.animation === 'spin' && rm.duration === '0.7s' && rm.iteration === 'infinite', rm);
    await page.waitForURL((url) => url.pathname === ISSUED_PATH, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    check('reducedMotion.issueCompletes', (await page.locator('main h1').textContent())?.trim() === 'INV-2027-001', 'issued under reduced motion');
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
console.log(`\nPG-WS-4 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
