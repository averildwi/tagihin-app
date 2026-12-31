import * as React from 'react';
import { cn } from './cn';

export type BadgeAppTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'brand';

const toneClass: Record<BadgeAppTone, string> = {
  neutral: 'bg-surface-muted text-ink-muted',
  info: 'bg-info-soft text-info',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  brand: 'bg-accent-soft text-accent-ink',
};

export interface BadgeAppProps extends React.ComponentProps<'span'> {
  id?: string;
  tone?: BadgeAppTone;
  mono?: boolean;
}

export function BadgeApp({
  id,
  tone = 'neutral',
  mono = false,
  className,
  children,
  ...props
}: BadgeAppProps) {
  return (
    <span
      id={id}
      data-tone={tone}
      className={cn(
        'inline-flex min-h-6 max-w-full items-center gap-1 rounded-pill px-2.5 py-0.5 text-caption leading-4 font-semibold wrap-anywhere [&_svg]:size-4 [&_svg]:shrink-0',
        mono && 'font-mono font-medium',
        toneClass[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
