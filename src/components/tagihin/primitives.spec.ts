import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  AlertApp,
  BadgeApp,
  ButtonApp,
  CardApp,
  EmptyState,
  ErrorState,
  Field,
  ForbiddenState,
  InlineNotice,
  InputApp,
  NotFoundState,
  PageHeaderApp,
  Skeleton,
  StatusBadge,
  TextareaApp,
  fieldDescribedBy,
  paginationHref,
} from './index';

const html = (node: ReactNode) => renderToStaticMarkup(node);

function classAttr(markup: string): string {
  return markup.match(/class="([^"]*)"/)?.[1] ?? '';
}

describe('ButtonApp', () => {
  it('renders a teal primary at 44 px with radius 12 and no border', () => {
    const markup = html(h(ButtonApp, { id: 'save' }, 'Simpan'));
    const cls = classAttr(markup);
    expect(cls).toContain('min-h-target');
    expect(cls).toContain('rounded-control');
    expect(cls).toContain('bg-primary');
    expect(cls).toContain('shadow-primary');
    expect(cls).not.toMatch(/\bborder\b/);
    expect(markup).toContain('type="button"');
    expect(markup).toContain('id="save"');
  });

  it('renders soft, ghost and danger variants without outline styling', () => {
    expect(classAttr(html(h(ButtonApp, { variant: 'soft' }, 'Batal')))).toContain('bg-surface-muted');
    expect(classAttr(html(h(ButtonApp, { variant: 'ghost' }, 'Kembali')))).toContain('bg-transparent');
    expect(classAttr(html(h(ButtonApp, { variant: 'danger' }, 'Keluar')))).toContain('bg-danger');
    for (const variant of ['primary', 'soft', 'ghost', 'danger'] as const) {
      expect(classAttr(html(h(ButtonApp, { variant }, 'A')))).not.toMatch(/\bborder\b/);
    }
  });

  it('exposes a 44x44 icon size', () => {
    const cls = classAttr(html(h(ButtonApp, { size: 'icon', 'aria-label': 'Tutup' }, 'x')));
    expect(cls).toContain('size-target');
    expect(cls).toContain('p-0');
  });

  it('marks loading with aria-busy, aria-disabled, disabled and an in-place spinner', () => {
    const markup = html(h(ButtonApp, { isLoading: true }, 'Memproses…'));
    expect(markup).toContain('aria-busy="true"');
    expect(markup).toContain('aria-disabled="true"');
    expect(markup).toContain('disabled');
    expect(markup).toContain('animate-spin');
    expect(markup).toContain('Memproses…');
  });

  it('supports full width and submit buttons', () => {
    const cls = classAttr(html(h(ButtonApp, { fullWidth: true, type: 'submit' }, 'Masuk')));
    expect(cls).toContain('w-full');
    expect(html(h(ButtonApp, { type: 'submit' }, 'Masuk'))).toContain('type="submit"');
  });
});

describe('form primitives', () => {
  it('InputApp uses the control boundary, 44 px target, radius 12 and the invalid ring token', () => {
    const cls = classAttr(html(h(InputApp, { id: 'email', type: 'email' })));
    expect(cls).toContain('min-h-target');
    expect(cls).toContain('rounded-control');
    expect(cls).toContain('border-control');
    expect(cls).toContain('aria-invalid:border-danger');
    expect(cls).toContain('aria-invalid:ring-invalid-ring');
    expect(cls).toContain('aria-readonly:bg-surface-muted');
  });

  it('TextareaApp keeps the 132 px minimum height', () => {
    const cls = classAttr(html(h(TextareaApp, { id: 'note' })));
    expect(cls).toContain('min-h-[8.25rem]');
    expect(cls).toContain('border-control');
    expect(cls).toContain('rounded-control');
  });

  it('Field wires label, optional hint, helper and error ids', () => {
    const withError = html(
      h(Field, { id: 'email', label: 'Email', optional: true, helper: 'Dipakai untuk masuk.', error: 'Email wajib diisi.', children: h(InputApp, { id: 'email' }) }),
    );
    expect(withError).toContain('<label');
    expect(withError).toContain('for="email"');
    expect(withError).toContain('(opsional)');
    expect(withError).toContain('id="email-error"');
    expect(withError).toContain('role="alert"');
    expect(withError).not.toContain('email-helper');

    const withHelper = html(h(Field, { id: 'email', label: 'Email', helper: 'Dipakai untuk masuk.', children: h(InputApp, { id: 'email' }) }));
    expect(withHelper).toContain('id="email-helper"');
    expect(fieldDescribedBy('email', { error: 'x', helper: 'y' })).toBe('email-error');
    expect(fieldDescribedBy('email', { helper: 'y' })).toBe('email-helper');
    expect(fieldDescribedBy('email', {})).toBeUndefined();
  });
});

