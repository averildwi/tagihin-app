/* Direction B — 03A matching lab previews (auth, private invoice, proposal review, public invoice).
   Switches pages/states from the preview chrome or URL (?p=&state=&chrome=0) and wires the lab interactions. */
(() => {
  'use strict';

  const root = document.documentElement;
  const secs = Array.from(document.querySelectorAll('.pgsec'));
  const swPages = document.querySelector('[data-sw-pages]');
  const swStates = document.querySelector('[data-sw-states]');
  const params = new URLSearchParams(location.search);
  if (params.get('chrome') === '0') root.dataset.chrome = '0';

  const PAGES = [
    {
      id: 'auth',
      label: 'Masuk',
      states: [
        ['default', 'Default'],
        ['error', 'Galat masuk'],
        ['submitting', 'Memeriksa'],
        ['expired', 'Sesi berakhir'],
      ],
    },
    {
      id: 'invoice',
      label: 'Invoice privat',
      states: [
        ['open', 'Belum dibayar'],
        ['review', 'Tinjau pembayaran'],
        ['review-none', 'Tanpa proposal'],
        ['paid', 'Lunas'],
      ],
    },
    {
      id: 'proposal',
      label: 'Tinjau proposal',
      states: [
        ['pending', 'Jatuh tempo kosong'],
        ['filled', 'Siap disetujui'],
        ['settlement', 'Pencatatan pembayaran'],
        ['advisory', 'Saran'],
        ['outcome', 'Hasil'],
        ['stale', 'Proposal berubah'],
      ],
    },
    {
      id: 'public',
      label: 'Invoice publik',
      states: [
        ['open', 'Belum dibayar'],
        ['qr', 'QRIS uji coba'],
        ['unavailable', 'QR belum tersedia'],
        ['review', 'Sedang ditinjau'],
        ['paid', 'Lunas'],
        ['notfound', 'Tautan tidak ditemukan'],
      ],
    },
  ];
  const byId = Object.fromEntries(PAGES.map((p) => [p.id, p]));
  let current = { page: 'invoice', state: 'open' };

  const secOf = (page) => secs.find((s) => s.dataset.pg === page);

  function writeUrl() {
    const p = new URLSearchParams();
    p.set('p', current.page);
    p.set('state', current.state);
    if (root.dataset.chrome === '0') p.set('chrome', '0');
    history.replaceState(null, '', `${location.pathname}?${p.toString()}`);
  }

  function renderChrome() {
    swPages.replaceChildren();
    const cap = document.createElement('span');
    cap.className = 'sw-cap';
    cap.setAttribute('aria-hidden', 'true');
    cap.textContent = 'Halaman';
    swPages.append(cap);
    PAGES.forEach((p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = p.label;
      b.setAttribute('aria-pressed', String(p.id === current.page));
      b.addEventListener('click', () => applyPage(p.id, p.states[0][0], true));
      swPages.append(b);
    });

    swStates.replaceChildren();
    const cap2 = document.createElement('span');
    cap2.className = 'sw-cap';
    cap2.setAttribute('aria-hidden', 'true');
    cap2.textContent = 'State';
    swStates.append(cap2);
    byId[current.page].states.forEach(([sid, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.setAttribute('aria-pressed', String(sid === current.state));
      b.addEventListener('click', () => applyPage(current.page, sid, true));
      swStates.append(b);
    });
  }

  function applyPage(pageId, stateId, rewrite) {
    const page = byId[pageId] ? pageId : 'invoice';
    const def = byId[page];
    const state = def.states.some(([id]) => id === stateId) ? stateId : def.states[0][0];
    current = { page, state };

    secs.forEach((sec) => {
      const active = sec.dataset.pg === page;
      sec.hidden = !active;
      if (active) {
        sec.dataset.state = state;
        sec.removeAttribute('data-menu-open');
        const scrim = sec.querySelector('[data-scrim]');
        if (scrim) scrim.hidden = true;
        const menuBtn = sec.querySelector('[data-menu-toggle]');
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    const sec = secOf(page);
    if (sec) {
      sec
        .querySelectorAll(
          '[data-copy-note],[data-promise-note],[data-saved-note],[data-skip-note],[data-refresh-note],[data-tr-amount-err],[data-due-err]'
        )
        .forEach((n) => {
          n.hidden = true;
        });
      const due = sec.querySelector('[data-due]');
      if (due) due.removeAttribute('aria-invalid');
      sec.querySelectorAll('[data-s]').forEach((el) => {
        const tokens = (el.dataset.s || '').split(/\s+/);
        el.hidden = !tokens.includes(state);
      });

      if (page === 'auth') {
        const btn = sec.querySelector('[data-auth-submit]');
        const label = sec.querySelector('[data-auth-label]');
        const busy = state === 'submitting';
        if (btn) {
          if (busy) {
            btn.setAttribute('aria-busy', 'true');
            btn.setAttribute('aria-disabled', 'true');
          } else {
            btn.removeAttribute('aria-busy');
            btn.removeAttribute('aria-disabled');
          }
        }
        if (label) label.textContent = busy ? 'Memeriksa…' : 'Masuk';
      }

      if (page === 'invoice') {
        const re = sec.querySelector('[data-recheck]');
        if (re) {
          re.removeAttribute('aria-busy');
          re.removeAttribute('aria-disabled');
          const l = re.querySelector('[data-recheck-label]');
          if (l) l.textContent = 'Jalankan cek agent';
        }
      }

      if (page === 'proposal') {
        const editable = state === 'pending' || state === 'filled';
        if (due) due.value = state === 'filled' || state === 'outcome' ? '2027-01-12' : '';
        sec.querySelectorAll('[data-edit]').forEach((el) => {
          el.readOnly = !editable;
        });
        if (due) due.readOnly = !editable;
        sec.querySelectorAll('[data-approve]').forEach((b) => {
          b.removeAttribute('aria-busy');
          b.removeAttribute('aria-disabled');
          const l = b.querySelector('[data-approve-label]');
          if (l && l.dataset.base) l.textContent = l.dataset.base;
        });
      }

      if (page === 'public') {
        const prep = sec.querySelector('[data-qr-prepare]');
        if (prep) {
          prep.removeAttribute('aria-busy');
          prep.removeAttribute('aria-disabled');
          const l = prep.querySelector('[data-qr-label]');
          if (l) l.textContent = 'Tampilkan QRIS uji coba';
        }
      }
    }

    renderChrome();
    if (rewrite) {
      window.scrollTo(0, 0);
      writeUrl();
    }
  }

  /* ---------- Per-section wiring ---------- */
  function setup(sec) {
    const q = (s) => sec.querySelector(s);
    const qa = (s) => Array.from(sec.querySelectorAll(s));
    const live = q('[data-live]');
    const announce = (msg) => {
      if (!live) return;
      live.textContent = '';
      window.setTimeout(() => {
        live.textContent = msg;
      }, 20);
    };

    /* Mobile menu */
    const menuBtn = q('[data-menu-toggle]');
    const scrim = q('[data-scrim]');
    const setMenu = (open) => {
      if (open) sec.setAttribute('data-menu-open', '');
      else sec.removeAttribute('data-menu-open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
      if (scrim) scrim.hidden = !open;
    };
    if (menuBtn) menuBtn.addEventListener('click', () => setMenu(!sec.hasAttribute('data-menu-open')));
    if (scrim) scrim.addEventListener('click', () => setMenu(false));

    /* Placeholder overlay */
    const layer = q('[data-ph-layer]');
    let phTrigger = null;
    const closePh = () => {
      if (!layer || layer.hidden) return;
      layer.hidden = true;
      if (phTrigger && document.contains(phTrigger)) phTrigger.focus({ preventScroll: true });
    };
    qa('[data-ph]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        if (!layer) return;
        setMenu(false);
        phTrigger = el;
        const t = layer.querySelector('[data-ph-title]');
        const pg = layer.querySelector('[data-ph-pg]');
        if (t) t.textContent = el.dataset.title || 'Layar tujuan';
        if (pg) pg.textContent = el.dataset.pg || '—';
        layer.hidden = false;
        const close = layer.querySelector('[data-ph-close]');
        if (close) close.focus({ preventScroll: true });
      });
    });
    if (layer) {
      layer.addEventListener('click', (e) => {
        if (e.target === layer) closePh();
      });
      const close = layer.querySelector('[data-ph-close]');
      if (close) close.addEventListener('click', closePh);
    }
    sec.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (layer && !layer.hidden) {
        closePh();
        return;
      }
      if (sec.hasAttribute('data-menu-open')) {
        setMenu(false);
        if (menuBtn) menuBtn.focus();
      }
    });

    /* Page / go-to navigation */
    qa('[data-page]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const page = el.dataset.page;
        const target = byId[page];
        if (!target) return;
        setMenu(false);
        applyPage(page, el.dataset.pageState || target.states[0][0], true);
      });
    });
    qa('[data-goto]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const [page, state] = (el.dataset.goto || '').split(':');
        if (!byId[page]) return;
        setMenu(false);
        applyPage(page, state || byId[page].states[0][0], true);
      });
    });

    /* ---------- Auth ---------- */
    const authForm = q('[data-auth-form]');
    if (authForm) {
      let authBusy = false;
      const btn = q('[data-auth-submit]');
      const label = q('[data-auth-label]');
      authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (authBusy) return;
        authBusy = true;
        if (btn) {
          btn.setAttribute('aria-busy', 'true');
          btn.setAttribute('aria-disabled', 'true');
        }
        if (label) label.textContent = 'Memeriksa…';
        announce('Sedang memeriksa.');
        window.setTimeout(() => {
          authBusy = false;
          applyPage('auth', 'error', true);
          announce('Tidak bisa masuk. Periksa email dan kata sandi.');
        }, 750);
      });
    }

    /* ---------- Private invoice ---------- */
    const copyNote = q('[data-copy-note]');
    let copyTimer = 0;
    qa('[data-copy]').forEach((copyBtn) => {
      copyBtn.addEventListener('click', () => {
        if (copyNote) {
          copyNote.hidden = false;
          window.clearTimeout(copyTimer);
          copyTimer = window.setTimeout(() => {
            copyNote.hidden = true;
          }, 3000);
        }
        announce('Link publik disalin.');
      });
    });

    const promiseForm = q('[data-promise-form]');
    if (promiseForm) {
      const note = q('[data-promise-note]');
      promiseForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (note) note.hidden = false;
        announce('Janji pembayaran tercatat. Jatuh tempo invoice tidak berubah.');
      });
    }

    const transferForm = q('[data-transfer-form]');
    if (transferForm) {
      const amount = q('#inv-tr-amount');
      const err = q('[data-tr-amount-err]');
      transferForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const digits = (amount ? amount.value : '').replace(/\D/g, '');
        if (digits !== '1800000') {
          if (err) err.hidden = false;
          if (amount) {
            amount.setAttribute('aria-invalid', 'true');
            amount.focus();
          }
          announce('Nominal transfer harus sama dengan nominal invoice.');
          return;
        }
        applyPage('invoice', 'paid', true);
        announce('Transfer tercatat. Invoice lunas.');
      });
      if (amount) {
        amount.addEventListener('input', () => {
          amount.removeAttribute('aria-invalid');
          if (err) err.hidden = true;
        });
      }
    }

    const recheck = q('[data-recheck]');
    if (recheck) {
      let busy = false;
      const label = recheck.querySelector('[data-recheck-label]');
      recheck.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        recheck.setAttribute('aria-busy', 'true');
        recheck.setAttribute('aria-disabled', 'true');
        if (label) label.textContent = 'Sedang mengevaluasi…';
        announce('Sedang mengevaluasi.');
        window.setTimeout(() => {
          busy = false;
          applyPage('invoice', 'review', true);
          announce('Cek selesai. Proposal pencatatan dibuat.');
        }, 750);
      });
    }

    /* ---------- Proposal review ---------- */
    const due = q('[data-due]');
    const dueErr = q('[data-due-err]');
    if (due) {
      due.addEventListener('input', () => {
        due.removeAttribute('aria-invalid');
        if (dueErr) dueErr.hidden = true;
      });
    }
    const saveBtn = q('[data-save]');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        if (!due) return;
        if (!due.value) {
          if (dueErr) dueErr.hidden = false;
          due.setAttribute('aria-invalid', 'true');
          due.focus();
          announce('Jatuh tempo invoice wajib diisi.');
          return;
        }
        const chosen = due.value;
        applyPage('proposal', 'filled', true);
        const nextDue = sec.querySelector('[data-due]');
        if (nextDue) nextDue.value = chosen;
        const saved = sec.querySelector('[data-saved-note]');
        if (saved) saved.hidden = false;
        announce('Revisi tersimpan sebagai versi 2.');
      });
    }

    const approveBusy = new WeakSet();
    qa('[data-approve]').forEach((b) => {
      const label = b.querySelector('[data-approve-label]');
      if (label) label.dataset.base = label.textContent;
      b.addEventListener('click', () => {
        if (approveBusy.has(b)) return;
        approveBusy.add(b);
        b.setAttribute('aria-busy', 'true');
        b.setAttribute('aria-disabled', 'true');
        if (label) label.textContent = 'Memproses…';
        announce('Memproses keputusan.');
        const target = b.dataset.approveTo || 'proposal:outcome';
        window.setTimeout(() => {
          approveBusy.delete(b);
          const [page, state] = target.split(':');
          applyPage(page, state || byId[page].states[0][0], true);
          if (page === 'invoice') announce('Pembayaran tercatat. Invoice lunas.');
          else announce('Disetujui. Email diterima penyedia untuk dikirim.');
        }, 750);
      });
    });

    qa('[data-skip]').forEach((b) => {
      b.addEventListener('click', () => {
        const note = sec.querySelector('[data-skip-note]');
        if (note) {
          note.textContent = b.dataset.skipMsg || 'Proposal dilewati.';
          note.hidden = false;
        }
        announce(b.dataset.skipMsg || 'Proposal dilewati.');
      });
    });

    const reloadBtn = q('[data-reload]');
    if (reloadBtn) {
      reloadBtn.addEventListener('click', () => {
        applyPage('proposal', 'filled', true);
        announce('Versi terbaru dimuat.');
      });
    }

    /* ---------- Public invoice ---------- */
    const qrSvg = q('[data-qr]');
    if (qrSvg) drawQr(qrSvg);

    const prep = q('[data-qr-prepare]');
    if (prep) {
      let busy = false;
      const label = prep.querySelector('[data-qr-label]');
      prep.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        prep.setAttribute('aria-busy', 'true');
        prep.setAttribute('aria-disabled', 'true');
        if (label) label.textContent = 'Menyiapkan QRIS…';
        announce('Menyiapkan QRIS uji coba.');
        window.setTimeout(() => {
          busy = false;
          applyPage('public', 'qr', true);
          announce('QRIS uji coba siap. Mode uji coba, tidak ada pembayaran sungguhan.');
        }, 700);
      });
    }

    qa('[data-refresh]').forEach((b) => {
      b.addEventListener('click', () => {
        const block = b.closest('[data-s]');
        const note = block ? block.querySelector('[data-refresh-note]') : null;
        if (note) note.hidden = false;
        announce(note ? note.textContent : 'Status diperbarui.');
      });
    });
  }

  /* Deterministic, non-scannable QR placeholder drawn on 21×21 modules. */
  function drawQr(svg) {
    const N = 21;
    let seed = 20261231;
    const rnd = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    const inFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= N - 7) || (r >= N - 7 && c < 7);
    let rects = '';
    for (let r = 0; r < N; r += 1) {
      for (let c = 0; c < N; c += 1) {
        if (inFinder(r, c)) continue;
        let dark;
        if (r === 6 || c === 6) dark = (r + c) % 2 === 0;
        else if ((r === 7 && (c < 8 || c >= N - 8)) || (c === 7 && (r < 8 || r >= N - 8))) dark = false;
        else dark = rnd() > 0.54;
        if (dark) rects += `<rect x="${c}" y="${r}" width="1" height="1"/>`;
      }
    }
    const finder = (x, y) =>
      `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    svg.innerHTML = `<g fill="#0B0C0E" shape-rendering="crispEdges">${rects}${finder(0, 0)}${finder(
      N - 7,
      0
    )}${finder(0, N - 7)}</g>`;
  }

  secs.forEach(setup);

  const pParam = (params.get('p') || 'invoice').toLowerCase();
  const startPage = byId[pParam] ? pParam : 'invoice';
  const startState = params.get('state') || 'open';
  applyPage(startPage, startState, false);
})();
