'use client';

import * as React from 'react';
import { PanelLeft } from 'lucide-react';
import { Slot } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './cn';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from './sheet';
import {
  SIDEBAR_COOKIE_MAX_AGE,
  SIDEBAR_COOKIE_NAME,
  SIDEBAR_KEYBOARD_SHORTCUT,
  SIDEBAR_WIDTH,
  SIDEBAR_WIDTH_ICON,
  SIDEBAR_WIDTH_MOBILE,
} from './shell';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';
import { useIsMobile } from './use-is-mobile';

type SidebarContextProps = {
  state: 'expanded' | 'collapsed';
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
};

const SidebarContext = React.createContext<SidebarContextProps | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }
  return context;
}

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();
  const [openMobile, setOpenMobile] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);

  const [_open, _setOpen] = React.useState(defaultOpen);
  const open = openProp ?? _open;
  const setOpen = React.useCallback(
    (value: boolean | ((open: boolean) => boolean)) => {
      const openState = typeof value === 'function' ? value(open) : value;
      if (setOpenProp) {
        setOpenProp(openState);
      } else {
        _setOpen(openState);
      }
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}; SameSite=Lax`;
    },
    [setOpenProp, open],
  );

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) {
      setOpenMobile((current) => !current);
    } else {
      setOpen((current) => !current);
    }
  }, [isMobile, setOpen]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() === SIDEBAR_KEYBOARD_SHORTCUT &&
        (event.metaKey || event.ctrlKey) &&
        !event.altKey
      ) {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar]);

  const state = open ? 'expanded' : 'collapsed';

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
      triggerRef,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar],
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        data-slot="sidebar-wrapper"
        style={
          {
            '--sidebar-width': SIDEBAR_WIDTH,
            '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
            ...style,
          } as React.CSSProperties
        }
        className={cn('group/sidebar-wrapper flex min-h-svh w-full bg-canvas', className)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

function Sidebar({
  side = 'left',
  variant = 'sidebar',
  collapsible = 'offcanvas',
  className,
  children,
  ...props
}: React.ComponentProps<'aside'> & {
  side?: 'left' | 'right';
  variant?: 'sidebar' | 'floating' | 'inset';
  collapsible?: 'offcanvas' | 'icon' | 'none';
}) {
  const { isMobile, state, openMobile, setOpenMobile, triggerRef } = useSidebar();
  const sheetRef = React.useRef<HTMLElement | null>(null);

  if (collapsible === 'none') {
    return (
      <aside
        data-slot="sidebar"
        aria-label="Sidebar workspace"
        className={cn(
          'flex h-svh w-(--sidebar-width) shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground',
          className,
        )}
        {...props}
      >
        <div data-sidebar="sidebar" data-slot="sidebar-inner" className="flex size-full min-h-0 flex-col">
          {children}
        </div>
      </aside>
    );
  }

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          asChild
          side={side}
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          className="w-(--sidebar-width) max-w-[86vw] border-0 bg-sidebar p-0 text-sidebar-foreground"
          style={{ '--sidebar-width': SIDEBAR_WIDTH_MOBILE } as React.CSSProperties}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            const target =
              sheetRef.current?.querySelector<HTMLElement>('nav a[aria-current="page"]') ??
              sheetRef.current?.querySelector<HTMLElement>('nav a[href]') ??
              sheetRef.current;
            target?.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            triggerRef.current?.focus();
          }}
        >
          <aside ref={sheetRef} aria-label="Sidebar workspace" className="flex h-full flex-col" {...props}>
            <SheetHeader className="sr-only">
              <SheetTitle>Navigasi workspace</SheetTitle>
              <SheetDescription>Menu navigasi workspace.</SheetDescription>
            </SheetHeader>
            <div data-sidebar="sidebar" data-slot="sidebar-inner" className="flex size-full min-h-0 flex-col">
              {children}
            </div>
          </aside>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div
      className="group peer hidden text-sidebar-foreground laptop:block"
      data-state={state}
      data-collapsible={state === 'collapsed' ? collapsible : ''}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      <div
        data-slot="sidebar-gap"
        className={cn(
          'relative w-(--sidebar-width) overflow-hidden bg-transparent transition-[width] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]',
          'group-data-[side=right]:rotate-180',
          variant === 'floating' || variant === 'inset'
            ? 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]'
            : 'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
        )}
      />
      <aside
        data-slot="sidebar-container"
        data-side={side}
        aria-label="Sidebar workspace"
        className={cn(
          'fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) overflow-hidden transition-[width] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] laptop:flex',
          'data-[side=left]:left-0 data-[side=right]:right-0',
          variant === 'floating' || variant === 'inset'
            ? 'p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]'
            : 'group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l group-data-[side=left]:border-sidebar-border group-data-[side=right]:border-sidebar-border',
          className,
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="flex size-full min-h-0 flex-col bg-sidebar group-data-[variant=floating]:rounded-card group-data-[variant=floating]:shadow-panel group-data-[variant=floating]:ring-1 group-data-[variant=floating]:ring-sidebar-border"
        >
          {children}
        </div>
      </aside>
    </div>
  );
}

function SidebarTrigger({ className, onClick, ...props }: React.ComponentProps<'button'>) {
  const { toggleSidebar, isMobile, open, openMobile, state, triggerRef } = useSidebar();
  const expanded = isMobile ? openMobile : open;
  const label = isMobile
    ? expanded
      ? 'Tutup menu navigasi'
      : 'Buka menu navigasi'
    : state === 'expanded'
      ? 'Ciutkan sidebar'
      : 'Lebarkan sidebar';

  return (
    <button
      type="button"
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      aria-label={label}
      aria-expanded={expanded}
      className={cn(
        'inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] text-ink-muted transition-colors duration-140 hover:bg-surface-muted hover:text-ink',
        className,
      )}
      {...props}
      ref={(node) => {
        triggerRef.current = node;
      }}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
    >
      <PanelLeft className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}

function SidebarHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn(
        'flex shrink-0 flex-col px-4 pt-4 pb-2 transition-transform duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-data-[collapsible=icon]:-translate-x-3.5',
        className,
      )}
      {...props}
    />
  );
}

function SidebarFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div className="mt-auto shrink-0 border-t border-sidebar-border">
      <div
        data-slot="sidebar-footer"
        data-sidebar="footer"
        className={cn(
          'flex flex-col px-4 pt-3.5 pb-4 transition-transform duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-data-[collapsible=icon]:-translate-x-3.5',
          className,
        )}
        {...props}
      />
    </div>
  );
}

function SidebarContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn('flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto', className)}
      {...props}
    />
  );
}

function SidebarGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn(
        'relative flex w-full min-w-0 flex-col px-4 py-1 transition-transform duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-data-[collapsible=icon]:-translate-x-3.5',
        className,
      )}
      {...props}
    />
  );
}

function SidebarGroupLabel({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn(
        'flex h-8 shrink-0 items-center px-2 text-caption font-semibold tracking-[0.06em] text-ink-muted uppercase transition-opacity duration-150 delay-75 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-data-[collapsible=icon]:opacity-0 group-data-[collapsible=icon]:duration-100 group-data-[collapsible=icon]:delay-[0ms]',
        className,
      )}
      {...props}
    />
  );
}

function SidebarMenu({ className, ...props }: React.ComponentProps<'ul'>) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn('flex w-full min-w-0 flex-col gap-[3px]', className)}
      {...props}
    />
  );
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<'li'>) {
  return <li data-slot="sidebar-menu-item" data-sidebar="menu-item" className={cn('relative', className)} {...props} />;
}

const sidebarMenuButtonVariants = cva(
  'peer/menu-button flex min-h-target w-full min-w-target items-center gap-[11px] overflow-hidden rounded-[11px] px-3 text-left text-[0.875rem] leading-5 font-medium text-ink-muted outline-none transition-colors duration-140 hover:bg-surface-muted hover:text-ink focus-visible:bg-surface-muted data-[active=true]:bg-accent-soft data-[active=true]:font-semibold data-[active=true]:text-accent-ink data-[active=true]:hover:bg-accent-soft data-[active=true]:hover:text-accent-ink [&_svg]:size-[18px] [&_svg]:shrink-0 [&_svg]:text-control hover:[&_svg]:text-ink data-[active=true]:[&_svg]:text-primary [&>span]:min-w-0 [&>span]:truncate [&>span]:transition-[opacity] [&>span]:duration-150 [&>span]:delay-75 [&>span]:ease-[cubic-bezier(0.2,0.8,0.2,1)] group-data-[collapsible=icon]:h-target! group-data-[collapsible=icon]:[&>span]:opacity-0 group-data-[collapsible=icon]:[&>span]:duration-100 group-data-[collapsible=icon]:[&>span]:delay-[0ms]',
  {
    variants: {
      variant: {
        default: '',
        outline: '',
      },
      size: {
        default: '',
        sm: '',
        lg: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant = 'default',
  size = 'default',
  tooltip,
  className,
  ...props
}: React.ComponentProps<'button'> & {
  asChild?: boolean;
  isActive?: boolean;
  tooltip?: string | React.ComponentProps<typeof TooltipContent>;
} & VariantProps<typeof sidebarMenuButtonVariants>) {
  const Comp = asChild ? Slot.Root : 'button';
  const { isMobile, state } = useSidebar();

  const button = (
    <Comp
      data-slot="sidebar-menu-button"
      data-sidebar="menu-button"
      data-size={size}
      data-active={isActive}
      className={cn(sidebarMenuButtonVariants({ variant, size }), className)}
      {...props}
    />
  );

  if (!tooltip || isMobile) return button;

  const tooltipProps =
    typeof tooltip === 'string'
      ? { children: tooltip }
      : tooltip;

  // Keep the trigger mounted across expand/collapse so the menu link keeps its
  // DOM identity and label opacity/brand transitions can run; tooltip content
  // only exists while collapsed to the rail.
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      {state === 'collapsed' ? <TooltipContent side="right" align="center" {...tooltipProps} /> : null}
    </Tooltip>
  );
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
};
