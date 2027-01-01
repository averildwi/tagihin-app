'use client';

import * as React from 'react';
import { cn } from './cn';
import { SidebarProvider } from './sidebar';
import { TooltipProvider } from './tooltip';

export interface AppShellAppProps {
  /** Target id of the skip link; applied to the `<main>` content region. */
  id: string;
  sidebar: React.ReactNode;
  header?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  contentClassName?: string;
  skipLinkLabel?: string;
}

/**
 * Workspace shell adapted from DS kit `AppShellApp`: tooltip provider,
 * sidebar provider, the sidebar (with its desktop gap), the sticky header and
 * the `<main>` content region. The header stays outside `<main>` (app
 * override) so page content remains the direct children of `<main>`.
 */
export function AppShellApp({
  id,
  sidebar,
  header,
  children,
  defaultOpen = true,
  contentClassName,
  skipLinkLabel = 'Lewati ke konten',
}: AppShellAppProps) {
  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={defaultOpen}>
        <a
          href={`#${id}`}
          className="sr-only z-[70] min-h-target items-center rounded-control bg-surface px-4 text-small font-semibold text-primary shadow-card focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:inline-flex"
        >
          {skipLinkLabel}
        </a>
        {sidebar}
        <div
          data-slot="sidebar-inset"
          data-ui-id="app-shell-inset"
          className="relative flex min-h-svh w-full min-w-0 flex-1 flex-col bg-canvas"
        >
          {header}
          <main
            id={id}
            tabIndex={-1}
            data-ui-id="app-shell-main"
            className={cn('mx-auto w-full min-w-0 flex-1', contentClassName)}
          >
            {children}
          </main>
        </div>
      </SidebarProvider>
    </TooltipProvider>
  );
}
