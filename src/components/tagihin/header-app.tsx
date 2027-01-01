import * as React from 'react';
import { cn } from './cn';
import { SeparatorApp } from './separator-app';
import { SidebarTrigger } from './sidebar';

export interface HeaderAppProps {
  id: string;
  /** Main slot (the workspace shell passes `BreadcrumbApp`). */
  title?: React.ReactNode;
  actions?: React.ReactNode;
  /** Render the sidebar trigger and separator (needs a SidebarProvider). */
  withSidebarTrigger?: boolean;
  className?: string;
}

/**
 * Workspace top bar adapted from DS kit `HeaderApp`: sticky 56 px canvas bar
 * with a hairline bottom, the 44 px sidebar trigger, separator, main slot and
 * trailing action cluster.
 */
export function HeaderApp({
  id,
  title,
  actions,
  withSidebarTrigger = true,
  className,
}: HeaderAppProps) {
  return (
    <header
      id={id}
      data-ui-id={id}
      data-slot="header-app"
      className={cn(
        'sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-divider bg-canvas px-4',
        className,
      )}
    >
      {withSidebarTrigger ? (
        <>
          <SidebarTrigger className="-ml-2" />
          <SeparatorApp id={`${id}-separator`} orientation="vertical" className="mx-0.5 h-4" />
        </>
      ) : null}
      <div className="flex min-w-0 flex-1 items-center">
        {title != null ? title : <span className="flex-1" />}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2.5">{actions}</div> : null}
    </header>
  );
}
