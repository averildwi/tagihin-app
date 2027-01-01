'use client';

import { useState } from 'react';
import Link from 'next/link';
import Form from 'next/form';
import { AlertApp } from './tagihin/alert-app';
import { ButtonApp } from './tagihin/button-app';
import { InputApp } from './tagihin/input-app';
import { SelectApp } from './tagihin/select-app';
import {
  INVOICE_RANGE_ERROR,
  invoicesHref,
  type InvoicesFilter,
} from '@/lib/api/invoices';
import type { Client } from '@/lib/types';

const ALL = 'ALL';
const STATUS_OPTIONS = [
  { value: ALL, label: 'Semua status' },
  { value: 'OPEN', label: 'Belum dibayar' },
  { value: 'PAYMENT_REVIEW', label: 'Pembayaran terdeteksi, sedang ditinjau' },
  { value: 'PAID', label: 'Lunas' },
];
const LABEL_CLASS = 'text-[0.8125rem] leading-[1.125rem] font-[550] text-ink-secondary';

export function InvoiceFilter({
  filter,
  limit,
  clients,
  showReset,
  rangeError,
}: {
  filter: InvoicesFilter;
  limit: string;
  clients: Client[];
  showReset: boolean;
  rangeError: boolean;
}) {
  const activeClient = filter.clientId
    ? (clients.find((client) => client.id.toLowerCase() === filter.clientId?.toLowerCase())?.id ?? '')
    : '';
  const [client, setClient] = useState(activeClient || ALL);
  const [status, setStatus] = useState(filter.status ?? ALL);
  const [dueFrom, setDueFrom] = useState(filter.dueFrom ?? '');
  const [dueTo, setDueTo] = useState(filter.dueTo ?? '');
  const customLimit = limit === '20' ? undefined : limit;
  const clearHref = invoicesHref({ limit: customLimit });
  const describedBy = rangeError ? 'invoice-filter-range-error' : undefined;

  return (
    <section aria-label="Filter daftar invoice" className="min-w-0">
      <Form action="/invoices" scroll={false} className="flex w-full flex-col gap-3">
        {customLimit ? <input type="hidden" name="limit" value={customLimit} /> : null}
        <input
          type="hidden"
          name="clientId"
          value={client === ALL ? '' : client}
          disabled={client === ALL}
        />
        <input
          type="hidden"
          name="status"
          value={status === ALL ? '' : status}
          disabled={status === ALL}
        />
        <input type="hidden" name="dueFrom" value={dueFrom} disabled={!dueFrom} />
        <input type="hidden" name="dueTo" value={dueTo} disabled={!dueTo} />

        <div className="grid grid-cols-1 items-end gap-3 min-[768px]:grid-cols-2 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,0.85fr)_minmax(0,0.85fr)]">
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="invoice-filter-client" className={LABEL_CLASS}>
              Client
            </label>
            <SelectApp
              id="invoice-filter-client"
              value={client}
              onValueChange={setClient}
              options={[
                { value: ALL, label: 'Semua client' },
                ...clients.map((item) => ({ value: item.id, label: item.displayName })),
              ]}
              placeholder="Semua client"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="invoice-filter-status" className={LABEL_CLASS}>
              Status
            </label>
            <SelectApp
              id="invoice-filter-status"
              value={status}
              onValueChange={setStatus}
              options={STATUS_OPTIONS}
              placeholder="Semua status"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="invoice-filter-from" className={LABEL_CLASS}>
              Jatuh tempo dari
            </label>
            <InputApp
              id="invoice-filter-from"
              type="date"
              value={dueFrom}
              onChange={(event) => setDueFrom(event.target.value)}
              aria-invalid={rangeError || undefined}
              aria-describedby={describedBy}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="invoice-filter-to" className={LABEL_CLASS}>
              Jatuh tempo sampai
            </label>
            <InputApp
              id="invoice-filter-to"
              type="date"
              value={dueTo}
              onChange={(event) => setDueTo(event.target.value)}
              aria-invalid={rangeError || undefined}
              aria-describedby={describedBy}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ButtonApp type="submit" variant="soft">
            Terapkan
          </ButtonApp>
          {showReset ? (
            <ButtonApp type="button" variant="ghost" asChild>
              <Link href={clearHref} prefetch={false} scroll={false}>
                Hapus filter
              </Link>
            </ButtonApp>
          ) : null}
        </div>
      </Form>
      {rangeError ? (
        <AlertApp
          id="invoice-filter-range-error"
          tone="danger"
          className="mt-3"
          title={INVOICE_RANGE_ERROR}
        />
      ) : null}
    </section>
  );
}
