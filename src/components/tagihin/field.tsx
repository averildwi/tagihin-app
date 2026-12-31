import * as React from 'react';
import { cn } from './cn';

export interface FieldProps {
  id: string;
  label: React.ReactNode;
  optional?: boolean;
  helper?: React.ReactNode;
  error?: string | null;
  className?: string;
  children: React.ReactNode;
}

export function fieldDescribedBy(
  id: string,
  options: { error?: string | null; helper?: React.ReactNode },
): string | undefined {
  if (options.error) return `${id}-error`;
  if (options.helper != null) return `${id}-helper`;
  return undefined;
}

export function Field({ id, label, optional, helper, error, className, children }: FieldProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label
        htmlFor={id}
        className="text-[0.8125rem] leading-[1.125rem] font-[550] text-ink-secondary"
      >
        {label}
        {optional ? <span className="font-normal text-ink-muted"> (opsional)</span> : null}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-[0.78125rem] leading-4 font-medium text-danger wrap-anywhere"
        >
          {error}
        </p>
      ) : helper != null ? (
        <p id={`${id}-helper`} className="text-[0.78125rem] leading-4 text-ink-muted wrap-anywhere">
          {helper}
        </p>
      ) : null}
    </div>
  );
}
