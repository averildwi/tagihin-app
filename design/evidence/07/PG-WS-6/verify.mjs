/* PG-WS-6 Invoice privat 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-WS-6/verify.mjs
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
const INVOICE_ID = '11111111-1111-4111-8111-111111111111';
const INVOICE_PATH = `/invoices/manage/${INVOICE_ID}`;
const SHARE_URL = 'https://tagihin.averil.tech/invoices/7Qm2xV9tRk4pLd8sBn6wYc3hJf5aEu1zTg0oMiKqXs';

const report = {
  pg: 'PG-WS-6',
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
  const nested = document.querySelectorAll(
    '.rounded-card .rounded-card, .rounded-card .rounded-panel, .rounded-card .rounded-row, .rounded-panel .rounded-card, .rounded-panel .rounded-row, .rounded-row .rounded-row, .rounded-row .rounded-panel, .rounded-row .rounded-card',
  ).length;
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
    nestedCards: nested,
    panel: rect('section[aria-label="Ringkasan invoice"]'),
    order: {
      panel: rect('section[aria-label="Ringkasan invoice"]'),
      payments: rect('#invoice-payments'),
      promise: rect('#invoice-promise'),
      transfer: rect('#invoice-transfer'),
      status: rect('#invoice-status'),
    },
  };
};

const browser = await chromium.launch();
const clipScript = () => {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async (text) => { window.__copied = text; } },
    configurable: true,
  });
};
const rejectClipboard = () => {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async () => { throw new Error('Clipboard unavailable'); } },
    configurable: true,
  });
};

async function authed(scenario, { extra = {}, viewport = { width: 1280, height: 800 }, contextOptions = {}, initScript, loginScenario = 'default', path: target = INVOICE_PATH, wait = 'main h1' } = {}) {
  if (loginScenario === 'default' && Object.keys(extra).length === 0) await setFixture(scenario);
  else await setFixture(loginScenario);
  const context = await browser.newContext({ viewport, ...contextOptions });
  if (initScript) await context.addInitScript(initScript);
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
  if (loginScenario !== 'default' || Object.keys(extra).length > 0) await setFixture(scenario, extra);
  await page.goto(`${APP}${target}`, { waitUntil: 'domcontentloaded' });
  if (wait) await page.waitForSelector(wait, { timeout: 20000 });
  await page.waitForTimeout(250);
  return { context, page };
}

const noticeTexts = (page) => page.evaluate(() => [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()).filter(Boolean));
const alertTexts = (page) => page.evaluate(() => [...document.querySelectorAll('[role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()));

try {
  /* ---------- Default OPEN: captures + geometry at four viewports ---------- */
  for (const [name, width, height] of [
    ['1280x800', 1280, 800],
    ['1024x768', 1024, 768],
    ['768x1024', 768, 1024],
    ['360x640', 360, 640],
  ]) {
    const { context, page } = await authed('invoice_open', { viewport: { width, height } });
    await capture(page, `invoice_open_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.nestedCards`, g.nestedCards === 0, g.nestedCards);
    check(`geometry.${name}.oneH1`, g.h1 === 1, { h1: g.h1, text: g.h1Text });
    check(`geometry.${name}.onePrimary`, g.filledPrimary === 1, g.filledPrimary);
    if (name === '1280x800') {
      check('invoice.panel', g.panel && Math.round(g.panel.width) === 952 && g.panel.radius === '20px' && g.panel.padding === '24px 28px', g.panel);
    }
    if (name === '360x640') {
      const o = g.order;
      check('invoice.panel.mobile', g.panel && Math.round(g.panel.width) === 328 && g.panel.radius === '18px' && g.panel.padding === '20px', g.panel);
      check('invoice.mobileOrder', Boolean(o.panel && o.payments && o.promise && o.transfer && o.status && o.panel.bottom <= o.payments.top + 1 && o.payments.bottom <= o.promise.top + 1 && o.promise.bottom <= o.transfer.top + 1 && o.transfer.bottom <= o.status.top + 1), o);
    }
    await context.close();
  }

  /* ---------- OPEN content + copy ---------- */
  {
    const { context, page } = await authed('invoice_open', { initScript: clipScript });
    const content = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent?.trim(),
      eyebrow: document.querySelector('main header p')?.textContent?.trim(),
      badge: document.querySelector('section[aria-label="Ringkasan invoice"] [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      amount: document.querySelector('[data-fit]')?.textContent?.trim(),
      linkUrl: document.querySelector('#invoice-share-url')?.textContent?.trim(),
      meta: document.querySelector('section[aria-label="Ringkasan invoice"] p.mt-3')?.textContent?.replace(/\s+/g, ' ').trim(),
      emptyTitle: [...document.querySelectorAll('p')].find((p) => p.textContent?.trim() === 'Belum ada pembayaran')?.textContent?.trim(),
      emptyCta: [...document.querySelectorAll('a')].find((a) => a.textContent?.includes('Catat transfer manual'))?.getAttribute('href'),
      promise: Boolean(document.querySelector('#invoice-promise')),
      transfer: Boolean(document.querySelector('#invoice-transfer')),
      statusLead: document.querySelector('#invoice-status p')?.textContent?.trim(),
      back: [...document.querySelectorAll('a')].find((a) => a.textContent?.includes('Semua invoice'))?.getAttribute('href'),
    }));
    report.states.open = content;
    check('state.open.content', content.h1 === 'INV-2026-018' && content.eyebrow?.toLowerCase() === 'invoice privat' && content.badge === 'Belum dibayar' && content.amount === 'Rp 1.800.000' && content.linkUrl === SHARE_URL && content.meta?.includes('5 Jan 2027') && content.meta?.includes('Nadya Studio') && content.meta?.includes('28 Des 2026') && content.back === '/invoices', content);
    check('state.open.forms', content.promise && content.transfer && content.emptyTitle === 'Belum ada pembayaran' && content.emptyCta === '#invoice-transfer', content);

    await page.getByRole('button', { name: 'Salin link publik' }).click();
    await page.waitForTimeout(250);
    const copied = await page.evaluate(() => ({ copied: window.__copied, statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()) }));
    report.interactions.copy = copied;
    check('interaction.copy', copied.copied === SHARE_URL && copied.statuses.includes('Link publik disalin.'), copied);
    await capture(page, 'state_copied_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoice_open', { initScript: rejectClipboard });
    await page.getByRole('button', { name: 'Salin link publik' }).click();
    await page.waitForTimeout(250);
    const fallback = await page.evaluate(() => ({
      statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()),
      selection: window.getSelection()?.toString() ?? '',
      urlVisible: Boolean(document.querySelector('#invoice-share-url')),
    }));
    report.interactions.copyFallback = fallback;
    check('interaction.copyFallback', fallback.statuses.some((s) => s?.includes('Clipboard tidak tersedia')) && fallback.selection.includes('/invoices/') && fallback.urlVisible, fallback);
    await capture(page, 'state_copy_fallback_1280x800');
    await context.close();
  }

  /* ---------- Promise form ---------- */
  {
    const { context, page } = await authed('invoice_open');
    await page.fill('#invoice-promise-date', '2027-01-10');
    await page.fill('#invoice-promise-note', 'Client bilang bayar hari Jumat');
    await page.getByRole('button', { name: 'Simpan janji pembayaran' }).click();
    await page.getByText('Janji pembayaran tercatat. Jatuh tempo invoice tidak berubah.').waitFor({ timeout: 10000 });
    const saved = await page.evaluate(() => ({
      statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      noteValue: document.querySelector('#invoice-promise-note')?.value,
      due: document.querySelector('section[aria-label="Ringkasan invoice"] p.mt-3')?.textContent?.replace(/\s+/g, ' ').trim(),
    }));
    report.states.promiseSaved = saved;
    check('state.promiseSaved', saved.statuses.some((s) => s?.includes('Janji pembayaran tercatat. Jatuh tempo invoice tidak berubah.')) && saved.noteValue === '' && saved.due?.includes('5 Jan 2027'), saved);
    await capture(page, 'state_promise_saved_1280x800');

    await page.fill('#invoice-promise-date', '');
    await page.getByRole('button', { name: 'Simpan janji pembayaran' }).click();
    await page.waitForTimeout(200);
    const dateErr = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('[role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      invalid: document.querySelector('#invoice-promise-date')?.getAttribute('aria-invalid'),
    }));
    report.states.promiseValidation = dateErr;
    check('state.promiseDateRequired', dateErr.alerts.includes('Tanggal janji wajib diisi.') && dateErr.invalid === 'true', dateErr);
    await capture(page, 'state_promise_validation_1280x800');

    await page.fill('#invoice-promise-date', '2027-01-10');
    await page.evaluate(() => {
      const el = document.querySelector('#invoice-promise-note');
      el.removeAttribute('maxlength');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(el, 'a'.repeat(1001));
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.getByRole('button', { name: 'Simpan janji pembayaran' }).click();
    await page.waitForTimeout(200);
    const noteErr = await alertTexts(page);
    check('state.promiseNoteMax', noteErr.includes('Catatan maksimal 1000 karakter.'), noteErr);
    await context.close();
  }
  {
    const { context, page } = await authed('invoice_promise_400');
    await page.fill('#invoice-promise-date', '2027-01-10');
    await page.getByRole('button', { name: 'Simpan janji pembayaran' }).click();
    await page.waitForTimeout(500);
    const serverErr = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('[role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      invalid: document.querySelector('#invoice-promise-note')?.getAttribute('aria-invalid'),
    }));
    report.states.promiseServerFields = serverErr;
    check('state.promiseServerFields', serverErr.alerts.includes('Catatan maksimal 1000 karakter.') && serverErr.invalid === 'true', serverErr);
    await capture(page, 'state_promise_server_fields_1280x800');
    await context.close();
  }

  /* ---------- Transfer validation / success / failures ---------- */
  {
    const { context, page } = await authed('invoice_open');
    await page.fill('#invoice-transfer-amount', '1.500.000');
    await page.getByRole('button', { name: 'Catat transfer' }).click();
    await page.waitForTimeout(200);
    let alerts = await alertTexts(page);
    check('state.transferMismatch', alerts.includes('Nominal transfer harus sama dengan nominal invoice.'), alerts);
    await capture(page, 'state_transfer_mismatch_1280x800');

    await page.fill('#invoice-transfer-amount', 'abc');
    await page.getByRole('button', { name: 'Catat transfer' }).click();
    await page.waitForTimeout(200);
    alerts = await alertTexts(page);
    check('state.transferInvalidAmount', alerts.includes('Nominal harus berupa angka rupiah bulat lebih dari 0.'), alerts);

    await page.fill('#invoice-transfer-amount', '1.800.000');
    await page.fill('#invoice-transfer-time', '');
    await page.getByRole('button', { name: 'Catat transfer' }).click();
    await page.waitForTimeout(200);
    alerts = await alertTexts(page);
    check('state.transferTimeRequired', alerts.includes('Waktu transfer wajib diisi.'), alerts);

    await page.fill('#invoice-transfer-time', '2026-12-31T10:05');
    await page.evaluate(() => {
      const el = document.querySelector('#invoice-transfer-reference');
      el.removeAttribute('maxlength');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(el, 'B'.repeat(121));
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.getByRole('button', { name: 'Catat transfer' }).click();
    await page.waitForTimeout(200);
    alerts = await alertTexts(page);
    check('state.transferReferenceMax', alerts.includes('Referensi bank maksimal 120 karakter.'), alerts);
    await context.close();
  }
  {
    const { context, page } = await authed('invoice_open');
    await page.fill('#invoice-transfer-time', '2026-12-31T10:05');
    await page.fill('#invoice-transfer-reference', 'BANK-DEMO-01');
    await page.getByRole('button', { name: 'Catat transfer' }).click();
    await page.getByText('Transfer tercatat. Invoice lunas.').waitFor({ timeout: 15000 });
    await page.waitForTimeout(500);
    const paid = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent?.trim(),
      badge: document.querySelector('section[aria-label="Ringkasan invoice"] [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      forms: Boolean(document.querySelector('#invoice-promise')) || Boolean(document.querySelector('#invoice-transfer')),
      paymentText: document.querySelector('#invoice-payments')?.textContent?.replace(/\s+/g, ' ').trim(),
      statusLead: document.querySelector('#invoice-status p')?.textContent?.trim(),
    }));
    report.states.transferSuccess = paid;
    check('state.transferSuccess', paid.h1 === 'INV-2026-018' && paid.badge === 'Lunas' && !paid.forms && paid.statuses.some((s) => s?.includes('Transfer tercatat. Invoice lunas.')) && paid.paymentText?.includes('Transfer manual') && paid.paymentText?.includes('Tercatat') && paid.paymentText?.includes('Referensi BANK-DEMO-01') && paid.statusLead?.includes('Invoice lunas.'), paid);
    await capture(page, 'state_transfer_success_1280x800');
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(200);
    await capture(page, 'state_transfer_success_360x640');
    await context.close();
  }
  for (const [scenario, name, expected] of [
    ['invoice_transfer_conflict', 'transferConflict', 'Invoice sudah berubah. Muat ulang sebelum mencatat transfer.'],
    ['invoice_transfer_500', 'transferUnknown', 'Hasil pencatatan transfer belum bisa dipastikan. Periksa invoice dan riwayat pembayaran sebelum mencoba lagi.'],
    ['invoice_transfer_network', 'transferNetwork', 'Hasil pencatatan transfer belum bisa dipastikan. Periksa invoice dan riwayat pembayaran sebelum mencoba lagi.'],
    ['invoice_transfer_429', 'transferRateLimit', 'Terlalu banyak percobaan. Coba lagi nanti.'],
  ]) {
    const { context, page } = await authed(scenario);
    await page.getByRole('button', { name: 'Catat transfer' }).click();
    await page.getByRole('alert').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(700);
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('[role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      disabled: document.querySelector('#invoice-transfer button[type="submit"]')?.disabled,
    }));
    report.states[name] = state;
    check(`state.${name}`, state.alerts.includes(expected) && state.disabled === false, state);
    if (name !== 'transferNetwork') await capture(page, `state_${name}_1280x800`);
    await context.close();
  }

  /* ---------- PAYMENT_REVIEW with / without settlement proposal ---------- */
  {
    const { context, page } = await authed('invoice_review');
    const review = await page.evaluate(() => ({
      badge: document.querySelector('section[aria-label="Ringkasan invoice"] [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      payment: document.querySelector('#invoice-payments')?.textContent?.replace(/\s+/g, ' ').trim(),
      forms: Boolean(document.querySelector('#invoice-promise')) || Boolean(document.querySelector('#invoice-transfer')),
      reviewHref: [...document.querySelectorAll('main a')].find((a) => a.textContent?.includes('Tinjau pembayaran'))?.getAttribute('href'),
      statusLead: document.querySelector('#invoice-status p')?.textContent?.replace(/\s+/g, ' ').trim(),
    }));
    report.states.review = review;
    check('state.review', review.badge === 'Pembayaran terdeteksi, sedang ditinjau' && review.payment?.includes('QRIS uji coba') && review.payment?.includes('Terdeteksi') && review.payment?.includes('Dibayar 31 Des 2026, 09.14 WIB') && !review.forms && review.reviewHref === '/proposals/22222222-2222-4222-8222-222222222222' && review.statusLead?.includes('menunggu persetujuanmu sebelum tercatat.'), review);
    await capture(page, 'state_review_1280x800');
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(200);
    await capture(page, 'state_review_360x640');
    const g = await page.evaluate(geometry);
    check('geometry.review360', g.overflowX <= 0 && g.smallTargets.length === 0 && g.filledPrimary === 1, { overflow: g.overflowX, targets: g.smallTargets, primary: g.filledPrimary });
    await context.close();
  }
  {
    const { context, page } = await authed('invoice_review_none', { extra: { agentDelayMs: 800 }, loginScenario: 'default' });
    const before = await page.evaluate(() => ({
      forms: Boolean(document.querySelector('#invoice-transfer')),
      statusLead: document.querySelector('#invoice-status p')?.textContent?.replace(/\s+/g, ' ').trim(),
      button: [...document.querySelectorAll('main button')].some((b) => b.textContent?.trim() === 'Jalankan cek agent'),
    }));
    report.states.reviewNone = before;
    check('state.reviewNone', !before.forms && before.button && before.statusLead?.includes('Belum ada proposal pencatatan yang menunggu.'), before);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('button', { name: 'Jalankan cek agent' }).click();
    await page.waitForTimeout(200);
    const busy = await page.evaluate(() => {
      const btn = [...document.querySelectorAll('main button')].find((b) => b.textContent?.includes('Sedang mengevaluasi'));
      return btn ? { text: btn.textContent?.trim(), disabled: btn.disabled, ariaBusy: btn.getAttribute('aria-busy'), spinner: getComputedStyle(btn.querySelector('svg')).animationName } : null;
    });
    report.states.recheckSubmitting = busy;
    check('state.recheckSubmitting', busy && busy.text === 'Sedang mengevaluasi…' && busy.disabled && busy.ariaBusy === 'true' && busy.spinner === 'spin', busy);
    await capture(page, 'state_recheck_submitting_1280x800');
    await page.getByRole('link', { name: 'Tinjau pembayaran' }).waitFor({ timeout: 15000 });
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => ({
      reviewHref: [...document.querySelectorAll('main a')].find((a) => a.textContent?.includes('Tinjau pembayaran'))?.getAttribute('href'),
      statusLead: document.querySelector('#invoice-status p')?.textContent?.replace(/\s+/g, ' ').trim(),
    }));
    report.states.reviewAfterCheck = after;
    check('state.reviewAfterCheck', after.reviewHref === '/proposals/22222222-2222-4222-8222-222222222222' && after.statusLead?.includes('menunggu persetujuanmu sebelum tercatat.'), after);
    await capture(page, 'state_review_after_check_1280x800');
    await context.close();
  }
  for (const [scenario, name, expected, toneClass] of [
    ['invoice_agent_503', 'agent503', 'Cek agent belum bisa dijalankan.', 'bg-danger-soft'],
    ['invoice_agent_uncertain', 'agentUncertain', 'Hasil cek agent belum bisa dipastikan. Periksa proposal dan antrean terbaru.', 'bg-warning-soft'],
    ['invoice_agent_429', 'agent429', 'Terlalu banyak percobaan. Coba lagi nanti.', 'bg-danger-soft'],
  ]) {
    const { context, page } = await authed(scenario);
    await page.getByRole('button', { name: 'Jalankan cek agent' }).click();
    await page.getByRole('alert').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(700);
    const state = await page.evaluate(() => {
      const el = document.querySelector('main [role="alert"]');
      return { text: el?.textContent?.replace(/\s+/g, ' ').trim(), cls: el?.className, buttonEnabled: [...document.querySelectorAll('main button')].some((b) => b.textContent?.trim() === 'Jalankan cek agent' && !b.disabled) };
    });
    report.states[name] = state;
    check(`state.${name}`, state.text === expected && state.cls?.includes(toneClass) && state.buttonEnabled, state);
    await capture(page, `state_${name}_1280x800`);
    await context.close();
  }

  /* ---------- PAID + reconciliation + pagination ---------- */
  {
    const { context, page } = await authed('invoice_paid');
    const paid = await page.evaluate(() => ({
      badge: document.querySelector('section[aria-label="Ringkasan invoice"] [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      payment: document.querySelector('#invoice-payments')?.textContent?.replace(/\s+/g, ' ').trim(),
      forms: Boolean(document.querySelector('#invoice-promise')) || Boolean(document.querySelector('#invoice-transfer')),
      reviewButton: [...document.querySelectorAll('main button')].some((b) => b.textContent?.includes('Jalankan cek agent')),
      statusLead: document.querySelector('#invoice-status p')?.textContent?.replace(/\s+/g, ' ').trim(),
      primary: [...document.querySelectorAll('main a, main button')].filter((el) => getComputedStyle(el).backgroundColor === 'rgb(79, 70, 229)').length,
    }));
    report.states.paid = paid;
    check('state.paid', paid.badge === 'Lunas' && paid.payment?.includes('Transfer manual') && paid.payment?.includes('Tercatat') && paid.payment?.includes('Rp 1.800.000') && paid.payment?.includes('Referensi BANK-DEMO-01') && !paid.forms && !paid.reviewButton && paid.primary === 0 && paid.statusLead?.includes('Invoice lunas.'), paid);
    await capture(page, 'state_paid_1280x800');
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(200);
    await capture(page, 'state_paid_360x640');
    await context.close();
  }
  {
    const { context, page } = await authed('invoice_paid_recon');
    const recon = await page.evaluate(() => {
      const note = document.querySelector('#invoice-status [role="note"]');
      return { text: note?.textContent?.replace(/\s+/g, ' ').trim(), hasAction: Boolean(note?.querySelector('button, a')) };
    });
    report.states.reconciliation = recon;
    check('state.reconciliation', Boolean(recon.text?.includes('Perlu rekonsiliasi · 31 Des 2026') && recon.text?.includes('Pembayaran ganda terdeteksi untuk invoice ini.') && recon.text?.includes('Pembayaran yang sudah tercatat tidak berubah. Tidak ada tindakan penyelesaian di halaman ini.') && !recon.hasAction), recon);
    await capture(page, 'state_reconciliation_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoice_paid_multi', { path: `${INVOICE_PATH}?limit=1` });
    const page1 = await page.evaluate(() => ({
      rows: document.querySelectorAll('#invoice-payments ul[role="list"] > li').length,
      info: document.querySelector('nav[aria-label="Halaman riwayat pembayaran"] p')?.textContent?.trim(),
    }));
    report.interactions.paymentPagination = page1;
    check('interaction.paymentPagination', page1.rows === 1 && page1.info === 'Halaman 1 dari 3', page1);
    await Promise.all([
      page.waitForURL((url) => url.searchParams.get('page') === '2'),
      page.getByRole('link', { name: 'Halaman berikutnya' }).click(),
    ]);
    await page.waitForTimeout(500);
    const page2 = await page.evaluate(() => ({
      rows: document.querySelectorAll('#invoice-payments ul[role="list"] > li').length,
      info: document.querySelector('nav[aria-label="Halaman riwayat pembayaran"] p')?.textContent?.trim(),
      url: location.pathname + location.search,
      text: document.querySelector('#invoice-payments')?.textContent?.replace(/\s+/g, ' ').trim(),
    }));
    report.interactions.paymentPagination.page2 = page2;
    check('interaction.paymentPagination.page2', page2.rows === 1 && page2.info === 'Halaman 2 dari 3' && page2.url.includes('limit=1') && page2.url.includes('page=2') && page2.text?.includes('QRIS uji coba'), page2);
    await capture(page, 'state_payment_pagination_1280x800');
    await context.close();
  }

  /* ---------- Read errors / forbidden / not found ---------- */
  {
    const { context, page } = await authed('invoice_payments_error');
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#invoice-payments [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      panel: Boolean(document.querySelector('section[aria-label="Ringkasan invoice"]')),
      forms: Boolean(document.querySelector('#invoice-transfer')),
    }));
    report.states.paymentsError = state;
    check('state.paymentsError', state.alerts.some((a) => a?.includes('Riwayat pembayaran belum bisa dimuat')) && state.panel && state.forms, state);
    await capture(page, 'state_payments_error_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoice_settlement_error');
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('#invoice-status [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      badge: document.querySelector('section[aria-label="Ringkasan invoice"] [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      headerReview: [...document.querySelectorAll('main a, main button')].some((el) => el.textContent?.includes('Tinjau pembayaran') || el.textContent?.trim() === 'Jalankan cek agent'),
    }));
    report.states.settlementError = state;
    check('state.settlementError', state.alerts.some((a) => a?.includes('Bagian ini belum bisa dimuat') && a?.includes('Muat ulang proposal pembayaran.')) && state.badge === 'Pembayaran terdeteksi, sedang ditinjau' && !state.headerReview, state);
    await capture(page, 'state_settlement_error_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoice_read_error', { wait: '[role="alert"]' });
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('main [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      hasInvoice: document.body.innerText.includes('INV-2026-018'),
    }));
    report.states.readError = state;
    check('state.readError', state.alerts.some((a) => a?.includes('Invoice belum bisa dimuat')) && !state.hasInvoice, state);
    await capture(page, 'state_read_error_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoice_forbidden');
    const state = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent?.trim(),
      hasInvoice: document.body.innerText.includes('INV-2026-018'),
      back: [...document.querySelectorAll('main a')].find((a) => a.textContent?.includes('Kembali ke dashboard'))?.getAttribute('href'),
    }));
    report.states.forbidden = state;
    check('state.forbidden', state.h1 === 'Anda tidak memiliki akses ke invoice ini' && !state.hasInvoice && state.back === '/', state);
    await capture(page, 'state_forbidden_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('invoice_notfound', { wait: 'main h1' });
    const state = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent?.trim(),
      copy: document.querySelector('main p')?.textContent?.trim(),
      link: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Semua invoice')?.getAttribute('href'),
    }));
    report.states.notFound = state;
    check('state.notFound', state.h1 === 'Invoice tidak ditemukan' && state.copy?.includes('Invoice yang kamu cari tidak tersedia di workspace ini.') && state.link === '/invoices', state);
    await capture(page, 'state_notfound_1280x800');
    await context.close();
  }

  /* ---------- Loading skeleton ---------- */
  {
    await setFixture('invoice_open', { readsDelayMs: 1500 });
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
    await page.goto(`${APP}${INVOICE_PATH}`, { waitUntil: 'commit' });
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
    check('state.loading', loadingSeen && info.skeletons > 0 && info.statuses.includes('Memuat invoice.'), report.states.loading);
    await page.waitForSelector('main h1', { timeout: 20000 });
    await setFixture('invoice_open');
    await context.close();
  }

  /* ---------- Keyboard & reduced motion ---------- */
  {
    const { context, page } = await authed('invoice_open', { initScript: clipScript });
    await page.focus('#invoice-transfer-amount');
    const style = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return { id: el.id, outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth, height: Math.round(el.getBoundingClientRect().height) };
    });
    await page.keyboard.press('Tab');
    const next = await page.evaluate(() => document.activeElement?.id);
    report.keyboard = { input: style, next };
    check('keyboard.input', style.id === 'invoice-transfer-amount' && style.height === 44 && style.outlineStyle === 'solid' && style.outlineWidth === '2px' && next === 'invoice-transfer-time', report.keyboard);
    await page.focus('#invoice-transfer-reference');
    await page.getByRole('button', { name: 'Salin link publik' }).focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    const copyNote = await noticeTexts(page);
    check('keyboard.copyEnter', copyNote.includes('Link publik disalin.'), copyNote);
    await page.locator('#invoice-payments').getByRole('link', { name: 'Catat transfer manual' }).click();
    await page.waitForTimeout(200);
    const inPage = await page.evaluate(() => ({
      hash: location.hash,
      transferTop: Math.round(document.querySelector('#invoice-transfer').getBoundingClientRect().top),
      viewport: window.innerHeight,
    }));
    check('keyboard.emptyCtaAnchor', inPage.hash === '#invoice-transfer' && inPage.transferTop < inPage.viewport, inPage);
    await context.close();
  }
  {
    await setFixture('invoice_review_none', { agentDelayMs: 800 });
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
    await setFixture('invoice_review_none', { agentDelayMs: 800 });
    await page.goto(`${APP}${INVOICE_PATH}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('main h1', { timeout: 20000 });
    const base = await page.evaluate(() => ({
      pageAnimation: getComputedStyle(document.querySelector('.page-enter')).animationName,
    }));
    await page.getByRole('button', { name: 'Jalankan cek agent' }).click();
    await page.waitForTimeout(200);
    const busy = await page.evaluate(() => {
      const btn = [...document.querySelectorAll('main button')].find((b) => b.textContent?.includes('Sedang mengevaluasi'));
      const svg = btn?.querySelector('svg');
      const s = svg ? getComputedStyle(svg) : null;
      return { animation: s?.animationName, duration: s?.animationDuration, iteration: s?.animationIterationCount };
    });
    report.reducedMotion = { ...base, spinner: busy };
    check('reducedMotion.pageEnter', base.pageAnimation === 'none', base);
    check('reducedMotion.spinner', busy.animation === 'spin' && busy.duration === '0.7s' && busy.iteration === 'infinite', busy);
    await page.getByRole('link', { name: 'Tinjau pembayaran' }).waitFor({ timeout: 15000 });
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
console.log(`\nPG-WS-6 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
