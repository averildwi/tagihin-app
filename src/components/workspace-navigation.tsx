'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Clock,
  CreditCard,
  FileText,
  Folder,
  LayoutGrid,
  Menu,
  ShieldCheck,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { LogoutButton } from './LogoutButton';
import { AvatarApp } from './tagihin/avatar-app';
import { ButtonApp } from './tagihin/button-app';
import { cn } from './tagihin/cn';

const destinations: Array<{ href: string; label: string; icon: LucideIcon }> = [
  { href: '/', label: 'Dashboard', icon: LayoutGrid },
  { href: '/clients', label: 'Klien', icon: Users },
  { href: '/projects', label: 'Proyek', icon: Folder },
  { href: '/invoices', label: 'Invoice', icon: FileText },
  { href: '/proposals', label: 'Proposal', icon: Sparkles },
  { href: '/payments', label: 'Pembayaran', icon: CreditCard },
  { href: '/audit', label: 'Riwayat tindakan', icon: Clock },
  { href: '/settings/security', label: 'Keamanan akun', icon: ShieldCheck },
];

function sectionLabel(pathname: string): string {
  if (pathname === '/') return 'Dashboard';
  if (pathname.startsWith('/clients')) return 'Klien';
  if (pathname.startsWith('/projects')) return 'Proyek';
  if (pathname.startsWith('/invoices')) return 'Invoice';
  if (pathname.startsWith('/proposals')) return 'Proposal';
  if (pathname.startsWith('/payments')) return 'Pembayaran';
  if (pathname.startsWith('/audit')) return 'Riwayat tindakan';
  if (pathname.startsWith('/settings/security')) return 'Keamanan akun';
  return 'Workspace';
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        className={cn(
          'grid shrink-0 place-items-center rounded-mark bg-primary font-[650] tracking-[-0.02em]',
          compact ? 'size-[26px] rounded-[8px] text-caption' : 'size-[30px] text-[15px]',
          'text-primary-fg',
        )}
      >
        T
      </span>
      <span className={cn('font-[640] tracking-[-0.02em] text-ink', compact ? 'text-base' : 'text-lg')}>
        Tagihin
      </span>
    </span>
  );
}

