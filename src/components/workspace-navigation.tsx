'use client';

import { useTransition, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Clock,
  CreditCard,
  FileText,
  Folder,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { LogoutButton } from './LogoutButton';
import { AppShellApp } from './tagihin/app-shell-app';
import { AvatarApp } from './tagihin/avatar-app';
import { Brand, BrandMark } from './tagihin/brand';
import { BreadcrumbApp } from './tagihin/breadcrumb-app';
import { ButtonApp } from './tagihin/button-app';
import { HeaderApp } from './tagihin/header-app';
import { useSidebar } from './tagihin/sidebar';
import { SidebarApp, type SidebarAppMenuGroup } from './tagihin/sidebar-app';
import { breadcrumbForPath } from './tagihin/shell';

const destinations: Array<{ href: string; label: string; icon: LucideIcon; id: string }> = [
  { href: '/', label: 'Dashboard', icon: LayoutGrid, id: 'nav-dashboard' },
  { href: '/clients', label: 'Klien', icon: Users, id: 'nav-clients' },
  { href: '/projects', label: 'Proyek', icon: Folder, id: 'nav-projects' },
  { href: '/invoices', label: 'Invoice', icon: FileText, id: 'nav-invoices' },
  { href: '/proposals', label: 'Proposal', icon: Sparkles, id: 'nav-proposals' },
  { href: '/payments', label: 'Pembayaran', icon: CreditCard, id: 'nav-payments' },
  { href: '/audit', label: 'Riwayat tindakan', icon: Clock, id: 'nav-audit' },
  { href: '/settings/security', label: 'Keamanan akun', icon: ShieldCheck, id: 'nav-security' },
];

function SidebarBrandLink({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <Link
        href="/"
        prefetch={false}
        aria-label="Tagihin"
        className="flex size-11 items-center justify-center rounded-[10px] focus-visible:bg-surface-muted"
      >
        <BrandMark className="size-[30px]" />
      </Link>
    );
  }
  return (
    <Link
      href="/"
      prefetch={false}
      className="flex min-h-target items-center gap-2.5 rounded-[10px] px-2 focus-visible:bg-surface-muted"
    >
      <Brand size="md" />
    </Link>
  );
}

function SidebarProfile({ displayName, email }: { displayName: string; email: string }) {
  const { state, isMobile } = useSidebar();
  const rail = !isMobile && state === 'collapsed';

  if (rail) {
    return (
      <div className="flex w-full flex-col items-center gap-1.5">
        <AvatarApp
          name={displayName}
          size="md"
          className="size-9 bg-surface-muted-2 text-caption text-ink-secondary"
        />
        <LogoutButton iconOnly variant="ghost" tooltip="Keluar dari perangkat ini" />
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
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
      <LogoutButton variant="ghost" className="-ml-1.5 self-start text-ink-muted hover:text-ink" />
    </div>
  );
}

export function WorkspaceChrome({
  displayName,
  email,
  defaultSidebarOpen = true,
  children,
}: {
  displayName: string;
  email: string;
  defaultSidebarOpen?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const groups: SidebarAppMenuGroup[] = [
    {
      id: 'workspace',
      items: destinations.map(({ href, label, icon, id }) => {
        const current = pathname === href;
        const active = current || (href !== '/' && pathname.startsWith(`${href}/`));
        return {
          id,
          label,
          icon,
          href,
          isActive: active,
          ariaCurrent: active ? (current ? 'page' : 'location') : undefined,
        };
      }),
    },
  ];
  const breadcrumb = breadcrumbForPath(pathname);

  return (
    <AppShellApp
      id="workspace-content"
      defaultOpen={defaultSidebarOpen}
      skipLinkLabel="Lewati ke konten"
      contentClassName="max-w-[72.5rem] px-9 pt-3 pb-[104px] max-[739.98px]:px-4 max-[739.98px]:pt-2 max-[739.98px]:pb-24"
      header={
        <HeaderApp
          id="workspace-header"
          title={<BreadcrumbApp id="workspace-breadcrumb" items={breadcrumb} />}
          actions={
            <>
              <span className="hidden min-h-[34px] items-center rounded-pill bg-surface px-3 text-[0.8125rem] leading-none font-medium whitespace-nowrap text-ink-secondary ring-1 ring-divider laptop:inline-flex">
                {displayName}
              </span>
              <AvatarApp name={displayName} size="sm" className="size-8" />
            </>
          }
        />
      }
      sidebar={
        <SidebarApp
          id="workspace-sidebar"
          brand={<SidebarBrandLink />}
          brandCollapsed={<SidebarBrandLink compact />}
          menuGroups={groups}
          footer={<SidebarProfile displayName={displayName} email={email} />}
        />
      }
    >
      <div key={pathname} className="page-enter">
        {children}
      </div>
    </AppShellApp>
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
