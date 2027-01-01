import Link from 'next/link';
import { FileSearch, FileText } from 'lucide-react';
import { BadgeApp } from './tagihin/badge-app';
import { ButtonApp } from './tagihin/button-app';
import { CardApp } from './tagihin/card-app';
import { ListPagination } from './tagihin/list-pagination';
import { EmptyState, ErrorState } from './tagihin/states';
import { StatusBadge } from './tagihin/status-badge';
import { RetryWorkspaceRead } from './workspace-navigation';
import { OpenInvoiceForm } from './invoices-screen';
import { invoicesHref, type InvoicesFilter, type InvoicesListResult } from '@/lib/api/invoices';
import { formatDate, formatIdr, formatWibDate } from '@/lib/format';
import type { Client, Invoice } from '@/lib/types';

function InvoiceRow({ invoice, clientName }: { invoice: Invoice; clientName?: string }) {
  return (
    <li className="grid gap-3 py-4 min-[1024px]:grid-cols-[minmax(0,1fr)_auto] min-[1024px]:items-center min-[1024px]:gap-x-6">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <p className="font-mono text-[0.9375rem] leading-[1.35] font-semibold tracking-[-0.005em] text-ink wrap-anywhere">
            {invoice.reference}
          </p>
          <StatusBadge value={invoice.status} />
        </div>
        {clientName ? (
          <p className="mt-1 text-small leading-[1.4] text-ink-muted wrap-anywhere">{clientName}</p>
        ) : null}
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-small leading-[1.4] text-ink-muted">
          <span>
            Jatuh tempo{' '}
            <b className="font-medium text-ink-secondary tabular-nums">
              {formatDate(invoice.dueOn)}
            </b>
          </span>
          <span>
            Dibuat{' '}
            <b className="font-medium text-ink-secondary tabular-nums">
              {formatWibDate(invoice.createdAt)}
            </b>
          </span>
        </p>
      </div>
      <div className="flex flex-col gap-2 min-[1024px]:items-end">
        <p className="text-[0.9375rem] leading-[1.35] font-[620] text-ink tabular-nums wrap-anywhere">
          {formatIdr(invoice.amountIdr)}
        </p>
        <ButtonApp variant="soft" asChild className="w-full min-[1024px]:w-auto">
          <Link href={`/invoices/manage/${encodeURIComponent(invoice.id)}`} prefetch={false}>
            Buka invoice<span className="sr-only"> {invoice.reference}</span>
          </Link>
        </ButtonApp>
      </div>
    </li>
  );
}

export function InvoicesList({
  filter,
  limit,
  result,
  clients,
}: {
  filter: InvoicesFilter;
  limit: string;
  result: InvoicesListResult;
  clients: Client[];
}) {
  const hasFilter = Boolean(filter.clientId || filter.status || filter.dueFrom || filter.dueTo);
  const customLimit = limit === '20' ? undefined : limit;
  const clearHref = invoicesHref({ limit: customLimit });
  const paginationQuery = {
    ...filter,
    ...(customLimit ? { limit: customLimit } : {}),
  };
  const pageOneHref = invoicesHref({ ...filter, limit: customLimit });
  const clientNames = new Map(
    clients.map((client) => [client.id.toLowerCase(), client.displayName]),
  );
  const meta = result.kind === 'ok' ? result.meta : null;
  const items = result.kind === 'ok' ? result.items : [];
  const outOfRange = Boolean(meta && meta.page > Math.max(1, meta.totalPages));
  const isEmpty = Boolean(meta && meta.total === 0 && items.length === 0);
  const filtered = hasFilter;

  return (
    <CardApp
      id="invoices-list"
      title={
        <span className="flex items-center gap-2">
          Daftar invoice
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
          title="Filter tidak valid. Hapus filter untuk melanjutkan."
          action={
            <ButtonApp variant="soft" asChild>
              <Link href="/invoices" scroll={false}>
                Hapus filter
              </Link>
            </ButtonApp>
          }
        />
      ) : result.kind === 'error' ? (
        <ErrorState title="Daftar invoice belum bisa dimuat" action={<RetryWorkspaceRead />}>
          {result.status === 429
            ? 'Terlalu banyak percobaan. Coba lagi nanti.'
            : 'Muat ulang daftar invoice.'}
        </ErrorState>
      ) : outOfRange ? (
        <div className="border-t border-divider pt-2">
          <EmptyState
            icon={FileText}
            title="Halaman ini di luar jangkauan"
            action={
              <ButtonApp variant="soft" asChild>
                <Link href={pageOneHref} scroll={false}>
                  Kembali ke halaman 1
                </Link>
              </ButtonApp>
            }
          >
            Daftar invoice tidak punya halaman ini.
          </EmptyState>
        </div>
      ) : isEmpty ? (
        <div className="border-t border-divider pt-2">
          {filtered ? (
            <EmptyState
              icon={FileSearch}
              title="Tidak ada invoice yang cocok"
              action={
                <ButtonApp variant="soft" asChild>
                  <Link href={clearHref} scroll={false}>
                    Hapus filter
                  </Link>
                </ButtonApp>
              }
            >
              Coba ubah atau hapus filter untuk melihat invoice lain.
            </EmptyState>
          ) : (
            <EmptyState icon={FileText} title="Belum ada invoice" action={<OpenInvoiceForm />}>
              Buat invoice pertama untuk mulai menagih client.
            </EmptyState>
          )}
        </div>
      ) : (
        <>
          <ul role="list" className="divide-y divide-divider border-t border-divider">
            {items.map((invoice) => (
              <InvoiceRow
                key={invoice.id}
                invoice={invoice}
                clientName={clientNames.get(invoice.clientId.toLowerCase())}
              />
            ))}
          </ul>
          {meta ? (
            <ListPagination
              pathname="/invoices"
              query={paginationQuery}
              meta={meta}
              label="Halaman daftar invoice"
            />
          ) : null}
        </>
      )}
    </CardApp>
  );
}
