'use client';

import * as React from 'react';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from './sidebar';

export interface SidebarAppMenuItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  href: string;
  isActive?: boolean;
  ariaCurrent?: 'page' | 'location';
}

export interface SidebarAppMenuGroup {
  id: string;
  label?: string;
  items: SidebarAppMenuItem[];
}

export interface SidebarAppProps {
  id: string;
  brand?: React.ReactNode;
  /** Compact mark swapped in while the sidebar is collapsed to the 48 px rail. */
  brandCollapsed?: React.ReactNode;
  menuGroups: SidebarAppMenuGroup[];
  footer?: React.ReactNode;
  collapsible?: 'offcanvas' | 'icon' | 'none';
  variant?: 'sidebar' | 'floating' | 'inset';
  side?: 'left' | 'right';
}

function MenuEntry({ item }: { item: SidebarAppMenuItem }) {
  const { isMobile, setOpenMobile } = useSidebar();
  const Icon = item.icon;
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={item.isActive} tooltip={item.label}>
        <Link
          id={item.id}
          data-ui-id={item.id}
          href={item.href}
          prefetch={false}
          aria-current={item.ariaCurrent}
          onClick={() => {
            if (isMobile) setOpenMobile(false);
          }}
        >
          {Icon ? <Icon strokeWidth={1.8} aria-hidden="true" /> : null}
          <span>{item.label}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

/**
 * Workspace sidebar adapted from DS kit `SidebarApp`: brand header, grouped
 * menu in a `Navigasi workspace` landmark, footer, icon-rail collapse and the
 * mobile sheet, rendered by the app-owned sidebar primitive.
 */
export function SidebarApp({
  id,
  brand,
  brandCollapsed,
  menuGroups,
  footer,
  collapsible = 'icon',
  variant = 'sidebar',
  side = 'left',
}: SidebarAppProps) {
  return (
    <Sidebar id={id} data-ui-id={id} collapsible={collapsible} variant={variant} side={side}>
      {brand || brandCollapsed ? (
        <SidebarHeader>
          {brand ? (
            <div className={brandCollapsed ? 'min-w-0 group-data-[collapsible=icon]:hidden' : 'min-w-0'}>
              {brand}
            </div>
          ) : null}
          {brandCollapsed ? (
            <div className="hidden justify-center group-data-[collapsible=icon]:flex">{brandCollapsed}</div>
          ) : null}
        </SidebarHeader>
      ) : null}
      <SidebarContent>
        <nav aria-label="Navigasi workspace">
          {menuGroups.map((group) => (
            <SidebarGroup key={group.id}>
              {group.label ? <SidebarGroupLabel>{group.label}</SidebarGroupLabel> : null}
              <SidebarMenu>
                {group.items.map((item) => (
                  <MenuEntry key={item.id} item={item} />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
      {footer ? <SidebarFooter>{footer}</SidebarFooter> : null}
    </Sidebar>
  );
}
