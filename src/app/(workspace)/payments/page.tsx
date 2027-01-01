import { Suspense } from 'react';
import Link from 'next/link';
import { PaymentFilter } from '@/components/payment-filter';
import { PaymentsList } from '@/components/payments-list';
import { ButtonApp } from '@/components/tagihin/button-app';
import { CardApp } from '@/components/tagihin/card-app';
import { PageHeaderApp } from '@/components/tagihin/page-header-app';
import { ForbiddenState, Skeleton } from '@/components/tagihin/states';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import {
  PAYMENT_DEFAULT_LIMIT,
  isPaymentSummary,
  paymentsApiPath,
  paymentsHref,
  paymentsParse,
  type PaymentsFilter,
  type PaymentsListResult,
  type PaymentsParse,
  type PaymentsQuery,
} from '@/lib/api/payments';
import { nestRequest, type NestResult } from '@/lib/server/nest';
import type { Payment } from '@/lib/types';

export const metadata = { title: 'Payments | Tagihin' };

const DESCRIPTION =
  'Pembayaran terdeteksi dari QRIS uji coba dan transfer manual yang tercatat.';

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

function filterFromQuery(query: PaymentsQuery): PaymentsFilter {
  return {
    ...(query.status ? { status: query.status } : {}),
    ...(query.source ? { source: query.source } : {}),
    ...(query.invoiceId ? { invoiceId: query.invoiceId } : {}),
  };
}

function filterKey(filter: PaymentsFilter) {
  return [filter.status ?? '', filter.source ?? '', filter.invoiceId ?? ''].join('|');
}

async function Payments({ parsed }: { parsed: PaymentsParse }) {
  const result =
    parsed.kind === 'ok'
      ? await readBlock(nestRequest<Payment[]>(paymentsApiPath(parsed.query)))
      : null;

  if (result?.status === 403) return <ForbiddenView />;

  const items = result?.body?.data;
  const meta = result?.body?.meta;
  const listOk = Boolean(result?.ok && Array.isArray(items) && items.every(isPaymentSummary) && meta);

  let list: PaymentsListResult;
  if (parsed.kind === 'invalid' || result?.status === 400) {
    list = { kind: 'invalid' };
  } else if (listOk && items && meta) {
    list = { kind: 'ok', items, meta };
  } else {
    list = { kind: 'error', status: result?.status ?? 502 };
  }

  const filter: PaymentsFilter = parsed.kind === 'ok' ? filterFromQuery(parsed.query) : {};
  const limit = parsed.kind === 'ok' ? parsed.query.limit : String(PAYMENT_DEFAULT_LIMIT);
  const customLimit = limit === String(PAYMENT_DEFAULT_LIMIT) ? undefined : limit;
  const hasFilter = Boolean(filter.status || filter.source || filter.invoiceId);
  const filteredEmpty = Boolean(list.kind === 'ok' && list.meta.total === 0 && hasFilter);
  const contextTitle = filter.invoiceId ? 'Untuk invoice ini' : null;
  const clearAllHref = paymentsHref({ limit: customLimit });
  const clearStatusSourceHref = paymentsHref({
    invoiceId: filter.invoiceId,
    limit: customLimit,
  });
  const clearContextHref = paymentsHref({
    status: filter.status,
    source: filter.source,
    limit: customLimit,
  });

  return (
    <div className="page-enter">
      <PageHeaderApp title="Payments" description={DESCRIPTION} />
      <div className="mt-5 flex flex-col gap-4">
        {parsed.kind !== 'invalid' ? (
          <PaymentFilter
            key={filterKey(filter)}
            filter={filter}
            limit={limit}
            clearStatusSourceHref={clearStatusSourceHref}
            clearContextHref={clearContextHref}
            showReset={Boolean(filter.status || filter.source) && !filteredEmpty}
            contextTitle={contextTitle}
          />
        ) : null}
        <PaymentsList filter={filter} limit={limit} result={list} clearAllHref={clearAllHref} />
      </div>
    </div>
  );
}

function PaymentsLoading() {
  return (
    <div className="page-enter" aria-busy="true">
      <PageHeaderApp title="Payments" description={DESCRIPTION} />
      <p role="status" className="sr-only">
        Sedang memuat daftar pembayaran.
      </p>
      <div className="mt-5 flex flex-col gap-4">
        <div aria-hidden="true" className="flex flex-col gap-3">
          <div className="grid grid-cols-1 items-end gap-3 min-[768px]:grid-cols-2">
            {Array.from({ length: 2 }, (_, index) => (
              <div key={index}>
                <Skeleton className="h-4 w-16" />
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
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-6 w-7 rounded-pill" />
            </div>
            <div className="mt-4 border-t border-divider">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 border-b border-divider py-4 last:border-b-0"
                >
                  <Skeleton className="size-[38px] shrink-0 rounded-control" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-6 w-24 rounded-pill" />
                      <Skeleton className="ml-auto h-4 w-24" />
                    </div>
                    <Skeleton className="mt-2 h-3.5 w-64 max-w-full" />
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

export default async function PaymentsPage({ searchParams }: PageProps<'/payments'>) {
  const parsed = paymentsParse(await searchParams);
  return (
    <Suspense fallback={<PaymentsLoading />}>
      <Payments parsed={parsed} />
    </Suspense>
  );
}