describe('feedback and containers', () => {
  it('BadgeApp is a borderless soft pill with tone tokens', () => {
    const markup = html(h(BadgeApp, { tone: 'info' }, 'Menunggu'));
    const cls = classAttr(markup);
    expect(cls).toContain('rounded-pill');
    expect(cls).toContain('bg-info-soft');
    expect(cls).toContain('text-info');
    expect(cls).not.toMatch(/\bborder\b/);
  });

  it('StatusBadge renders the mapped label and tone, hiding unknown raw values', () => {
    const paid = html(h(StatusBadge, { value: 'PAID' }));
    expect(paid).toContain('Lunas');
    expect(paid).toContain('bg-success-soft');
    const unknown = html(h(StatusBadge, { value: 'WHATEVER' }));
    expect(unknown).toContain('Status tidak dikenal');
    expect(unknown).not.toContain('WHATEVER');
  });

  it('AlertApp is borderless soft with role by tone', () => {
    const danger = html(h(AlertApp, { tone: 'danger', title: 'Gagal', description: 'Coba lagi.' }));
    expect(danger).toContain('role="alert"');
    expect(danger).toContain('bg-danger-soft');
    expect(classAttr(danger)).toContain('rounded-[0.875rem]');
    expect(classAttr(danger)).not.toMatch(/\bborder\b/);
    expect(html(h(AlertApp, { tone: 'success', title: 'Tersimpan' }))).toContain('role="status"');
  });

  it('CardApp uses radius 18 and shadow-card', () => {
    const markup = html(h(CardApp, { title: 'Antrean tindakan' }, h('p', null, 'Isi')));
    const cls = classAttr(markup);
    expect(cls).toContain('rounded-card');
    expect(cls).toContain('shadow-card');
    expect(markup).toContain('text-h2');
  });

  it('PageHeaderApp renders one h1 with the 30/26 override', () => {
    const markup = html(h(PageHeaderApp, { title: 'Dashboard', description: 'Ringkasan' }));
    expect(markup.match(/<h1/g)).toHaveLength(1);
    expect(markup).toContain('tablet:text-h1');
    expect(markup).toContain('text-[1.625rem]');
    expect(markup).toContain('Ringkasan');
  });

  it('InlineNotice announces status and alerts', () => {
    expect(html(h(InlineNotice, { tone: 'neutral', children: 'Catatan' }))).toContain('role="status"');
    expect(html(h(InlineNotice, { tone: 'danger', children: 'Gagal' }))).toContain('role="alert"');
  });
});

describe('states', () => {
  it('EmptyState renders icon tile, title, description and CTA', () => {
    const markup = html(h(EmptyState, { title: 'Belum ada data' }, 'Mulai dari sini.'));
    expect(markup).toContain('Belum ada data');
    expect(markup).toContain('Mulai dari sini.');
    expect(classAttr(markup)).toContain('text-center');
    expect(markup).toContain('bg-accent-soft');
    expect(markup).toContain('size-10');
  });

  it('Skeleton is decorative and animates only when motion is safe', () => {
    const markup = html(h(Skeleton, { className: 'h-4 w-24' }));
    expect(markup).toContain('aria-hidden="true"');
    const cls = classAttr(markup);
    expect(cls).toContain('motion-safe:animate-[skeleton-pulse');
    expect(cls).toContain('opacity-70');
    expect(cls).toContain('rounded-control');
  });

  it('ErrorState is an alert with an optional retry action', () => {
    const markup = html(h(ErrorState, { action: h(ButtonApp, { variant: 'soft' }, 'Coba lagi') }, 'Koneksi terputus.'));
    expect(markup).toContain('role="alert"');
    expect(markup).toContain('Coba lagi');
    expect(markup).toContain('Koneksi terputus.');
  });

  it('Forbidden and NotFound states use one h1 heading and a card shell', () => {
    for (const markup of [
      html(h(ForbiddenState, null)),
      html(h(NotFoundState, null)),
    ]) {
      expect(markup.match(/<h1/g)).toHaveLength(1);
      expect(classAttr(markup)).toContain('rounded-card');
      expect(classAttr(markup)).toContain('shadow-panel');
    }
  });
});

describe('ListPagination helpers', () => {
  it('keeps filters, replaces page and encodes values', () => {
    expect(paginationHref('/invoices', { status: 'OPEN', search: 'a b', page: '3', empty: '' }, 2)).toBe(
      '/invoices?status=OPEN&search=a+b&page=2',
    );
  });
});
