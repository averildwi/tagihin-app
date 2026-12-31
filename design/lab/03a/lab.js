/* 03A lab — switcher, agent check, queue filter/pagination, placeholder return path, mobile menu. */
(() => {
  'use strict';

  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const sections = Array.from(document.querySelectorAll('.v'));
  const picks = Array.from(document.querySelectorAll('[data-pick]'));
  const isVariant = (v) => sections.some((s) => s.dataset.v === v);

  function applyVariant(v, rewrite) {
    const next = isVariant(v) ? v : 'a';
    root.dataset.v = next;
    sections.forEach((s) => {
      s.hidden = s.dataset.v !== next;
    });
    picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === next)));
    if (rewrite) {
      const p = new URLSearchParams(location.search);
      p.set('v', next);
      history.replaceState(null, '', `${location.pathname}?${p.toString()}${location.hash}`);
    }
  }

  if (params.get('chrome') === '0') root.dataset.chrome = '0';
  // Direction B is the owner's choice; opening the lab without ?v= shows B (the switcher still offers A/C).
  applyVariant((params.get('v') || 'b').toLowerCase(), false);
  picks.forEach((b) =>
    b.addEventListener('click', () => applyVariant(b.dataset.pick, true))
  );

  sections.forEach((sec) => {
    const q = (sel) => sec.querySelector(sel);
    const qa = (sel) => Array.from(sec.querySelectorAll(sel));
    const live = q('[data-live]');
    const announce = (msg) => {
      if (!live) return;
      live.textContent = '';
      window.setTimeout(() => {
        live.textContent = msg;
      }, 20);
    };

    /* ---------- Mobile menu ---------- */
    const menuBtn = q('[data-menu-toggle]');
    const scrim = q('[data-scrim]');
    const setMenu = (open) => {
      if (open) sec.setAttribute('data-menu-open', '');
      else sec.removeAttribute('data-menu-open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
      if (scrim) scrim.hidden = !open;
    };
    if (menuBtn) {
      menuBtn.addEventListener('click', () => setMenu(!sec.hasAttribute('data-menu-open')));
    }
    if (scrim) scrim.addEventListener('click', () => setMenu(false));
    sec.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sec.hasAttribute('data-menu-open')) {
        setMenu(false);
        if (menuBtn) menuBtn.focus();
      }
    });

    /* ---------- Dashboard <-> placeholder view ---------- */
    const viewDash = q('[data-view="dashboard"]');
    const viewPh = q('[data-view="placeholder"]');
    const phTitle = q('[data-ph-title]');
    const phPg = q('[data-ph-pg]');
    const navLinks = qa('[data-nav]');
    let lastFocus = null;

    const markNav = (target) => {
      navLinks.forEach((a) => {
        const on = Boolean(target) && a.dataset.target === target;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    };

    const showPlaceholder = (title, pg, trigger, navTarget) => {
      if (!viewPh || !viewDash) return;
      lastFocus = trigger || document.activeElement;
      viewDash.hidden = true;
      viewPh.hidden = false;
      if (phTitle) phTitle.textContent = title || 'Layar tujuan';
      if (phPg) phPg.textContent = pg || '—';
      markNav(navTarget || null);
      window.scrollTo(0, 0);
      const back = q('[data-back]');
      if (back) back.focus({ preventScroll: true });
    };

    const showDashboard = (refocus) => {
      if (!viewPh || !viewDash) return;
      viewPh.hidden = true;
      viewDash.hidden = false;
      markNav('dashboard');
      window.scrollTo(0, 0);
      if (refocus && lastFocus && document.contains(lastFocus) && !lastFocus.closest('[hidden]')) {
        lastFocus.focus({ preventScroll: true });
      }
    };

    qa('[data-open]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        setMenu(false);
        showPlaceholder(el.dataset.title || 'Layar tujuan', el.dataset.pg || '—', el, null);
      });
    });

    navLinks.forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        setMenu(false);
        const target = a.dataset.target || 'dashboard';
        if (target === 'dashboard') {
          showDashboard(false);
          return;
        }
        showPlaceholder(target, a.dataset.pg || '—', a, target);
      });
    });

    const backBtn = q('[data-back]');
    if (backBtn) backBtn.addEventListener('click', () => showDashboard(true));

    /* ---------- Agent check ---------- */
    const checkBtn = q('[data-check]');
    if (checkBtn) {
      const label = q('[data-check-label]');
      const result = q('[data-result]');
      let busy = false;
      checkBtn.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        checkBtn.setAttribute('aria-busy', 'true');
        checkBtn.setAttribute('aria-disabled', 'true');
        if (label) label.textContent = 'Sedang mengevaluasi…';
        announce('Sedang mengevaluasi.');
        window.setTimeout(() => {
          busy = false;
          checkBtn.removeAttribute('aria-busy');
          checkBtn.removeAttribute('aria-disabled');
          if (label) label.textContent = 'Jalankan cek agent';
          if (result) result.hidden = false;
          announce('Cek selesai. 2 proposal dibuat, 1 saran basi dibuang.');
        }, 750);
      });
    }

    /* ---------- Queue: filter + numbered pagination ---------- */
    const queue = q('[data-queue]');
    if (queue) {
      const form = queue.querySelector('[data-filter]');
      const select = form ? form.querySelector('[data-kind]') : null;
      const resetBtn = form ? form.querySelector('[data-reset]') : null;
      const rows = Array.from(queue.querySelectorAll('[data-qlist] > li'));
      const countEl = queue.querySelector('[data-queue-count]');
      const infoEl = queue.querySelector('[data-page-info]');
      const pagesEl = queue.querySelector('[data-pages]');
      const state = { kind: '', page: 1 };

      const pagesCount = () => {
        if (state.kind) return 1;
        return Math.max(1, ...rows.map((r) => Number(r.dataset.page || '1')));
      };

      const render = () => {
        const totalPages = pagesCount();
        if (state.page > totalPages) state.page = 1;
        let matchTotal = 0;
        rows.forEach((r) => {
          const kindOk = !state.kind || r.dataset.kind === state.kind;
          if (kindOk) matchTotal += 1;
          const pageOk = state.kind ? true : Number(r.dataset.page || '1') === state.page;
          r.hidden = !(kindOk && pageOk);
        });
        if (countEl) countEl.textContent = String(matchTotal);
        if (infoEl) infoEl.textContent = `Halaman ${state.page} dari ${totalPages}`;
        if (resetBtn) resetBtn.hidden = !state.kind;
        if (pagesEl) {
          pagesEl.replaceChildren();
          const mk = (text, opts) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'pg';
            b.textContent = text;
            if (opts.current) b.setAttribute('aria-current', 'true');
            if (opts.label) b.setAttribute('aria-label', opts.label);
            if (opts.disabled) b.disabled = true;
            if (opts.page) {
              b.addEventListener('click', () => {
                state.page = opts.page;
                render();
              });
            }
            if (opts.prev) {
              b.addEventListener('click', () => {
                if (state.page > 1) {
                  state.page -= 1;
                  render();
                }
              });
            }
            if (opts.next) {
              b.addEventListener('click', () => {
                if (state.page < totalPages) {
                  state.page += 1;
                  render();
                }
              });
            }
            return b;
          };
          pagesEl.append(
            mk('‹', { label: 'Halaman sebelumnya', prev: true, disabled: state.page <= 1 })
          );
          for (let i = 1; i <= totalPages; i += 1) {
            pagesEl.append(
              mk(String(i), { page: i, current: i === state.page, label: `Halaman ${i}` })
            );
          }
          pagesEl.append(
            mk('›', {
              label: 'Halaman berikutnya',
              next: true,
              disabled: state.page >= totalPages,
            })
          );
        }
      };

      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          state.kind = select ? select.value : '';
          state.page = 1;
          render();
          const n = countEl ? countEl.textContent : '0';
          announce(
            state.kind
              ? `Filter diterapkan. ${n} tindakan ditampilkan.`
              : 'Filter dihapus.'
          );
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          if (select) select.value = '';
          state.kind = '';
          state.page = 1;
          render();
          announce('Filter dihapus.');
        });
      }

      render();
    }
  });
})();
