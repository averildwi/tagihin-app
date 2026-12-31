'use client';

import { useId, useRef, useState, useSyncExternalStore, useTransition, type ReactNode } from 'react';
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

const navIcons: Record<string, ReactNode> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </>
  ),
  clients: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  projects: (
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
  ),
  invoices: (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </>
  ),
  proposals: (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="m9 15 2 2 4-4" />
    </>
  ),
  payments: (
    <>
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <path d="M2 10h20" />
    </>
  ),
  audit: (
    <>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </>
  ),
  security: (
    <>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
};

function NavIcon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-icon shrink-0"
    >
      {navIcons[name]}
    </svg>
  );
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'T';
}

const destinations = [
  { label: 'Penagihan', links: [
    { href: '/', label: 'Dashboard', icon: 'dashboard' },
    { href: '/clients', label: 'Klien', icon: 'clients' },
    { href: '/projects', label: 'Proyek', icon: 'projects' },
    { href: '/invoices', label: 'Invoice', icon: 'invoices' },
    { href: '/proposals', label: 'Proposal', icon: 'proposals' },
    { href: '/payments', label: 'Pembayaran', icon: 'payments' },
  ] },
  { label: 'Pengelolaan workspace', links: [
    { href: '/audit', label: 'Riwayat tindakan', icon: 'audit' },
    { href: '/settings/security', label: 'Keamanan akun', icon: 'security' },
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
      className="flex min-w-0 flex-col border-b border-divider bg-surface px-gutter py-row laptop:sticky laptop:top-0 laptop:h-svh laptop:overflow-y-auto laptop:border-e laptop:border-b-0 laptop:px-row laptop:py-gutter"
      onKeyDown={(event) => {
        if (mobile && expanded && event.key === 'Escape') {
          event.preventDefault();
          closeMenu();
        }
      }}
    >
      <header className="flex items-center justify-between gap-row laptop:border-b laptop:border-divider laptop:px-compact laptop:pb-gutter">
        <Link
          href="/"
          prefetch={false}
          onNavigate={closeMenu}
          className="flex min-w-0 items-center gap-row rounded-control focus-visible:underline"
        >
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-control bg-primary text-small font-bold text-primary-fg laptop:size-9">
            T
          </span>
          <div className="min-w-0 wrap-anywhere">
            <p className="text-body font-control text-ink">Tagihin</p>
            <p className="text-caption text-ink-muted">{displayName}</p>
          </div>
        </Link>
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
        <nav aria-label="Navigasi workspace" className="space-y-gutter">
          {destinations.map(({ label, links }) => (
            <div key={label} className="space-y-compact">
              <p aria-hidden="true" className="px-row text-caption font-control text-ink-muted">{label}</p>
              <ul aria-label={label} className="grid gap-unit tablet:grid-cols-2 laptop:grid-cols-1">
                {links.map(({ href, label: linkLabel, icon }) => {
                  const current = pathname === href;
                  const active = current || (href !== '/' && pathname.startsWith(`${href}/`));
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        prefetch={false}
                        aria-current={active ? (current ? 'page' : 'location') : undefined}
                        className="group control-press flex min-h-target min-w-0 items-center gap-compact rounded-control px-row py-compact text-small text-ink-muted underline-offset-4 hover:bg-surface-muted hover:text-ink hover:underline focus-visible:underline active:bg-surface-muted active:underline active:decoration-2 aria-[current]:bg-surface-muted aria-[current]:font-control aria-[current]:text-ink"
                        onNavigate={closeMenu}
                      >
                        <span aria-hidden="true" className="h-icon w-unit shrink-0 rounded-indicator bg-transparent group-aria-[current]:bg-primary" />
                        <NavIcon name={icon} />
                        <span className="min-w-0 wrap-anywhere">{linkLabel}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <footer className="mt-auto space-y-row border-t border-divider pt-gutter">
          <div className="flex min-w-0 items-center gap-row laptop:px-compact">
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-pill bg-surface-muted text-caption font-control text-ink-muted">
              {initials(displayName)}
            </span>
            <p className="min-w-0 wrap-anywhere text-caption text-ink-muted">{email}</p>
          </div>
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
