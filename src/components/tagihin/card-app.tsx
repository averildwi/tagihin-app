import * as React from 'react';
import { cn } from './cn';

export interface CardAppProps extends Omit<React.ComponentProps<'section'>, 'title'> {
  id?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  footer?: React.ReactNode;
}

export function CardApp({
  id,
  title,
  description,
  action,
  footer,
  className,
  children,
  ...props
}: CardAppProps) {
  const hasHeader = title != null || description != null || action != null;
  const headingId = id && title != null ? `${id}-title` : undefined;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        'min-w-0 rounded-card bg-surface px-4 pt-[18px] pb-3.5 shadow-card tablet:px-6 tablet:pt-6 tablet:pb-5',
        className,
      )}
      {...props}
    >
      {hasHeader ? (
        <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3">
          <div className="min-w-0">
            {title != null ? (
              <h2 id={headingId} className="text-h2 text-ink wrap-anywhere">
                {title}
              </h2>
            ) : null}
            {description != null ? (
              <p className="mt-1 max-w-[58ch] text-[0.90625rem] leading-[1.375rem] text-ink-muted wrap-anywhere">
                {description}
              </p>
            ) : null}
          </div>
          {action != null ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
        </header>
      ) : null}
      {children != null ? <div className={cn(hasHeader && 'mt-4')}>{children}</div> : null}
      {footer != null ? <div className="mt-4 border-t border-divider pt-4">{footer}</div> : null}
    </section>
  );
}
