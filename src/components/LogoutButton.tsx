'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function logout() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
      });
      const body = (await response.json().catch(() => null)) as { message?: unknown } | null;
      if (!response.ok) {
        setError(
          typeof body?.message === 'string' && body.message.length > 0
            ? body.message
            : 'Gagal keluar dari perangkat ini. Coba lagi.',
        );
        return;
      }
      router.push('/login');
      router.refresh();
    } catch {
      setError('Gagal keluar dari perangkat ini. Coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={logout}
        disabled={busy}
        aria-busy={busy}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-control border border-border bg-surface px-4 py-2 text-sm font-semibold leading-5 text-ink hover:bg-surface-muted active:bg-surface-muted disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted"
      >
        {busy ? 'Keluar...' : 'Keluar dari perangkat ini'}
      </button>
      <p role="status" aria-live="polite" className="sr-only">
        {busy ? 'Sedang keluar dari perangkat ini.' : ''}
      </p>
      {error ? (
        <p
          role="alert"
          className="rounded-control border border-danger bg-surface px-3 py-2 text-sm leading-5 text-danger"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
