import { Suspense } from 'react';
import Form from 'next/form';
import Link from 'next/link';
import { AgentCheckButton } from '@/components/AgentCheckButton';
import { DataSkeleton, EmptyState, ForbiddenState, RetryState } from '@/components/data-state';
import { ListPagination } from '@/components/list-pagination';
import { LogoutButton } from '@/components/LogoutButton';
import { Badge, inputClass, secondaryButtonClass, textLinkClass } from '@/components/ui';
import { RetryWorkspaceRead } from '@/components/workspace-navigation';
import { queueKinds, queueQuery, queueTarget, readQueue } from '@/lib/api/action-queues';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { incomeFields, readIncomeSummary } from '@/lib/api/income-summaries';
import { formatDate, formatIdr, statusLabel } from '@/lib/format';
import { nestRequest, type NestResult } from '@/lib/server/nest';
import type { ActionQueueItem, IncomeSummary, Proposal } from '@/lib/types';

export const metadata = { title: 'Dashboard | Tagihin' };

type Query = ReturnType<typeof queueQuery>;
const link = `${textLinkClass} inline-flex min-h-target items-center text-small font-control`;
const columns = 'grid min-w-0 gap-section laptop:grid-cols-[minmax(0,2fr)_minmax(15rem,1fr)] wide:gap-block';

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
    <section aria-label={name}>
      <RetryState action={<RetryWorkspaceRead />}>
        {status === 429 ? 'Terlalu banyak percobaan. Coba lagi nanti.' : `Muat ulang ${name}.`}
      </RetryState>
    </section>
  );
}

function Totals({ summary }: { summary: IncomeSummary }) {
  return (
    <dl aria-label="Ringkasan pendapatan" className="flex flex-col gap-y-compact border-y border-border py-row tablet:flex-row tablet:flex-wrap tablet:gap-gutter tablet:py-gutter">
      {incomeFields.map(([field, label]) => (
        <div key={field} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-row tablet:basis-[calc((100%-2rem)/3)] tablet:flex-col tablet:justify-end tablet:gap-unit wide:grow wide:basis-auto">
          <dt className="max-w-40 basis-28 grow text-small text-ink-muted tablet:grow-0 tablet:basis-auto">{label}</dt>
          <dd className="ms-auto max-w-full wrap-anywhere text-end text-numerals tabular-nums tablet:ms-0 tablet:text-start">{formatIdr(summary[field])}</dd>
        </div>
      ))}
    </dl>
  );
}

function QueueFilter({ query }: { query: NonNullable<Query> }) {
  return (
    <Form action="/" scroll={false} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-compact @min-[28rem]:w-auto @min-[28rem]:grid-cols-[auto_minmax(0,14rem)_auto]">
      <input type="hidden" name="limit" value={query.limit} />
      <label htmlFor="queue-kind" className="col-span-full text-small font-control @min-[28rem]:col-span-1">Jenis</label>
      <select
        id="queue-kind" name="kind" key={query.kind} defaultValue={query.kind ?? ''}
        className={`${inputClass} hover:bg-surface-muted active:border-primary`}
      >
        <option value="">Semua jenis</option>
        {queueKinds.map((kind) => (
          <option key={kind} value={kind}>{kind === 'RECONCILE_PAYMENT' ? 'Rekonsiliasi' : statusLabel(kind)}</option>
        ))}
      </select>
      <button type="submit" className={secondaryButtonClass}>Terapkan</button>
    </Form>
  );
}

function QueueRow({ item }: { item: ActionQueueItem }) {
  const target = queueTarget(item);
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_6.5rem] items-center gap-x-row gap-y-compact px-gutter py-row text-small @min-[29rem]:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)_6.5rem]">
      <div className="col-span-full flex min-w-0 flex-col items-start gap-unit @min-[29rem]:col-span-1 [&>.rounded-pill]:[inline-size:auto]">
        {item.reconciliationStatus ? <Badge value={item.reconciliationStatus} /> : (
          <p className="text-small font-control">{statusLabel(item.kind)}</p>
        )}
        <p className={item.invoiceId ? 'font-mono text-ink-muted' : 'text-ink-muted'}>{item.title}</p>
      </div>
      <div className="space-y-unit tabular-nums @min-[29rem]:text-end">
        {item.amountIdr !== null && <p className="font-control">{formatIdr(item.amountIdr)}</p>}
        {item.dueOn && <p className="text-caption text-ink-muted">Jatuh tempo {formatDate(item.dueOn)}</p>}
      </div>
      {target && (
        <Link href={target.href} className={`${link} justify-self-end`}>
          {target.label}<span className="sr-only">: {item.title}</span>
        </Link>
      )}
    </li>
  );
}

