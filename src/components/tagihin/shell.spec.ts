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

describe('Sidebar rail motion', () => {
  it('locks the r5 rail width tween, label/brand opacity fades and reduced-motion guard', () => {
    const dir = path.join(process.cwd(), 'src', 'components', 'tagihin');
    const sidebar = readFileSync(path.join(dir, 'sidebar.tsx'), 'utf8');
    const sidebarApp = readFileSync(path.join(dir, 'sidebar-app.tsx'), 'utf8');
    const globals = readFileSync(path.join(process.cwd(), 'src', 'app', 'globals.css'), 'utf8');

    // The single layout-property exception: only the sidebar container and its layout gap tween width.
    expect(sidebar.match(/transition-\[width\]/g)?.length).toBe(2);
    const gapBlock = sidebar.slice(sidebar.indexOf('data-slot="sidebar-gap"') - 120, sidebar.indexOf('data-slot="sidebar-container"'));
    expect(gapBlock).toContain('transition-[width] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]');
    expect(gapBlock).toContain('overflow-hidden');
    const asideBlock = sidebar.slice(sidebar.indexOf('data-slot="sidebar-container"'), sidebar.indexOf('function SidebarTrigger'));
    expect(asideBlock).toContain('transition-[width] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]');
    expect(asideBlock).toContain('overflow-hidden');

    // Labels fade via opacity (never display:none): 100 ms out, 150 ms in after a 75 ms delay.
    const variantBlock = sidebar.slice(
      sidebar.indexOf('const sidebarMenuButtonVariants'),
      sidebar.indexOf('function SidebarMenuButton'),
    );
    expect(variantBlock).not.toContain('[&>span]:hidden');
    expect(variantBlock).toContain('[&>span]:transition-[opacity]');
    expect(variantBlock).toContain('[&>span]:duration-150');
    expect(variantBlock).toContain('[&>span]:delay-75');
    expect(variantBlock).toContain('group-data-[collapsible=icon]:[&>span]:opacity-0');
    expect(variantBlock).toContain('group-data-[collapsible=icon]:[&>span]:duration-100');
    expect(variantBlock).toContain('group-data-[collapsible=icon]:[&>span]:delay-[0ms]');
    expect(variantBlock).toContain('transition-colors duration-140');
    expect(variantBlock).not.toMatch(/transition-\[(width|height|padding)/);
    expect(variantBlock).not.toContain('justify-center');
    // Items keep a 44 px minimum width in both states (fluid width tracks the sidebar tween).
    expect(variantBlock).toContain('min-w-target items-center');
    expect(variantBlock).not.toContain('size-target!');

    // Header, group and footer shift with transform (allowed) instead of animating padding.
    expect(sidebar.match(/group-data-\[collapsible=icon\]:-translate-x-3\.5/g)?.length).toBe(3);
    expect(sidebar).not.toContain('group-data-[collapsible=icon]:px-0.5');
    expect(sidebar).not.toContain('group-data-[collapsible=icon]:items-center');

    // Brand lockup cross-fades to the compact mark, stacked in one grid cell.
    expect(sidebarApp).not.toContain('group-data-[collapsible=icon]:hidden');
    expect(sidebarApp).not.toContain('group-data-[collapsible=icon]:flex');
    expect(sidebarApp).toContain('grid min-w-0 grid-cols-1 items-center');
    expect(sidebarApp).toContain('transition-[opacity,visibility] duration-150 delay-75');
    expect(sidebarApp).toContain('group-data-[collapsible=icon]:opacity-0');
    expect(sidebarApp).toContain('group-data-[collapsible=icon]:opacity-100');
    expect(sidebarApp).toContain('group-data-[collapsible=icon]:delay-[0ms]');
    expect(sidebarApp).toContain('group-data-[collapsible=icon]:duration-100');

    // Reduced motion zeroes both durations and delays so the rail swap is instant.
    const rmBlock = globals.slice(globals.lastIndexOf('@media (prefers-reduced-motion: reduce)'));
    expect(rmBlock).toContain('transition-duration: 0ms !important');
    expect(rmBlock).toContain('transition-delay: 0ms !important');

    // The rail logout error notice escapes the clipped 48 px sidebar via a fixed portal.
    const logout = readFileSync(path.join(process.cwd(), 'src', 'components', 'LogoutButton.tsx'), 'utf8');
    expect(logout).toContain('createPortal');
    expect(logout).toContain('data-slot="logout-notice"');
    expect(logout).toContain('fixed z-40 w-60 rounded-control bg-surface p-2 shadow-card');
    expect(logout).not.toContain('absolute bottom-full');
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
