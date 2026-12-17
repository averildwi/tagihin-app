import type { ReactNode } from 'react';
import Link from 'next/link';
import { LogoutButton } from '@/components/LogoutButton';
import { nestData } from '@/lib/server/nest';
import type { Profile, Workspace } from '@/lib/types';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard' },
  { href: '/clients', label: 'Clients' },
  { href: '/projects', label: 'Projects' },
  { href: '/invoices', label: 'Invoices' },
  { href: '/proposals', label: 'Proposals' },
  { href: '/payments', label: 'Payments' },
  { href: '/audit', label: 'Audit' },
];

export default async function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [profile, workspace] = await Promise.all([
    nestData<Profile>('/auth/me'),
    nestData<Workspace>('/workspaces/current'),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white p-4 lg:min-h-screen lg:w-60 lg:border-b-0 lg:border-r">
        <div className="mb-6">
          <Link href="/" className="text-xl font-bold text-slate-900">
            Tagihin
          </Link>
          <p className="mt-1 truncate text-xs text-slate-500">
            {workspace.displayName}
          </p>
        </div>
        <nav className="mb-6 flex flex-wrap gap-1 lg:flex-col">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-3 border-t border-slate-200 pt-4">
          <div className="text-xs text-slate-500">
            <p className="font-medium text-slate-700">Signed in</p>
            <p className="truncate">{profile.email}</p>
          </div>
          <LogoutButton />
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
