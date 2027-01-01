import * as React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from './cn';

export interface BreadcrumbAppItem {
  value: string;
  label: React.ReactNode;
  href?: string;
}

export interface BreadcrumbAppProps {
  id: string;
  items: BreadcrumbAppItem[];
  className?: string;
}

/**
 * Workspace breadcrumb (DS kit `BreadcrumbApp`): chevron trail with muted
 * ancestor links and the last item as the current page. Below the tablet
 * breakpoint only the current item is shown.
 */
export function BreadcrumbApp({ id, items, className }: BreadcrumbAppProps) {
  return (
    <nav
      id={id}
      data-ui-id={id}
      data-slot="breadcrumb-app"
      aria-label="Breadcrumb"
      className={cn('min-w-0', className)}
    >
      <ol className="flex min-w-0 items-center gap-0.5 text-small text-ink-muted">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <React.Fragment key={item.value}>
              <li className={cn('min-w-0 items-center', last ? 'inline-flex' : 'hidden tablet:inline-flex')}>
                {last ? (
                  <span
                    data-slot="breadcrumb-page"
                    aria-current="page"
                    className="inline-flex min-h-target min-w-0 max-w-full items-center truncate px-1.5 text-small leading-none font-semibold text-ink"
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href ?? '/'}
                    prefetch={false}
                    data-slot="breadcrumb-link"
                    className="inline-flex min-h-target shrink-0 items-center rounded-[8px] px-1.5 text-small leading-none text-ink-muted hover:bg-surface-muted hover:text-ink"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
              {!last ? (
                <li aria-hidden="true" className="hidden shrink-0 items-center tablet:inline-flex">
                  <ChevronRight className="size-3.5 text-ink-muted" strokeWidth={1.8} />
                </li>
              ) : null}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
