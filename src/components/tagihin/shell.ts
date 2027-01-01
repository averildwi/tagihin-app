export const SIDEBAR_COOKIE_NAME = 'sidebar_state';
export const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
export const SIDEBAR_KEYBOARD_SHORTCUT = 'b';
export const SIDEBAR_WIDTH = '16rem';
export const SIDEBAR_WIDTH_MOBILE = '18rem';
export const SIDEBAR_WIDTH_ICON = '3rem';

export function sidebarDefaultOpen(cookieValue: string | undefined): boolean {
  return cookieValue !== 'false';
}

export interface BreadcrumbItem {
  value: string;
  label: string;
  href?: string;
}

interface Section {
  value: string;
  label: string;
  href: string;
}

const SECTIONS = {
  clients: { value: 'clients', label: 'Klien', href: '/clients' },
  projects: { value: 'projects', label: 'Proyek', href: '/projects' },
  invoices: { value: 'invoices', label: 'Invoice', href: '/invoices' },
  proposals: { value: 'proposals', label: 'Proposal', href: '/proposals' },
  payments: { value: 'payments', label: 'Pembayaran', href: '/payments' },
  audit: { value: 'audit', label: 'Riwayat tindakan', href: '/audit' },
  security: { value: 'security', label: 'Keamanan akun', href: '/settings/security' },
} satisfies Record<string, Section>;

const WORKSPACE_ROOT: BreadcrumbItem = { value: 'workspace', label: 'Workspace', href: '/' };

function sectionTrail(section: Section, detail?: BreadcrumbItem): BreadcrumbItem[] {
  const root = { ...WORKSPACE_ROOT };
  if (!detail) return [root, { value: section.value, label: section.label }];
  return [root, { value: section.value, label: section.label, href: section.href }, detail];
}

function hasSegmentAfter(pathname: string, prefix: string): boolean {
  return pathname.startsWith(`${prefix}/`) && pathname.length > prefix.length + 1;
}

export function breadcrumbForPath(pathname: string): BreadcrumbItem[] {
  if (pathname === '/') return [{ ...WORKSPACE_ROOT }, { value: 'dashboard', label: 'Dashboard' }];
  if (pathname === '/clients' || pathname.startsWith('/clients/')) return sectionTrail(SECTIONS.clients);
  if (pathname === '/projects' || hasSegmentAfter(pathname, '/projects')) {
    return hasSegmentAfter(pathname, '/projects')
      ? sectionTrail(SECTIONS.projects, { value: 'project-detail', label: 'Detail proyek' })
      : sectionTrail(SECTIONS.projects);
  }
  if (pathname === '/invoices' || pathname.startsWith('/invoices/')) {
    return hasSegmentAfter(pathname, '/invoices/manage')
      ? sectionTrail(SECTIONS.invoices, { value: 'invoice-manage', label: 'Kelola invoice' })
      : sectionTrail(SECTIONS.invoices);
  }
  if (pathname === '/proposals' || hasSegmentAfter(pathname, '/proposals')) {
    return hasSegmentAfter(pathname, '/proposals')
      ? sectionTrail(SECTIONS.proposals, { value: 'proposal-review', label: 'Tinjau proposal' })
      : sectionTrail(SECTIONS.proposals);
  }
  if (pathname === '/payments' || pathname.startsWith('/payments/')) return sectionTrail(SECTIONS.payments);
  if (pathname === '/audit' || pathname.startsWith('/audit/')) return sectionTrail(SECTIONS.audit);
  if (pathname === '/settings/security' || pathname.startsWith('/settings/security/')) return sectionTrail(SECTIONS.security);
  return [WORKSPACE_ROOT, { value: 'workspace-page', label: 'Workspace' }];
}
