import * as React from 'react';
import { cn } from './cn';

export type InlineNoticeTone = 'neutral' | 'success' | 'danger';

const toneClass: Record<InlineNoticeTone, string> = {
  neutral: 'text-ink-muted',
  success: 'text-success',
  danger: 'text-danger',
};

export interface InlineNoticeProps extends Omit<React.ComponentProps<'p'>, 'children'> {
  tone?: InlineNoticeTone;
  children: React.ReactNode;
}

export function InlineNotice({ tone = 'neutral', className, children, ...props }: InlineNoticeProps) {
  return (
    <p
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('text-small leading-[1.25rem] wrap-anywhere', toneClass[tone], className)}
      {...props}
    >
      {children}
    </p>
  );
}
