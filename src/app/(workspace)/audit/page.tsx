import Link from 'next/link';
import {
  EmptyState,
  PageHeader,
  textLinkClass,
} from '@/components/ui';
import { formatDateTime } from '@/lib/format';
import { nestData } from '@/lib/server/nest';
import type { AuditEvent } from '@/lib/types';

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ proposalId?: string }>;
}) {
  const params = await searchParams;
  const proposalId = params.proposalId ?? '';
  const query = proposalId
    ? `?proposalId=${encodeURIComponent(proposalId)}&limit=100`
    : '?limit=100';
  const events = await nestData<AuditEvent[]>(`/audit-events${query}`);

  return (
    <div>
      <PageHeader
        title="Audit"
        description="Jejak proposal, approval, pembatalan, dan hasil pengiriman."
      />
      <div className="space-y-section">
        {proposalId ? (
          <Link href="/audit" className={`${textLinkClass} inline-flex min-h-target items-center text-small font-control`}>
            Hapus filter proposal
          </Link>
        ) : null}
        {events.length === 0 ? (
          <EmptyState appearance="quiet" title="Belum ada audit event">
            Aktivitas proposal, pembayaran, dan pengiriman akan tercatat di sini.
          </EmptyState>
        ) : (
          <ul role="list" className="divide-y divide-divider rounded-panel border border-divider bg-surface">
            {events.map((event) => (
              <li
                key={event.id}
                className="grid gap-row p-gutter tablet:grid-cols-[minmax(0,1fr)_auto] tablet:items-start tablet:gap-gutter"
              >
                <div className="min-w-0 space-y-compact">
                  <p className="wrap-anywhere text-small font-control text-ink">
                    {event.action}
                  </p>
                  {event.revision ? (
                    <p className="wrap-anywhere text-caption text-ink-muted">
                      Revisi v{event.revision.version} · jatuh tempo {event.revision.dueOn ?? '-'}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-x-row gap-y-unit text-caption text-ink-muted">
                    <span className="tabular-nums">{formatDateTime(event.createdAt)}</span>
                    <span>Aktor: {event.actorKind}</span>
                    <span>Versi: {event.version ? `v${event.version}` : '-'}</span>
                    {event.proposalId ? (
                      <Link
                        href={`/proposals/${event.proposalId}`}
                        className={`${textLinkClass} inline-flex min-h-target items-center wrap-anywhere font-mono text-caption`}
                      >
                        {event.proposalId}
                      </Link>
                    ) : null}
                  </div>
                </div>
                <p className="wrap-anywhere text-small text-ink tablet:text-end">
                  {event.outcome ?? '-'}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
