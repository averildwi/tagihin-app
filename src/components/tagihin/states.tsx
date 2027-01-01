import * as React from 'react';
import { Inbox, SearchX, ShieldAlert, type LucideIcon } from 'lucide-react';
import { AlertApp } from './alert-app';
import { cn } from './cn';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-control bg-surface-muted opacity-70 motion-safe:opacity-100 motion-safe:animate-[skeleton-pulse_1200ms_ease-in-out_infinite_alternate]',
        className,
      )}
    />
  );
}

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: React.ReactNode;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon = Inbox, title, children, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col items-center gap-2 px-3 pt-4 pb-2.5 text-center',
        className,
      )}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-[13px] bg-accent-soft text-accent-ink">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <p className="text-h3 text-ink wrap-anywhere">{title}</p>
      {children != null ? (
        <div className="max-w-[42ch] text-[0.84375rem] leading-[1.2rem] text-ink-muted wrap-anywhere">
          {children}
        </div>
      ) : null}
      {action != null ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export interface ErrorStateProps {
  title?: React.ReactNode;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function ErrorState({
  title = 'Bagian ini belum bisa dimuat',
  children,
  action,
  className,
}: ErrorStateProps) {
  return (
    <AlertApp
      tone="danger"
      title={title}
      description={children}
      action={action}
      className={className}
    />
  );
}

export interface StateCardProps {
  icon: LucideIcon;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function StateCard({ icon: Icon, title, description, action, className }: StateCardProps) {
  return (
    <section
      className={cn(
        'w-full max-w-[480px] rounded-card bg-surface p-6 shadow-panel tablet:p-9',
        className,
      )}
    >
      <span className="grid size-11 place-items-center rounded-control bg-accent-soft text-accent-ink">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-[1.5rem] leading-8 font-[650] tracking-[-0.02em] text-ink wrap-anywhere">
        {title}
      </h1>
      {description != null ? (
        <p className="mt-2 max-w-[42ch] text-[0.875rem] leading-[1.45] text-ink-muted wrap-anywhere">
          {description}
        </p>
      ) : null}
      {action != null ? <div className="mt-5 flex flex-wrap gap-2">{action}</div> : null}
    </section>
  );
}

export function ForbiddenState({
  title = 'Anda tidak memiliki akses ke halaman ini',
  children = 'Akunmu tidak punya izin untuk membuka data ini.',
  action,
  className,
}: {
  title?: React.ReactNode;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <StateCard
      icon={ShieldAlert}
      title={title}
      description={children}
      action={action}
      className={className}
    />
  );
}

export function NotFoundState({
  title = 'Halaman tidak ditemukan',
  children = 'Halaman yang kamu cari tidak tersedia atau sudah dipindahkan.',
  action,
  className,
}: {
  title?: React.ReactNode;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <StateCard
      icon={SearchX}
      title={title}
      description={children}
      action={action}
      className={className}
    />
  );
}
