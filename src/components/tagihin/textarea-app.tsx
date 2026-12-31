import * as React from 'react';
import { cn } from './cn';

export const textareaAppClassName =
  'min-h-[8.25rem] w-full min-w-0 resize-y rounded-control border border-control bg-surface px-3.5 py-3 text-[0.90625rem] leading-[1.45] text-ink transition-[background-color,border-color,box-shadow] duration-140 placeholder:text-ink-muted enabled:hover:bg-canvas focus-visible:border-focus aria-invalid:border-danger aria-invalid:ring-[3px] aria-invalid:ring-invalid-ring disabled:cursor-not-allowed disabled:border-divider disabled:bg-surface-muted disabled:text-ink-disabled aria-readonly:border-divider aria-readonly:bg-surface-muted aria-readonly:text-ink-secondary';

export interface TextareaAppProps extends React.ComponentProps<'textarea'> {
  id: string;
}

export const TextareaApp = React.forwardRef<HTMLTextAreaElement, TextareaAppProps>(
  ({ id, className, ...props }, ref) => (
    <textarea ref={ref} id={id} className={cn(textareaAppClassName, className)} {...props} />
  ),
);
TextareaApp.displayName = 'TextareaApp';
