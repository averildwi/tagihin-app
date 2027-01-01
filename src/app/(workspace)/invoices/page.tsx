import { Suspense } from 'react';
import Link from 'next/link';
import { InvoiceFilter } from '@/components/invoice-filter';
import { InvoicesList } from '@/components/invoices-list';
import { InvoicesScreen } from '@/components/invoices-screen';
import { ButtonApp } from '@/components/tagihin/button-app';
import { CardApp } from '@/components/tagihin/card-app';
import { PageHeaderApp } from '@/components/tagihin/page-header-app';
import { ForbiddenState, Skeleton } from '@/components/tagihin/states';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import {
  invoicesApiPath,
  invoicesParse,
  isInvoiceSummary,
  type InvoicesFilter,
  type InvoicesListResult,
  type InvoicesParse,
} from '@/lib/api/invoices';
import { nestRequest, type NestResult } from '@/lib/server/nest';
import { readAllClients, type ClientsLookup } from '@/lib/server/read-clients';
import type { Invoice } from '@/lib/types';

export const metadata = { title: 'Invoices | Tagihin' };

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

function errorStatus(invoices: NestResult<Invoice[]> | null, clients: ClientsLookup): number {
  if (invoices?.status === 429) return 429;
  if (clients.status === 429) return 429;
  if (clients.ok) return invoices?.status ?? 502;
  return clients.status;
}

function filterKey(filter: InvoicesFilter) {
  return [filter.clientId ?? '', filter.status ?? '', filter.dueFrom ?? '', filter.dueTo ?? ''].join(
    '|',
  );
}

async function Invoices({ parsed }: { parsed: InvoicesParse }) {
  const [invoicesResult, clientsLookup] = await Promise.all([
    parsed.kind === 'ok'
      ? readBlock(nestRequest<Invoice[]>(invoicesApiPath(parsed.query)))
      : Promise.resolve(null),
    readAllClients(),
  ]);

  if (invoicesResult?.status === 403 || clientsLookup.status === 403) return <ForbiddenView />;

  const items = invoicesResult?.body?.data;
  const meta = invoicesResult?.body?.meta;
  const listOk = Boolean(
    invoicesResult?.ok && Array.isArray(items) && items.every(isInvoiceSummary) && meta,
  );

  let list: InvoicesListResult | null = null;
  if (parsed.kind === 'invalid') {
    list = { kind: 'invalid' };
  } else if (parsed.kind === 'invalid-range') {
    list = null;
  } else if (!clientsLookup.ok) {
    list = { kind: 'error', status: errorStatus(invoicesResult, clientsLookup) };
  } else if (invoicesResult?.status === 400) {
    list = { kind: 'invalid' };
  } else if (listOk && items && meta) {
    list = { kind: 'ok', items, meta };
  } else {
    list = { kind: 'error', status: errorStatus(invoicesResult, clientsLookup) };
  }

  const filter: InvoicesFilter =
    parsed.kind === 'ok'
      ? {
          ...(parsed.query.clientId ? { clientId: parsed.query.clientId } : {}),
          ...(parsed.query.status ? { status: parsed.query.status } : {}),
          ...(parsed.query.dueFrom ? { dueFrom: parsed.query.dueFrom } : {}),
          ...(parsed.query.dueTo ? { dueTo: parsed.query.dueTo } : {}),
        }
      : parsed.kind === 'invalid-range'
        ? parsed.filter
        : {};
  const limit =
    parsed.kind === 'ok' ? parsed.query.limit : parsed.kind === 'invalid-range' ? parsed.limit : '20';
  const hasFilter = Boolean(filter.clientId || filter.status || filter.dueFrom || filter.dueTo);
  const filteredEmpty = Boolean(list && list.kind === 'ok' && list.meta.total === 0 && hasFilter);

  return (
    <InvoicesScreen clients={clientsLookup.clients} clientsOk={clientsLookup.ok}>
      {parsed.kind !== 'invalid' ? (
        <InvoiceFilter
          key={filterKey(filter)}
          filter={filter}
          limit={limit}
          clients={clientsLookup.clients}
          showReset={hasFilter && !filteredEmpty}
          rangeError={parsed.kind === 'invalid-range'}
        />
      ) : null}
      {list ? (
        <InvoicesList
          filter={filter}
          limit={limit}
          result={list}
          clients={clientsLookup.clients}
        />
      ) : null}
    </InvoicesScreen>
  );
}

function InvoicesLoading() {
  return (
    <div className="page-enter" aria-busy="true">
      <PageHeaderApp
        title="Invoices"
        description="One-off invoice dan invoice hasil milestone."
        actions={
          <ButtonApp type="button" disabled className="w-full tablet:w-auto">
            Buat invoice
          </ButtonApp>
        }
      />
      <p role="status" className="sr-only">
        Sedang memuat daftar invoice.
      </p>
      <div className="mt-5 flex flex-col gap-4">
        <div aria-hidden="true" className="grid grid-cols-1 items-end gap-3 min-[768px]:grid-cols-2 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,0.85fr)_minmax(0,0.85fr)]">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index}>
              <Skeleton className="h-4 w-20" />
              <Skeleton className="mt-2 h-11 w-full" />
            </div>
          ))}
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
                  className="flex items-start justify-between gap-4 border-b border-divider py-4 last:border-b-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-6 w-28 rounded-pill" />
                    </div>
                    <Skeleton className="mt-2 h-3.5 w-28 max-w-full" />
                    <Skeleton className="mt-1.5 h-3.5 w-52 max-w-full" />
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-11 w-32" />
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

export default async function InvoicesPage({ searchParams }: PageProps<'/invoices'>) {
  const parsed = invoicesParse(await searchParams);
  return (
    <Suspense fallback={<InvoicesLoading />}>
      <Invoices parsed={parsed} />
    </Suspense>
  );
}
