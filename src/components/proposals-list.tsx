import Link from 'next/link';
import { ClipboardList, FileSearch, FileText } from 'lucide-react';
import { BadgeApp } from './tagihin/badge-app';
import { ButtonApp } from './tagihin/button-app';
import { CardApp } from './tagihin/card-app';
import { ListPagination } from './tagihin/list-pagination';
import { EmptyState, ErrorState } from './tagihin/states';
import { StatusBadge, proposalTypeLabel } from './tagihin/status-badge';
import { TextActionLink } from './tagihin/action-link';
import { RetryWorkspaceRead } from './workspace-navigation';
import {
  PROPOSAL_DEFAULT_LIMIT,
  proposalsHref,
  type ProposalsFilter,
  type ProposalsListResult,
} from '@/lib/api/proposals';
import { formatDate, formatWibDate } from '@/lib/format';
import type { Proposal } from '@/lib/types';

function ProposalRow({ proposal }: { proposal: Proposal }) {
  const typeLabel = proposalTypeLabel(proposal.type);
  return (
    <li className="py-4">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <span className="text-[0.78125rem] leading-4 font-semibold text-ink-secondary">
          {typeLabel}
        </span>
        <span className="inline-flex min-h-6 items-center rounded-pill bg-surface-muted px-2 py-0.5 font-mono text-caption leading-4 font-medium text-ink-muted">
          v{proposal.version}
        </span>
        <StatusBadge value={proposal.status} proposalType={proposal.type} />
      </div>
      <p className="mt-2 line-clamp-2 text-[0.875rem] leading-[1.45] text-ink-secondary wrap-anywhere">
        {proposal.reason}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-[0.78125rem] leading-4 text-ink-muted">
          {proposal.dueOn ? (
            <span>
              Jatuh tempo{' '}
              <b className="font-medium text-ink-secondary tabular-nums">
                {formatDate(proposal.dueOn)}
              </b>
            </span>
          ) : null}
          <span>
            Dibuat{' '}
            <b className="font-medium text-ink-secondary tabular-nums">
              {formatWibDate(proposal.createdAt)}
            </b>
          </span>
        </p>
        <TextActionLink href={`/proposals/${encodeURIComponent(proposal.id)}`} edge="end">
          Tinjau
          <span className="sr-only">
            {' '}
            proposal {typeLabel} versi {proposal.version}
          </span>
        </TextActionLink>
      </div>
    </li>
  );
}

export function ProposalsList({
  filter,
  limit,
  result,
  clearAllHref,
}: {
  filter: ProposalsFilter;
  limit: string;
  result: ProposalsListResult;
  clearAllHref: string;
}) {
  const hasFilter = Boolean(filter.status || filter.type || filter.invoiceId || filter.milestoneId);
  const customLimit = limit === String(PROPOSAL_DEFAULT_LIMIT) ? undefined : limit;
  const pageOneHref = proposalsHref({ ...filter, limit: customLimit });
  const paginationQuery = { ...filter, ...(customLimit ? { limit: customLimit } : {}) };
  const meta = result.kind === 'ok' ? result.meta : null;
  const items = result.kind === 'ok' ? result.items : [];
  const outOfRange = Boolean(meta && meta.page > Math.max(1, meta.totalPages));
  const isEmpty = Boolean(meta && meta.total === 0 && items.length === 0);

  return (
    <CardApp
      id="proposals-list"
      title={
        <span className="flex items-center gap-2">
          Daftar proposal
          {meta && !outOfRange ? (
            <BadgeApp className="h-6 min-w-6 justify-center px-2 font-sans text-caption leading-none text-ink-secondary tabular-nums">
              {meta.total}
            </BadgeApp>
          ) : null}
        </span>
      }
      className="min-w-0"
    >
      {result.kind === 'invalid' ? (
        <ErrorState
          title="Filter tidak valid."
          action={
            <ButtonApp variant="soft" asChild>
              <Link href="/proposals" scroll={false}>
                Hapus filter
              </Link>
            </ButtonApp>
          }
        >
          Hapus filter untuk melanjutkan.
        </ErrorState>
      ) : result.kind === 'error' ? (
        <ErrorState title="Daftar proposal belum bisa dimuat" action={<RetryWorkspaceRead />}>
          {result.status === 429
            ? 'Terlalu banyak percobaan. Coba lagi nanti.'
            : 'Muat ulang daftar proposal.'}
        </ErrorState>
      ) : outOfRange ? (
        <div className="border-t border-divider pt-2">
          <EmptyState
            icon={FileText}
            title="Halaman ini di luar jangkauan"
            action={
              <ButtonApp variant="soft" asChild>
                <Link href={pageOneHref} scroll={false}>
                  Kembali ke halaman 1
                </Link>
              </ButtonApp>
            }
          >
            Daftar proposal tidak punya halaman ini.
          </EmptyState>
        </div>
      ) : isEmpty ? (
        <div className="border-t border-divider pt-2">
          {hasFilter ? (
            <EmptyState
              icon={FileSearch}
              title="Tidak ada proposal yang cocok"
              action={
                <ButtonApp variant="soft" asChild>
                  <Link href={clearAllHref} scroll={false}>
                    Hapus filter
                  </Link>
                </ButtonApp>
              }
            >
              Coba ubah atau hapus filter untuk melihat proposal lain.
            </EmptyState>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="Belum ada proposal"
              action={
                <ButtonApp variant="soft" asChild>
                  <Link href="/" prefetch={false}>
                    Buka Dashboard
                  </Link>
                </ButtonApp>
              }
            >
              Jalankan cek agent dari Dashboard untuk membuat proposal baru.
            </EmptyState>
          )}
        </div>
      ) : (
        <>
          <ul role="list" className="divide-y divide-divider border-t border-divider">
            {items.map((proposal) => (
              <ProposalRow key={proposal.id} proposal={proposal} />
            ))}
          </ul>
          {meta ? (
            <ListPagination
              pathname="/proposals"
              query={paginationQuery}
              meta={meta}
              label="Halaman daftar proposal"
            />
          ) : null}
        </>
      )}
    </CardApp>
  );
}
