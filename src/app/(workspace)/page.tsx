import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight, ClipboardList, ListChecks } from 'lucide-react';
import {
  AgentCheckButton,
  AgentCheckFeedback,
  AgentCheckProvider,
  AgentCheckTrigger,
} from '@/components/agent-check-button';
import { QueueFilter } from '@/components/queue-filter';
import { LogoutButton } from '@/components/LogoutButton';
import { RetryWorkspaceRead } from '@/components/workspace-navigation';
import { BadgeApp } from '@/components/tagihin/badge-app';
import { ButtonApp } from '@/components/tagihin/button-app';
import { CardApp } from '@/components/tagihin/card-app';
import { cn } from '@/components/tagihin/cn';
import { FitAmount } from '@/components/tagihin/fit-amount';
import { ListPagination } from '@/components/tagihin/list-pagination';
import { PageHeaderApp } from '@/components/tagihin/page-header-app';
import { EmptyState, ErrorState, ForbiddenState, Skeleton } from '@/components/tagihin/states';
import {
  proposalTypeLabel,
  statusBadgeMeta,
} from '@/components/tagihin/status-badge';
import { TextActionLink } from '@/components/tagihin/action-link';
import { queueQuery, queueTarget, readQueue } from '@/lib/api/action-queues';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { incomeFields, readIncomeSummary } from '@/lib/api/income-summaries';
import { formatDate, formatIdr, statusLabel } from '@/lib/format';
import { nestRequest, type NestResult } from '@/lib/server/nest';
import type { ActionQueueItem, IncomeSummary, Proposal } from '@/lib/types';

export const metadata = { title: 'Dashboard | Tagihin' };

type Query = ReturnType<typeof queueQuery>;

const kindTone: Record<string, string> = {
  REVIEW_PAYMENT: 'text-info',
  REVIEW_PROPOSAL: 'text-primary',
  RECONCILE_PAYMENT: 'text-warning',
  BILL_MILESTONE: 'text-success',
};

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

function ReadFailure({ status, name }: { status: number; name: string }) {
  return (
    <ErrorState action={<RetryWorkspaceRead />}>
      {status === 429 ? 'Terlalu banyak percobaan. Coba lagi nanti.' : `Muat ulang ${name}.`}
    </ErrorState>
  );
}

function DashboardHeading() {
  return (
    <PageHeaderApp
      className="min-w-0 flex-1"
      title="Dashboard"
      description="Ringkasan tagihan dan antrean tindakan workspace kamu."
    />
  );
}

