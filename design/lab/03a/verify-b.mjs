/* Direction B — 03A matching lab previews: captures + verification (Playwright).
 * Usage: node design/lab/03a/verify-b.mjs
 * Writes screenshots and verify-report.json to design/evidence/03a-b/.
 */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/LOQ 31/AppData/Local/Temp/opencode/l2-tools/node_modules/playwright');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LAB = pathToFileURL(path.join(__dirname, 'b-pages.html')).href;
const OUT = path.resolve(__dirname, '..', '..', 'evidence', '03a-b');
fs.mkdirSync(OUT, { recursive: true });

const SETS = {
  auth: { pg: 'PG-AUTH-1', states: ['default', 'error', 'submitting', 'expired'], extra768: ['default', 'error'], extra1024: [] },
  invoice: { pg: 'PG-WS-6', states: ['open', 'review', 'review-none', 'paid'], extra768: ['open', 'paid'], extra1024: ['open', 'review'] },
  proposal: { pg: 'PG-WS-8', states: ['pending', 'filled', 'settlement', 'advisory', 'outcome', 'stale'], extra768: ['pending', 'filled'], extra1024: ['pending', 'filled'] },
  public: { pg: 'PG-PUB-1', states: ['open', 'qr', 'unavailable', 'review', 'paid', 'notfound'], extra768: ['open', 'qr'], extra1024: [] },
};

const url = (p, s) => `${LAB}?p=${p}&state=${s}&chrome=0`;
const report = { lab: LAB, generatedAt: new Date().toISOString(), captures: {}, interactions: {}, mobileMenu: {}, overlay: {}, keyboard: {}, failures: [] };
const fail = (m) => report.failures.push(m);

function watch(page, bag) {
  page.on('console', (m) => {
    if (m.type() === 'error') bag.push(`console: ${m.text().slice(0, 200)}`);
  });
  page.on('pageerror', (e) => bag.push(`pageerror: ${String(e).slice(0, 200)}`));
  page.on('requestfailed', (r) => bag.push(`requestfailed: ${r.url().slice(-80)}`));
}

