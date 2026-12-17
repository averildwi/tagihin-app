'use client';

import { useTransition } from 'react';
import { RetryState } from '@/components/data-state';
import { secondaryButtonClass } from '@/components/ui';

export default function WorkspaceError({
  retry,
}: {
  retry: () => void;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <section className="max-w-reading space-y-gutter py-section" aria-labelledby="workspace-error-title">
      <h1 id="workspace-error-title" className="text-h1">Halaman belum bisa dimuat</h1>
      <RetryState title="" action={
        <>
          <button type="button" onClick={() => startTransition(retry)} disabled={pending} aria-busy={pending} className={secondaryButtonClass}>
            Coba lagi
          </button>
          <span role="status" className="sr-only">{pending ? 'Sedang memuat halaman.' : ''}</span>
        </>
      }>
        Muat ulang data untuk membuka halaman ini.
      </RetryState>
    </section>
  );
}
