/* S14 final pass 07 verification: 7 UF end-to-end replay + 13 PG x 4 viewport matrix on the final candidate.
 * Usage: node design/evidence/07/final/verify.mjs
 * Requires the synthetic fixture (design/evidence/07/PG-WS-1/fixture.mjs on :3998) and the app build (next start on :3002).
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

const PUBLIC_TOKEN = '7Qm2xV9tRk4pLd8sBn6wYc3hJf5aEu1zTg0oMiKqXsA';
const INVOICE_ID = '11111111-1111-4111-8111-111111111111';
const CREATED_INVOICE_ID = '1a2b3c4d-0000-4000-8000-000000000901';
const PROPOSAL_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const DETAIL_PROJECT = 'c0ffee00-0000-4000-8000-000000000201';
const CREATED_PROJECT_ID = 'c0ffee00-0000-4000-8000-000000000901';

const report = {
  pg: 'FINAL-PASS',
  generatedAt: new Date().toISOString(),
  app: APP,
  checks: [],
  failures: [],
  captures: [],
  flows: {},
  viewportMatrix: {},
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
    body: JSON.stringify({
      name,
      delayMs: 0,
      readsDelayMs: 0,
      securityDelayMs: 0,
      agentDelayMs: 0,
      authDelayMs: 0,
      proposalDelayMs: 0,
      publicDelayMs: 0,
      publicQrTtlMs: 0,
      clientsDelayMs: 0,
      projectsDelayMs: 0,
      invoicesDelayMs: 0,
      ...extra,
    }),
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

async function capture(page, name, { fullPage = true } = {}) {
  const file = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: file, fullPage });
  report.captures.push(path.basename(file));
}

async function signIn(page) {
  await page.fill('#login-email', 'demo@tagihin.test');
  await page.fill('#login-password', 'rahasia123');
  await Promise.all([
    page.waitForURL((url) => url.pathname === '/', { timeout: 20000 }),
    page.getByRole('button', { name: 'Masuk' }).click(),
  ]);
  await page.waitForSelector('main h1', { timeout: 20000 });
}

async function login(context) {
  await setFixture('default');
  const page = await context.newPage();
  watch(page);
  await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
  await signIn(page);
  return page;
}

const simpleGeometry = () => {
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
  const fonts = textElements.map((el) => Number.parseFloat(getComputedStyle(el).fontSize));
  return {
    overflowX: round(document.documentElement.scrollWidth - window.innerWidth),
    smallTargets,
    minFont: fonts.length ? Math.min(...fonts) : 0,
    tinyTexts: textElements
      .filter((el) => Number.parseFloat(getComputedStyle(el).fontSize) < 12)
      .map((el) => ({ text: (el.textContent || '').trim().slice(0, 32), size: getComputedStyle(el).fontSize })),
    h1: document.querySelectorAll('main h1').length,
    h1Text: document.querySelector('main h1')?.textContent?.trim() ?? null,
  };
};

async function runFlow(key, fn) {
  try {
    await setFixture('default');
    await fn();
  } catch (error) {
    check(`${key}.script`, false, `script error: ${String(error).slice(0, 400)}`);
  }
  const ids = report.checks.filter((c) => c.id.startsWith(`${key}.`));
  report.flows[key] = { id: key, passed: ids.every((c) => c.pass), checks: ids.map((c) => ({ id: c.id, pass: c.pass })) };
}

const browser = await chromium.launch();
try {
  /* ================= UF-FREELANCER-1: sign in, change password, sign out ================= */
  await runFlow('uf.freelancer1', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page);

    // denial: wrong credentials -> neutral copy on /login
    await setFixture('auth_invalid');
    await page.goto(`${APP}/login`, { waitUntil: 'domcontentloaded' });
    await page.fill('#login-email', 'demo@tagihin.test');
    await page.fill('#login-password', 'salah-total');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await page.getByText('Tidak bisa masuk. Periksa email dan kata sandi.').waitFor({ timeout: 10000 });
    const denial = await page.evaluate(() => ({
      url: location.pathname,
      alert: document.querySelector('[role="alert"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
      password: document.querySelector('#login-password')?.value ?? null,
    }));
    check('uf.freelancer1.denial', denial.url === '/login' && Boolean(denial.alert?.includes('Tidak bisa masuk. Periksa email dan kata sandi.')) && denial.password === '', denial);

    // recovery: valid credentials reach the dashboard
    await setFixture('default');
    await signIn(page);
    const signedIn = await page.evaluate(() => ({ url: location.pathname, h1: document.querySelector('main h1')?.textContent?.trim() }));
    check('uf.freelancer1.signin', signedIn.url === '/' && signedIn.h1 === 'Dashboard', signedIn);

    // change password: wrong current -> field copy; valid -> success alert with replacement session
    await page.goto(`${APP}/settings/security`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#security-current-password', { timeout: 20000 });
    await page.fill('#security-current-password', 'salah-sandi');
    await page.fill('#security-new-password', 'rahasiaBaru123');
    await page.locator('#password-card').getByRole('button', { name: 'Simpan kata sandi' }).click();
    await page.waitForSelector('#security-current-password-error', { timeout: 10000 });
    const wrong = await page.evaluate(() => ({
      error: document.querySelector('#security-current-password-error')?.textContent?.trim() ?? null,
      invalid: document.querySelector('#security-current-password')?.getAttribute('aria-invalid'),
      focused: document.activeElement?.id ?? null,
    }));
    check('uf.freelancer1.wrongCurrent', wrong.error === 'Kata sandi saat ini tidak sesuai.' && wrong.invalid === 'true' && wrong.focused === 'security-current-password', wrong);
    await page.fill('#security-current-password', 'rahasia123');
    await page.fill('#security-new-password', 'rahasiaBaru123');
    await page.locator('#password-card').getByRole('button', { name: 'Simpan kata sandi' }).click();
    await page.getByText('Kata sandi diperbarui. Sesi lama tidak berlaku lagi.').waitFor({ timeout: 10000 });
    const changed = await page.evaluate(() => ({
      url: location.pathname,
      alert: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      current: document.querySelector('#security-current-password')?.value ?? null,
      next: document.querySelector('#security-new-password')?.value ?? null,
    }));
    check('uf.freelancer1.changePassword', changed.url === '/settings/security' && changed.alert.some((a) => a?.includes('Kata sandi diperbarui. Sesi lama tidak berlaku lagi.')) && changed.current === '' && changed.next === '', changed);
    await capture(page, 'final_uf1_security_password_changed_1280x800');

    // local sign-out (no NestJS endpoint) -> /login
    await page.locator('aside').getByRole('button', { name: 'Keluar dari perangkat ini' }).click();
    await page.waitForURL((url) => url.pathname === '/login', { timeout: 20000 });
    await page.waitForSelector('#login-email', { timeout: 10000 });
    const signedOut = await page.evaluate(() => ({ url: location.pathname }));
    check('uf.freelancer1.signout', signedOut.url === '/login', signedOut);

    // private deep link after sign-out -> /login?returnTo, then resumes after sign-in
    await page.goto(`${APP}/payments`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/login' && url.searchParams.get('returnTo') === '/payments', { timeout: 15000 });
    const redirect = new URL(page.url());
    await page.fill('#login-email', 'demo@tagihin.test');
    await page.fill('#login-password', 'rahasia123');
    await Promise.all([
      page.waitForURL((url) => url.pathname === '/payments', { timeout: 20000 }),
      page.getByRole('button', { name: 'Masuk' }).click(),
    ]);
    await page.waitForSelector('main h1', { timeout: 20000 });
    const resumed = await page.evaluate(() => ({ url: location.pathname, h1: document.querySelector('main h1')?.textContent?.trim() }));
    check('uf.freelancer1.returnTo', redirect.searchParams.get('returnTo') === '/payments' && resumed.url === '/payments' && Boolean(resumed.h1), { redirect: `${redirect.pathname}${redirect.search}`, resumed });
    await context.close();
  });

  /* ================= UF-FREELANCER-2: track income and run an agent check ================= */
  await runFlow('uf.freelancer2', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await login(context);
    const dash = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent?.trim(),
      queueRows: document.querySelectorAll('main ol > li').length,
      previewRows: document.querySelectorAll('#pending-proposals li').length,
      hasMoney: Boolean(document.querySelector('section[aria-labelledby="summary-title"] > div.shadow-panel')),
    }));
    check('uf.freelancer2.dashboard', dash.h1 === 'Dashboard' && dash.queueRows === 5 && dash.previewRows === 3 && dash.hasMoney, dash);

    await page.locator('#queue-kind').click();
    await page.getByRole('option', { name: 'Tinjau proposal', exact: true }).click();
    await Promise.all([
      page.waitForURL((url) => url.searchParams.get('kind') === 'REVIEW_PROPOSAL', { timeout: 10000 }),
      page.getByRole('button', { name: 'Terapkan' }).click(),
    ]);
    await page.waitForTimeout(450);
    const filtered = await page.evaluate(() => ({ url: location.pathname + location.search, rows: document.querySelectorAll('main ol > li').length }));
    await page.getByRole('link', { name: 'Hapus filter' }).click();
    await page.waitForURL((url) => url.pathname === '/' && url.search === '', { timeout: 10000 });
    await page.waitForTimeout(450);
    const resetRows = await page.evaluate(() => document.querySelectorAll('main ol > li').length);
    const filterParams = new URLSearchParams(filtered.url.split('?')[1] ?? '');
    check('uf.freelancer2.filter', filtered.url.startsWith('/?') && filterParams.get('kind') === 'REVIEW_PROPOSAL' && filtered.rows === 1 && resetRows === 5, { filtered, resetRows });

    await page.getByRole('button', { name: 'Jalankan cek agent' }).click();
    await page.getByText('Cek selesai.').waitFor({ timeout: 15000 });
    await page.waitForTimeout(400);
    const result = await page.evaluate(() => {
      const banner = [...document.querySelectorAll('div')].find((d) => d.textContent?.includes('Cek selesai.') && String(d.className).includes('bg-accent-soft'));
      const link = [...document.querySelectorAll('a')].find((a) => a.textContent?.includes('Lihat saran agent'));
      return {
        text: banner?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 180) ?? null,
        href: link?.getAttribute('href') ?? null,
        trace: banner?.querySelectorAll('[class*="font-mono"]').length ?? 0,
      };
    });
    check('uf.freelancer2.agentCheck', Boolean(result.text?.includes('2 proposal dibuat, 1 saran basi dibuang.')) && result.href === '/proposals?status=ADVISORY', result);
    await capture(page, 'final_uf2_dashboard_check_result_1280x800');

    // the advisory list after a check (populated proposal list in the synthetic fixture)
    await setFixture('proposals_filled');
    await Promise.all([
      page.waitForURL((url) => url.pathname === '/proposals' && url.searchParams.get('status') === 'ADVISORY', { timeout: 15000 }),
      page.locator('a[href="/proposals?status=ADVISORY"]').first().click(),
    ]);
    await page.waitForSelector('#proposals-list', { timeout: 20000 });
    await page.waitForTimeout(500);
    const advisory = await page.evaluate(() => ({
      url: location.pathname + location.search,
      h1: document.querySelector('main h1')?.textContent?.trim(),
      rows: document.querySelectorAll('#proposals-list ul[role="list"] > li').length,
      badges: [...document.querySelectorAll('#proposals-list ul[role="list"] > li [data-tone]')].slice(0, 5).map((b) => b.textContent?.trim()),
    }));
    check('uf.freelancer2.advisoryList', advisory.url === '/proposals?status=ADVISORY' && advisory.rows === 5 && advisory.badges.every((b) => b === 'Saran'), advisory);
    await context.close();

    // device state: 360x640 mobile sheet opens, holds the 8 destinations, closes on Escape with focus returned
    const mobile = await browser.newContext({ viewport: { width: 360, height: 640 } });
    const mp = await login(mobile);
    const before = await mp.evaluate(() => ({
      asides: document.querySelectorAll('aside[aria-label="Sidebar workspace"]').length,
      trigger: [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Buka menu navigasi')?.getBoundingClientRect().width ?? 0,
    }));
    await mp.getByRole('button', { name: 'Buka menu navigasi' }).click();
    await mp.waitForSelector('aside[aria-label="Sidebar workspace"]', { timeout: 10000 });
    await mp.waitForTimeout(250);
    const open = await mp.evaluate(() => ({
      asides: document.querySelectorAll('aside[aria-label="Sidebar workspace"]').length,
      links: document.querySelectorAll('aside[aria-label="Sidebar workspace"] nav a[href]').length,
      w: Math.round(document.querySelector('aside[aria-label="Sidebar workspace"]')?.getBoundingClientRect().width ?? 0),
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    }));
    await mp.keyboard.press('Escape');
    await mp.waitForTimeout(300);
    const closed = await mp.evaluate(() => ({
      asides: document.querySelectorAll('aside[aria-label="Sidebar workspace"]').length,
      focus: document.activeElement?.getAttribute('aria-label') ?? null,
    }));
    check('uf.freelancer2.mobileSheet', before.asides === 0 && before.trigger === 44 && open.asides === 1 && open.links === 8 && open.w === 288 && open.overflowX <= 0 && closed.asides === 0 && closed.focus === 'Buka menu navigasi', { before, open, closed });
    await capture(mp, 'final_uf2_mobile_sheet_360x640');
    await mobile.close();
  });

  /* ================= UF-FREELANCER-3: client -> project/milestone -> invoice that can be shared ================= */
  await runFlow('uf.freelancer3', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await login(context);

    // add client
    await setFixture('clients_filled');
    await page.goto(`${APP}/clients`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#clients-list', { timeout: 20000 });
    await page.getByRole('button', { name: 'Tambah client' }).click();
    await page.waitForSelector('#client-create');
    await page.fill('#client-name', 'Klien Final Pass');
    await page.fill('#client-email', 'final@klien.test');
    await page.locator('#client-create').getByRole('button', { name: 'Simpan client' }).click();
    await page.getByText('Client ditambahkan.').waitFor({ timeout: 10000 });
    await page.waitForTimeout(500);
    const client = await page.evaluate(() => ({
      statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.trim()),
      first: document.querySelector('#clients-list ul[role="list"] > li')?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 80) ?? null,
    }));
    check('uf.freelancer3.client', client.statuses.includes('Client ditambahkan.') && Boolean(client.first?.includes('Klien Final Pass')), client);

    // project + milestone -> lands on project detail
    await setFixture('projects_filled');
    await page.goto(`${APP}/projects`, { waitUntil: 'networkidle' });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await page.getByRole('button', { name: 'Tambah project' }).click();
    await page.waitForSelector('#project-create');
    await page.locator('#project-client').click();
    await page.getByRole('option', { name: 'Studio Averil', exact: true }).click();
    await page.fill('#project-title', 'Aplikasi final pass');
    await page.fill('#milestone-0-label', 'DP 50%');
    await page.fill('#milestone-0-amount', '1200000');
    await page.fill('#milestone-0-ready', '2027-01-10');
    await page.fill('#milestone-0-due', '2027-01-15');
    await page.locator('#project-create').getByRole('button', { name: 'Simpan project' }).click();
    await page.waitForURL((url) => url.pathname === `/projects/${CREATED_PROJECT_ID}`, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await page.waitForTimeout(450);
    const project = await page.evaluate(() => ({
      url: location.pathname,
      h1: document.querySelector('main h1')?.textContent?.trim(),
      milestones: Boolean(document.querySelector('#project-milestones')),
      hasTitle: (document.querySelector('main')?.textContent ?? '').includes('Aplikasi final pass'),
      hasMilestone: (document.querySelector('main')?.textContent ?? '').includes('DP 50%'),
    }));
    check('uf.freelancer3.project', project.url === `/projects/${CREATED_PROJECT_ID}` && Boolean(project.h1) && project.milestones && project.hasTitle && project.hasMilestone, project);
    await capture(page, 'final_uf3_project_detail_1280x800');

    // one-off invoice -> invoice manage page with share link + copy action
    await setFixture('invoices_filled');
    await page.goto(`${APP}/invoices`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#invoices-list', { timeout: 20000 });
    await page.getByRole('button', { name: 'Buat invoice' }).click();
    await page.waitForSelector('#invoice-create');
    await page.locator('#invoice-client').click();
    await page.getByRole('option', { name: 'Studio Averil', exact: true }).click();
    await page.fill('#invoice-amount', '1500000');
    await page.fill('#invoice-due', '2027-01-20');
    await page.locator('#invoice-create').getByRole('button', { name: 'Simpan invoice' }).click();
    await page.waitForURL((url) => url.pathname === `/invoices/manage/${CREATED_INVOICE_ID}`, { timeout: 20000 });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await page.waitForTimeout(450);
    const invoice = await page.evaluate(() => {
      const text = document.querySelector('main')?.textContent ?? '';
      return {
        url: location.pathname,
        h1: document.querySelector('main h1')?.textContent?.trim(),
        share: text.match(/https:\/\/tagihin\.averil\.tech\/invoices\/[A-Za-z0-9_-]+/)?.[0] ?? null,
        copy: [...document.querySelectorAll('button')].some((b) => b.textContent?.trim() === 'Salin link publik'),
      };
    });
    check('uf.freelancer3.invoice', invoice.url === `/invoices/manage/${CREATED_INVOICE_ID}` && invoice.h1 === 'INV-2027-101' && Boolean(invoice.share) && invoice.copy, invoice);
    await capture(page, 'final_uf3_invoice_created_1280x800');
    await context.close();
  });

  /* ================= UF-FREELANCER-4: review a recommendation (revise -> approve) ================= */
  await runFlow('uf.freelancer4', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await login(context);
    await setFixture('proposal_pending');
    await page.goto(`${APP}/proposals/${PROPOSAL_ID}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#proposal-decision', { timeout: 20000 });
    await page.waitForTimeout(350);
    const review = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent?.trim(),
      reason: (document.querySelector('main')?.textContent ?? '').includes('Alasan dan bukti'),
      history: Boolean(document.querySelector('#proposal-history')),
      controls: [...document.querySelectorAll('#proposal-decision button')].map((b) => b.textContent?.trim()),
    }));
    check('uf.freelancer4.review', review.h1 === 'Tinjau proposal' && review.reason && review.history && review.controls.some((t) => t?.includes('Setujui penerbitan')), review);

    await page.fill('#proposal-due', '2027-01-12');
    await page.getByRole('button', { name: 'Simpan revisi' }).click();
    await page.getByText('Revisi tersimpan sebagai versi 2. Tinjau versi tersimpan sebelum menyetujui.').waitFor({ timeout: 15000 });
    await page.waitForTimeout(300);
    const revised = await page.evaluate(() => {
      const approve = [...document.querySelectorAll('#proposal-decision button')].find((b) => b.textContent?.includes('Setujui penerbitan'));
      return {
        statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
        approve: approve?.textContent?.trim() ?? null,
        disabled: approve?.disabled ?? null,
      };
    });
    check('uf.freelancer4.revise', revised.statuses.some((s) => s?.includes('Revisi tersimpan sebagai versi 2. Tinjau versi tersimpan sebelum menyetujui.')) && Boolean(revised.approve) && revised.disabled === false, revised);

    await page.locator('#proposal-decision').getByRole('button', { name: 'Setujui penerbitan dan email' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    const dialogTitle = await dialog.locator('h2').first().textContent();
    await dialog.getByRole('button', { name: 'Setujui penerbitan dan email' }).click();
    await page.getByText('Email diterima penyedia untuk dikirim').first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(700);
    const outcome = await page.evaluate(() => ({
      banner: document.querySelector('main [role="status"]')?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 180) ?? null,
      invoiceHref: [...document.querySelectorAll('main a')].find((a) => a.textContent?.includes('Buka invoice'))?.getAttribute('href') ?? null,
      decisionButtons: [...document.querySelectorAll('#proposal-decision button')].length,
    }));
    check('uf.freelancer4.approve', dialogTitle?.trim() === 'Setujui versi 2?' && Boolean(outcome.banner?.includes('Email diterima penyedia untuk dikirim')) && outcome.invoiceHref === `/invoices/manage/${INVOICE_ID}` && outcome.decisionButtons === 0, { dialogTitle: dialogTitle?.trim(), ...outcome });
    await capture(page, 'final_uf4_proposal_approved_1280x800');
    await context.close();
  });

  /* ================= UF-FREELANCER-5: note a promise, record a checked transfer ================= */
  await runFlow('uf.freelancer5', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await login(context);
    await setFixture('invoice_open');
    await page.goto(`${APP}/invoices/manage/${INVOICE_ID}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#invoice-promise', { timeout: 20000 });
    await page.waitForTimeout(350);
    const open = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent?.trim(),
      forms: Boolean(document.querySelector('#invoice-promise')) && Boolean(document.querySelector('#invoice-transfer')),
      empty: (document.querySelector('#invoice-payments')?.textContent ?? '').includes('Belum ada pembayaran'),
      due: (document.querySelector('main')?.textContent ?? '').includes('5 Jan 2027'),
    }));
    check('uf.freelancer5.open', open.h1 === 'INV-2026-018' && open.forms && open.empty && open.due, open);

    await page.fill('#invoice-promise-date', '2027-01-10');
    await page.fill('#invoice-promise-note', 'Klien bilang bayar hari Jumat');
    await page.getByRole('button', { name: 'Simpan janji pembayaran' }).click();
    await page.getByText('Janji pembayaran tercatat. Jatuh tempo invoice tidak berubah.').waitFor({ timeout: 10000 });
    await page.waitForTimeout(300);
    const promise = await page.evaluate(() => ({
      statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      due: (document.querySelector('main')?.textContent ?? '').includes('5 Jan 2027'),
      badge: document.querySelector('section[aria-label="Ringkasan invoice"] [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
    }));
    check('uf.freelancer5.promise', promise.statuses.some((s) => s?.includes('Janji pembayaran tercatat. Jatuh tempo invoice tidak berubah.')) && promise.due && promise.badge === 'Belum dibayar', promise);
    await capture(page, 'final_uf5_promise_saved_1280x800');

    await page.fill('#invoice-transfer-amount', '1.800.000');
    await page.fill('#invoice-transfer-time', '2026-12-31T10:05');
    await page.fill('#invoice-transfer-reference', 'BANK-DEMO-01');
    await page.getByRole('button', { name: 'Catat transfer' }).click();
    await page.getByText('Transfer tercatat. Invoice lunas.').waitFor({ timeout: 15000 });
    await page.waitForTimeout(500);
    const paid = await page.evaluate(() => ({
      badge: document.querySelector('section[aria-label="Ringkasan invoice"] [data-tone]')?.textContent?.replace(/\s+/g, ' ').trim() ?? null,
      forms: Boolean(document.querySelector('#invoice-promise')) || Boolean(document.querySelector('#invoice-transfer')),
      payments: document.querySelector('#invoice-payments')?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 140) ?? null,
    }));
    check('uf.freelancer5.transfer', paid.badge === 'Lunas' && !paid.forms && Boolean(paid.payments?.includes('Transfer manual')), paid);
    await capture(page, 'final_uf5_invoice_paid_1280x800');
    await context.close();
  });

  /* ================= UF-FREELANCER-6: inspect audit history and open the related proposal ================= */
  await runFlow('uf.freelancer6', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await login(context);
    await setFixture('audit_filled');
    await page.goto(`${APP}/audit`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#audit-list', { timeout: 20000 });
    await page.waitForTimeout(350);
    const audit = await page.evaluate(() => {
      const text = document.querySelector('#audit-list')?.textContent ?? '';
      const rows = [...document.querySelectorAll('#audit-list ul[role="list"] > li')];
      return {
        h1: document.querySelector('main h1')?.textContent?.trim(),
        rows: rows.length,
        links: rows.filter((li) => li.querySelector('a[href^="/proposals/"]')).length,
        emailAccept: text.includes('Email diterima penyedia untuk dikirim'),
        emailReject: text.includes('Email gagal dikirim'),
      };
    });
    check('uf.freelancer6.audit', audit.h1 === 'Audit' && audit.rows === 20 && audit.links > 0 && audit.emailAccept && audit.emailReject, audit);
    await capture(page, 'final_uf6_audit_history_1280x800');

    await page.locator('#audit-list ul[role="list"] > li').first().getByRole('link', { name: /^Buka proposal/ }).click();
    await page.waitForURL((url) => url.pathname === `/proposals/${PROPOSAL_ID}`, { timeout: 15000 });
    await page.waitForSelector('main h1', { timeout: 15000 });
    await page.waitForSelector('#proposal-history', { timeout: 20000 });
    await page.waitForTimeout(350);
    const proposal = await page.evaluate(() => ({
      url: location.pathname,
      h1: document.querySelector('main h1')?.textContent?.trim(),
      history: Boolean(document.querySelector('#proposal-history')),
      auditText: (document.querySelector('#proposal-history')?.textContent ?? '').includes('Email diterima penyedia untuk dikirim'),
    }));
    check('uf.freelancer6.proposalFromAudit', proposal.url === `/proposals/${PROPOSAL_ID}` && proposal.h1 === 'Tinjau proposal' && proposal.history, proposal);
    await context.close();
  });

  /* ================= UF-PUBLIC-1: open shared invoice and view sandbox QR instructions ================= */
  await runFlow('uf.public1', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    watch(page);
    await setFixture('public_open');
    await page.goto(`${APP}/invoices/${PUBLIC_TOKEN}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('main h1', { timeout: 20000 });
    await page.waitForTimeout(350);
    const open = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent?.trim(),
      buttons: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()),
      workspaceChrome: Boolean(document.querySelector('aside[aria-label="Sidebar workspace"]')),
      sandbox: (document.querySelector('main')?.textContent ?? '').includes('Mode uji coba. Tidak ada pembayaran sungguhan.'),
    }));
    check('uf.public1.open', Boolean(open.h1) && !open.workspaceChrome && open.sandbox && JSON.stringify(open.buttons) === JSON.stringify(['Tampilkan QRIS uji coba']), open);

    await page.getByRole('button', { name: 'Tampilkan QRIS uji coba' }).click();
    await page.locator('svg[aria-label*="Kode QRIS"]').waitFor({ timeout: 15000 });
    await page.waitForTimeout(350);
    const qr = await page.evaluate(() => {
      const svg = document.querySelector('svg[aria-label*="Kode QRIS"]');
      const captions = [...document.querySelectorAll('figcaption span')].map((s) => s.textContent?.replace(/\s+/g, ' ').trim());
      return {
        path: svg?.querySelector('path')?.getAttribute('d')?.length ?? 0,
        viewBox: svg?.getAttribute('viewBox') ?? null,
        note: captions.some((n) => n?.includes('QRIS uji coba') && n?.includes('Berlaku sampai')),
        buttons: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()),
      };
    });
    check('uf.public1.qr', qr.path > 100 && /^0 0 \d+ \d+$/.test(qr.viewBox ?? '') && qr.note && JSON.stringify(qr.buttons) === JSON.stringify(['Perbarui status']), qr);
    await capture(page, 'final_uf_public_qr_1280x800');

    await page.getByRole('button', { name: 'Perbarui status' }).click();
    await page.getByText('Status diperbarui. Pembayaran belum diterima.').waitFor({ timeout: 15000 });
    await page.waitForTimeout(300);
    const refreshed = await page.evaluate(() => ({
      buttons: [...document.querySelectorAll('main button')].map((b) => b.textContent?.trim()),
      statuses: [...document.querySelectorAll('[role="status"]')].map((el) => el.textContent?.replace(/\s+/g, ' ').trim()),
      qrGone: !document.querySelector('svg[aria-label*="Kode QRIS"]'),
    }));
    check('uf.public1.refresh', JSON.stringify(refreshed.buttons) === JSON.stringify(['Tampilkan QRIS uji coba']) && refreshed.qrGone && refreshed.statuses.some((s) => s?.includes('Status diperbarui. Pembayaran belum diterima.')), refreshed);

    await page.goto(`${APP}/invoices/token-tidak-valid-123`, { waitUntil: 'networkidle' });
    await page.waitForSelector('main h1', { timeout: 20000 });
    const missing = await page.evaluate(() => ({
      h1: document.querySelector('main h1')?.textContent?.trim(),
      text: (document.querySelector('main')?.textContent ?? '').includes('Minta tautan terbaru kepada penerbit invoice.'),
      workspaceChrome: Boolean(document.querySelector('aside[aria-label="Sidebar workspace"]')),
    }));
    check('uf.public1.unknown404', missing.h1 === 'Tautan invoice tidak ditemukan' && missing.text && !missing.workspaceChrome, missing);
    await context.close();
  });

  /* ================= 13 PG x 4 viewport final matrix ================= */
  const PGS = [
    { id: 'PG-WS-1', path: '/', scenario: 'default', auth: true },
    { id: 'PG-AUTH-1', path: '/login', scenario: 'default', auth: false },
    { id: 'PG-WS-6', path: `/invoices/manage/${INVOICE_ID}`, scenario: 'invoice_open', auth: true },
    { id: 'PG-WS-8', path: `/proposals/${PROPOSAL_ID}`, scenario: 'proposal_pending', auth: true },
    { id: 'PG-PUB-1', path: `/invoices/${PUBLIC_TOKEN}`, scenario: 'public_open', auth: false },
    { id: 'PG-WS-2', path: '/clients', scenario: 'clients_filled', auth: true },
    { id: 'PG-WS-3', path: '/projects', scenario: 'projects_filled', auth: true },
    { id: 'PG-WS-4', path: `/projects/${DETAIL_PROJECT}`, scenario: 'project_detail', auth: true },
    { id: 'PG-WS-5', path: '/invoices', scenario: 'invoices_filled', auth: true },
    { id: 'PG-WS-7', path: '/proposals', scenario: 'proposals_filled', auth: true },
    { id: 'PG-WS-9', path: '/payments', scenario: 'payments_filled', auth: true },
    { id: 'PG-WS-10', path: '/audit', scenario: 'audit_filled', auth: true },
    { id: 'PG-WS-11', path: '/settings/security', scenario: 'default', auth: true },
  ];
  const VIEWPORTS = [
    { name: '360x640', w: 360, h: 640 },
    { name: '768x1024', w: 768, h: 1024 },
    { name: '1024x768', w: 1024, h: 768 },
    { name: '1280x800', w: 1280, h: 800 },
  ];

  for (const vp of VIEWPORTS) {
    report.viewportMatrix[vp.name] = {};
    const authContext = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
    const authPage = await login(authContext);
    for (const pg of PGS) {
      try {
        let page = authPage;
        if (!pg.auth) {
          const fresh = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
          page = await fresh.newPage();
          watch(page);
          await setFixture(pg.scenario);
          await page.goto(`${APP}${pg.path}`, { waitUntil: 'domcontentloaded' });
          await page.waitForSelector('main h1', { timeout: 20000 });
          await page.waitForTimeout(350);
          const g = await page.evaluate(simpleGeometry);
          report.viewportMatrix[vp.name][pg.id] = g;
          check(`final.matrix.${pg.id}.${vp.name}`, g.h1 === 1 && g.overflowX <= 0 && g.smallTargets.length === 0 && g.minFont >= 12 && g.tinyTexts.length === 0, g);
          if (pg.id === 'PG-AUTH-1' && vp.name === '1280x800') await capture(page, 'final_auth_1280x800');
          if (pg.id === 'PG-PUB-1' && vp.name === '1280x800') await capture(page, 'final_public_1280x800');
          await fresh.close();
          continue;
        }
        await setFixture(pg.scenario);
        await page.goto(`${APP}${pg.path}`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('main h1', { timeout: 20000 });
        await page.waitForTimeout(350);
        const g = await page.evaluate(simpleGeometry);
        report.viewportMatrix[vp.name][pg.id] = g;
        check(`final.matrix.${pg.id}.${vp.name}`, g.h1 === 1 && g.overflowX <= 0 && g.smallTargets.length === 0 && g.minFont >= 12 && g.tinyTexts.length === 0, g);
        if (pg.id === 'PG-WS-1' && (vp.name === '1280x800' || vp.name === '360x640')) {
          await capture(page, `final_dashboard_${vp.name}`);
        }
      } catch (error) {
        report.viewportMatrix[vp.name][pg.id] = { error: String(error).slice(0, 200) };
        check(`final.matrix.${pg.id}.${vp.name}`, false, `script error: ${String(error).slice(0, 300)}`);
      }
    }
    await authContext.close();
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
report.flowsPassed = Object.values(report.flows).filter((f) => f.passed).length;
report.flowsTotal = Object.keys(report.flows).length;
report.matrixPassed = report.checks.filter((c) => c.id.startsWith('final.matrix.') && c.pass).length;
report.matrixTotal = report.checks.filter((c) => c.id.startsWith('final.matrix.')).length;
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(`\nFINAL-PASS 07: ${report.passed}/${report.total} checks passed, failures=${failures}, flows=${report.flowsPassed}/${report.flowsTotal}, matrix=${report.matrixPassed}/${report.matrixTotal}, captures=${report.captures.length}, consoleErrors=${report.consoleErrors.length}`);
if (report.consoleErrors.length) console.log(JSON.stringify(report.consoleErrors.slice(0, 5)));
process.exit(failures || report.consoleErrors.length ? 1 : 0);