const measure = () => {
  const vw = window.innerWidth;
  const sec = document.querySelector('.pgsec:not([hidden])');
  const visible = (el) => {
    const c = getComputedStyle(el);
    if (c.display === 'none' || c.visibility === 'hidden' || Number(c.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
  const dupIds = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
  const overRight = [];
  sec.querySelectorAll('*').forEach((el) => {
    if (!visible(el)) return;
    const r = el.getBoundingClientRect();
    if (r.right > vw + 1 || r.left < -1) {
      if (!el.closest('.skip')) overRight.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} [${Math.round(r.left)},${Math.round(r.right)}]`);
    }
  });
  const fitFail = [];
  sec.querySelectorAll('[data-fit]').forEach((el) => {
    if (!visible(el)) return;
    const r = el.getBoundingClientRect();
    const pr = el.parentElement.getBoundingClientRect();
    if (r.right > pr.right + 0.5 || r.left < pr.left - 0.5) fitFail.push(`${el.textContent.trim()} (${Math.round(r.left)}-${Math.round(r.right)} vs parent ${Math.round(pr.left)}-${Math.round(pr.right)})`);
    if (el.scrollWidth > el.clientWidth + 1) fitFail.push(`${el.textContent.trim()} scrollW ${el.scrollWidth} > clientW ${el.clientWidth}`);
  });
  const targetFail = [];
  let targetCount = 0;
  sec.querySelectorAll('button, a[href], select, input, textarea, [role="button"]').forEach((el) => {
    if (!visible(el) || el.closest('.switcher')) return;
    const r = el.getBoundingClientRect();
    targetCount += 1;
    if (r.height < 43.5) targetFail.push(`${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || el.id || '').trim().slice(0, 26)}" h=${r.height.toFixed(1)}`);
  });
  const sizes = {};
  const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT);
  let n;
  let minFont = 99;
  let minText = '';
  while ((n = walker.nextNode())) {
    const t = (n.textContent || '').trim();
    if (!t) continue;
    const el = n.parentElement;
    const c = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (c.display === 'none' || c.visibility === 'hidden' || r.width === 0 || r.height === 0) continue;
    if (el.closest('.sr, [hidden]')) continue;
    const fs = parseFloat(c.fontSize);
    if (fs < minFont) {
      minFont = fs;
      minText = t.slice(0, 28);
    }
    sizes[fs.toFixed(1)] = (sizes[fs.toFixed(1)] || 0) + 1;
  }
  return {
    vw,
    scrollW: document.documentElement.scrollWidth,
    overflowX: document.documentElement.scrollWidth - vw,
    dupIds,
    overRight: [...new Set(overRight)].slice(0, 8),
    fitFail,
    targetFail,
    targetCount,
    minFont,
    minText,
    sizes,
    fonts: { geist: document.fonts.check('16px "Geist"'), mono: document.fonts.check('16px "Geist Mono"'), status: document.fonts.status },
    page: sec.dataset.pg,
    state: sec.dataset.state,
    h1: (sec.querySelector('h1') || {}).textContent || '',
    bg: getComputedStyle(sec).backgroundColor,
  };
};

const browser = await chromium.launch({ headless: true });

/* ---------- Captures + geometry ---------- */
for (const [pid, set] of Object.entries(SETS)) {
  report.captures[pid] = {};
  for (const st of set.states) {
    const vps = [
      { label: '360x640', w: 360, h: 640, fold: true },
      { label: '1280x800', w: 1280, h: 800 },
    ];
    if (set.extra768.includes(st)) vps.push({ label: '768x1024', w: 768, h: 1024 });
    if (set.extra1024.includes(st)) vps.push({ label: '1024x768', w: 1024, h: 768 });
    report.captures[pid][st] = {};
    for (const vp of vps) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
      const page = await ctx.newPage();
      const errs = [];
      watch(page, errs);
      await page.goto(url(pid, st), { waitUntil: 'load' });
      await page.evaluate(async () => {
        await Promise.all([document.fonts.load('16px "Geist"'), document.fonts.load('16px "Geist Mono"')]);
        await document.fonts.ready;
      });
      await page.waitForTimeout(120);
      const info = await page.evaluate(measure);
      report.captures[pid][st][vp.label] = { ...info, errors: [...errs] };
      const tag = `${pid}_${st}_${vp.label}`;
      if (info.overflowX > 0) fail(`${tag}: overflow ${info.overflowX}px ${info.overRight.join(', ')}`);
      if (info.dupIds.length) fail(`${tag}: duplicate ids ${info.dupIds.join(', ')}`);
      if (info.fitFail.length) fail(`${tag}: fit ${info.fitFail.join(' | ')}`);
      if (info.targetFail.length) fail(`${tag}: targets ${info.targetFail.join(' | ')}`);
      if (info.overRight.length) fail(`${tag}: past viewport ${info.overRight.join(', ')}`);
      if (errs.length) fail(`${tag}: errors ${errs.join(' | ')}`);
      if (!info.fonts.geist || !info.fonts.mono) fail(`${tag}: fonts not loaded`);
      if (info.minFont < 12) fail(`${tag}: min font ${info.minFont}px (${info.minText})`);
      if (info.page !== pid || info.state !== st) fail(`${tag}: wrong page/state (${info.page}/${info.state})`);
      if (vp.label === '360x640') {
        report.captures[pid][st][vp.label].fold = await page.evaluate((pg) => {
          const sels = { auth: ['.auth-card'], invoice: ['.inv-panel'], proposal: ['.card[aria-labelledby="prop-reason-h"]', '.alert[data-s]'], public: ['.doc-head', '.doc-parties', '.qr-img', '.doc', '.doc-404', '.pay-actions .btn'] }[pg] || [];
          const sec = document.querySelector('.pgsec:not([hidden])');
          const res = { vh: innerHeight };
          sels.forEach((sel) => {
            const el = [...sec.querySelectorAll(sel)].find((x) => {
              const c = getComputedStyle(x);
              const r = x.getBoundingClientRect();
              return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0;
            });
            if (!el) return;
            const r = el.getBoundingClientRect();
            res[sel] = { top: Math.round(r.top), bottom: Math.round(r.bottom), inFold: r.bottom <= innerHeight };
          });
          return res;
        }, pid);
      }
      await page.screenshot({ path: path.join(OUT, `${tag}_full.png`), fullPage: true });
      if (vp.fold) await page.screenshot({ path: path.join(OUT, `${tag}_fold.png`), fullPage: false });
      await ctx.close();
    }
  }
}

