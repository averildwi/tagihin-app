'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
  const wrapRef = useRef<HTMLDivElement>(null);
  const [portalPos, setPortalPos] = useState<{ left: number; bottom: number } | null>(null);

  // The rail is 48 px wide and the sidebar clips overflow while it tweens, so the
  // icon-only error notice is portaled to the body and anchored beside the button.
  const computePortalPos = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const width = 240;
    const margin = 8;
    return {
      left: Math.max(margin, Math.min(rect.right + 8, window.innerWidth - width - margin)),
      bottom: Math.max(margin, window.innerHeight - rect.bottom),
    };
  }, []);

  useEffect(() => {
    if (!iconOnly || !error) return;
    const onResize = () => setPortalPos(computePortalPos());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [iconOnly, error, computePortalPos]);

  async function logout() {
    if (busy) return;
    setBusy(true);
    setError(null);
    setPortalPos(null);
    const fail = (message: string) => {
      if (iconOnly) setPortalPos(computePortalPos());
      setError(message);
    };
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
      });
      const body = (await response.json().catch(() => null)) as { message?: unknown } | null;
      if (!response.ok) {
        fail(
          typeof body?.message === 'string' && body.message.length > 0
            ? body.message
            : AUTH_COPY.localLogoutFailed,
        );
        return;
      }
      router.push('/login');
      router.refresh();
    } catch {
      fail(AUTH_COPY.localLogoutFailed);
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
    <div ref={iconOnly ? wrapRef : undefined} className={cn('min-w-0', iconOnly && 'relative inline-flex', className)}>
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
      {error && !iconOnly ? (
        <InlineNotice tone="danger" className="mt-1.5">
          {error}
        </InlineNotice>
      ) : null}
      {error && iconOnly && portalPos && typeof document !== 'undefined'
        ? createPortal(
            <InlineNotice
              tone="danger"
              data-slot="logout-notice"
              style={{ left: portalPos.left, bottom: portalPos.bottom }}
              className="fixed z-40 w-60 rounded-control bg-surface p-2 shadow-card"
            >
              {error}
            </InlineNotice>,
            document.body,
          )
        : null}
    </div>
  );
}
