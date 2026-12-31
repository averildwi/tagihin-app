import * as React from 'react';
import { cn } from './cn';

export const inputAppClassName =
  'min-h-target w-full min-w-0 rounded-control border border-control bg-surface px-3.5 py-2.5 text-[0.90625rem] leading-[1.375rem] text-ink transition-[background-color,border-color,box-shadow] duration-140 placeholder:text-ink-muted enabled:hover:bg-canvas focus-visible:border-focus aria-invalid:border-danger aria-invalid:ring-[3px] aria-invalid:ring-invalid-ring disabled:cursor-not-allowed disabled:border-divider disabled:bg-surface-muted disabled:text-ink-disabled aria-readonly:border-divider aria-readonly:bg-surface-muted aria-readonly:text-ink-secondary';

export interface InputAppProps extends Omit<React.ComponentProps<'input'>, 'size'> {
  id: string;
}

export const InputApp = React.forwardRef<HTMLInputElement, InputAppProps>(
  ({ id, className, ...props }, ref) => (
    <input ref={ref} id={id} className={cn(inputAppClassName, className)} {...props} />
  ),
);
InputApp.displayName = 'InputApp';
