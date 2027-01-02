import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AppShellApp } from './app-shell-app';
import { BreadcrumbApp } from './breadcrumb-app';
import { HeaderApp } from './header-app';
import { SidebarApp } from './sidebar-app';
import { breadcrumbForPath, sidebarDefaultOpen } from './shell';

describe('workspace shell helpers', () => {
  it('keeps the sidebar expanded unless the sidebar_state cookie says false', () => {
    expect(sidebarDefaultOpen(undefined)).toBe(true);
    expect(sidebarDefaultOpen('true')).toBe(true);
    expect(sidebarDefaultOpen('false')).toBe(false);
    expect(sidebarDefaultOpen('anything-else')).toBe(true);
  });

  it('maps list routes to Workspace > section and detail routes to three levels', () => {
    expect(breadcrumbForPath('/')).toEqual([
      { value: 'workspace', label: 'Workspace', href: '/' },
      { value: 'dashboard', label: 'Dashboard' },
    ]);
    expect(breadcrumbForPath('/clients')).toEqual([
      { value: 'workspace', label: 'Workspace', href: '/' },
      { value: 'clients', label: 'Klien' },
    ]);
    expect(breadcrumbForPath('/projects')).toEqual([
      { value: 'workspace', label: 'Workspace', href: '/' },
      { value: 'projects', label: 'Proyek' },
    ]);
    expect(breadcrumbForPath('/projects/abc')).toEqual([
      { value: 'workspace', label: 'Workspace', href: '/' },
      { value: 'projects', label: 'Proyek', href: '/projects' },
      { value: 'project-detail', label: 'Detail proyek' },
    ]);
    expect(breadcrumbForPath('/invoices')).toEqual([
      { value: 'workspace', label: 'Workspace', href: '/' },
      { value: 'invoices', label: 'Invoice' },
    ]);
    expect(breadcrumbForPath('/invoices/manage/1111')).toEqual([
      { value: 'workspace', label: 'Workspace', href: '/' },
      { value: 'invoices', label: 'Invoice', href: '/invoices' },
      { value: 'invoice-manage', label: 'Kelola invoice' },
    ]);
    expect(breadcrumbForPath('/proposals')).toEqual([
      { value: 'workspace', label: 'Workspace', href: '/' },
      { value: 'proposals', label: 'Proposal' },
    ]);
    expect(breadcrumbForPath('/proposals/aaaa')).toEqual([
      { value: 'workspace', label: 'Workspace', href: '/' },
      { value: 'proposals', label: 'Proposal', href: '/proposals' },
      { value: 'proposal-review', label: 'Tinjau proposal' },
    ]);
    expect(breadcrumbForPath('/payments').at(-1)?.label).toBe('Pembayaran');
    expect(breadcrumbForPath('/audit').at(-1)?.label).toBe('Riwayat tindakan');
    expect(breadcrumbForPath('/settings/security').at(-1)?.label).toBe('Keamanan akun');
    expect(breadcrumbForPath('/something-else').at(-1)?.label).toBe('Workspace');
  });
});

describe('BreadcrumbApp', () => {
  it('renders ancestor links and marks the last item as the current page', () => {
    const markup = renderToStaticMarkup(
      h(BreadcrumbApp, {
        id: 'crumb',
        items: [
          { value: 'workspace', label: 'Workspace', href: '/' },
          { value: 'projects', label: 'Proyek', href: '/projects' },
          { value: 'detail', label: 'Detail proyek' },
        ],
      }),
    );
    expect(markup).toContain('aria-label="Breadcrumb"');
    expect(markup).toContain('href="/"');
    expect(markup).toContain('href="/projects"');
    expect(markup).toContain('data-slot="breadcrumb-link"');
    expect(markup).toMatch(/<span[^>]*aria-current="page"[^>]*>Detail proyek<\/span>/);
    expect(markup).toContain('hidden tablet:inline-flex');
    expect(markup).toContain('min-h-target');
    expect(markup).not.toMatch(/<a[^>]*>Detail proyek<\/a>/);
    // Token line-height stays on the truncated current item so descenders are not clipped.
    expect(markup).toMatch(/<span[^>]*data-slot="breadcrumb-page"[^>]*class="[^"]*text-small font-semibold text-ink"/);
    expect(markup).not.toContain('leading-none');
  });

  it('keeps room for descenders on truncated sidebar labels', () => {
    const dir = path.join(process.cwd(), 'src', 'components', 'tagihin');
    const sidebar = readFileSync(path.join(dir, 'sidebar.tsx'), 'utf8');
    const variantBlock = sidebar.slice(
      sidebar.indexOf('const sidebarMenuButtonVariants'),
      sidebar.indexOf('function SidebarMenuButton'),
    );
    expect(variantBlock).toContain('text-[0.875rem] leading-5');
    expect(variantBlock).not.toContain('leading-none');
    expect(variantBlock).toContain('[&>span]:truncate');
    const breadcrumb = readFileSync(path.join(dir, 'breadcrumb-app.tsx'), 'utf8');
    expect(breadcrumb).not.toContain('leading-none');
  });
});