function Queue({ query, result }: { query: Query; result: NestResult<ActionQueueItem[]> | null }) {
  const items = result?.body?.data;
  const meta = result?.body?.meta;
  const invalid = !query || result?.status === 400;
  const reset = <Link href="/" scroll={false} className={link}>Hapus filter</Link>;
  return (
    <section className="@container min-w-0 space-y-gutter" aria-labelledby="queue-title">
      <div className="flex flex-wrap items-center justify-between gap-row">
        <h2 id="queue-title" className="text-h2">
          Antrean tindakan {meta && <span className="text-small text-ink-muted tabular-nums">({meta.total})</span>}
        </h2>
        {query && <QueueFilter query={query} />}
      </div>
      {invalid ? (
        <RetryState title="Filter tidak valid. Hapus filter untuk melanjutkan." action={reset} />
      ) : !items || !meta ? (
        <ReadFailure status={result?.status ?? 502} name="antrean tindakan" />
      ) : (
        <>
          {meta.page > Math.max(1, meta.totalPages) ? (
            <p className="text-small">Halaman ini di luar jangkauan.</p>
          ) : items.length === 0 ? (
            <EmptyState title="Belum ada aksi yang perlu ditinjau" action={query.kind ? reset : undefined}>
              {!query.kind && 'Gunakan tombol Jalankan cek agent untuk memeriksa pekerjaan terbaru.'}
            </EmptyState>
          ) : (
            <ol className="divide-y divide-border rounded-panel border border-border bg-surface">
              {items.map((item) => (
                <QueueRow key={`${item.kind}-${item.eventId ?? item.proposalId ?? item.invoiceId ?? item.milestoneId}`} item={item} />
              ))}
            </ol>
          )}
          <ListPagination pathname="/" query={query} meta={meta} label="Halaman antrean tindakan" />
        </>
      )}
    </section>
  );
}

function Preview({ result }: { result: NestResult<Proposal[]> }) {
  const proposals = result.body?.data;
  return (
    <section className="min-w-0" aria-labelledby="preview-title">
      <h2 id="preview-title" className="mb-gutter flex min-h-target items-center text-h3">Proposal menunggu</h2>
      {!proposals ? <ReadFailure status={result.status} name="proposal menunggu" /> : proposals.length === 0 ? (
        <EmptyState title="Belum ada proposal menunggu" />
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {proposals.map((proposal) => (
            <li key={proposal.id}>
              <Link href={`/proposals/${encodeURIComponent(proposal.id)}`} className="group block space-y-unit py-row text-small hover:bg-surface-muted">
                <span className="flex flex-wrap items-baseline justify-between gap-x-compact font-control">
                  <span className="underline underline-offset-4 group-hover:decoration-2 group-focus-visible:decoration-2 group-active:decoration-2">{statusLabel(proposal.type)}</span>
                  <span className="font-mono text-caption text-ink-muted">v{proposal.version}</span>
                </span>
                <p className="max-w-reading text-ink-muted">{proposal.reason}</p>
                {proposal.dueOn && <p className="text-caption text-ink-muted">Jatuh tempo {formatDate(proposal.dueOn)}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href="/proposals" className={`${link} mt-compact`}>Lihat semua proposal</Link>
    </section>
  );
}

async function Dashboard({ query }: { query: Query }) {
  const [summary, queue, preview] = await Promise.all([
    readBlock(readIncomeSummary()),
    query ? readBlock(readQueue(query)) : null,
    readBlock(nestRequest<Proposal[]>('/proposals?status=PENDING&page=1&limit=5')),
  ]);
  if ([summary, queue, preview].some((block) => block?.status === 403)) {
    return <div className="col-span-full"><ForbiddenState action={<LogoutButton />} /></div>;
  }
  return (
    <>
      <div className="tablet:justify-self-end">
        <AgentCheckButton readsReady={Boolean(queue?.ok && preview.ok)} />
      </div>
      <div className="col-span-full min-w-0 space-y-section">
        {summary.body ? <Totals summary={summary.body.data} /> : <ReadFailure status={summary.status} name="ringkasan pendapatan" />}
        <div className={columns}>
          <Queue query={query} result={queue} />
          <Preview result={preview} />
        </div>
      </div>
    </>
  );
}

function DashboardLoading() {
  return (
    <div className="col-span-full space-y-section" aria-busy="true">
      <DataSkeleton shape="summary" label="Memuat ringkasan pendapatan." />
      <div className={columns}>
        <DataSkeleton shape="queue" label="Memuat antrean tindakan." />
        <DataSkeleton shape="preview" label="Memuat proposal menunggu." />
      </div>
    </div>
  );
}

export default async function DashboardPage({ searchParams }: PageProps<'/'>) {
  const query = queueQuery(await searchParams);
  return (
    <div className="grid grid-cols-1 items-start gap-gutter wrap-anywhere tablet:grid-cols-[auto_minmax(0,1fr)] tablet:gap-section">
      <h1 className="text-h1">Dashboard</h1>
      <Suspense fallback={<DashboardLoading />}>
        <Dashboard query={query} />
      </Suspense>
    </div>
  );
}
