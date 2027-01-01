import { Suspense } from 'react';
import Link from 'next/link';
import { ProposalFilter } from '@/components/proposal-filter';
import { ProposalsList } from '@/components/proposals-list';
import { ButtonApp } from '@/components/tagihin/button-app';
import { CardApp } from '@/components/tagihin/card-app';
import { PageHeaderApp } from '@/components/tagihin/page-header-app';
import { ForbiddenState, Skeleton } from '@/components/tagihin/states';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import {
  PROPOSAL_DEFAULT_LIMIT,
  isProposalSummary,
  proposalsApiPath,
  proposalsHref,
  proposalsParse,
  type ProposalsFilter,
  type ProposalsListResult,
  type ProposalsParse,
  type ProposalsQuery,
} from '@/lib/api/proposals';
import { nestRequest, type NestResult } from '@/lib/server/nest';
import type { Proposal } from '@/lib/types';

export const metadata = { title: 'Proposals | Tagihin' };

const DESCRIPTION = 'Review rekomendasi agent sebelum ada invoice atau email yang dikirim.';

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
        title="Anda tidak memiliki akses ke data ini"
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

function filterFromQuery(query: ProposalsQuery): ProposalsFilter {
  return {
    ...(query.status ? { status: query.status } : {}),
    ...(query.type ? { type: query.type } : {}),
    ...(query.invoiceId ? { invoiceId: query.invoiceId } : {}),
    ...(query.milestoneId ? { milestoneId: query.milestoneId } : {}),
  };
}

function filterKey(filter: ProposalsFilter) {
  return [filter.status ?? '', filter.type ?? '', filter.invoiceId ?? '', filter.milestoneId ?? ''].join(
    '|',
  );
}

async function Proposals({ parsed }: { parsed: ProposalsParse }) {
  const result =
    parsed.kind === 'ok'
      ? await readBlock(nestRequest<Proposal[]>(proposalsApiPath(parsed.query)))
      : null;

  if (result?.status === 403) return <ForbiddenView />;

  const items = result?.body?.data;
  const meta = result?.body?.meta;
  const listOk = Boolean(result?.ok && Array.isArray(items) && items.every(isProposalSummary) && meta);

  let list: ProposalsListResult;
  if (parsed.kind === 'invalid' || result?.status === 400) {
    list = { kind: 'invalid' };
  } else if (listOk && items && meta) {
    list = { kind: 'ok', items, meta };
  } else {
    list = { kind: 'error', status: result?.status ?? 502 };
  }

  const filter: ProposalsFilter = parsed.kind === 'ok' ? filterFromQuery(parsed.query) : {};
  const limit = parsed.kind === 'ok' ? parsed.query.limit : String(PROPOSAL_DEFAULT_LIMIT);
  const customLimit = limit === String(PROPOSAL_DEFAULT_LIMIT) ? undefined : limit;
  const hasFilter = Boolean(filter.status || filter.type || filter.invoiceId || filter.milestoneId);
  const filteredEmpty = Boolean(list.kind === 'ok' && list.meta.total === 0 && hasFilter);
  const contextTitle = filter.invoiceId
    ? 'Untuk invoice ini'
    : filter.milestoneId
      ? 'Untuk milestone ini'
      : null;
  const clearAllHref = proposalsHref({ limit: customLimit });
  const clearStatusTypeHref = proposalsHref({
    invoiceId: filter.invoiceId,
    milestoneId: filter.milestoneId,
    limit: customLimit,
  });
  const clearContextHref = proposalsHref({
    status: filter.status,
    type: filter.type,
    limit: customLimit,
  });

  return (
    <div className="page-enter">
      <PageHeaderApp title="Proposals" description={DESCRIPTION} />
      <div className="mt-5 flex flex-col gap-4">
        {parsed.kind !== 'invalid' ? (
          <ProposalFilter
            key={filterKey(filter)}
            filter={filter}
            limit={limit}
            clearStatusTypeHref={clearStatusTypeHref}
            clearContextHref={clearContextHref}
            showReset={Boolean(filter.status || filter.type) && !filteredEmpty}
            contextTitle={contextTitle}
          />
        ) : null}
        <ProposalsList filter={filter} limit={limit} result={list} clearAllHref={clearAllHref} />
      </div>
    </div>
  );
}

function ProposalsLoading() {
  return (
    <div className="page-enter" aria-busy="true">
      <PageHeaderApp title="Proposals" description={DESCRIPTION} />
      <p role="status" className="sr-only">
        Sedang memuat daftar proposal.
      </p>
      <div className="mt-5 flex flex-col gap-4">
        <div aria-hidden="true" className="flex flex-col gap-3">
          <div className="grid grid-cols-1 items-end gap-3 min-[768px]:grid-cols-2">
            {Array.from({ length: 2 }, (_, index) => (
              <div key={index}>
                <Skeleton className="h-4 w-20" />
                <Skeleton className="mt-2 h-11 w-full" />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-11 w-24" />
            <Skeleton className="h-11 w-28" />
          </div>
        </div>
        <CardApp aria-busy="true" className="min-w-0">
          <div aria-hidden="true">
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-6 w-7 rounded-pill" />
            </div>
            <div className="mt-4 border-t border-divider">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="border-b border-divider py-4 last:border-b-0"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-6 w-10 rounded-pill" />
                    <Skeleton className="h-6 w-32 rounded-pill" />
                  </div>
                  <Skeleton className="mt-2.5 h-3.5 w-full max-w-[560px]" />
                  <Skeleton className="mt-1.5 h-3.5 w-2/3 max-w-[360px]" />
                  <div className="mt-3 flex items-center justify-between gap-4">
                    <Skeleton className="h-3.5 w-44" />
                    <Skeleton className="h-11 w-20" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between gap-4 border-t border-divider pt-gutter">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-11 w-44" />
            </div>
          </div>
        </CardApp>
      </div>
    </div>
  );
}

export default async function ProposalsPage({ searchParams }: PageProps<'/proposals'>) {
  const parsed = proposalsParse(await searchParams);
  return (
    <Suspense fallback={<ProposalsLoading />}>
      <Proposals parsed={parsed} />
    </Suspense>
  );
}
