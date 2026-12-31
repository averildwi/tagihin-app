import * as React from 'react';
import { cn } from './cn';

export interface PageHeaderAppProps {
  id?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeaderApp({ id, title, description, actions, className }: PageHeaderAppProps) {
  return (
    <header
      id={id}
      className={cn(
        'flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between',
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="text-[1.625rem] leading-[1.12] font-[650] tracking-[-0.03em] text-ink wrap-anywhere tablet:text-h1">
          {title}
        </h1>
        {description != null ? (
          <p className="mt-1.5 max-w-[58ch] text-[0.90625rem] leading-[1.375rem] text-ink-muted wrap-anywhere">
            {description}
          </p>
        ) : null}
      </div>
      {actions != null ? (
        <div className="flex w-full flex-wrap items-center gap-2 tablet:w-auto tablet:shrink-0">
          {actions}
        </div>
      ) : null}
    </header>
  );
}
