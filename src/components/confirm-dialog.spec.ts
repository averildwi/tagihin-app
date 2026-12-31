import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ConfirmDialog } from './confirm-dialog';

describe('ConfirmDialog', () => {
  it('renders a shared trigger button for idle and destructive confirms', () => {
    const idle = renderToStaticMarkup(
      createElement(ConfirmDialog, {
        title: 'Setujui versi 1?',
        description: 'Tindakan ini akan dijalankan.',
        triggerLabel: 'Setujui',
        confirmLabel: 'Setujui',
        onConfirm: () => undefined,
      }),
    );
    expect(idle).toContain('Setujui');
    expect(idle).toContain('type="button"');

    const destructive = renderToStaticMarkup(
      createElement(ConfirmDialog, {
        title: 'Keluar dari semua perangkat?',
        description: 'Semua sesi, termasuk perangkat ini, akan berakhir. Kamu perlu masuk lagi.',
        triggerLabel: 'Keluar dari semua perangkat',
        confirmLabel: 'Keluar dari semua perangkat',
        destructive: true,
        onConfirm: () => undefined,
      }),
    );
    expect(destructive).toContain('Keluar dari semua perangkat');
    expect(destructive).toContain('bg-danger');
  });
});
