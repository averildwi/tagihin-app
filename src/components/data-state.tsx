import type { ReactNode } from 'react';

type StateProps = {
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
};

function DataState({ title, children, action, tone }: StateProps & { tone: string }) {
  return (
    <div className={`space-y-row rounded-panel border bg-surface p-gutter text-left tablet:p-section ${tone}`}>
      {title ? <p className="wrap-anywhere text-h3 text-ink">{title}</p> : null}
      {children ? <div className="max-w-reading wrap-anywhere text-small text-ink-muted">{children}</div> : null}
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export function EmptyState(props: StateProps) {
  return <DataState {...props} tone="border-dashed border-border" />;
}

export function ForbiddenState({ title = 'Akses ditolak', children = 'Anda tidak memiliki akses ke data ini.', action }: StateProps) {
  return <DataState title={title} action={action} tone="border-warning">{children}</DataState>;
}

export function RetryState({ title = 'Bagian ini belum bisa dimuat', children, action }: StateProps) {
  return <DataState title={title} action={action} tone="border-danger">{children}</DataState>;
}

const bar = 'rounded-indicator bg-surface-muted';

export function DataSkeleton({
  shape,
  label = 'Sedang memuat data.',
}: {
  shape: 'summary' | 'queue' | 'preview' | 'invoice';
  label?: string;
}) {
  return (
    <div>
      <p role="status" className="sr-only">{label}</p>
      <div aria-hidden="true" className="rounded-panel border border-border bg-surface p-gutter tablet:p-section">
        {shape === 'summary' ? (
          <div className="grid gap-gutter tablet:grid-cols-3 wide:grid-cols-5">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="space-y-compact">
                <div className={`${bar} h-4 w-24 max-w-full`} />
                <div className={`${bar} h-8 w-36 max-w-full`} />
              </div>
            ))}
          </div>
        ) : shape === 'invoice' ? (
          <div className="space-y-section">
            <div className={`${bar} h-5 w-32`} />
            <div className={`${bar} h-11 w-52 max-w-full`} />
            <div className={`${bar} h-4 w-36`} />
            <div className="space-y-row border-t border-border pt-section">
              <div className={`${bar} h-5 w-40`} />
              <div className={`${bar} h-5 w-48 max-w-full`} />
            </div>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="flex flex-wrap items-center justify-between gap-gutter py-row">
                <div className="min-w-0 flex-1 space-y-compact">
                  <div className={`${bar} h-4 w-24 max-w-full`} />
                  <div className={`${bar} h-5 w-48 max-w-full`} />
                  {shape === 'preview' ? <div className={`${bar} h-4 w-36 max-w-full`} /> : null}
                </div>
                {shape === 'queue' ? <div className={`${bar} h-target w-20`} /> : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
