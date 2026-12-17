'use client';

import { useId, useRef, useState, useSyncExternalStore, useTransition } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogoutButton } from './LogoutButton';
import { secondaryButtonClass } from './ui';

const mobileQuery = '(width < 64rem)';

function subscribeToMobileLayout(onChange: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function isMobileLayout() {
  return window.matchMedia(mobileQuery).matches;
}

function serverLayout() {
  return false;
}

const destinations = [
  { label: 'Penagihan', links: [
    { href: '/', label: 'Dashboard' },
    { href: '/clients', label: 'Klien' },
    { href: '/projects', label: 'Proyek' },
    { href: '/invoices', label: 'Invoice' },
    { href: '/proposals', label: 'Proposal' },
    { href: '/payments', label: 'Pembayaran' },
  ] },
  { label: 'Pengelolaan workspace', links: [
    { href: '/audit', label: 'Riwayat tindakan' },
    { href: '/settings/security', label: 'Keamanan akun' },
  ] },
];

export function WorkspaceNavigation({ displayName, email }: { displayName: string; email: string }) {
  const pathname = usePathname();
  const panelId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const [openAt, setOpenAt] = useState<string | null>(null);
  const expanded = openAt === pathname;
  const mobile = useSyncExternalStore(subscribeToMobileLayout, isMobileLayout, serverLayout);

  function closeMenu() {
    if (toggle.current?.getClientRects().length) toggle.current.focus();
    setOpenAt(null);
  }

  return (
    <div
      className="flex min-w-0 flex-col border-b border-border/20 bg-surface-muted px-gutter py-row laptop:sticky laptop:top-0 laptop:h-svh laptop:overflow-y-auto laptop:border-e laptop:border-b-0 laptop:py-gutter"
      onKeyDown={(event) => {
        if (mobile && expanded && event.key === 'Escape') {
          event.preventDefault();
          closeMenu();
        }
      }}
    >
      <header className="flex items-center justify-between gap-row laptop:border-b laptop:border-border/20 laptop:px-compact laptop:pt-unit laptop:pb-gutter">
        <div className="flex min-w-0 items-center gap-row">
          <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-control bg-primary text-caption font-bold text-primary-fg laptop:size-8">
            T
          </span>
          <div className="min-w-0 wrap-anywhere">
            <p className="text-small font-control text-ink">Tagihin</p>
            <p className="text-caption text-ink-muted">{displayName}</p>
          </div>
        </div>
        <button
          ref={toggle}
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          className={`${secondaryButtonClass} shrink-0 laptop:hidden`}
          onClick={() => expanded ? closeMenu() : setOpenAt(pathname)}
        >
          Menu
        </button>
      </header>

      <div id={panelId} data-open={expanded} inert={mobile && !expanded} className="workspace-menu mt-gutter flex min-w-0 flex-1 flex-col gap-section">
        <nav aria-label="Navigasi workspace" className="space-y-compact">
          {destinations.map(({ label, links }) => (
            <ul key={label} aria-label={label} className="grid gap-unit not-first:border-t not-first:border-border/20 not-first:pt-compact tablet:grid-cols-2 laptop:grid-cols-1 laptop:gap-0">
              {links.map(({ href, label }) => {
                const current = pathname === href;
                const active = current || (href !== '/' && pathname.startsWith(`${href}/`));
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      prefetch={false}
                      aria-current={active ? (current ? 'page' : 'location') : undefined}
                      className="group control-press flex min-h-target min-w-0 items-center gap-compact rounded-control border border-transparent px-row py-compact text-small text-ink-muted underline-offset-4 hover:bg-canvas hover:underline focus-visible:underline active:underline active:decoration-2 aria-[current]:border-border/20 aria-[current]:bg-surface aria-[current]:font-control aria-[current]:text-ink aria-[current]:hover:bg-surface"
                      onNavigate={closeMenu}
                    >
                      <span aria-hidden="true" className="h-icon w-unit shrink-0 rounded-indicator group-aria-[current]:bg-accent group-aria-[current]:outline group-aria-[current]:outline-offset-[-1px] group-aria-[current]:outline-accent" />
                      <span className="min-w-0 wrap-anywhere">{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ))}
        </nav>
        <footer className="mt-auto space-y-compact border-t border-border/20 pt-gutter">
          <p className="wrap-anywhere text-small text-ink-muted laptop:px-compact laptop:text-caption">{email}</p>
          <LogoutButton />
        </footer>
      </div>
    </div>
  );
}

export function RetryWorkspaceRead() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <>
      <button
        type="button"
        aria-busy={pending}
        disabled={pending}
        className={secondaryButtonClass}
        onClick={() => startTransition(() => router.refresh())}
      >
        Coba lagi
      </button>
      <span role="status" className="sr-only">{pending ? 'Sedang memuat workspace.' : ''}</span>
    </>
  );
}
