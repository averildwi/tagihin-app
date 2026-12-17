import type { ReactNode } from 'react';
import { statusLabel } from '@/lib/format';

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
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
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
      className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

const TONES: Record<string, string> = {
  OPEN: 'bg-amber-50 text-amber-800 border-amber-200',
  PAYMENT_REVIEW: 'bg-blue-50 text-blue-800 border-blue-200',
  PAID: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  BLOCKED: 'bg-slate-100 text-slate-600 border-slate-200',
  READY: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  INVOICED: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  PENDING: 'bg-blue-50 text-blue-800 border-blue-200',
  ADVISORY: 'bg-slate-100 text-slate-700 border-slate-200',
  APPROVED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  SKIPPED: 'bg-slate-100 text-slate-600 border-slate-200',
  CANCELLED: 'bg-slate-100 text-slate-600 border-slate-200',
  EXECUTED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  FAILED: 'bg-rose-50 text-rose-800 border-rose-200',
  UNCONFIRMED: 'bg-orange-50 text-orange-800 border-orange-200',
  DETECTED: 'bg-blue-50 text-blue-800 border-blue-200',
  RECORDED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export function Badge({
  value,
  label,
}: {
  value: string;
  label?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${
        TONES[value] ?? 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {label ?? statusLabel(value)}
    </span>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
      {children}
    </div>
  );
}

export const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none disabled:bg-slate-100';

export const buttonClass =
  'inline-flex items-center justify-center rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50';

export const secondaryButtonClass =
  'inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50';

export const dangerButtonClass =
  'inline-flex items-center justify-center rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50';

export function ErrorText({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
      {message}
    </p>
  );
}

export function SuccessText({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
      {message}
    </p>
  );
}
