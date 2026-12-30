import type { ReactNode } from 'react';
import { statusLabel } from '@/lib/format';

export { EmptyState } from './data-state';

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-section flex flex-col gap-row tablet:flex-row tablet:items-end tablet:justify-between">
      <div className="min-w-0 wrap-anywhere">
        <h1 className="text-h1 text-ink">
          {title}
        </h1>
        {description ? (
          <p className="mt-unit max-w-reading text-small text-ink-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </header>
  );
}

export function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`min-w-0 rounded-panel border border-divider bg-surface p-gutter tablet:p-section ${className}`}
    >
      {children}
    </div>
  );
}

const statusTones: Record<string, string> = {
  PAYMENT_REVIEW: 'text-info border-info',
  PAID: 'text-success border-success',
  BLOCKED: 'text-warning border-warning',
  READY: 'text-success border-success',
  INVOICED: 'text-info border-info',
  PENDING: 'text-warning border-warning',
  APPROVED: 'text-info border-info',
  EXECUTED: 'text-success border-success',
  FAILED: 'text-danger border-danger',
  UNCONFIRMED: 'text-warning border-warning',
  DETECTED: 'text-info border-info',
  RECORDED: 'text-success border-success',
  OVERDUE: 'text-warning border-warning',
  NEEDS_REVIEW: 'text-warning border-warning',
  OK: 'text-success border-success',
  ERROR: 'text-danger border-danger',
};

export function Badge({
  value,
  label,
  proposalType,
}: {
  value: string;
  label?: string;
  proposalType?: string;
}) {
  const tone = Object.hasOwn(statusTones, value)
    ? statusTones[value]
    : 'text-ink-muted border-border';
  return (
    <span
      className={`inline-flex max-w-full wrap-anywhere rounded-pill border bg-surface-muted px-compact py-0.5 text-caption ${tone}`}
    >
      {label ?? statusLabel(value, proposalType)}
    </span>
  );
}

export const inputClass =
  'min-h-target w-full min-w-0 rounded-control border border-(--control-border,var(--color-border)) bg-surface px-row py-compact text-body text-ink placeholder:text-ink-muted enabled:hover:bg-surface-muted aria-invalid:border-danger disabled:bg-surface-muted disabled:text-ink-muted';

const controlClass =
  'control-press inline-flex min-h-target min-w-target max-w-full items-center justify-center wrap-anywhere rounded-control border px-gutter py-compact text-center text-small font-control underline-offset-4 not-disabled:active:underline not-disabled:active:decoration-2 disabled:border-border disabled:bg-surface-muted disabled:text-ink-muted';

export const buttonClass =
  `${controlClass} border-primary bg-primary text-primary-fg not-disabled:hover:bg-[color-mix(in_srgb,var(--color-primary)_88%,var(--color-surface))]`;

export const secondaryButtonClass =
  `${controlClass} border-(--control-border,var(--color-border)) bg-surface text-ink not-disabled:hover:bg-surface-muted not-disabled:active:border-primary`;

export const dangerButtonClass =
  `${controlClass} border-danger bg-danger text-danger-fg not-disabled:hover:underline`;

export const textLinkClass = 'text-primary underline underline-offset-4 hover:decoration-2 focus-visible:decoration-2 active:decoration-2';

export function ErrorText({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="wrap-anywhere rounded-control border border-danger bg-surface px-row py-compact text-small text-danger">
      {message}
    </p>
  );
}

export function SuccessText({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="status" className="wrap-anywhere rounded-control border border-success bg-surface px-row py-compact text-small text-success">
      {message}
    </p>
  );
}