/* ---------- Interaction flows at 1280x800 ---------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errs = [];
  watch(page, errs);
  const out = {};
  const S = '.pgsec:not([hidden])';

  /* auth */
  await page.goto(url('auth', 'default'), { waitUntil: 'load' });
  await page.click(`${S} [data-auth-submit]`);
  await page.waitForTimeout(60);
  out.authPending = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const b = s.querySelector('[data-auth-submit]');
    return { label: s.querySelector('[data-auth-label]').textContent, busy: b.getAttribute('aria-busy'), disabled: b.getAttribute('aria-disabled'), alertVisible: !s.querySelector('.alert[data-s="error"]').hidden };
  });
  await page.waitForTimeout(900);
  out.authError = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    return { state: s.dataset.state, alertVisible: !s.querySelector('.alert[data-s="error"]').hidden, label: s.querySelector('[data-auth-label]').textContent, busy: s.querySelector('[data-auth-submit]').getAttribute('aria-busy') };
  });
  if (out.authPending.busy !== 'true' || out.authPending.label !== 'Memeriksa…') fail('auth: submit did not enter pending state');
  if (out.authError.state !== 'error' || !out.authError.alertVisible) fail('auth: error state not reached');

  /* invoice */
  await page.goto(url('invoice', 'open'), { waitUntil: 'load' });
  await page.click(`${S} [data-copy]:visible`);
  await page.waitForTimeout(80);
  out.invoiceCopy = await page.evaluate(() => ({ noteVisible: !document.querySelector('.pgsec:not([hidden]) [data-copy-note]').hidden, note: document.querySelector('.pgsec:not([hidden]) [data-copy-note]').textContent }));
  await page.click(`${S} [data-promise-form] button[type="submit"]`);
  await page.waitForTimeout(80);
  out.invoicePromise = await page.evaluate(() => ({ noteVisible: !document.querySelector('.pgsec:not([hidden]) [data-promise-note]').hidden }));
  if (out.invoicePromise.noteVisible !== true) fail('invoice: promise note not shown');
  await page.fill(`${S} #inv-tr-amount`, '1.000.000');
  await page.click(`${S} [data-transfer-form] button[type="submit"]`);
  await page.waitForTimeout(100);
  out.invoiceTransferBad = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const a = s.querySelector('#inv-tr-amount');
    return { state: s.dataset.state, errVisible: !s.querySelector('[data-tr-amount-err]').hidden, invalid: a.getAttribute('aria-invalid'), focused: document.activeElement === a };
  });
  await page.fill(`${S} #inv-tr-amount`, '1.800.000');
  await page.click(`${S} [data-transfer-form] button[type="submit"]`);
  await page.waitForTimeout(150);
  out.invoiceTransferOk = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    return { state: s.dataset.state, live: s.querySelector('[data-live]').textContent, paidVisible: !s.querySelector('[data-s="paid"].pay-row, .pay-row[data-s~="paid"]').hidden };
  });
  if (out.invoiceCopy.noteVisible !== true) fail('invoice: copy note not shown');
  if (out.invoiceTransferBad.errVisible !== true || out.invoiceTransferBad.state !== 'open') fail('invoice: bad transfer amount not rejected');
  if (out.invoiceTransferOk.state !== 'paid') fail('invoice: valid transfer did not switch to paid');

  await page.goto(url('invoice', 'review-none'), { waitUntil: 'load' });
  await page.click(`${S} [data-recheck]`);
  await page.waitForTimeout(60);
  out.recheckPending = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const b = s.querySelector('[data-recheck]');
    return { busy: b.getAttribute('aria-busy'), label: b.querySelector('[data-recheck-label]').textContent };
  });
  await page.waitForTimeout(850);
  out.recheckDone = await page.evaluate(() => document.querySelector('.pgsec:not([hidden])').dataset.state);
  if (out.recheckPending.busy !== 'true' || out.recheckDone !== 'review') fail('invoice: re-check flow failed');

  await page.goto(url('invoice', 'review'), { waitUntil: 'load' });
  await page.click(`${S} [data-goto="proposal:settlement"]`);
  await page.waitForTimeout(120);
  out.reviewToSettlement = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    return { page: s.dataset.pg, state: s.dataset.state };
  });
  if (out.reviewToSettlement.page !== 'proposal' || out.reviewToSettlement.state !== 'settlement') fail('invoice: Tinjau pembayaran did not open settlement proposal');

  /* proposal */
  await page.goto(url('proposal', 'pending'), { waitUntil: 'load' });
  out.pendingApproveDisabled = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const b = [...s.querySelectorAll('[data-approve]')].find((x) => !x.closest('[hidden]'));
    return { exists: !!b, disabled: b ? b.disabled : null, dueValue: s.querySelector('[data-due]').value };
  });
  if (!out.pendingApproveDisabled.exists || out.pendingApproveDisabled.disabled !== true) fail('proposal: visible pending approve button is not disabled');
  await page.click(`${S} [data-save]`);
  await page.waitForTimeout(100);
  out.saveEmpty = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const d = s.querySelector('[data-due]');
    return { state: s.dataset.state, errVisible: !s.querySelector('[data-due-err]').hidden, invalid: d.getAttribute('aria-invalid'), focused: document.activeElement === d };
  });
  await page.fill(`${S} [data-due]`, '2027-01-15');
  await page.click(`${S} [data-save]`);
  await page.waitForTimeout(150);
  out.saved = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const b = [...s.querySelectorAll('[data-approve]')].find((x) => !x.closest('[hidden]'));
    return { state: s.dataset.state, dueValue: s.querySelector('[data-due]').value, savedNoteVisible: !s.querySelector('[data-saved-note]').hidden, approveDisabled: b ? b.disabled : null };
  });
  if (out.saveEmpty.errVisible !== true || out.saveEmpty.state !== 'pending') fail('proposal: empty due date not blocked');
  if (out.pendingApproveDisabled.disabled !== true) fail('proposal: pending approve should stay disabled before saving a due date');
  if (out.saved.state !== 'filled' || out.saved.dueValue !== '2027-01-15' || out.saved.savedNoteVisible !== true) fail('proposal: save revision failed');
  if (out.saved.approveDisabled !== false) fail('proposal: approve not enabled after saving the due date');
  await page.click(`${S} [data-approve]:visible`);
  await page.waitForTimeout(60);
  out.approvePending = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const visibleBtn = [...s.querySelectorAll('[data-approve]')].find((x) => !x.closest('[hidden]'));
    return { busy: visibleBtn.getAttribute('aria-busy'), label: visibleBtn.querySelector('[data-approve-label]').textContent };
  });
  await page.waitForTimeout(850);
  out.approved = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    return { page: s.dataset.pg, state: s.dataset.state, live: s.querySelector('[data-live]').textContent, outcomeAlertVisible: !s.querySelector('.alert[data-s="outcome"]').hidden };
  });
  if (out.approvePending.busy !== 'true' || out.approved.state !== 'outcome' || !out.approved.outcomeAlertVisible) fail('proposal: approve did not reach outcome');
  await page.click(`${S} [data-goto="invoice:open"]`);
  await page.waitForTimeout(120);
  out.outcomeToInvoice = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    return { page: s.dataset.pg, state: s.dataset.state };
  });
  if (out.outcomeToInvoice.page !== 'invoice' || out.outcomeToInvoice.state !== 'open') fail('proposal: Buka invoice did not open invoice');

  await page.goto(url('proposal', 'filled'), { waitUntil: 'load' });
  await page.click(`${S} [data-skip]:visible`);
  await page.waitForTimeout(80);
  out.skip = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const n = s.querySelector('[data-skip-note]');
    return { visible: !n.hidden, text: n.textContent };
  });
  if (!out.skip.visible) fail('proposal: skip note not shown');

  await page.goto(url('proposal', 'advisory'), { waitUntil: 'load' });
  out.advisory = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const visibleApprove = [...s.querySelectorAll('[data-approve]')].some((b) => !b.closest('[hidden]'));
    const visibleSkip = [...s.querySelectorAll('[data-skip]')].some((b) => !b.closest('[hidden]'));
    return { visibleApprove, visibleSkip };
  });
  if (out.advisory.visibleApprove || out.advisory.visibleSkip) fail('proposal: advisory shows decision buttons');

  await page.goto(url('proposal', 'stale'), { waitUntil: 'load' });
  await page.click(`${S} [data-reload]`);
  await page.waitForTimeout(120);
  out.staleReload = await page.evaluate(() => document.querySelector('.pgsec:not([hidden])').dataset.state);
  if (out.staleReload !== 'filled') fail('proposal: stale reload did not return to filled');

  await page.goto(url('proposal', 'settlement'), { waitUntil: 'load' });
  await page.click(`${S} [data-approve]:visible`);
  await page.waitForTimeout(900);
  out.settlementApprove = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    return { page: s.dataset.pg, state: s.dataset.state, live: s.querySelector('[data-live]').textContent };
  });
  if (out.settlementApprove.page !== 'invoice' || out.settlementApprove.state !== 'paid') fail('proposal: settlement approve did not land on paid invoice');

  /* public */
  await page.goto(url('public', 'open'), { waitUntil: 'load' });
  await page.click(`${S} [data-qr-prepare]`);
  await page.waitForTimeout(60);
  out.qrPending = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const b = s.querySelector('[data-qr-prepare]');
    return { busy: b.getAttribute('aria-busy'), label: b.querySelector('[data-qr-label]').textContent };
  });
  await page.waitForTimeout(800);
  out.qrDone = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const svg = s.querySelector('[data-qr]');
    return { state: s.dataset.state, rects: svg.querySelectorAll('rect').length, qrBoxVisible: !!svg.closest('[data-s]') && !svg.closest('[data-s]').hidden };
  });
  if (out.qrPending.busy !== 'true' || out.qrDone.state !== 'qr' || out.qrDone.rects < 100) fail('public: QRIS prepare flow failed');
  await page.click(`${S} [data-refresh]`);
  await page.waitForTimeout(80);
  out.refresh = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const block = s.querySelector('[data-s="qr"]');
    const n = block.querySelector('[data-refresh-note]');
    return { visible: !n.hidden, text: n.textContent };
  });
  if (!out.refresh.visible) fail('public: refresh note not shown');

  await page.goto(url('public', 'notfound'), { waitUntil: 'load' });
  out.notfound = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    return { docHidden: s.querySelector('.doc').hidden, viewVisible: !s.querySelector('.doc-404').hidden, h1: s.querySelector('.doc-404 h1').textContent };
  });
  if (out.notfound.docHidden !== true || out.notfound.viewVisible !== true) fail('public: 404 view not shown');

  /* placeholder overlay on a workspace page */
  await page.goto(url('invoice', 'open'), { waitUntil: 'load' });
  await page.click(`${S} .nav-i[data-ph][data-title="Klien"]`);
  await page.waitForTimeout(80);
  out.overlay = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const layer = s.querySelector('[data-ph-layer]');
    return { visible: !layer.hidden, title: layer.querySelector('[data-ph-title]').textContent, pg: layer.querySelector('[data-ph-pg]').textContent, focused: document.activeElement === layer.querySelector('[data-ph-close]') };
  });
  await page.click(`${S} [data-ph-close]`);
  await page.waitForTimeout(80);
  out.overlayClosed = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const layer = s.querySelector('[data-ph-layer]');
    const trigger = s.querySelector('.nav-i[data-title="Klien"]');
    return { hidden: layer.hidden, focusReturned: document.activeElement === trigger };
  });
  if (!out.overlay.visible || out.overlay.title !== 'Klien' || out.overlay.pg !== 'PG-WS-2' || !out.overlay.focused) fail('overlay: placeholder open details failed');
  if (!out.overlayClosed.hidden || !out.overlayClosed.focusReturned) fail('overlay: placeholder close/focus return failed');

  if (errs.length) fail(`interactions: ${errs.join(' | ')}`);
  out.errors = errs;
  report.interactions = out;
  await ctx.close();
}

