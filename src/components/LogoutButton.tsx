'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { AUTH_COPY } from '@/lib/api/auth';
import { ButtonApp } from './tagihin/button-app';
import { InlineNotice } from './tagihin/inline-notice';
import { cn } from './tagihin/cn';

export function LogoutButton({
  variant = 'ghost',
  className,
}: {
  variant?: 'ghost' | 'soft';
  className?: string;
}) {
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
            : AUTH_COPY.localLogoutFailed,
        );
        return;
      }
      router.push('/login');
      router.refresh();
    } catch {
      setError(AUTH_COPY.localLogoutFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={cn('min-w-0', className)}>
      <ButtonApp
        type="button"
        variant={variant}
        onClick={() => void logout()}
        disabled={busy}
        aria-busy={busy || undefined}
        isLoading={busy}
        leftIcon={<LogOut className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />}
        className="justify-start"
      >
        {busy ? 'Sedang keluar.' : 'Keluar dari perangkat ini'}
      </ButtonApp>
      <p role="status" aria-live="polite" className="sr-only">
        {busy ? 'Sedang keluar dari perangkat ini.' : ''}
      </p>
      {error ? (
        <InlineNotice tone="danger" className="mt-1.5">
          {error}
        </InlineNotice>
      ) : null}
    </div>
  );
}
