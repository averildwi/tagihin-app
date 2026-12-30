'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ErrorText, secondaryButtonClass } from './ui';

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
    <div className="space-y-compact">
      <button
        type="button"
        onClick={logout}
        disabled={busy}
        aria-busy={busy}
        className={`${secondaryButtonClass} w-full`}
      >
        {busy ? 'Sedang keluar…' : 'Keluar dari perangkat ini'}
      </button>
      <p role="status" aria-live="polite" className="sr-only">
        {busy ? 'Sedang keluar dari perangkat ini.' : ''}
      </p>
      <ErrorText message={error} />
    </div>
  );
}