/* ---------- Mobile menu at 360 on private invoice ---------- */
{
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 } });
  const page = await ctx.newPage();
  const errs = [];
  watch(page, errs);
  await page.goto(url('invoice', 'open'), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
  await page.click('.pgsec:not([hidden]) [data-menu-toggle]');
  await page.waitForTimeout(320);
  const open = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    const side = s.querySelector('.side');
    const r = side.getBoundingClientRect();
    return { menuOpen: s.hasAttribute('data-menu-open'), expanded: s.querySelector('[data-menu-toggle]').getAttribute('aria-expanded'), visible: getComputedStyle(side).visibility === 'visible', box: { x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height) }, overflow: document.documentElement.scrollWidth - innerWidth };
  });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(260);
  const closed = await page.evaluate(() => {
    const s = document.querySelector('.pgsec:not([hidden])');
    return { menuOpen: s.hasAttribute('data-menu-open'), expanded: s.querySelector('[data-menu-toggle]').getAttribute('aria-expanded') };
  });
  report.mobileMenu = { open, closed, errors: errs };
  if (!open.menuOpen || !open.visible || open.overflow > 0) fail('b-pages mobile menu did not open cleanly');
  if (closed.menuOpen || closed.expanded !== 'false') fail('b-pages mobile menu did not close on Escape');
  await ctx.close();
}

