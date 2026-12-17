'use client';

import { useId, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogoutButton } from './LogoutButton';
import { secondaryButtonClass } from './ui';

const destinations = [
  { href: '/', label: 'Dashboard' },
  { href: '/clients', label: 'Klien' },
  { href: '/projects', label: 'Proyek' },
  { href: '/invoices', label: 'Invoice' },
  { href: '/proposals', label: 'Proposal' },
  { href: '/payments', label: 'Pembayaran' },
  { href: '/audit', label: 'Riwayat tindakan' },
  { href: '/settings/security', label: 'Keamanan akun' },
];

export function WorkspaceNavigation({ displayName, email }: { displayName: string; email: string }) {
  const pathname = usePathname();
  const panelId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const [openAt, setOpenAt] = useState<string | null>(null);
  const expanded = openAt === pathname;

  return (
    <header
      className="flex min-w-0 flex-col border-b border-border bg-surface p-gutter laptop:border-r laptop:border-b-0 laptop:p-section"
      onKeyDown={(event) => {
        if (expanded && event.key === 'Escape' && toggle.current?.offsetWidth) {
          event.preventDefault();
          setOpenAt(null);
          toggle.current.focus();
        }
      }}
    >
      <div className="flex items-center justify-between gap-row laptop:items-start">
        <div className="min-w-0 wrap-anywhere">
          <p className="text-h2 text-ink">Tagihin</p>
          <p className="mt-unit text-small text-ink-muted">{displayName}</p>
        </div>
        <button
          ref={toggle}
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          className={`${secondaryButtonClass} shrink-0 laptop:hidden`}
          onClick={() => setOpenAt(expanded ? null : pathname)}
        >
          Menu
        </button>
      </div>

      <div id={panelId} className={`${expanded ? 'flex' : 'hidden'} mt-gutter flex-1 flex-col gap-section laptop:mt-block laptop:flex`}>
        <nav aria-label="Navigasi workspace">
          <ul className="grid gap-unit tablet:grid-cols-2 laptop:grid-cols-1">
            {destinations.map(({ href, label }) => {
              const current = pathname === href;
              const active = current || (href !== '/' && pathname.startsWith(`${href}/`));
              return (
                <li key={href}>
                  <Link
                    href={href}
                    prefetch={false}
                    aria-current={active ? (current ? 'page' : 'location') : undefined}
                    className={`flex min-h-target items-center gap-row rounded-control px-row py-compact text-small hover:bg-surface-muted hover:underline active:decoration-2 ${active ? 'bg-surface-muted font-control' : ''}`}
                    onNavigate={() => {
                      setOpenAt(null);
                      if (toggle.current?.offsetWidth) document.getElementById('workspace-content')?.focus();
                    }}
                  >
                    <span aria-hidden="true" className={`h-icon w-unit shrink-0 rounded-indicator ${active ? 'bg-accent' : ''}`} />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-auto space-y-row border-t border-border pt-row">
          <p className="wrap-anywhere text-small text-ink-muted">{email}</p>
          <LogoutButton />
        </div>
      </div>
    </header>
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
