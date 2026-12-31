/* PG-WS-8 Tinjau proposal 07 verification: captures, states, interactions, keyboard, reduced motion, geometry.
 * Usage: node design/evidence/07/PG-WS-8/verify.mjs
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
const PROPOSAL_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PROPOSAL_PATH = `/proposals/${PROPOSAL_ID}`;
const INVOICE_PATH = '/invoices/manage/11111111-1111-4111-8111-111111111111';

const report = {
  pg: 'PG-WS-8',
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
    body: JSON.stringify({ name, delayMs: 0, readsDelayMs: 0, agentDelayMs: 0, authDelayMs: 0, proposalDelayMs: 0, ...extra }),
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
    return { top: round(r.top), bottom: round(r.bottom), height: round(r.height), width: round(r.width), left: round(r.left), radius: s.borderRadius };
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
    order: {
      evidence: rect('#proposal-evidence'),
      preview: rect('#proposal-preview'),
      decision: rect('#proposal-decision'),
      history: rect('#proposal-history'),
    },
  };
};

const browser = await chromium.launch();

async function authed(scenario, { extra = {}, viewport = { width: 1280, height: 800 }, contextOptions = {}, path: target = PROPOSAL_PATH, wait = 'main h1' } = {}) {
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

const alertTexts = (page) => page.evaluate(() => [...document.querySelectorAll('[role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()));

try {
  /* ---------- Pending default: captures + geometry at four viewports ---------- */
  for (const [name, width, height] of [
    ['1280x800', 1280, 800],
    ['1024x768', 1024, 768],
    ['768x1024', 768, 1024],
    ['360x640', 360, 640],
  ]) {
    const { context, page } = await authed('proposal_pending', { viewport: { width, height } });
    await capture(page, `proposal_pending_${name}`);
    const g = await page.evaluate(geometry);
    report.metrics[name] = g;
    check(`geometry.${name}.overflow`, g.overflowX <= 0, g.overflowX);
    check(`geometry.${name}.targets`, g.smallTargets.length === 0, g.smallTargets);
    check(`geometry.${name}.minFont`, g.minFont >= 12 && g.tinyTexts.length === 0, { min: g.minFont, tiny: g.tinyTexts });
    check(`geometry.${name}.contrast`, g.contrastFailures.length === 0, { min: g.contrastMin, failures: g.contrastFailures.slice(0, 4) });
    check(`geometry.${name}.nestedCards`, g.nestedCards === 0, g.nestedCards);
    check(`geometry.${name}.oneH1`, g.h1 === 1 && g.h1Text === 'Tinjau proposal', { h1: g.h1, text: g.h1Text });
    check(`geometry.${name}.onePrimary`, g.filledPrimary === 1, g.filledPrimary);
    if (name === '360x640') {
      const o = g.order;
      check('geometry.360.order', Boolean(o.evidence && o.preview && o.decision && o.history && o.evidence.bottom <= o.preview.top + 1 && o.preview.bottom <= o.decision.top + 1 && o.decision.bottom <= o.history.top + 1), o);
    }
    await context.close();
  }

  /* ---------- Pending content ---------- */
  {
    const { context, page } = await authed('proposal_pending');
    const content = await page.evaluate(() => ({
      eyebrow: document.querySelector('main header p')?.textContent?.trim(),
      desc: document.querySelector('main header p:nth-of-type(2)')?.textContent?.replace(/\s+/g, ' ').trim(),
      headerText: document.querySelector('main header')?.textContent?.replace(/\s+/g, ' ').trim(),
      dueInvalid: document.querySelector('#proposal-due')?.getAttribute('aria-invalid'),
      dueDescribed: document.querySelector('#proposal-due')?.getAttribute('aria-describedby'),
      facts: document.querySelectorAll('#proposal-evidence ul li').length,
      approveDisabled: document.querySelector('#proposal-decision button[type="button"]')?.disabled,
      skip: [...document.querySelectorAll('#proposal-decision button')].some((b) => b.textContent?.trim() === 'Lewati proposal'),
      decisionLead: document.querySelector('#proposal-decision p')?.textContent?.replace(/\s+/g, ' ').trim(),
    }));
    report.states.pending = content;
    check('state.pending.content', content.headerText?.includes('Terbitkan invoice · Versi 1 · Menunggu tinjauan') && content.facts === 3 && content.dueInvalid === 'true' && content.dueDescribed === 'proposal-due-helper' && content.approveDisabled === true && content.skip && content.decisionLead?.includes('Isi dan simpan tanggal jatuh tempo sebelum menyetujui.'), content);
    await context.close();
  }

  /* ---------- Revise -> filled -> approve -> outcome -> invoice ---------- */
  {
    const { context, page } = await authed('proposal_pending');
    await page.getByRole('button', { name: 'Simpan revisi' }).click();
    await page.waitForTimeout(200);
    const dueError = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('[role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      focus: document.activeElement?.id,
      invalid: document.querySelector('#proposal-due')?.getAttribute('aria-invalid'),
    }));
    report.states.dueError = dueError;
    check('state.dueError', dueError.alerts.includes('Jatuh tempo invoice wajib diisi.') && dueError.focus === 'proposal-due' && dueError.invalid === 'true', dueError);
    await capture(page, 'state_pending_due_error_1280x800');

    await page.fill('#proposal-due', '2027-01-12');
    await adjustFixture({ proposalDelayMs: 600 });
    await page.getByRole('button', { name: 'Simpan revisi' }).click();
    await page.waitForTimeout(180);
    const saving = await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Menyimpan revisi'));
      return btn ? { text: btn.textContent?.trim(), disabled: btn.disabled, ariaBusy: btn.getAttribute('aria-busy') } : null;
    });
    report.states.reviseSubmitting = saving;
    check('state.reviseSubmitting', saving && saving.text === 'Menyimpan revisi…' && saving.disabled && saving.ariaBusy === 'true', saving);
    await page.getByText('Revisi tersimpan sebagai versi 2. Tinjau versi tersimpan sebelum menyetujui.').waitFor({ timeout: 15000 });
    await adjustFixture({ proposalDelayMs: 900 });
    await page.waitForTimeout(400);
    const filled = await page.evaluate(() => ({
      desc: [...document.querySelectorAll('main header p')].map((p) => p.textContent?.replace(/\s+/g, ' ').trim()).join(' | '),
      dueValue: document.querySelector('#proposal-due')?.value,
      approveDisabled: [...document.querySelectorAll('#proposal-decision button')].find((b) => b.textContent?.includes('Setujui penerbitan'))?.disabled,
      history: document.querySelector('#proposal-history')?.textContent?.replace(/\s+/g, ' ').trim(),
      statusBadge: document.querySelector('main header [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
    }));
    report.states.filled = filled;
    check('state.filled.afterRevise', filled.desc?.includes('Terbitkan invoice · Versi 2 · Menunggu tinjauan') && filled.dueValue === '2027-01-12' && filled.approveDisabled === false && filled.statusBadge === 'Menunggu tinjauan' && filled.history?.includes('Revisi disimpan'), filled);
    await capture(page, 'state_filled_1280x800');

    const trigger = page.locator('#proposal-decision').getByRole('button', { name: 'Setujui penerbitan dan email' });
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    const dialogInfo = await page.evaluate(() => {
      const d = document.querySelector('[role="dialog"]');
      return { title: d?.querySelector('h2')?.textContent?.trim(), text: d?.textContent?.replace(/\s+/g, ' ').trim() };
    });
    report.states.approveDialog = dialogInfo;
    check('state.approveDialog', dialogInfo.title === 'Setujui versi 2?' && dialogInfo.text?.includes('Invoice akan diterbitkan dan email versi ini diajukan ke penyedia.') && dialogInfo.text?.includes('Penerima: nadya@nadyastudio.id'), dialogInfo);
    await capture(page, 'state_approve_dialog_1280x800');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    check('dialog.escape', (await page.getByRole('dialog').count()) === 0 && (await page.evaluate(() => document.activeElement?.textContent?.includes('Setujui penerbitan dan email'))), await page.evaluate(() => document.activeElement?.textContent?.trim()));

    await trigger.click();
    await dialog.waitFor();
    await dialog.getByRole('button', { name: 'Setujui penerbitan dan email' }).click();
    await page.waitForTimeout(200);
    const approving = await page.evaluate(() => {
      const d = document.querySelector('[role="dialog"]');
      const btn = d ? [...d.querySelectorAll('button')].find((b) => b.textContent?.includes('Memproses')) : null;
      const svg = btn?.querySelector('svg');
      return { text: btn?.textContent?.trim(), disabled: btn?.disabled, spinner: svg ? getComputedStyle(svg).animationName : null };
    });
    report.states.approving = approving;
    check('state.approving', approving.text === 'Memproses.' && approving.disabled && approving.spinner === 'spin', approving);
    await capture(page, 'state_approving_1280x800');
    await page.getByText('Email diterima penyedia untuk dikirim').first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(700);
    const outcome = await page.evaluate(() => ({
      banner: document.querySelector('main [role="status"]')?.textContent?.replace(/\s+/g, ' ').trim(),
      invoiceHref: [...document.querySelectorAll('main a')].find((a) => a.textContent?.includes('Buka invoice'))?.getAttribute('href'),
      decisionButtons: [...document.querySelectorAll('#proposal-decision button')].map((b) => b.textContent?.trim()),
      statusBadge: document.querySelector('main header [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      desc: [...document.querySelectorAll('main header p')].map((p) => p.textContent?.replace(/\s+/g, ' ').trim()).join(' | '),
      history: document.querySelector('#proposal-history')?.textContent?.replace(/\s+/g, ' ').trim(),
    }));
    report.states.outcome = outcome;
    check('state.outcome', outcome.banner?.includes('Email diterima penyedia untuk dikirim') && outcome.invoiceHref === INVOICE_PATH && outcome.decisionButtons.length === 0 && outcome.statusBadge === 'Email diterima penyedia untuk dikirim' && outcome.desc?.includes('Versi 2') && outcome.history?.includes('Hasil pengajuan email'), outcome);
    await capture(page, 'state_outcome_1280x800');
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(250);
    await capture(page, 'state_outcome_360x640');
    await page.locator('main').getByRole('link', { name: 'Buka invoice' }).first().click();
    await page.waitForURL((url) => url.pathname === INVOICE_PATH, { timeout: 15000 });
    await page.waitForSelector('main h1', { timeout: 15000 });
    await page.waitForTimeout(300);
    const invoice = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent?.trim(),
      badge: document.querySelector('section[aria-label="Ringkasan invoice"] [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
    }));
    check('interaction.bukaInvoice', invoice.h1 === 'INV-2026-018' && invoice.badge === 'Belum dibayar', invoice);
    await context.close();
  }

  /* ---------- Settlement approve ---------- */
  {
    const { context, page } = await authed('proposal_settlement');
    const pending = await page.evaluate(() => ({
      desc: [...document.querySelectorAll('main header p')].map((p) => p.textContent?.replace(/\s+/g, ' ').trim()).join(' | '),
      inputs: document.querySelectorAll('#proposal-preview input, #proposal-preview textarea').length,
      previewText: document.querySelector('#proposal-preview')?.textContent?.replace(/\s+/g, ' ').trim(),
      approveLabel: [...document.querySelectorAll('#proposal-decision button')].map((b) => b.textContent?.trim()),
    }));
    report.states.settlement = pending;
    check('state.settlement', pending.desc?.includes('Pencatatan pembayaran · Versi 1 · Menunggu tinjauan') && pending.inputs === 0 && pending.previewText?.includes('Proposal pencatatan pembayaran tidak memiliki kolom yang bisa diubah. Setujui versi 1 atau lewati proposal.') && pending.approveLabel?.includes('Setujui pencatatan pembayaran'), pending);
    await capture(page, 'state_settlement_1280x800');
    await page.locator('#proposal-decision').getByRole('button', { name: 'Setujui pencatatan pembayaran' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await dialog.getByRole('button', { name: 'Setujui pencatatan pembayaran' }).click();
    await page.getByText('Pembayaran tercatat').first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(600);
    const outcome = await page.evaluate(() => ({
      banner: document.querySelector('main [role="status"]')?.textContent?.replace(/\s+/g, ' ').trim(),
      invoiceHref: [...document.querySelectorAll('main a')].find((a) => a.textContent?.includes('Buka invoice'))?.getAttribute('href'),
      statusBadge: document.querySelector('main header [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
    }));
    report.states.settlementOutcome = outcome;
    check('state.settlementOutcome', outcome.banner?.includes('Pembayaran tercatat') && outcome.banner?.includes('Pembayaran tercatat dan invoice ditandai lunas.') && outcome.invoiceHref === INVOICE_PATH && outcome.statusBadge === 'Pembayaran tercatat', outcome);
    await capture(page, 'state_settlement_outcome_1280x800');
    await page.locator('main').getByRole('link', { name: 'Buka invoice' }).first().click();
    await page.waitForURL((url) => url.pathname === INVOICE_PATH, { timeout: 15000 });
    await page.waitForSelector('main h1', { timeout: 15000 });
    await page.waitForTimeout(300);
    const invoice = await page.evaluate(() => ({
      badge: document.querySelector('section[aria-label="Ringkasan invoice"] [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      payment: document.querySelector('#invoice-payments')?.textContent?.replace(/\s+/g, ' ').trim(),
    }));
    check('interaction.settlementInvoicePaid', invoice.badge === 'Lunas' && invoice.payment?.includes('Tercatat'), invoice);
    await context.close();
  }

  /* ---------- Skip ---------- */
  {
    const { context, page } = await authed('proposal_skip');
    await page.locator('#proposal-decision').getByRole('button', { name: 'Lewati proposal' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    const dialogInfo = await page.evaluate(() => {
      const d = document.querySelector('[role="dialog"]');
      const confirm = d ? [...d.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Lewati proposal') : null;
      return { title: d?.querySelector('h2')?.textContent?.trim(), text: d?.textContent?.replace(/\s+/g, ' ').trim(), danger: confirm ? getComputedStyle(confirm).backgroundColor : null };
    });
    report.states.skipDialog = dialogInfo;
    check('state.skipDialog', dialogInfo.title === 'Lewati proposal versi 2?' && dialogInfo.text?.includes('Tindakan pada versi ini tidak akan dijalankan.') && dialogInfo.danger === 'rgb(156, 38, 55)', dialogInfo);
    await dialog.getByRole('button', { name: 'Lewati proposal' }).click();
    await page.getByText('Proposal dilewati.').first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(600);
    const skipped = await page.evaluate(() => ({
      banner: document.querySelector('main [role="status"]')?.textContent?.replace(/\s+/g, ' ').trim(),
      badge: document.querySelector('main header [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      decision: document.querySelector('#proposal-decision')?.textContent?.replace(/\s+/g, ' ').trim(),
      buttons: [...document.querySelectorAll('#proposal-decision button')].length,
    }));
    report.states.skipped = skipped;
    check('state.skipped', skipped.banner?.includes('Proposal dilewati.') && skipped.banner?.includes('Tidak ada invoice atau email yang dikirim dari proposal ini.') && skipped.badge === 'Dilewati' && skipped.buttons === 0 && skipped.decision?.includes('Dilewati'), skipped);
    await capture(page, 'state_skipped_1280x800');
    await context.close();
  }

  /* ---------- Advisory ---------- */
  {
    const { context, page } = await authed('proposal_advisory');
    const advisory = await page.evaluate(() => ({
      desc: [...document.querySelectorAll('main header p')].map((p) => p.textContent?.replace(/\s+/g, ' ').trim()).join(' | '),
      badge: document.querySelector('main header [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      preview: Boolean(document.querySelector('#proposal-preview')),
      decision: Boolean(document.querySelector('#proposal-decision')),
      buttons: [...document.querySelectorAll('main button')].filter((b) => /Setujui|Lewati/.test(b.textContent || '')).length,
      reason: document.querySelector('#proposal-evidence p:nth-of-type(2)')?.textContent?.trim(),
      facts: document.querySelectorAll('#proposal-evidence ul li').length,
      history: Boolean(document.querySelector('#proposal-history')),
    }));
    report.states.advisory = advisory;
    check('state.advisory', advisory.desc?.includes('Kirim pengingat · Versi 1 · Saran') && advisory.badge === 'Saran' && !advisory.preview && !advisory.decision && advisory.buttons === 0 && advisory.facts === 2 && advisory.history, advisory);
    const g = await page.evaluate(geometry);
    check('geometry.advisory', g.overflowX <= 0 && g.smallTargets.length === 0 && g.filledPrimary === 0 && g.contrastFailures.length === 0, { overflow: g.overflowX, targets: g.smallTargets, primary: g.filledPrimary, contrast: g.contrastMin });
    await capture(page, 'state_advisory_1280x800');
    await context.close();
  }

  /* ---------- Initial outcome ---------- */
  {
    const { context, page } = await authed('proposal_outcome');
    const initial = await page.evaluate(() => ({
      banner: document.querySelector('main [role="status"]')?.textContent?.replace(/\s+/g, ' ').trim(),
      invoiceHref: [...document.querySelectorAll('main a')].find((a) => a.textContent?.includes('Buka invoice'))?.getAttribute('href'),
      badge: document.querySelector('main header [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim(),
      historyRows: document.querySelectorAll('#proposal-history > div > ul[role="list"] > li').length,
      historyText: document.querySelector('#proposal-history')?.textContent?.replace(/\s+/g, ' ').trim(),
    }));
    report.states.outcomeInitial = initial;
    check('state.outcomeInitial', initial.banner?.includes('Email diterima penyedia untuk dikirim') && initial.invoiceHref === INVOICE_PATH && initial.badge === 'Email diterima penyedia untuk dikirim' && initial.historyRows === 4 && initial.historyText?.includes('Hasil pengajuan email'), initial);
    await capture(page, 'state_outcome_initial_1280x800');
    await context.close();
  }

  /* ---------- Stale + reload ---------- */
  {
    const { context, page } = await authed('proposal_stale_revise');
    await page.fill('#proposal-due', '2027-01-12');
    await page.getByRole('button', { name: 'Simpan revisi' }).click();
    await page.getByText('Proposal berubah. Tinjau versi terbaru.', { exact: false }).first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(400);
    const stale = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('main [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      reload: [...document.querySelectorAll('main button')].some((b) => b.textContent?.trim() === 'Muat ulang versi terbaru'),
      approveDisabled: [...document.querySelectorAll('#proposal-decision button')].find((b) => b.textContent?.includes('Setujui penerbitan'))?.disabled,
    }));
    report.states.stale = stale;
    check('state.stale', stale.alerts.some((a) => a?.includes('Proposal berubah. Tinjau versi terbaru.')) && stale.alerts.some((a) => a?.includes('Versi atau fakta proposal ini sudah tidak berlaku.')) && stale.reload && stale.approveDisabled === true, stale);
    await capture(page, 'state_stale_1280x800');
    await page.getByRole('button', { name: 'Muat ulang versi terbaru' }).click();
    await page.getByText('Versi 2 dimuat ulang. Menunggu tinjauan.').first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(500);
    const reloaded = await page.evaluate(() => ({
      desc: [...document.querySelectorAll('main header p')].map((p) => p.textContent?.replace(/\s+/g, ' ').trim()).join(' | '),
      dueValue: document.querySelector('#proposal-due')?.value,
      approveDisabled: [...document.querySelectorAll('#proposal-decision button')].find((b) => b.textContent?.includes('Setujui penerbitan'))?.disabled,
    }));
    report.states.staleReloaded = reloaded;
    check('state.staleReloaded', reloaded.desc?.includes('Versi 2 · Menunggu tinjauan') && reloaded.dueValue === '2027-01-12' && reloaded.approveDisabled === false, reloaded);
    await capture(page, 'state_stale_reloaded_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('proposal_stale_approve');
    await page.locator('#proposal-decision').getByRole('button', { name: 'Setujui penerbitan dan email' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await dialog.getByRole('button', { name: 'Setujui penerbitan dan email' }).click();
    await page.getByText('Proposal berubah. Tinjau versi terbaru.').first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(400);
    const stale = await alertTexts(page);
    check('state.staleApprove', stale.some((a) => a?.includes('Proposal berubah. Tinjau versi terbaru.')) && (await page.getByRole('button', { name: 'Muat ulang versi terbaru' }).count()) === 1, stale);
    await page.getByRole('button', { name: 'Muat ulang versi terbaru' }).click();
    await page.getByText('Versi 2 dimuat ulang. Menunggu tinjauan.').first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(500);
    check('state.staleApproveReloaded', (await page.locator('#proposal-decision').getByRole('button', { name: 'Setujui penerbitan dan email' }).isEnabled()), 'approve enabled');
    await context.close();
  }

  /* ---------- History: revision details, pagination, empty, error ---------- */
  {
    const { context, page } = await authed('proposal_filled');
    await page.getByText('Lihat revisi v2').click();
    await page.waitForTimeout(200);
    const details = await page.evaluate(() => document.querySelector('#proposal-history details')?.textContent?.replace(/\s+/g, ' ').trim());
    check('history.revisionDetails', Boolean(details?.includes('Jatuh tempo invoice') && details?.includes('{{shareUrl}}') && details?.includes('nadya@nadyastudio.id')), details?.slice(0, 180));
    await capture(page, 'state_history_revision_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('proposal_history_many', { path: `${PROPOSAL_PATH}?limit=2` });
    const page1 = await page.evaluate(() => ({
      rows: document.querySelectorAll('#proposal-history > div > ul[role="list"] > li').length,
      info: document.querySelector('nav[aria-label="Halaman riwayat proposal"] p')?.textContent?.trim(),
    }));
    report.interactions.historyPagination = page1;
    check('history.pagination', page1.rows === 2 && page1.info === 'Halaman 1 dari 3', page1);
    await Promise.all([
      page.waitForURL((url) => url.searchParams.get('page') === '2'),
      page.getByRole('link', { name: 'Halaman berikutnya' }).click(),
    ]);
    await page.waitForTimeout(600);
    const page2 = await page.evaluate(() => ({
      rows: document.querySelectorAll('#proposal-history > div > ul[role="list"] > li').length,
      info: document.querySelector('nav[aria-label="Halaman riwayat proposal"] p')?.textContent?.trim(),
      url: location.pathname + location.search,
    }));
    report.interactions.historyPagination.page2 = page2;
    check('history.pagination.page2', page2.rows === 2 && page2.info === 'Halaman 2 dari 3' && page2.url.includes('limit=2') && page2.url.includes('page=2'), page2);
    await capture(page, 'state_history_pagination_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('proposal_history_empty');
    const empty = await page.evaluate(() => ({
      text: document.querySelector('#proposal-history')?.textContent?.replace(/\s+/g, ' ').trim(),
      detail: Boolean(document.querySelector('#proposal-evidence')),
      link: [...document.querySelectorAll('#proposal-history a')].find((a) => a.textContent?.includes('Semua proposal'))?.getAttribute('href'),
    }));
    report.states.historyEmpty = empty;
    check('history.empty', empty.text?.includes('Belum ada riwayat') && empty.detail && empty.link === '/proposals', empty);
    await context.close();
  }
  {
    const { context, page } = await authed('proposal_history_error');
    const state = await page.evaluate(() => ({
      history: document.querySelector('#proposal-history')?.textContent?.replace(/\s+/g, ' ').trim(),
      detail: Boolean(document.querySelector('#proposal-evidence')),
      retry: [...document.querySelectorAll('#proposal-history button')].some((b) => b.textContent?.trim() === 'Coba lagi'),
    }));
    report.states.historyError = state;
    check('history.error', state.detail && state.history?.includes('Riwayat belum bisa dimuat') && state.retry, state);
    await capture(page, 'state_history_error_1280x800');
    await context.close();
  }

  /* ---------- Access / read errors / loading ---------- */
  {
    const { context, page } = await authed('proposal_notfound');
    const state = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent?.trim(),
      link: [...document.querySelectorAll('main a')].find((a) => a.textContent?.trim() === 'Semua proposal')?.getAttribute('href'),
    }));
    report.states.notFound = state;
    check('state.notFound', state.h1 === 'Proposal tidak ditemukan' && state.link === '/proposals', state);
    await capture(page, 'state_notfound_1280x800');
    await page.goto(`${APP}/proposals/not-a-uuid`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('main h1', { timeout: 15000 });
    check('state.notFound.invalidId', (await page.locator('main h1').textContent())?.trim() === 'Proposal tidak ditemukan', await page.locator('main h1').textContent());
    await context.close();
  }
  {
    const { context, page } = await authed('proposal_forbidden');
    const state = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent?.trim(),
      back: [...document.querySelectorAll('main a')].find((a) => a.textContent?.includes('Kembali ke dashboard'))?.getAttribute('href'),
      hasReason: document.body.innerText.includes('Revisi sudah dikonfirmasi'),
    }));
    report.states.forbidden = state;
    check('state.forbidden', state.h1 === 'Anda tidak memiliki akses ke proposal ini' && state.back === '/' && !state.hasReason, state);
    await capture(page, 'state_forbidden_1280x800');
    await context.close();
  }
  {
    const { context, page } = await authed('proposal_read_error', { wait: '[role="alert"]' });
    const state = await page.evaluate(() => ({
      alerts: [...document.querySelectorAll('main [role="alert"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      hasReason: document.body.innerText.includes('Revisi sudah dikonfirmasi'),
    }));
    report.states.readError = state;
    check('state.readError', state.alerts.some((a) => a?.includes('Proposal belum bisa dimuat')) && !state.hasReason, state);
    await capture(page, 'state_read_error_1280x800');
    await context.close();
  }
  {
    await setFixture('proposal_filled', { readsDelayMs: 1500 });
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
    await setFixture('proposal_filled', { readsDelayMs: 1500 });
    await page.goto(`${APP}${PROPOSAL_PATH}`, { waitUntil: 'commit' });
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
    check('state.loading', loadingSeen && info.skeletons > 0 && info.statuses.includes('Sedang memuat proposal.'), report.states.loading);
    await page.waitForSelector('main h1', { timeout: 20000 });
    await setFixture('proposal_pending');
    await context.close();
  }

  /* ---------- Keyboard, dialog trap, edit toggle, reduced motion ---------- */
  {
    const { context, page } = await authed('proposal_filled');
    const trigger = page.locator('#proposal-decision').getByRole('button', { name: 'Setujui penerbitan dan email' });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    const trap = await dialog.evaluate((d) => {
      const items = [...d.querySelectorAll('a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])')].filter((el) => el.getClientRects().length > 0);
      items[items.length - 1].focus();
      return items.length;
    });
    await page.keyboard.press('Tab');
    const wrapped = await page.evaluate(() => {
      const d = document.querySelector('[role="dialog"]');
      const items = [...d.querySelectorAll('a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])')].filter((el) => el.getClientRects().length > 0);
      return document.activeElement === items[0];
    });
    report.keyboard.dialog = { focusables: trap, wrapped };
    check('keyboard.dialogTrap', trap >= 2 && wrapped, report.keyboard.dialog);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    check('keyboard.dialogEscape', (await page.getByRole('dialog').count()) === 0 && (await page.evaluate(() => document.activeElement?.textContent?.includes('Setujui penerbitan dan email'))), await page.evaluate(() => document.activeElement?.textContent?.trim()));

    await page.getByRole('button', { name: 'Edit email' }).click();
    await page.waitForTimeout(200);
    const editing = await page.evaluate(() => ({
      subject: Boolean(document.querySelector('#proposal-subject')),
      body: Boolean(document.querySelector('#proposal-body')),
      approveDisabled: [...document.querySelectorAll('#proposal-decision button')].find((b) => b.textContent?.includes('Setujui penerbitan'))?.disabled,
      saveDisabled: [...document.querySelectorAll('#proposal-preview button')].find((b) => b.textContent?.includes('Simpan revisi'))?.disabled,
    }));
    check('keyboard.editToggle', editing.subject && editing.body && editing.approveDisabled === true && editing.saveDisabled === true, editing);
    await page.fill('#proposal-subject', 'Subjek revisi');
    await page.fill('#proposal-body', 'Isi email revisi dengan {{shareUrl}}');
    const dirty = await page.evaluate(() => ({
      badge: [...document.querySelectorAll('main header [data-tone]')].map((b) => b.textContent?.trim()),
      approveDisabled: [...document.querySelectorAll('#proposal-decision button')].find((b) => b.textContent?.includes('Setujui penerbitan'))?.disabled,
      saveDisabled: [...document.querySelectorAll('#proposal-preview button')].find((b) => b.textContent?.includes('Simpan revisi'))?.disabled,
    }));
    report.states.editDirty = dirty;
    check('state.editDirty', dirty.badge.includes('Perubahan belum disimpan') && dirty.approveDisabled === true && dirty.saveDisabled === false, dirty);
    await capture(page, 'state_editing_email_1280x800');
    await context.close();
  }
  {
    await setFixture('proposal_approve_delay');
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
    await setFixture('proposal_approve_delay');
    await page.goto(`${APP}${PROPOSAL_PATH}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('main h1', { timeout: 20000 });
    const base = await page.evaluate(() => ({
      pageAnimation: getComputedStyle(document.querySelector('.page-enter')).animationName,
    }));
    await adjustFixture({ proposalDelayMs: 800 });
    await page.locator('#proposal-decision').getByRole('button', { name: 'Setujui penerbitan dan email' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    await dialog.getByRole('button', { name: 'Setujui penerbitan dan email' }).click();
    await page.waitForTimeout(200);
    const rm = await page.evaluate(() => {
      const d = document.querySelector('[role="dialog"]');
      const btn = d ? [...d.querySelectorAll('button')].find((b) => b.textContent?.includes('Memproses')) : null;
      const svg = btn?.querySelector('svg');
      const s = svg ? getComputedStyle(svg) : null;
      return { animation: s?.animationName, duration: s?.animationDuration, iteration: s?.animationIterationCount };
    });
    report.reducedMotion = { ...base, spinner: rm };
    check('reducedMotion.pageEnter', base.pageAnimation === 'none', base);
    check('reducedMotion.spinner', rm.animation === 'spin' && rm.duration === '0.7s' && rm.iteration === 'infinite', rm);
    await page.getByText('Email diterima penyedia untuk dikirim').first().waitFor({ timeout: 15000 });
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
console.log(`\nPG-WS-8 07: ${report.passed}/${report.total} checks passed, failures=${failures}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
