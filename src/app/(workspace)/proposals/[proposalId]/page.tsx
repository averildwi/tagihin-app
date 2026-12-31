import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProposalActions } from '@/components/ProposalActions';
import { ProposalHistory, type ProposalHistoryQuery } from '@/components/proposal-history';
import { ButtonApp } from '@/components/tagihin/button-app';
import { ErrorState, ForbiddenState, Skeleton } from '@/components/tagihin/states';
import { RetryWorkspaceRead } from '@/components/workspace-navigation';
import { historyPath, historyQuery } from '@/lib/api/audit-events';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { isProposal, proposalPath } from '@/lib/api/proposals';
import { nestRequest, type NestResult } from '@/lib/server/nest';
import type { Proposal } from '@/lib/types';

export const metadata = { title: 'Tinjau proposal | Tagihin' };

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

async function readBlock<T>(request: Promise<NestResult<T>>): Promise<NestResult<T>> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof NetworkError || error instanceof ProtocolError) {
      return { ok: false, status: 502, body: null };
    }
    throw error;
  }
}

function ForbiddenView() {
  return (
    <div className="grid place-items-center py-8">
      <ForbiddenState
        title="Anda tidak memiliki akses ke proposal ini"
        action={
          <ButtonApp asChild>
            <Link href="/" prefetch={false}>
              Kembali ke dashboard
            </Link>
          </ButtonApp>
        }
      />
    </div>
  );
}

function LoadError({ status }: { status: number }) {
  return (
    <div className="grid min-h-[40svh] place-items-center py-8">
      <ErrorState title="Proposal belum bisa dimuat" action={<RetryWorkspaceRead />}>
        {status === 429
          ? 'Terlalu banyak percobaan. Coba lagi nanti.'
          : 'Muat ulang data proposal.'}
      </ErrorState>
    </div>
  );
}

async function ProposalReview({
  id,
  query,
}: {
  id: string;
  query: ProposalHistoryQuery;
}) {
  if (!UUID.test(id)) notFound();
  const result = await readBlock(nestRequest<Proposal>(proposalPath(id)));
  if (result.status === 404) notFound();
  if (result.status === 403) return <ForbiddenView />;
  const proposal = result.body?.data;
  if (!result.ok || !isProposal(proposal) || proposal.id !== id.toLowerCase()) {
    return <LoadError status={result.status} />;
  }

  const auditQuery = query ?? { page: '1', limit: '20' };

  return (
    <ProposalActions
      proposal={proposal}
      auditPath={historyPath(proposal.id, auditQuery)}
      history={
        <Suspense
          key={`${query?.page ?? 'invalid'}:${query?.limit ?? 'invalid'}`}
          fallback={<ProposalHistorySkeletonCard />}
        >
          <ProposalHistory proposal={proposal} query={query} />
        </Suspense>
      }
    />
  );
}

function ProposalHistorySkeletonCard() {
  return (
    <div
      aria-busy="true"
      className="min-w-0 rounded-card bg-surface px-4 pt-[18px] pb-3.5 shadow-card tablet:px-6 tablet:pt-6 tablet:pb-5"
    >
      <p role="status" className="sr-only">
        Sedang memuat riwayat proposal.
      </p>
      <div aria-hidden="true">
        <h2 className="text-h2 text-ink">Riwayat</h2>
        <div className="mt-4 flex flex-col gap-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="border-t border-divider pt-3 first:border-t-0 first:pt-0">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="mt-2 h-3.5 w-56 max-w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ReviewLoading() {
  return (
    <div className="page-enter" aria-busy="true">
      <p role="status" className="sr-only">
        Sedang memuat proposal.
      </p>
      <div aria-hidden="true">
        <Skeleton className="mb-3.5 h-11 w-36" />
        <div className="mb-5">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="mt-2 h-8 w-56 max-w-full" />
          <Skeleton className="mt-2 h-4 w-72 max-w-full" />
        </div>
        <div className="grid items-start gap-5 min-[1100px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-5">
            <Skeleton className="h-[220px] rounded-card" />
            <Skeleton className="h-[260px] rounded-card" />
          </div>
          <Skeleton className="h-[220px] rounded-card" />
        </div>
      </div>
    </div>
  );
}

export default async function ProposalDetailPage({
  params,
  searchParams,
}: PageProps<'/proposals/[proposalId]'>) {
  const [{ proposalId }, search] = await Promise.all([params, searchParams]);
  return (
    <Suspense fallback={<ReviewLoading />}>
      <ProposalReview id={proposalId} query={historyQuery(search as Record<string, string | string[] | undefined>)} />
    </Suspense>
  );
}
