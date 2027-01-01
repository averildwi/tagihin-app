'use client';

import { useState } from 'react';
import Link from 'next/link';
import Form from 'next/form';
import { AlertApp } from './tagihin/alert-app';
import { ButtonApp } from './tagihin/button-app';
import { SelectApp } from './tagihin/select-app';
import { statusBadgeMeta } from './tagihin/status-badge';
import {
  PAYMENT_DEFAULT_LIMIT,
  PAYMENT_SOURCES,
  PAYMENT_STATUSES,
  paymentSourceLabel,
  type PaymentsFilter,
} from '@/lib/api/payments';

const ALL = 'ALL';
const LABEL_CLASS = 'text-[0.8125rem] leading-[1.125rem] font-[550] text-ink-secondary';
const STATUS_OPTIONS = [
  { value: ALL, label: 'Semua status' },
  ...PAYMENT_STATUSES.map((status) => ({ value: status, label: statusBadgeMeta(status).label })),
];
const SOURCE_OPTIONS = [
  { value: ALL, label: 'Semua sumber' },
  ...PAYMENT_SOURCES.map((source) => ({ value: source, label: paymentSourceLabel(source) })),
];

export function PaymentFilter({
  filter,
  limit,
  clearStatusSourceHref,
  clearContextHref,
  showReset,
  contextTitle,
}: {
  filter: PaymentsFilter;
  limit: string;
  clearStatusSourceHref: string;
  clearContextHref: string;
  showReset: boolean;
  contextTitle: string | null;
}) {
  const [status, setStatus] = useState(filter.status ?? ALL);
  const [source, setSource] = useState(filter.source ?? ALL);
  const customLimit = limit === String(PAYMENT_DEFAULT_LIMIT) ? undefined : limit;

  return (
    <section aria-label="Filter daftar pembayaran" className="min-w-0">
      <Form action="/payments" scroll={false} className="flex w-full flex-col gap-3">
        {customLimit ? <input type="hidden" name="limit" value={customLimit} /> : null}
        <input
          type="hidden"
          name="status"
          value={status === ALL ? '' : status}
          disabled={status === ALL}
        />
        <input
          type="hidden"
          name="source"
          value={source === ALL ? '' : source}
          disabled={source === ALL}
        />
        <input
          type="hidden"
          name="invoiceId"
          value={filter.invoiceId ?? ''}
          disabled={!filter.invoiceId}
        />

        <div className="grid grid-cols-1 items-end gap-3 min-[768px]:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="payment-filter-status" className={LABEL_CLASS}>
              Status
            </label>
            <SelectApp
              id="payment-filter-status"
              value={status}
              onValueChange={setStatus}
              options={STATUS_OPTIONS}
              placeholder="Semua status"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="payment-filter-source" className={LABEL_CLASS}>
              Sumber
            </label>
            <SelectApp
              id="payment-filter-source"
              value={source}
              onValueChange={setSource}
              options={SOURCE_OPTIONS}
              placeholder="Semua sumber"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ButtonApp type="submit" variant="soft">
            Terapkan
          </ButtonApp>
          {showReset ? (
            <ButtonApp type="button" variant="ghost" asChild>
              <Link href={clearStatusSourceHref} prefetch={false} scroll={false}>
                Hapus filter
              </Link>
            </ButtonApp>
          ) : null}
        </div>
      </Form>
      {contextTitle ? (
        <AlertApp
          tone="info"
          className="mt-3"
          title={contextTitle}
          action={
            <ButtonApp variant="soft" asChild>
              <Link href={clearContextHref} prefetch={false} scroll={false}>
                Hapus filter
              </Link>
            </ButtonApp>
          }
        />
      ) : null}
    </section>
  );
}
