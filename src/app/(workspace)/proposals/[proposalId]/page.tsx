import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProposalActions } from '@/components/ProposalActions';
import { DataSkeleton, ForbiddenState, RetryState } from '@/components/data-state';
import { ListPagination } from '@/components/list-pagination';
import { ProposalFacts, SavedEmail, proposalGrid, proposalPanel } from '@/components/proposal-review-content';
import { textLinkClass } from '@/components/ui';
import { RetryWorkspaceRead } from '@/components/workspace-navigation';
import { auditActionLabel, historyPath, historyQuery } from '@/lib/api/audit-events';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { isProposal, proposalPath } from '@/lib/api/proposals';
import { formatDate, formatDateTime, statusLabel } from '@/lib/format';
import { nestRequest } from '@/lib/server/nest';
import type { AuditEvent, Profile, Proposal } from '@/lib/types';

export const metadata = { title: 'Tinjau proposal | Tagihin' };

const linkClass = `${textLinkClass} inline-flex min-h-target items-center text-small font-control`;
type HistoryQuery = ReturnType<typeof historyQuery>;

async function read<T>(path: string) {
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

async function History({ proposal, query }: { proposal: Proposal; query: HistoryQuery }) {
  const pathname = proposalPath(proposal.id);
  if (!query) return <p className="text-small">Halaman riwayat tidak valid. <Link href={pathname} className={linkClass}>Kembali ke halaman 1</Link></p>;

  const [result, profile] = await Promise.all([read<AuditEvent[]>(historyPath(proposal.id, query)), read<Profile>('/auth/me')]);
  if (result?.status === 403) return <p className="text-small text-warning">Anda tidak memiliki akses ke riwayat ini.</p>;
  const page = result?.body;
  if (!page?.meta) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-gutter gap-y-compact">
        <div className="space-y-unit">
          <p className="text-small font-control text-danger">Riwayat belum bisa dimuat</p>
          {result?.status === 429 && <p className="text-caption text-ink-muted">Terlalu banyak percobaan. Coba lagi nanti.</p>}
        </div>
        <RetryWorkspaceRead />
      </div>
    );
  }
  const userId = profile?.body?.data?.id;
  return (
    <div className="space-y-row">
      {page.meta.page > Math.max(1, page.meta.totalPages) ? <p className="text-small">Halaman riwayat di luar jangkauan.</p> : page.data.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-x-gutter gap-y-compact">
          <p className="text-small text-ink-muted">Belum ada riwayat</p>
          <Link href="/proposals" className={linkClass}>Semua proposal</Link>
        </div>
      ) : (
        <ol role="list" className="divide-y divide-divider">
          {page.data.map((event) => (
            <li key={event.id} className="space-y-unit py-row first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-gutter gap-y-unit">
                <div className="flex flex-wrap items-baseline gap-x-compact gap-y-unit">
                  <p className="text-small font-control">{auditActionLabel(event.action)}</p>
                  {event.version != null && <span className="rounded-indicator bg-surface-muted px-compact font-mono text-caption text-ink-muted">v{event.version}</span>}
                  <span className="text-caption text-ink-muted">oleh {actorLabel(event, userId)}</span>
                </div>
                <time dateTime={event.createdAt} className="font-mono text-caption text-ink-muted">{formatDateTime(event.createdAt)}</time>
              </div>
              {event.outcome && <p className="text-small text-ink-muted">{statusLabel(event.outcome, proposal.type)}</p>}
              {event.revision && (
                <details>
                  <summary className={`min-h-target w-fit max-w-full content-center text-small ${textLinkClass}`}>Lihat revisi v{event.revision.version}</summary>
                  <div className="space-y-row border-s border-divider ps-row text-small">
                    <p>{event.revision.reason}</p>
                    <ProposalFacts facts={event.revision.facts} />
                    {event.revision.dueOn && <p>Jatuh tempo: {formatDate(event.revision.dueOn)}</p>}
                    {(event.revision.emailSubject || event.revision.emailBody) && <SavedEmail email={event.revision} issuance={proposal.type === 'ISSUE_INVOICE'} />}
                  </div>
                </details>
              )}
            </li>
          ))}
        </ol>
      )}
      <ListPagination pathname={pathname} query={{ limit: query.limit }} meta={page.meta} label="Halaman riwayat proposal" />
    </div>
  );
}

function HistorySkeleton() {
  return <DataSkeleton shape="preview" label="Sedang memuat riwayat proposal." />;
}

async function ProposalReview({ id, query }: { id: string; query: HistoryQuery }) {
  if (!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(id)) notFound();
  const result = await read<Proposal>(proposalPath(id));
  if (result?.status === 404) notFound();
  if (result?.status === 403) {
    return <ForbiddenState title="Anda tidak memiliki akses ke proposal ini" action={<Link href="/" className={linkClass}>Kembali ke dashboard</Link>}>{null}</ForbiddenState>;
  }
  const proposal = result?.body?.data;
  if (!isProposal(proposal) || proposal.id !== id.toLowerCase()) {
    return (
      <RetryState appearance="quiet" title="Proposal belum bisa dimuat" action={<RetryWorkspaceRead />}>
        {result?.status === 429 && 'Terlalu banyak percobaan. Coba lagi nanti.'}
      </RetryState>
    );
  }

  return (
    <>
      <ProposalActions key={proposal.id} proposal={proposal} auditPath={historyPath(proposal.id, query ?? { page: '1', limit: '20' })} />
      <section className={`${proposalPanel} space-y-row`} aria-labelledby="proposal-history">
        <h2 id="proposal-history" className="border-b border-divider pb-row text-h3">Riwayat proposal</h2>
        <Suspense key={`${query?.page}:${query?.limit}`} fallback={<HistorySkeleton />}>
          <History proposal={proposal} query={query} />
        </Suspense>
      </section>
    </>
  );
}

function ReviewLoading() {
  return (
    <div className="space-y-section" aria-busy="true">
      <h1 className="text-h1">Tinjau proposal</h1>
      <div className={proposalGrid}>
        <DataSkeleton shape="summary" label="Sedang memuat versi dan bukti proposal." />
        <DataSkeleton shape="preview" label="Sedang memuat pratinjau tindakan." />
      </div>
      <HistorySkeleton />
    </div>
  );
}

export default async function ProposalDetailPage({ params, searchParams }: PageProps<'/proposals/[proposalId]'>) {
  const [{ proposalId }, search] = await Promise.all([params, searchParams]);
  return (
    <div className="@container mx-auto w-full max-w-5xl space-y-section wrap-anywhere [--control-border:var(--color-control-soft)] [--list-divider:var(--color-divider)]">
      <Suspense fallback={<ReviewLoading />}>
        <ProposalReview id={proposalId} query={historyQuery(search)} />
      </Suspense>
    </div>
  );
}