describe('HeaderApp', () => {
  it('renders a sticky 56 px bar with the title slot and actions', () => {
    const markup = renderToStaticMarkup(
      h(HeaderApp, {
        id: 'top',
        withSidebarTrigger: false,
        title: h('span', null, 'Workspace'),
        actions: h('span', null, 'Avatar'),
      }),
    );
    expect(markup).toContain('<header');
    expect(markup).toContain('sticky top-0 z-30');
    expect(markup).toContain('h-14');
    expect(markup).toContain('border-divider');
    expect(markup).toContain('Workspace');
    expect(markup).toContain('Avatar');
    expect(markup).not.toContain('data-sidebar="trigger"');
  });
});

describe('AppShellApp + SidebarApp', () => {
  it('renders skip link, aside sidebar, nav landmark, sticky header and main content in order', () => {
    const markup = renderToStaticMarkup(
      h(
        AppShellApp,
        {
          id: 'workspace-content',
          header: h(HeaderApp, {
            id: 'workspace-header',
            withSidebarTrigger: false,
            title: h(BreadcrumbApp, {
              id: 'workspace-breadcrumb',
              items: [
                { value: 'workspace', label: 'Workspace', href: '/' },
                { value: 'dashboard', label: 'Dashboard' },
              ],
            }),
          }),
          sidebar: h(SidebarApp, {
            id: 'workspace-sidebar',
            brand: h('span', null, 'Tagihin'),
            brandCollapsed: h('span', null, 'T'),
            menuGroups: [
              {
                id: 'workspace',
                items: [
                  { id: 'nav-dashboard', label: 'Dashboard', href: '/', isActive: true, ariaCurrent: 'page' },
                  { id: 'nav-clients', label: 'Klien', href: '/clients' },
                ],
              },
            ],
            footer: h('span', null, 'Profil'),
          }),
          children: h('h1', null, 'Dashboard'),
        },
      ),
    );
    expect(markup).toContain('Lewati ke konten');
    expect(markup).toContain('href="#workspace-content"');
    expect(markup).toContain('aria-label="Sidebar workspace"');
    expect(markup).toContain('<aside');
    expect(markup).toContain('aria-label="Navigasi workspace"');
    expect(markup).toContain('aria-current="page"');
    expect(markup).toContain('data-state="expanded"');
    expect(markup).toContain('group-data-[collapsible=icon]:w-(--sidebar-width-icon)');
    expect(markup).toContain('data-slot="sidebar-gap"');
    expect(markup).toContain('data-slot="header-app"');
    expect(markup).toContain('id="workspace-header"');
    expect(markup).toContain('<main id="workspace-content"');
    expect(markup).toContain('<h1>Dashboard</h1>');
    // Header is a sibling before main, never inside main.
    expect(markup.indexOf('id="workspace-header"')).toBeLessThan(markup.indexOf('<main id="workspace-content"'));
    expect(markup).not.toMatch(/<main[^>]*>(?:(?!<\/main>)[\s\S])*id="workspace-header"/);
    expect(markup).toContain('min-h-target');
  });
});
