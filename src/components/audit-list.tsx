import Link from 'next/link';
import { FileSearch, FileText, History } from 'lucide-react';
import { BadgeApp } from './tagihin/badge-app';
import { ButtonApp } from './tagihin/button-app';
import { CardApp } from './tagihin/card-app';
import { ListPagination } from './tagihin/list-pagination';
import { EmptyState, ErrorState } from './tagihin/states';
import { StatusBadge } from './tagihin/status-badge';
import { TextActionLink } from './tagihin/action-link';
import { RetryWorkspaceRead } from './workspace-navigation';
import {
  AUDIT_DEFAULT_LIMIT,
  auditActionLabel,
  auditActorLabel,
  auditHref,
  type AuditFilter,
  type AuditListResult,
} from '@/lib/api/audit-events';
import { formatDateTime } from '@/lib/format';
import type { AuditEvent } from '@/lib/types';

function HistoryListRow({ event, userId }: { event: AuditEvent; userId?: string }) {
  const actionLabel = auditActionLabel(event.action);
  const time = formatDateTime(event.createdAt);
  const email = event.action === 'EMAIL_DISPATCHED';

  return (
    <li className="grid grid-cols-1 gap-x-6 gap-y-2 py-4 min-[1024px]:grid-cols-[minmax(0,1fr)_auto] min-[1024px]:items-start">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <span className="text-[0.875rem] leading-[1.35] font-semibold text-ink wrap-anywhere">
            {actionLabel}
          </span>
          {event.outcome ? (
            <StatusBadge
              value={event.outcome}
              proposalType={email ? 'ISSUE_INVOICE' : undefined}
            />
          ) : null}
          {event.version != null ? (
            <span className="inline-flex min-h-6 items-center rounded-pill bg-surface-muted px-2 py-0.5 font-mono text-caption leading-4 font-medium text-ink-muted">
              v{event.version}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-[0.8125rem] leading-[1.45] text-ink-muted wrap-anywhere">
          oleh {auditActorLabel(event, userId)}
          {event.version != null ? ` · Versi ${event.version}` : ''}
        </p>
      </div>
      <div className="flex flex-col gap-1 min-[1024px]:items-end">
        <time
          dateTime={event.createdAt}
          className="text-[0.78125rem] leading-[1.45] text-ink-muted tabular-nums min-[1024px]:text-right"
        >
          {time}
        </time>
        {event.proposalId ? (
          <TextActionLink
            href={`/proposals/${encodeURIComponent(event.proposalId)}`}
            className="w-full justify-between min-[1024px]:w-auto"
          >
            Buka proposal
            <span className="sr-only">
              {' '}
              untuk {actionLabel} {time}
            </span>
          </TextActionLink>
        ) : null}
      </div>
    </li>
  );
}

export function AuditList({
  filter,
  limit,
  result,
  userId,
}: {
  filter: AuditFilter;
  limit: string;
  result: AuditListResult;
  userId?: string;
}) {
  const hasFilter = Boolean(filter.proposalId);
  const customLimit = limit === String(AUDIT_DEFAULT_LIMIT) ? undefined : limit;
  const pageOneHref = auditHref({ ...filter, limit: customLimit });
  const clearContextHref = auditHref({ limit: customLimit });
  const paginationQuery = { ...filter, ...(customLimit ? { limit: customLimit } : {}) };
  const meta = result.kind === 'ok' ? result.meta : null;
  const items = result.kind === 'ok' ? result.items : [];
  const outOfRange = Boolean(meta && meta.page > Math.max(1, meta.totalPages));
  const isEmpty = Boolean(meta && meta.total === 0 && items.length === 0);

  return (
    <CardApp
      id="audit-list"
      title={
        <span className="flex items-center gap-2">
          Riwayat tindakan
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
              <Link href="/audit" scroll={false}>
                Hapus filter
              </Link>
            </ButtonApp>
          }
        >
          Hapus filter untuk melanjutkan.
        </ErrorState>
      ) : result.kind === 'error' ? (
        <ErrorState title="Riwayat tindakan belum bisa dimuat" action={<RetryWorkspaceRead />}>
          {result.status === 429
            ? 'Terlalu banyak percobaan. Coba lagi nanti.'
            : 'Muat ulang riwayat tindakan.'}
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
            Riwayat tindakan tidak punya halaman ini.
          </EmptyState>
        </div>
      ) : isEmpty ? (
        <div className="border-t border-divider pt-2">
          {hasFilter ? (
            <EmptyState
              icon={FileSearch}
              title="Belum ada riwayat untuk proposal ini."
              action={
                <ButtonApp variant="soft" asChild>
                  <Link href={clearContextHref} scroll={false}>
                    Hapus filter
                  </Link>
                </ButtonApp>
              }
            >
              Hapus filter untuk melihat riwayat tindakan lainnya.
            </EmptyState>
          ) : (
            <EmptyState
              icon={History}
              title="Belum ada riwayat tindakan."
              action={
                <ButtonApp variant="soft" asChild>
                  <Link href="/" prefetch={false}>
                    Buka Dashboard
                  </Link>
                </ButtonApp>
              }
            >
              Tindakan agent, persetujuan, dan pengiriman akan tercatat di sini.
            </EmptyState>
          )}
        </div>
      ) : (
        <>
          <ul role="list" className="divide-y divide-divider border-t border-divider">
            {items.map((event) => (
              <HistoryListRow key={event.id} event={event} userId={userId} />
            ))}
          </ul>
          {meta ? (
            <ListPagination
              pathname="/audit"
              query={paginationQuery}
              meta={meta}
              label="Halaman riwayat tindakan"
            />
          ) : null}
        </>
      )}
    </CardApp>
  );
}
