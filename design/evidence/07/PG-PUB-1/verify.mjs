/* PG-PUB-1 Invoice publik 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-PUB-1/verify.mjs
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
const TOKEN = '7Qm2xV9tRk4pLd8sBn6wYc3hJf5aEu1zTg0oMiKqXsA';
const PUBLIC_PATH = `/invoices/${TOKEN}`;

const report = {
  pg: 'PG-PUB-1',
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
    body: JSON.stringify({ name, delayMs: 0, readsDelayMs: 0, agentDelayMs: 0, authDelayMs: 0, proposalDelayMs: 0, publicDelayMs: 0, publicQrTtlMs: 0, ...extra }),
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
  const shadowNested = document.querySelectorAll(
    '.shadow-panel .shadow-card, .shadow-card .shadow-panel, .shadow-panel .shadow-panel, .shadow-card .shadow-card',
  ).length;
  const rect = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return { top: round(r.top), bottom: round(r.bottom), height: round(r.height), width: round(r.width), left: round(r.left), radius: s.borderRadius, padding: s.padding };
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
    nestedShadowCards: shadowNested,
    workspaceChrome: document.querySelectorAll('aside, nav[aria-label="Navigasi workspace"]').length,
    brandMark: document.querySelectorAll('body svg[viewBox="0 0 40 40"]').length,
    doc: rect('article'),
    qrFrame: (() => { const svg = document.querySelector('svg[aria-label*="Kode QRIS"]'); const frame = svg?.parentElement; if (!frame) return null; const r = frame.getBoundingClientRect(); return round(r.width); })(),
  };
};

const browser = await chromium.launch();
async function fresh(viewport = { width: 1280, height: 800 }, options = {}) {
  const context = await browser.newContext({ viewport, ...options });
  const page = await context.newPage();
  watch(page, report.consoleErrors);
  return { context, page };
}
async function openPublic(page, target = PUBLIC_PATH, wait = 'main h1') {
  await page.goto(`${APP}${target}`, { waitUntil: 'domcontentloaded' });
  if (wait) await page.waitForSelector(wait, { timeout: 20000 });
  await page.waitForTimeout(250);
}

try {
  /* ---------- OPEN default: captures + geometry at four viewports ---------- */
  for (const [name, width, height] of [
    ['1280x800', 1280, 800],
    ['1024x768', 1024, 768],
    ['768x1024', 768, 1024],
    ['360x640', 360, 640],
  ]) {
    await setFixture('public_open');
    const { context, page } = await fresh({ width, height });
    await openPublic(page);
    await capture(page, `public_open_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.nested`, g.nestedShadowCards === 0, g.nestedShadowCards);
    check(`geometry.${name}.oneH1`, g.h1 === 1 && g.h1Text === 'Invoice', { h1: g.h1, text: g.h1Text });
    check(`geometry.${name}.onePrimary`, g.filledPrimary === 1, g.filledPrimary);
    check(`geometry.${name}.publicShell`, g.workspaceChrome === 0 && g.brandMark >= 1, { chrome: g.workspaceChrome, brand: g.brandMark });
    if (name === '1280x800') {
      check('doc.desktop', g.doc && Math.round(g.doc.width) === 672 && g.doc.radius === '20px' && g.doc.padding === '32px', g.doc);
    }
    if (name === '360x640') {
      check('doc.mobile', g.doc && Math.round(g.doc.width) === 328 && g.doc.radius === '20px' && g.doc.padding === '22px 18px', g.doc);
    }
    await context.close();
  }

  /* ---------- OPEN content + prepare -> QR -> refresh ---------- */
  {
    await setFixture('public_open');
    const { context, page } = await fresh();
    await openPublic(page);
    const content = await page.evaluate(() => ({
      shellLabel: [...document.querySelectorAll('body span')].find((s) => s.textContent?.trim() === 'Invoice publik')?.textContent?.trim(),
      ref: document.querySelector('article header p')?.textContent?.trim(),
      badge: document.querySelector('article header [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      amount: document.querySelector('[data-fit]')?.textContent?.trim(),
      due: [...document.querySelectorAll('article p')].find((p) => p.textContent?.includes('Jatuh tempo'))?.textContent?.replace(/\s+/g, ' ').trim(),
      parties: [...document.querySelectorAll('article dl div')].map((d) => `${d.querySelector('dt')?.textContent?.trim()} ${d.querySelector('dd')?.textContent?.trim()}`),
      sandbox: [...document.querySelectorAll('article p')].find((p) => p.textContent?.includes('Mode uji coba'))?.textContent?.trim(),
      buttons: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()),
    }));
    report.states.open = content;
    check('state.open.content', content.ref === 'INV-2026-018' && content.badge === 'Belum dibayar' && content.amount === 'Rp 1.800.000' && content.due?.includes('5 Jan 2027') && content.parties?.includes('Penerbit Studio Averil') && content.parties?.includes('Klien Nadya Studio') && content.sandbox === 'Mode uji coba. Tidak ada pembayaran sungguhan.' && content.shellLabel === 'Invoice publik', content);
    check('state.open.actions', content.buttons?.length === 1 && content.buttons[0] === 'Tampilkan QRIS uji coba', content.buttons);

    await adjustFixture({ publicDelayMs: 700 });
    await page.getByRole('button', { name: 'Tampilkan QRIS uji coba' }).click();
    await page.waitForTimeout(200);
    const busy = await page.evaluate(() => {
      const btn = document.querySelector('main button');
      const svg = btn?.querySelector('svg');
      return {
        text: btn?.textContent?.trim(),
        disabled: btn?.disabled,
        ariaBusy: btn?.getAttribute('aria-busy'),
        spinner: svg ? getComputedStyle(svg).animationName : null,
        live: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()),
      };
    });
    report.states.preparing = busy;
    check('state.preparing', busy.text === 'Menyiapkan QRIS…' && busy.disabled && busy.ariaBusy === 'true' && busy.spinner === 'spin' && busy.live.includes('Menyiapkan petunjuk pembayaran.'), busy);
    await capture(page, 'state_preparing_1280x800');
    await page.locator('svg[aria-label*="Kode QRIS"]').waitFor({ timeout: 15000 });
    await page.waitForTimeout(300);
    const qr = await page.evaluate(() => ({
      path: document.querySelector('svg[aria-label*="Kode QRIS"] path')?.getAttribute('d')?.length,
      viewBox: document.querySelector('svg[aria-label*="Kode QRIS"]')?.getAttribute('viewBox'),
      note: [...document.querySelectorAll('figcaption span')].map((s) => s.textContent?.replace(/\s+/g, ' ').trim()),
      sandbox: [...document.querySelectorAll('article p')].some((p) => p.textContent?.includes('Mode uji coba')),
      buttons: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()),
      status: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()),
    }));
    report.states.qr = qr;
    check('state.qr', (qr.path ?? 0) > 100 && /^0 0 \d+ \d+$/.test(qr.viewBox ?? '') && qr.note?.some((n) => n?.includes('QRIS uji coba') && n?.includes('Berlaku sampai')) && qr.sandbox && qr.buttons?.length === 1 && qr.buttons[0] === 'Perbarui status' && qr.status?.includes('QRIS uji coba siap dipindai.'), qr);
    await capture(page, 'state_qr_1280x800');
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_qr_360x640');
    const g360 = await page.evaluate(geometry);
    report.metrics.qr360 = g360;
    check('geometry.qr360', g360.overflowX <= 0 && g360.smallTargets.length === 0 && g360.contrastFailures.length === 0 && Math.round(g360.qrFrame ?? 0) === 164, { overflow: g360.overflowX, targets: g360.smallTargets, contrast: g360.contrastMin, frame: g360.qrFrame });
    await page.setViewportSize({ width: 1280, height: 800 });
    await adjustFixture({ publicDelayMs: 0 });
    await page.getByRole('button', { name: 'Perbarui status' }).click();
    await page.getByText('Status diperbarui. Pembayaran belum diterima.').waitFor({ timeout: 15000 });
    await page.waitForTimeout(300);
    const refreshed = await page.evaluate(() => ({
      qr: Boolean(document.querySelector('svg[aria-label*="Kode QRIS"]')),
      button: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()),
      status: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()),
    }));
    report.states.refreshed = refreshed;
    check('state.refreshed', !refreshed.qr && refreshed.button?.includes('Tampilkan QRIS uji coba') && refreshed.status?.includes('Status diperbarui. Pembayaran belum diterima.'), refreshed);
    await capture(page, 'state_refreshed_1280x800');
    await context.close();
  }

  /* ---------- QR expiry (short TTL) + immediate expired ---------- */
  {
    await setFixture('public_open', { publicQrTtlMs: 900 });
    const { context, page } = await fresh();
    const reads = [];
    page.on('request', (r) => {
      if (r.method() === 'GET' && r.url().includes('/api/proxy/public-invoices/')) reads.push(r.url());
    });
    await openPublic(page);
    await page.getByRole('button', { name: 'Tampilkan QRIS uji coba' }).click();
    await page.locator('svg[aria-label*="Kode QRIS"]').waitFor({ timeout: 15000 });
    const readsAfterQr = reads.length;
    await page.getByText('QRIS uji coba telah kedaluwarsa.').waitFor({ timeout: 8000 });
    await page.waitForTimeout(400);
    const expired = await page.evaluate(() => ({
      qr: Boolean(document.querySelector('svg[aria-label*="Kode QRIS"]')),
      button: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()),
      status: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
    }));
    report.states.qrExpired = { ...expired, readsAfterQr, readsAfter: reads.length };
    check('state.qrExpired', !expired.qr && expired.button?.includes('Tampilkan QRIS uji coba') && expired.status?.some((s) => s?.includes('QRIS uji coba telah kedaluwarsa.')) && reads.length > readsAfterQr, report.states.qrExpired);
    await capture(page, 'state_qr_expired_1280x800');
    await context.close();
  }
  {
    await setFixture('public_qr_expired');
    const { context, page } = await fresh();
    await openPublic(page);
    await page.getByRole('button', { name: 'Tampilkan QRIS uji coba' }).click();
    await page.getByText('QRIS uji coba telah kedaluwarsa.').waitFor({ timeout: 10000 });
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({
      qr: Boolean(document.querySelector('svg[aria-label*="Kode QRIS"]')),
      button: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()),
    }));
    check('state.qrImmediatelyExpired', !state.qr && state.button?.includes('Tampilkan QRIS uji coba'), state);
    await context.close();
  }

  /* ---------- Prepare failures ---------- */
  for (const [scenario, name, expected] of [
    ['public_prepare_503', 'prepare503', 'Petunjuk pembayaran belum tersedia.'],
    ['public_prepare_network', 'prepareNetwork', 'Petunjuk pembayaran belum tersedia.'],
    ['public_prepare_429', 'prepare429', 'Terlalu banyak percobaan. Coba lagi nanti.'],
  ]) {
    await setFixture(scenario);
    const { context, page } = await fresh();
    await openPublic(page);
    await page.getByRole('button', { name: 'Tampilkan QRIS uji coba' }).click();
    await page.waitForTimeout(700);
    const state = await page.evaluate(() => ({
      qr: Boolean(document.querySelector('svg[aria-label*="Kode QRIS"]')),
      status: [...document.querySelectorAll('[role="status"], [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      buttons: [...document.querySelectorAll('main button')].map((b) => ({ text: b.textContent?.trim(), disabled: b.disabled })),
      emptyTitle: [...document.querySelectorAll('p')].find((p) => p.textContent?.trim() === 'Petunjuk pembayaran belum tersedia')?.textContent?.trim(),
    }));
    report.states[name] = state;
    const ok = !state.qr && state.status.some((s) => s?.includes(expected)) && state.buttons.length > 0 && state.buttons.every((b) => b.disabled === false);
    const expectedButton = name === 'prepare429' ? 'Tampilkan QRIS uji coba' : 'Perbarui status';
    check(`state.${name}`, ok && state.buttons.some((b) => b.text === expectedButton) && (name === 'prepare429' || state.emptyTitle === 'Petunjuk pembayaran belum tersedia'), state);
    await capture(page, `state_${name}_1280x800`);
    await context.close();
  }
  {
    await setFixture('public_prepare_400');
    const { context, page } = await fresh();
    await openPublic(page);
    await page.getByRole('button', { name: 'Tampilkan QRIS uji coba' }).click();
    await page.getByText('Pembayaran terdeteksi, sedang ditinjau.').waitFor({ timeout: 10000 });
    await page.waitForTimeout(700);
    const state = await page.evaluate(() => ({
      lead: [...document.querySelectorAll('article p')].find((p) => p.textContent?.trim() === 'Pembayaran terdeteksi, sedang ditinjau.')?.textContent?.trim(),
      badge: document.querySelector('article header [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      qr: Boolean(document.querySelector('svg[aria-label*="Kode QRIS"]')),
      buttons: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()),
    }));
    report.states.prepare400 = state;
    check('state.prepare400', state.lead === 'Pembayaran terdeteksi, sedang ditinjau.' && state.badge === 'Pembayaran terdeteksi, sedang ditinjau' && !state.qr && state.buttons.includes('Perbarui status') && !state.buttons.includes('Tampilkan QRIS uji coba'), state);
    await capture(page, 'state_prepare_400_1280x800');
    await context.close();
  }

  /* ---------- Unavailable / no options / review / paid ---------- */
  {
    await setFixture('public_unavailable');
    const { context, page } = await fresh();
    await openPublic(page);
    const state = await page.evaluate(() => ({
      badge: document.querySelector('article header [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      sandbox: [...document.querySelectorAll('article p')].some((p) => p.textContent?.includes('Mode uji coba. Tidak ada pembayaran sungguhan.')),
      emptyTitle: [...document.querySelectorAll('p')].find((p) => p.textContent?.trim() === 'Petunjuk pembayaran belum tersedia')?.textContent?.trim(),
      emptyDesc: [...document.querySelectorAll('div')].find((d) => d.textContent?.trim() === 'Petunjuk pembayaran belum tersedia. Coba perbarui status beberapa saat lagi.')?.textContent?.trim(),
      buttons: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()),
    }));
    report.states.unavailable = state;
    check('state.unavailable', state.badge === 'Belum dibayar' && state.sandbox && state.emptyTitle === 'Petunjuk pembayaran belum tersedia' && state.emptyDesc === 'Petunjuk pembayaran belum tersedia. Coba perbarui status beberapa saat lagi.' && state.buttons.length === 1 && state.buttons[0] === 'Perbarui status', state);
    await capture(page, 'state_unavailable_1280x800');
    await page.getByRole('button', { name: 'Perbarui status' }).click();
    await page.getByText('Status diperbarui. Petunjuk pembayaran masih belum tersedia.').waitFor({ timeout: 10000 });
    check('state.unavailableRefresh', (await page.locator('svg[aria-label*="Kode QRIS"]').count()) === 0, 'no QR');
    await context.close();
  }
  {
    await setFixture('public_no_options');
    const { context, page } = await fresh();
    await openPublic(page);
    const state = await page.evaluate(() => ({
      sandbox: [...document.querySelectorAll('article p')].some((p) => p.textContent?.includes('Mode uji coba')),
      emptyTitle: [...document.querySelectorAll('p')].find((p) => p.textContent?.trim() === 'Petunjuk pembayaran belum tersedia')?.textContent?.trim(),
      refresh: [...document.querySelectorAll('main button')].some((b) => b.textContent?.trim() === 'Perbarui status'),
    }));
    report.states.noOptions = state;
    check('state.noOptions', !state.sandbox && state.emptyTitle === 'Petunjuk pembayaran belum tersedia' && state.refresh, state);
    await context.close();
  }
  {
    await setFixture('public_review');
    const { context, page } = await fresh();
    await openPublic(page);
    const state = await page.evaluate(() => ({
      badge: document.querySelector('article header [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      lead: [...document.querySelectorAll('article p')].find((p) => p.textContent?.trim() === 'Pembayaran terdeteksi, sedang ditinjau.')?.textContent?.trim(),
      help: [...document.querySelectorAll('article p')].find((p) => p.textContent?.includes('Tidak ada petunjuk pembayaran atau tindakan lain selama'))?.textContent?.replace(/\s+/g, ' ').trim(),
      sandbox: [...document.querySelectorAll('article p')].some((p) => p.textContent?.includes('Mode uji coba')),
      qr: Boolean(document.querySelector('svg[aria-label*="Kode QRIS"]')),
      buttons: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()),
    }));
    report.states.review = state;
    check('state.review', state.badge === 'Pembayaran terdeteksi, sedang ditinjau' && state.lead === 'Pembayaran terdeteksi, sedang ditinjau.' && state.help?.includes('Tidak ada petunjuk pembayaran atau tindakan lain selama pembayaran menunggu tinjauan penerbit invoice.') && !state.sandbox && !state.qr && state.buttons.length === 1 && state.buttons[0] === 'Perbarui status', state);
    const g = await page.evaluate(geometry);
    check('geometry.review', g.overflowX <= 0 && g.smallTargets.length === 0 && g.filledPrimary === 0 && g.contrastFailures.length === 0, { overflow: g.overflowX, targets: g.smallTargets, primary: g.filledPrimary });
    await capture(page, 'state_review_1280x800');
    await page.getByRole('button', { name: 'Perbarui status' }).click();
    await page.getByText('Status diperbarui. Pembayaran masih menunggu tinjauan.').waitFor({ timeout: 10000 });
    check('state.reviewRefresh', true, 'refresh note shown');
    await context.close();
  }
  {
    await setFixture('public_paid');
    const { context, page } = await fresh();
    await openPublic(page);
    const state = await page.evaluate(() => ({
      badge: document.querySelector('article header [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      lead: [...document.querySelectorAll('article p')].find((p) => p.textContent?.trim() === 'Pembayaran sudah diterima dan invoice lunas.')?.textContent?.trim(),
      help: [...document.querySelectorAll('article p')].find((p) => p.textContent?.includes('Tidak ada petunjuk pembayaran atau tindakan lain untuk invoice ini.'))?.textContent?.replace(/\s+/g, ' ').trim(),
      qr: Boolean(document.querySelector('svg[aria-label*="Kode QRIS"]')),
      buttons: document.querySelectorAll('main button').length,
      sandbox: [...document.querySelectorAll('article p')].some((p) => p.textContent?.includes('Mode uji coba')),
    }));
    report.states.paid = state;
    check('state.paid', state.badge === 'Lunas' && state.lead === 'Pembayaran sudah diterima dan invoice lunas.' && state.help?.includes('Tidak ada petunjuk pembayaran atau tindakan lain untuk invoice ini.') && !state.qr && state.buttons === 0 && !state.sandbox, state);
    await capture(page, 'state_paid_1280x800');
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(200);
    await capture(page, 'state_paid_360x640');
    const g = await page.evaluate(geometry);
    check('geometry.paid360', g.overflowX <= 0 && g.smallTargets.length === 0 && g.filledPrimary === 0, { overflow: g.overflowX, targets: g.smallTargets });
    await context.close();
  }

  /* ---------- Read errors / 429 / identical 404 / loading ---------- */
  for (const [scenario, name, copy] of [
    ['public_read_error', 'readError', 'Muat ulang data invoice.'],
    ['public_read_network', 'readNetwork', 'Muat ulang data invoice.'],
    ['public_429', 'rateLimit', 'Terlalu banyak percobaan. Coba lagi nanti.'],
  ]) {
    await setFixture(scenario);
    const { context, page } = await fresh();
    await openPublic(page);
    const state = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim(),
      text: document.body.innerText.replace(/\s+/g, ' ').trim(),
      retry: [...document.querySelectorAll('main button')].some((b) => b.textContent?.trim() === 'Coba lagi'),
      hasRef: document.body.innerText.includes('INV-2026-018'),
    }));
    report.states[name] = state;
    check(`state.${name}`, state.h1 === 'Invoice belum bisa dimuat' && state.text.includes(copy) && state.retry && !state.hasRef, state);
    await capture(page, `state_${name}_1280x800`);
    await context.close();
  }
  {
    await setFixture('public_notfound');
    const { context, page } = await fresh();
    const read404 = async (target) => {
      await page.goto(`${APP}${target}`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('h1', { timeout: 15000 });
      await page.waitForTimeout(200);
      return page.evaluate(() => ({
        url: location.pathname,
        h1: document.querySelector('h1')?.textContent?.trim(),
        text: document.querySelector('main')?.textContent?.replace(/\s+/g, ' ').trim(),
        chrome: document.querySelectorAll('aside, nav[aria-label="Navigasi workspace"]').length,
        brand: document.querySelectorAll('body svg[viewBox="0 0 40 40"]').length,
        label: [...document.querySelectorAll('body span')].some((s) => s.textContent?.trim() === 'Invoice publik'),
        buttons: document.querySelectorAll('main button').length,
      }));
    };
    const malformed = await read404('/invoices/short');
    const unknown = await read404(`/invoices/${'a'.repeat(43)}`);
    const valid = await read404(PUBLIC_PATH);
    report.states.notFound = { malformed, unknown, valid };
    check('state.notFound.identical', malformed.h1 === 'Tautan invoice tidak ditemukan' && malformed.text?.includes('Tautan invoice tidak ditemukan') && malformed.text?.includes('Minta tautan terbaru kepada penerbit invoice.') && malformed.text === unknown.text && unknown.text === valid.text && unknown.h1 === malformed.h1 && valid.h1 === malformed.h1 && malformed.chrome === 0 && unknown.chrome === 0 && valid.chrome === 0 && malformed.brand >= 1 && malformed.label && malformed.buttons === 0 && malformed.url === '/invoices/short' && unknown.url === `/invoices/${'a'.repeat(43)}` && valid.url === PUBLIC_PATH, report.states.notFound);
    await capture(page, 'state_notfound_1280x800');
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(200);
    await capture(page, 'state_notfound_360x640');
    const g = await page.evaluate(geometry);
    check('geometry.notFound360', g.overflowX <= 0 && g.smallTargets.length === 0 && g.contrastFailures.length === 0 && g.tinyTexts.length === 0, { overflow: g.overflowX, targets: g.smallTargets, contrast: g.contrastMin });
    await context.close();
  }
  {
    await setFixture('public_open', { publicDelayMs: 1500 });
    const { context, page } = await fresh();
    await page.goto(`${APP}${PUBLIC_PATH}`, { waitUntil: 'commit' });
    let loadingSeen = false;
    let info = null;
    try {
      await page.waitForSelector('[aria-busy="true"]', { timeout: 8000 });
      loadingSeen = true;
      info = await page.evaluate(() => ({
        statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()),
        skeletons: document.querySelectorAll('[class*="skeleton-pulse"]').length,
      }));
      await capture(page, 'state_loading_1280x800');
    } catch {
      loadingSeen = false;
    }
    report.states.loading = { loadingSeen, ...info };
    check('state.loading', loadingSeen && info.skeletons > 0 && info.statuses.includes('Sedang memuat invoice.'), report.states.loading);
    await page.waitForSelector('main h1', { timeout: 20000 });
    await setFixture('public_open');
    await context.close();
  }

  /* ---------- Keyboard, QR via Enter, reduced motion ---------- */
  {
    await setFixture('public_open');
    const { context, page } = await fresh();
    await openPublic(page);
    await page.keyboard.press('Tab');
    const skip = await page.evaluate(() => {
      const el = document.activeElement;
      const r = el?.getBoundingClientRect();
      return { text: el?.textContent?.trim(), visible: r ? r.width > 1 && r.height > 1 : false, h: r ? Math.round(r.height) : 0 };
    });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    const target = await page.evaluate(() => document.activeElement?.id);
    check('keyboard.skip', skip.text === 'Lewati ke konten' && skip.visible && skip.h >= 44 && target === 'public-invoice-main', { skip, target });
    await page.getByRole('button', { name: 'Tampilkan QRIS uji coba' }).focus();
    const triggerStyle = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { height: Math.round(el.getBoundingClientRect().height), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth };
    });
    await adjustFixture({ publicDelayMs: 600 });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(180);
    const spinner = await page.evaluate(() => {
      const svg = document.querySelector('main button svg');
      return svg ? getComputedStyle(svg).animationName : null;
    });
    report.keyboard = { ...skip, target, triggerStyle, spinner };
    check('keyboard.qrEnter', triggerStyle.height === 44 && triggerStyle.outlineStyle === 'solid' && triggerStyle.outlineWidth === '2px' && spinner === 'spin', report.keyboard);
    await page.locator('svg[aria-label*="Kode QRIS"]').waitFor({ timeout: 15000 });
    check('keyboard.qrShown', true, 'QR shown after keyboard activation');
    await context.close();
  }
  {
    await setFixture('public_open', { publicDelayMs: 700 });
    const { context, page } = await fresh({ width: 1280, height: 800 }, { reducedMotion: 'reduce' });
    await openPublic(page);
    await adjustFixture({ publicDelayMs: 700 });
    await page.evaluate(() => document.querySelector('main button')?.click());
    await page.waitForTimeout(180);
    const rm = await page.evaluate(() => {
      const svg = document.querySelector('main button svg');
      const s = svg ? getComputedStyle(svg) : null;
      return { animation: s?.animationName, duration: s?.animationDuration, iteration: s?.animationIterationCount };
    });
    report.reducedMotion = rm;
    check('reducedMotion.spinner', rm.animation === 'spin' && rm.duration === '0.7s' && rm.iteration === 'infinite', rm);
    await page.locator('svg[aria-label*="Kode QRIS"]').waitFor({ timeout: 15000 });
    await context.close();
    await setFixture('public_open');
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
console.log(`\nPG-PUB-1 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