function MoneyBlock({ summary }: { summary: NestResult<IncomeSummary> }) {
  return (
    <section aria-labelledby="summary-title">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2.5">
        <h2
          id="summary-title"
          className="text-[1.03125rem] leading-6 font-[640] tracking-[-0.015em] text-ink"
        >
          Ringkasan nominal
        </h2>
        <span className="font-mono text-caption leading-4 text-ink-muted">IDR · WIB</span>
      </div>
      {!summary.body ? (
        <ReadFailure status={summary.status} name="ringkasan nominal" />
      ) : (
        <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1.35fr)] gap-x-8 gap-y-5 rounded-panel bg-surface px-7 py-6 shadow-panel max-[1099.98px]:grid-cols-1 max-[739.98px]:gap-[18px] max-[739.98px]:rounded-[18px] max-[739.98px]:p-5">
          <div className="min-w-0 self-center">
            <p className="flex items-center gap-2 text-[0.84375rem] leading-[1.5] font-[550] text-ink-muted">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-pill bg-primary" />
              Tercatat
            </p>
            <div className="mt-3 min-w-0">
              <FitAmount
                value={formatIdr(summary.body.data.recordedIdr)}
                className="text-stat-xl leading-[1.02] max-[739.98px]:text-[2.25rem] max-[739.98px]:leading-[1.02]"
              />
            </div>
            <p className="mt-3 text-small leading-[1.5] text-ink-muted">
              Pendapatan yang sudah tercatat di workspace ini.
            </p>
          </div>
          <dl className="grid min-w-0 grid-cols-2 content-center gap-x-6 gap-y-4 border-l border-divider pl-7 max-[1099.98px]:border-l-0 max-[1099.98px]:pl-0 max-[739.98px]:gap-x-4 max-[739.98px]:gap-y-3.5">
            {incomeFields.slice(1).map(([field, label]) => (
              <div key={field} className="min-w-0">
                <dt className="text-[0.78125rem] leading-[1.35] text-ink-muted">{label}</dt>
                <dd className="mt-2 min-w-0">
                  <FitAmount
                    value={formatIdr(summary.body?.data[field])}
                    className="text-stat-md leading-[1.15] max-[739.98px]:text-[1.125rem] max-[739.98px]:leading-[1.15] max-[419.98px]:text-[1.0625rem]"
                  />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}

function QueueRow({ item }: { item: ActionQueueItem }) {
  const target = queueTarget(item);
  const reconciliation = item.reconciliationStatus ? statusBadgeMeta(item.reconciliationStatus) : null;
  const hasMeta = item.amountIdr != null || item.dueOn != null || reconciliation != null;

  return (
    <li className="grid min-h-[76px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 rounded-row bg-surface py-4 pr-4 pl-[18px] shadow-row transition-shadow duration-140 hover:ring-1 hover:ring-border-strong max-[419.98px]:grid-cols-1 max-[419.98px]:gap-y-1 max-[419.98px]:pt-3.5 max-[419.98px]:pb-3 max-[419.98px]:pr-3.5 max-[419.98px]:pl-4">
      <div className="min-w-0">
        <span
          className={cn(
            'inline-flex items-center gap-[7px] text-caption leading-4 font-semibold tracking-[0.005em]',
            kindTone[item.kind] ?? 'text-ink-muted',
          )}
        >
          <span aria-hidden="true" className="size-[7px] shrink-0 rounded-pill bg-current" />
          {statusLabel(item.kind)}
        </span>
        <p className="mt-[5px] text-[0.9375rem] leading-[1.35] font-semibold tracking-[-0.005em] text-ink wrap-anywhere">
          {item.title}
        </p>
        {hasMeta ? (
          <p className="mt-1 text-small leading-[1.35] text-ink-muted tabular-nums wrap-anywhere">
            {item.amountIdr != null ? (
              <b className="font-[550] text-ink-secondary">{formatIdr(item.amountIdr)}</b>
            ) : null}
            {item.amountIdr != null && item.dueOn != null ? ' · ' : null}
            {item.dueOn != null ? <>Jatuh tempo {formatDate(item.dueOn)}</> : null}
            {reconciliation != null ? (
              <span
                className={cn(
                  'ml-2 font-[550]',
                  reconciliation.tone === 'warning'
                    ? 'text-warning'
                    : reconciliation.tone === 'danger'
                      ? 'text-danger'
                      : 'text-ink-muted',
                )}
              >
                · {reconciliation.label}
              </span>
            ) : null}
          </p>
        ) : null}
      </div>
      {target ? (
        <Link
          href={target.href}
          prefetch={false}
          className="group inline-flex min-h-target items-center justify-self-end rounded-[11px] bg-surface px-3 text-[0.84375rem] leading-none font-semibold whitespace-nowrap text-ink shadow-row transition-colors duration-140 hover:bg-accent-soft hover:text-accent-ink focus-visible:bg-accent-soft max-[419.98px]:-ml-1.5 max-[419.98px]:justify-self-start"
        >
          Buka
          <span className="sr-only">: {item.title}</span>
          <ArrowRight
            className="ml-1.5 size-4 shrink-0 transition-transform duration-140 motion-safe:group-hover:translate-x-0.5"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </Link>
      ) : null}
    </li>
  );
}

function QueueBlock({
  query,
  result,
}: {
  query: Query;
  result: NestResult<ActionQueueItem[]> | null;
}) {
  const items = result?.body?.data;
  const meta = result?.body?.meta;
  const invalid = !query || result?.status === 400;
  const resetHref = query ? (query.limit !== '20' ? `/?limit=${query.limit}` : '/') : '/';
  const resetAction = (
    <ButtonApp variant="soft" asChild>
      <Link href={resetHref} scroll={false}>
        Hapus filter
      </Link>
    </ButtonApp>
  );

  if (invalid) {
    return (
      <section aria-labelledby="queue-title" className="min-w-0">
        <div className="mb-3 flex items-center gap-2 px-0.5">
          <h2
            id="queue-title"
            className="text-[1.03125rem] leading-6 font-[640] tracking-[-0.015em] text-ink"
          >
            Antrean tindakan
          </h2>
        </div>
        <ErrorState
          title="Filter tidak valid. Hapus filter untuk melanjutkan."
          action={resetAction}
        />
      </section>
    );
  }

  return (
    <section aria-labelledby="queue-title" className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-0.5 max-[739.98px]:mb-2.5 max-[739.98px]:flex-col max-[739.98px]:items-start max-[739.98px]:gap-2.5">
        <h2
          id="queue-title"
          className="flex items-center gap-2 text-[1.03125rem] leading-6 font-[640] tracking-[-0.015em] text-ink"
        >
          Antrean tindakan
          {meta ? (
            <BadgeApp className="h-6 min-w-6 justify-center px-2 font-sans text-caption leading-none text-ink-secondary tabular-nums">
              {meta.total}
            </BadgeApp>
          ) : null}
        </h2>
        {query ? (
          <QueueFilter key={query.kind ?? 'all'} kind={query.kind} limit={query.limit} />
        ) : null}
      </div>

      {!items || !meta ? (
        <ReadFailure status={result?.status ?? 502} name="antrean tindakan" />
      ) : (
        <>
          {meta.page > Math.max(1, meta.totalPages) ? (
            <div className="rounded-row bg-surface shadow-row">
              <EmptyState
                icon={ListChecks}
                title="Halaman ini di luar jangkauan"
                action={
                  <ButtonApp variant="soft" asChild>
                    <Link href={resetHref} scroll={false}>
                      Kembali ke halaman 1
                    </Link>
                  </ButtonApp>
                }
              >
                Antrean tidak punya halaman ini.
              </EmptyState>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-row bg-surface shadow-row">
              <EmptyState
                icon={ListChecks}
                title="Belum ada aksi yang perlu ditinjau"
                action={query.kind ? resetAction : <AgentCheckTrigger />}
              >
                {query.kind
                  ? 'Hapus filter untuk melihat semua antrean.'
                  : 'Jalankan cek agent untuk memeriksa pekerjaan terbaru.'}
              </EmptyState>
            </div>
          ) : (
            <ol role="list" className="flex flex-col gap-3">
              {items.map((item, index) => (
                <QueueRow
                  key={`${item.kind}-${item.eventId ?? item.proposalId ?? item.invoiceId ?? item.milestoneId ?? index}`}
                  item={item}
                />
              ))}
            </ol>
          )}
          <div className="mt-3">
            <ListPagination
              pathname="/"
              query={query}
              meta={meta}
              label="Halaman antrean tindakan"
              bordered={false}
            />
          </div>
        </>
      )}
    </section>
  );
}

function PreviewBlock({ result }: { result: NestResult<Proposal[]> }) {
  const proposals = result.body?.data;
  const count = proposals?.length;

  return (
    <CardApp
      id="pending-proposals"
      className="min-w-0"
      title={
        <span className="flex items-center gap-2">
          Proposal menunggu
          {typeof count === 'number' ? (
            <BadgeApp className="h-6 min-w-6 justify-center px-2 font-sans text-caption leading-none text-ink-secondary tabular-nums">
              {count}
            </BadgeApp>
          ) : null}
        </span>
      }
      action={
        <TextActionLink href="/proposals?status=ADVISORY" edge="end">
          Lihat saran agent
        </TextActionLink>
      }
    >
      {!proposals ? (
        <ReadFailure status={result.status} name="proposal menunggu" />
      ) : proposals.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Belum ada proposal menunggu"
          action={
            <ButtonApp variant="soft" asChild>
              <Link href="/proposals" prefetch={false}>
                Lihat semua proposal
              </Link>
            </ButtonApp>
          }
        >
          Jalankan cek agent untuk memeriksa pekerjaan terbaru.
        </EmptyState>
      ) : (
        <>
          <ul className="border-t border-divider">
            {proposals.map((proposal) => (
              <li
                key={proposal.id}
                className="border-b border-divider py-3 last:border-b-0 last:pb-0"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[0.78125rem] leading-4 font-semibold text-ink-secondary">
                    {proposalTypeLabel(proposal.type)}
                  </span>
                  <span className="ml-auto inline-flex min-h-6 items-center rounded-pill bg-surface-muted px-2 py-0.5 font-mono text-caption leading-4 font-medium text-ink-muted">
                    v{proposal.version}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-[0.875rem] leading-[1.45] text-ink-secondary wrap-anywhere">
                  {proposal.reason}
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2.5 gap-y-0.5">
                  {proposal.dueOn ? (
                    <span className="text-[0.78125rem] leading-4 text-ink-muted tabular-nums">
                      Jatuh tempo {formatDate(proposal.dueOn)}
                    </span>
                  ) : (
                    <span />
                  )}
                  <TextActionLink
                    href={`/proposals/${encodeURIComponent(proposal.id)}`}
                    edge="end"
                  >
                    Tinjau
                  </TextActionLink>
                </div>
              </li>
            ))}
          </ul>
          <div className="pt-1">
            <TextActionLink href="/proposals" edge="start">
              Lihat semua proposal
            </TextActionLink>
          </div>
        </>
      )}
    </CardApp>
  );
}

async function Dashboard({ query }: { query: Query }) {
  const [summary, queue, preview] = await Promise.all([
    readBlock(readIncomeSummary()),
    query ? readBlock(readQueue(query)) : null,
    readBlock(nestRequest<Proposal[]>('/proposals?status=PENDING&page=1&limit=5')),
  ]);
  if ([summary, queue, preview].some((block) => block?.status === 403)) {
    return (
      <div className="grid place-items-center py-8">
        <ForbiddenState
          title="Anda tidak memiliki akses ke Dashboard"
          action={<LogoutButton variant="soft" />}
        />
      </div>
    );
  }
  const readsReady = Boolean(queue?.ok && preview.ok);

  return (
    <AgentCheckProvider readsReady={readsReady}>
      <div className="page-enter">
        <div className="flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between">
          <DashboardHeading />
          <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 tablet:w-auto tablet:shrink-0 tablet:justify-end">
            <AgentCheckButton />
          </div>
        </div>
        <AgentCheckFeedback />
        <div className="mt-6">
          <MoneyBlock summary={summary} />
        </div>
        <div className="mt-6 grid items-start gap-5 min-[1100px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <QueueBlock query={query} result={queue} />
          <PreviewBlock result={preview} />
        </div>
      </div>
    </AgentCheckProvider>
  );
}

function DashboardLoading() {
  return (
    <div className="page-enter" aria-busy="true">
      <DashboardHeading />
      <div className="mt-6">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h2 className="text-[1.03125rem] leading-6 font-[640] tracking-[-0.015em] text-ink">
            Ringkasan nominal
          </h2>
          <span className="font-mono text-caption leading-4 text-ink-muted">IDR · WIB</span>
        </div>
        <p role="status" className="sr-only">
          Memuat ringkasan nominal.
        </p>
        <div
          aria-hidden="true"
          className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1.35fr)] gap-x-8 gap-y-5 rounded-panel bg-surface px-7 py-6 shadow-panel max-[1099.98px]:grid-cols-1 max-[739.98px]:rounded-[18px] max-[739.98px]:p-5"
        >
          <div className="min-w-0 self-center">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-3 h-11 w-64 max-w-full" />
            <Skeleton className="mt-3 h-4 w-56 max-w-full" />
          </div>
          <div className="grid min-w-0 grid-cols-2 content-center gap-x-6 gap-y-4 border-l border-divider pl-7 max-[1099.98px]:border-l-0 max-[1099.98px]:pl-0 max-[739.98px]:gap-x-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="min-w-0">
                <Skeleton className="h-3.5 w-24 max-w-full" />
                <Skeleton className="mt-2 h-6 w-28 max-w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-6 grid items-start gap-5 min-[1100px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section aria-label="Memuat antrean tindakan" className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3 px-0.5">
            <Skeleton className="h-6 w-44" />
            <Skeleton className="hidden h-11 w-[174px] tablet:block" />
          </div>
          <p role="status" className="sr-only">
            Memuat antrean tindakan.
          </p>
          <div aria-hidden="true" className="flex flex-col gap-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="min-h-[76px] rounded-row bg-surface p-4 shadow-row">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="mt-2 h-5 w-2/3" />
                <Skeleton className="mt-2 h-4 w-1/2" />
              </div>
            ))}
          </div>
        </section>
        <CardApp title="Proposal menunggu" aria-busy="true" className="min-w-0">
          <p role="status" className="sr-only">
            Memuat proposal menunggu.
          </p>
          <div aria-hidden="true" className="flex flex-col gap-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="border-t border-divider pt-3 first:border-t-0 first:pt-0"
              >
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="mt-2 h-4 w-full" />
                <Skeleton className="mt-1.5 h-4 w-2/3" />
              </div>
            ))}
          </div>
        </CardApp>
      </div>
    </div>
  );
}

export default async function DashboardPage({ searchParams }: PageProps<'/'>) {
  const query = queueQuery(await searchParams);
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Dashboard query={query} />
    </Suspense>
  );
}
