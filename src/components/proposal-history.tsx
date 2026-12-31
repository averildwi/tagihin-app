import { CardApp } from '@/components/tagihin/card-app';
import { ListPagination } from '@/components/tagihin/list-pagination';
import { StatusBadge } from '@/components/tagihin/status-badge';
import { TextActionLink } from '@/components/tagihin/action-link';
import { RetryWorkspaceRead } from '@/components/workspace-navigation';
import { auditActionLabel, historyPath } from '@/lib/api/audit-events';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { formatDate, formatDateTime } from '@/lib/format';
import { nestRequest } from '@/lib/server/nest';
import type { AuditEvent, Profile, Proposal } from '@/lib/types';
import { ProposalFactList, SavedEmailPreview } from './proposal-review-content';

export type ProposalHistoryQuery = { page: string; limit: string } | null;

async function readResult<T>(path: string) {
  try {
    return await nestRequest<T>(path);
  } catch (error) {
    if (error instanceof NetworkError || error instanceof ProtocolError) return null;
    throw error;
  }
}

function actorLabel(event: AuditEvent, userId?: string) {
  if (userId && event.actorUserId === userId) return 'Anda';
  if (event.actorKind === 'OWNER') return 'Pemilik workspace';
  if (event.actorKind === 'AGENT') return 'Agent';
  if (event.actorKind === 'SYSTEM') return 'Sistem';
  return 'Pelaku tidak diketahui';
}

export function ProposalHistorySkeleton() {
  return (
    <CardApp id="proposal-history-loading" title="Riwayat" aria-busy="true">
      <p role="status" className="sr-only">
        Sedang memuat riwayat proposal.
      </p>
      <div aria-hidden="true" className="flex flex-col gap-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="border-t border-divider pt-3 first:border-t-0 first:pt-0">
            <div className="h-4 w-40 rounded-control bg-surface-muted motion-safe:animate-[skeleton-pulse_1200ms_ease-in-out_infinite_alternate]" />
            <div className="mt-2 h-3.5 w-56 max-w-full rounded-control bg-surface-muted" />
          </div>
        ))}
      </div>
    </CardApp>
  );
}

export async function ProposalHistory({
  proposal,
  query,
}: {
  proposal: Proposal;
  query: ProposalHistoryQuery;
}) {
  const pathname = `/proposals/${encodeURIComponent(proposal.id)}`;
  const limitQuery = query && query.limit !== '20' ? { limit: query.limit } : {};

  if (!query) {
    return (
      <CardApp id="proposal-history" title="Riwayat">
        <div className="flex flex-wrap items-center gap-2 text-small text-ink-muted">
          <span>Halaman riwayat tidak valid.</span>
          <TextActionLink href={pathname}>Kembali ke halaman 1</TextActionLink>
        </div>
      </CardApp>
    );
  }

  const [result, profile] = await Promise.all([
    readResult<AuditEvent[]>(historyPath(proposal.id, query)),
    readResult<Profile>('/auth/me'),
  ]);

  if (result?.status === 403) {
    return (
      <CardApp id="proposal-history" title="Riwayat">
        <p className="text-small text-warning">Anda tidak memiliki akses ke riwayat ini.</p>
      </CardApp>
    );
  }

  const page = result?.body;
  if (!page?.meta) {
    return (
      <CardApp id="proposal-history" title="Riwayat">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-small font-semibold text-danger">Riwayat belum bisa dimuat</p>
            {result?.status === 429 ? (
              <p className="text-[0.78125rem] leading-4 text-ink-muted">
                Terlalu banyak percobaan. Coba lagi nanti.
              </p>
            ) : null}
          </div>
          <RetryWorkspaceRead />
        </div>
      </CardApp>
    );
  }

  const userId = profile?.body?.data?.id;
  const outOfRange = page.meta.page > Math.max(1, page.meta.totalPages);

  return (
    <CardApp id="proposal-history" title="Riwayat">
      {outOfRange ? (
        <>
          <p className="text-small text-ink-muted">Halaman riwayat di luar jangkauan.</p>
          <div className="mt-3">
            <ListPagination
              pathname={pathname}
              query={limitQuery}
              meta={page.meta}
              label="Halaman riwayat proposal"
            />
          </div>
        </>
      ) : page.data.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-small text-ink-muted">Belum ada riwayat</p>
          <TextActionLink href="/proposals">Semua proposal</TextActionLink>
        </div>
      ) : (
        <>
          <ul role="list" className="flex flex-col">
            {page.data.map((event) => (
              <li
                key={event.id}
                className="flex flex-col gap-1 border-t border-divider py-3 first:border-t-0 first:pt-0 last:pb-0 tablet:flex-row tablet:items-start tablet:justify-between tablet:gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[0.875rem] leading-[1.35] font-semibold text-ink">
                      {auditActionLabel(event.action)}
                    </span>
                    {event.outcome ? (
                      <StatusBadge value={event.outcome} proposalType={proposal.type} />
                    ) : null}
                    {event.version != null ? (
                      <span className="inline-flex min-h-6 items-center rounded-pill bg-surface-muted px-2 py-0.5 font-mono text-caption leading-4 font-medium text-ink-muted">
                        v{event.version}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-small leading-[1.45] text-ink-muted wrap-anywhere">
                    oleh {actorLabel(event, userId)}
                    {event.version != null ? ` · Versi ${event.version}` : ''}
                  </p>
                  {event.revision ? (
                    <details className="mt-1.5">
                      <summary className="inline-flex min-h-target cursor-pointer items-center text-[0.84375rem] leading-none font-semibold text-primary underline-offset-4 hover:underline focus-visible:underline">
                        Lihat revisi v{event.revision.version}
                      </summary>
                      <div className="mt-1 space-y-2 border-l-2 border-divider pl-3.5 text-small">
                        <p className="text-ink wrap-anywhere">{event.revision.reason}</p>
                        <ProposalFactList facts={event.revision.facts} />
                        {event.revision.dueOn ? (
                          <p className="text-ink-secondary">
                            Jatuh tempo invoice: <b className="font-semibold">{formatDate(event.revision.dueOn)}</b>
                          </p>
                        ) : null}
                        {event.revision.emailSubject || event.revision.emailBody ? (
                          <SavedEmailPreview
                            email={event.revision}
                            issuance={proposal.type === 'ISSUE_INVOICE'}
                          />
                        ) : null}
                      </div>
                    </details>
                  ) : null}
                </div>
                <time
                  dateTime={event.createdAt}
                  className="shrink-0 text-[0.78125rem] leading-[1.45] text-ink-muted tabular-nums tablet:max-w-[11rem] tablet:text-right"
                >
                  {formatDateTime(event.createdAt)}
                </time>
              </li>
            ))}
          </ul>
          <div className="mt-3">
            <ListPagination
              pathname={pathname}
              query={limitQuery}
              meta={page.meta}
              label="Halaman riwayat proposal"
            />
          </div>
        </>
      )}
    </CardApp>
  );
}