export function WorkspaceChrome({
  displayName,
  email,
  children,
}: {
  displayName: string;
  email: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const sidebarId = useId();
  const menuButton = useRef<HTMLButtonElement>(null);
  const aside = useRef<HTMLElement>(null);
  const section = sectionLabel(pathname);

  const setOpen = (next: boolean) => setOpenAt(next ? pathname : null);
  const focusMenuSoon = () => {
    requestAnimationFrame(() => requestAnimationFrame(() => menuButton.current?.focus()));
  };

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusable = () => {
      if (!aside.current) return [] as HTMLElement[];
      return Array.from(
        aside.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);
    };
    const focusFrame = requestAnimationFrame(() => {
      requestAnimationFrame(() => focusable()[0]?.focus());
    });

    function onKeydown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpenAt(null);
        focusMenuSoon();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!aside.current?.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeydown);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', onKeydown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  function closeMenu() {
    setOpenAt(null);
    focusMenuSoon();
  }

  return (
    <div className="min-h-svh bg-canvas min-[1024px]:grid min-[1024px]:grid-cols-[256px_minmax(0,1fr)]">
      <a
        href="#workspace-content"
        className="sr-only z-[70] min-h-target items-center rounded-control bg-surface px-4 text-small font-semibold text-primary shadow-card focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:inline-flex"
      >
        Lewati ke konten
      </a>

      <aside
        ref={aside}
        id={sidebarId}
        aria-label="Sidebar workspace"
        className={cn(
          'flex flex-col overflow-y-auto bg-surface px-4 pt-[22px] pb-4',
          'max-[1023.98px]:fixed max-[1023.98px]:inset-y-0 max-[1023.98px]:left-0 max-[1023.98px]:z-[60] max-[1023.98px]:h-svh max-[1023.98px]:w-[min(308px,86vw)] max-[1023.98px]:shadow-overlay max-[1023.98px]:transition-[translate,visibility] max-[1023.98px]:ease-[cubic-bezier(0.2,0.8,0.2,1)]',
          'min-[1024px]:sticky min-[1024px]:top-0 min-[1024px]:h-svh min-[1024px]:border-r min-[1024px]:border-divider',
          open
            ? 'max-[1023.98px]:visible max-[1023.98px]:translate-x-0 max-[1023.98px]:duration-[220ms]'
            : 'max-[1023.98px]:invisible max-[1023.98px]:-translate-x-[104%] max-[1023.98px]:duration-[180ms]',
        )}
      >
        <Link
          href="/"
          prefetch={false}
          onNavigate={() => setOpenAt(null)}
          className="flex min-h-target items-center gap-2.5 rounded-[10px] px-2 pb-4 focus-visible:bg-surface-muted"
        >
          <Brand />
        </Link>

        <nav aria-label="Navigasi workspace" className="flex flex-col gap-[3px]">
          {destinations.map(({ href, label, icon: Icon }) => {
            const current = pathname === href;
            const active = current || (href !== '/' && pathname.startsWith(`${href}/`));
            return (
              <Link
                key={href}
                href={href}
                prefetch={false}
                aria-current={active ? (current ? 'page' : 'location') : undefined}
                onNavigate={() => setOpenAt(null)}
                className={cn(
                  'group flex min-h-target min-w-0 items-center gap-[11px] rounded-[11px] px-3 text-[0.875rem] leading-none font-medium text-ink-muted transition-colors duration-140 hover:bg-surface-muted hover:text-ink focus-visible:bg-surface-muted',
                  active &&
                    'bg-accent-soft font-semibold text-accent-ink hover:bg-accent-soft hover:text-accent-ink',
                )}
              >
                <Icon
                  className={cn(
                    'size-[18px] shrink-0 transition-colors duration-140',
                    active ? 'text-primary' : 'text-control group-hover:text-ink',
                  )}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span className="min-w-0 wrap-anywhere">{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-2 border-t border-divider px-1.5 pt-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <AvatarApp
              name={displayName}
              size="md"
              className="size-9 bg-surface-muted-2 text-caption text-ink-secondary"
            />
            <div className="min-w-0">
              <b className="block truncate text-[0.84375rem] leading-[1.3] font-semibold text-ink">
                {displayName}
              </b>
              <span className="block truncate text-caption leading-4 text-ink-muted">{email}</span>
            </div>
          </div>
          <LogoutButton
            variant="ghost"
            className="-ml-1.5 self-start text-ink-muted hover:text-ink"
          />
        </div>
      </aside>

      {open ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Tutup menu"
          onClick={closeMenu}
          className="fixed inset-0 z-50 min-[1024px]:hidden"
        >
          <span aria-hidden="true" className="absolute inset-0 bg-scrim" />
        </button>
      ) : null}

      <div className="min-w-0" inert={open || undefined}>
        <header className="flex min-h-16 items-center justify-between gap-4 px-9 max-[1023.98px]:min-h-[60px] max-[1023.98px]:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              ref={menuButton}
              type="button"
              aria-expanded={open}
              aria-controls={sidebarId}
              onClick={() => setOpen(true)}
              className="-ml-2 inline-flex min-h-target items-center gap-2 rounded-[10px] px-2 text-[0.875rem] leading-none font-[550] text-ink hover:bg-surface-muted focus-visible:bg-surface-muted min-[1024px]:hidden"
            >
              <Menu className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
              Menu
            </button>
            <span className="inline-flex min-w-0 min-[1024px]:hidden">
              <Brand compact />
            </span>
            <p className="hidden min-w-0 items-center gap-2 text-[0.84375rem] leading-none text-ink-muted min-[1024px]:flex">
              <span className="max-w-[36ch] truncate">{displayName}</span>
              <span aria-hidden="true">/</span>
              <b className="font-semibold text-ink">{section}</b>
            </p>
          </div>
          <div className="hidden items-center gap-2.5 min-[1024px]:flex">
            <span className="inline-flex min-h-[34px] items-center rounded-pill bg-surface px-3 text-[0.8125rem] leading-none font-medium whitespace-nowrap text-ink-secondary ring-1 ring-divider">
              {displayName}
            </span>
            <AvatarApp name={displayName} size="sm" className="size-8" />
          </div>
        </header>

        <main
          id="workspace-content"
          tabIndex={-1}
          className="mx-auto w-full min-w-0 max-w-[72.5rem] px-9 pt-3 pb-[104px] max-[739.98px]:px-4 max-[739.98px]:pt-2 max-[739.98px]:pb-24"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

export function RetryWorkspaceRead({ label = 'Coba lagi' }: { label?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <>
      <ButtonApp
        type="button"
        variant="soft"
        disabled={pending}
        isLoading={pending}
        onClick={() => startTransition(() => router.refresh())}
      >
        {pending ? 'Memuat ulang.' : label}
      </ButtonApp>
      <span role="status" className="sr-only">
        {pending ? 'Sedang memuat ulang.' : ''}
      </span>
    </>
  );
}
