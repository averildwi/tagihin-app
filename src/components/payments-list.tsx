import Link from 'next/link';
import { CreditCard, FileSearch } from 'lucide-react';
import { BadgeApp } from './tagihin/badge-app';
import { ButtonApp } from './tagihin/button-app';
import { CardApp } from './tagihin/card-app';
import { ListPagination } from './tagihin/list-pagination';
import { EmptyState, ErrorState } from './tagihin/states';
import { StatusBadge } from './tagihin/status-badge';
import { TextActionLink } from './tagihin/action-link';
import { RetryWorkspaceRead } from './workspace-navigation';
import {
  PAYMENT_DEFAULT_LIMIT,
  paymentSourceLabel,
  paymentsHref,
  type PaymentsFilter,
  type PaymentsListResult,
} from '@/lib/api/payments';
import { formatDateTime, formatIdr } from '@/lib/format';
import type { Payment } from '@/lib/types';

function PaymentListRow({ payment }: { payment: Payment }) {
  const sourceLabel = paymentSourceLabel(payment.source);
  const verb = payment.source === 'XENDIT_TEST' ? 'Dibayar' : 'Transfer';
  const amount = formatIdr(payment.amountIdr);
  const meta = `${verb} ${formatDateTime(payment.paidAt)}`;
  const recorded = payment.recordedAt ? formatDateTime(payment.recordedAt) : null;
  const reference = payment.bankReference;

  return (
    <li className="grid gap-3 py-4 min-[1024px]:grid-cols-[minmax(0,1fr)_auto] min-[1024px]:items-center min-[1024px]:gap-x-6">
      <div className="flex min-w-0 items-start gap-3">
        <span
          aria-hidden="true"
          className="grid size-[38px] shrink-0 place-items-center rounded-control bg-surface-muted text-ink-secondary"
        >
          <CreditCard className="size-[18px]" strokeWidth={1.8} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span className="text-[0.875rem] leading-[1.35] font-semibold text-ink">
              {sourceLabel}
            </span>
            <StatusBadge value={payment.status} />
            <span className="ml-auto text-[0.9375rem] leading-[1.35] font-[620] tracking-[-0.015em] whitespace-nowrap text-ink tabular-nums">
              {amount}
            </span>
          </div>
          <p className="mt-1.5 text-small leading-[1.45] text-ink-muted wrap-anywhere">
            {meta}
            {recorded ? (
              <>
                {' '}· Tercatat <span className="tabular-nums">{recorded}</span>
              </>
            ) : null}
            {reference ? (
              <>
                {' '}· Referensi <span className="font-mono">{reference}</span>
              </>
            ) : null}
          </p>
        </div>
      </div>
      <TextActionLink
        href={`/invoices/manage/${encodeURIComponent(payment.invoiceId)}`}
        className="w-full justify-between min-[1024px]:w-auto"
      >
        Buka invoice
        <span className="sr-only">
          {' '}
          untuk pembayaran {sourceLabel} {amount}
        </span>
      </TextActionLink>
    </li>
  );
}

export function PaymentsList({
  filter,
  limit,
  result,
  clearAllHref,
}: {
  filter: PaymentsFilter;
  limit: string;
  result: PaymentsListResult;
  clearAllHref: string;
}) {
  const hasFilter = Boolean(filter.status || filter.source || filter.invoiceId);
  const customLimit = limit === String(PAYMENT_DEFAULT_LIMIT) ? undefined : limit;
  const pageOneHref = paymentsHref({ ...filter, limit: customLimit });
  const paginationQuery = { ...filter, ...(customLimit ? { limit: customLimit } : {}) };
  const meta = result.kind === 'ok' ? result.meta : null;
  const items = result.kind === 'ok' ? result.items : [];
  const outOfRange = Boolean(meta && meta.page > Math.max(1, meta.totalPages));
  const isEmpty = Boolean(meta && meta.total === 0 && items.length === 0);

  return (
    <CardApp
      id="payments-list"
      title={
        <span className="flex items-center gap-2">
          Daftar pembayaran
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
              <Link href="/payments" scroll={false}>
                Hapus filter
              </Link>
            </ButtonApp>
          }
        >
          Hapus filter untuk melanjutkan.
        </ErrorState>
      ) : result.kind === 'error' ? (
        <ErrorState title="Daftar pembayaran belum bisa dimuat" action={<RetryWorkspaceRead />}>
          {result.status === 429
            ? 'Terlalu banyak percobaan. Coba lagi nanti.'
            : 'Muat ulang daftar pembayaran.'}
        </ErrorState>
      ) : outOfRange ? (
        <div className="border-t border-divider pt-2">
          <EmptyState
            icon={CreditCard}
            title="Halaman ini di luar jangkauan"
            action={
              <ButtonApp variant="soft" asChild>
                <Link href={pageOneHref} scroll={false}>
                  Kembali ke halaman 1
                </Link>
              </ButtonApp>
            }
          >
            Daftar pembayaran tidak punya halaman ini.
          </EmptyState>
        </div>
      ) : isEmpty ? (
        <div className="border-t border-divider pt-2">
          {hasFilter ? (
            <EmptyState
              icon={FileSearch}
              title="Tidak ada pembayaran yang cocok"
              action={
                <ButtonApp variant="soft" asChild>
                  <Link href={clearAllHref} scroll={false}>
                    Hapus filter
                  </Link>
                </ButtonApp>
              }
            >
              Coba ubah atau hapus filter untuk melihat pembayaran lain.
            </EmptyState>
          ) : (
            <EmptyState
              icon={CreditCard}
              title="Belum ada pembayaran"
              action={
                <ButtonApp variant="soft" asChild>
                  <Link href="/invoices" prefetch={false}>
                    Buka invoice
                  </Link>
                </ButtonApp>
              }
            >
              Pembayaran yang terdeteksi atau tercatat akan muncul di sini.
            </EmptyState>
          )}
        </div>
      ) : (
        <>
          <ul role="list" className="divide-y divide-divider border-t border-divider">
            {items.map((payment) => (
              <PaymentListRow key={payment.id} payment={payment} />
            ))}
          </ul>
          {meta ? (
            <ListPagination
              pathname="/payments"
              query={paginationQuery}
              meta={meta}
              label="Halaman daftar pembayaran"
            />
          ) : null}
        </>
      )}
    </CardApp>
  );
}
