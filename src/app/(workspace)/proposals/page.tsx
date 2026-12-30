import Link from 'next/link';
import { AgentCheckButton } from '@/components/AgentCheckButton';
import {
  Badge,
  EmptyState,
  PageHeader,
  secondaryButtonClass,
} from '@/components/ui';
import { formatDateTime } from '@/lib/format';
import { nestData } from '@/lib/server/nest';
import type { Proposal } from '@/lib/types';

const STATUS_FILTERS = [
  { value: '', label: 'Semua' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ADVISORY', label: 'Advisory' },
  { value: 'EXECUTED', label: 'Executed' },
  { value: 'SKIPPED', label: 'Skipped' },
];

const filterClass = 'control-press inline-flex min-h-target items-center rounded-control border px-gutter text-small font-control underline-offset-4 focus-visible:underline';

export default async function ProposalsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status = params.status ?? '';
  const query = status
    ? `?status=${encodeURIComponent(status)}&limit=100`
    : '?limit=100';
  const proposals = await nestData<Proposal[]>(`/proposals${query}`);

  return (
    <div>
      <PageHeader
        title="Proposals"
        description="Review rekomendasi agent sebelum ada invoice atau email yang dikirim."
        action={<AgentCheckButton />}
      />
      <div className="space-y-section">
        <nav aria-label="Filter status proposal" className="flex flex-wrap gap-compact">
          {STATUS_FILTERS.map((filter) => {
            const active = status === filter.value;
            return (
              <Link
                key={filter.value}
                href={
                  filter.value ? `/proposals?status=${filter.value}` : '/proposals'
                }
                aria-current={active ? 'page' : undefined}
                className={`${filterClass} ${
                  active
                    ? 'border-primary bg-primary text-primary-fg'
                    : 'border-control-soft bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink hover:underline'
                }`}
              >
                {filter.label}
              </Link>
            );
          })}
        </nav>

        {proposals.length === 0 ? (
          <EmptyState title="Belum ada proposal">
            Belum ada proposal untuk filter ini.
          </EmptyState>
        ) : (
          <ul role="list" className="divide-y divide-divider rounded-panel border border-divider bg-surface">
            {proposals.map((proposal) => (
              <li
                key={proposal.id}
                className="grid gap-row p-gutter tablet:grid-cols-[minmax(0,1fr)_auto] tablet:items-start tablet:gap-gutter"
              >
                <div className="min-w-0 space-y-compact">
                  <div className="flex flex-wrap items-center gap-compact">
                    <Badge value={proposal.type} />
                    <Badge value={proposal.status} />
                  </div>
                  <p className="line-clamp-2 wrap-anywhere text-small text-ink">
                    {proposal.reason}
                  </p>
                  <p className="flex flex-wrap items-center gap-x-row gap-y-unit text-caption text-ink-muted">
                    <span className="rounded-indicator bg-surface-muted px-unit font-mono">v{proposal.version}</span>
                    <span className="tabular-nums">{formatDateTime(proposal.createdAt)}</span>
                  </p>
                </div>
                <Link
                  href={`/proposals/${proposal.id}`}
                  className={`${secondaryButtonClass} w-full tablet:w-auto`}
                >
                  Detail<span className="sr-only"> proposal {proposal.type} versi {proposal.version}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