/* ---------- Keyboard skip link on auth and invoice ---------- */
for (const [pid, st] of [['auth', 'default'], ['invoice', 'open']]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(url(pid, st), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(120);
  const kb = await page.evaluate(() => {
    const el = document.activeElement;
    const c = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return { tag: el.tagName, text: (el.textContent || '').trim().slice(0, 40), cls: el.className, outline: `${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor}`, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
  });
  report.keyboard[pid] = kb;
  if (!String(kb.cls).includes('skip') || !kb.outline.includes('solid') || !kb.text.includes('Lewati')) fail(`keyboard ${pid}: first Tab is not the visible skip link`);
  await ctx.close();
}

/* ---------- Default entry: open the HTML with no query string (must not be blank) ---------- */
for (const [file, expect] of [
  ['b-pages.html', { page: 'invoice', state: 'open' }],
  ['index.html', { v: 'b' }],
]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
  const page = await ctx.newPage();
  const errs = [];
  watch(page, errs);
  await page.goto(pathToFileURL(path.join(__dirname, file)).href, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  const info = await page.evaluate(() => {
    const sec = document.querySelector('.pgsec:not([hidden])') || document.querySelector('.v:not([hidden])');
    return {
      page: sec ? sec.dataset.pg || null : null,
      state: sec ? sec.dataset.state || null : null,
      v: document.documentElement.dataset.v || null,
      h1: sec ? (sec.querySelector('h1') || {}).textContent || '' : '',
      hiddenSections: [...document.querySelectorAll('.pgsec, .v')].filter((s) => s.hidden).length,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  report.defaultEntry = report.defaultEntry || {};
  report.defaultEntry[file] = { ...info, errors: errs };
  if (!info.h1 || info.overflow > 0 || errs.length) fail(`default entry ${file}: ${JSON.stringify(info)} ${errs.join(' | ')}`);
  if (expect.page && (info.page !== expect.page || info.state !== expect.state)) fail(`default entry ${file}: wrong page/state ${info.page}/${info.state}`);
  if (expect.v && info.v !== expect.v) fail(`default entry ${file}: wrong variant ${info.v}`);
  await ctx.close();
}

await browser.close();
report.ok = report.failures.length === 0;
fs.writeFileSync(path.join(OUT, 'verify-report.json'), JSON.stringify(report, null, 2));
console.log(report.ok ? 'VERIFY-B: PASS' : `VERIFY-B: FAIL (${report.failures.length})`);
let shots = 0;
for (const [pid, states] of Object.entries(report.captures)) {
  for (const [st, vps] of Object.entries(states)) {
    for (const [label, i] of Object.entries(vps)) {
      shots += 1;
      const bad = i.overflowX > 0 || i.dupIds.length || i.fitFail.length || i.targetFail.length || i.errors.length || i.minFont < 12;
      console.log(`${(pid + '/' + st).padEnd(22)} ${label.padEnd(9)} overflow=${i.overflowX} fit=${i.fitFail.length} targetFail=${i.targetFail.length} minFont=${i.minFont} h1="${i.h1.slice(0, 34)}"${bad ? '  <-- CHECK' : ''}`);
    }
  }
}
console.log(`captures measured: ${shots}`);
for (const f of report.failures) console.log(' -', f);
process.exit(report.ok ? 0 : 1);
