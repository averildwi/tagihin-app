'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { buttonClass, ErrorText } from '@/components/ui';
import { errorMessage } from '@/lib/format';

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function logout() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
      if (!response.ok) throw new Error('Gagal logout');
      router.push('/login');
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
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
        className={`${buttonClass} w-full`}
      >
        {busy ? 'Keluar...' : 'Logout'}
      </button>
      <ErrorText message={error} />
    </div>
  );
}
