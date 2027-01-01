'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { AUTH_COPY } from '@/lib/api/auth';
import { ButtonApp } from './tagihin/button-app';
import { InlineNotice } from './tagihin/inline-notice';
import { Tooltip, TooltipContent, TooltipTrigger } from './tagihin/tooltip';
import { cn } from './tagihin/cn';

export function LogoutButton({
  variant = 'ghost',
  className,
  iconOnly = false,
  tooltip,
}: {
  variant?: 'ghost' | 'soft';
  className?: string;
  /** 44x44 icon-only trigger used on the collapsed sidebar rail. */
  iconOnly?: boolean;
  tooltip?: string;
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

  const button = (
    <ButtonApp
      type="button"
      variant={variant}
      size={iconOnly ? 'icon' : 'default'}
      onClick={() => void logout()}
      disabled={busy}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
      aria-label={iconOnly ? (busy ? 'Sedang keluar dari perangkat ini.' : 'Keluar dari perangkat ini') : undefined}
      isLoading={busy}
      leftIcon={
        <LogOut
          className={iconOnly ? 'size-[18px] shrink-0' : 'size-4 shrink-0'}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      }
      className={iconOnly ? undefined : 'justify-start'}
    >
      {iconOnly ? null : busy ? 'Sedang keluar.' : 'Keluar dari perangkat ini'}
    </ButtonApp>
  );

  return (
    <div className={cn('min-w-0', iconOnly && 'relative inline-flex', className)}>
      {iconOnly && tooltip ? (
        <Tooltip>
          <TooltipTrigger asChild>{button}</TooltipTrigger>
          <TooltipContent side="right">{tooltip}</TooltipContent>
        </Tooltip>
      ) : (
        button
      )}
      <p role="status" aria-live="polite" className="sr-only">
        {busy ? 'Sedang keluar dari perangkat ini.' : ''}
      </p>
      {error ? (
        <InlineNotice
          tone="danger"
          className={
            iconOnly
              ? 'absolute bottom-full left-0 z-40 mb-2 w-60 rounded-control bg-surface p-2 shadow-card'
              : 'mt-1.5'
          }
        >
          {error}
        </InlineNotice>
      ) : null}
    </div>
  );
}
