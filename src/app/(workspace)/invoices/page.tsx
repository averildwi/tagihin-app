import Link from 'next/link';
import { InvoiceCreateForm } from '@/components/InvoiceCreateForm';
import {
  Badge,
  EmptyState,
  PageHeader,
  secondaryButtonClass,
} from '@/components/ui';
import { formatDate, formatIdr } from '@/lib/format';
import { nestData } from '@/lib/server/nest';
import type { Client, Invoice } from '@/lib/types';

export default async function InvoicesPage() {
  const [clients, invoices] = await Promise.all([
    nestData<Client[]>('/clients?limit=100'),
    nestData<Invoice[]>('/invoices?limit=100'),
  ]);

  return (
    <div>
      <PageHeader
        title="Invoices"
        description="One-off invoice dan invoice hasil milestone."
      />
      <div className="space-y-section">
        <section className="rounded-panel border border-divider bg-surface">
          <h2 className="border-b border-divider px-gutter py-row text-h3">
            Buat one-off invoice
          </h2>
          <div className="p-gutter tablet:p-section">
            <InvoiceCreateForm clients={clients} />
          </div>
        </section>

        <section className="space-y-row">
          <h2 className="text-h2">Semua invoice</h2>
          {invoices.length === 0 ? (
            <EmptyState appearance="quiet" title="Belum ada invoice">
              Invoice yang dibuat akan tampil di sini.
            </EmptyState>
          ) : (
            <ul role="list" className="divide-y divide-divider rounded-panel border border-divider bg-surface">
              {invoices.map((invoice) => (
                <li
                  key={invoice.id}
                  className="grid gap-row p-gutter tablet:grid-cols-[minmax(0,1fr)_auto_auto] tablet:items-center tablet:gap-gutter"
                >
                  <div className="min-w-0 space-y-compact">
                    <div className="flex flex-wrap items-center gap-compact">
                      <p className="wrap-anywhere font-mono text-small text-ink">
                        {invoice.reference}
                      </p>
                      <Badge value={invoice.status} />
                    </div>
                    <p className="text-caption text-ink-muted">
                      Jatuh tempo {formatDate(invoice.dueOn)}
                    </p>
                  </div>
                  <p className="wrap-anywhere text-small font-control tabular-nums text-ink">
                    {formatIdr(invoice.amountIdr)}
                  </p>
                  <Link
                    href={`/invoices/manage/${invoice.id}`}
                    className={`${secondaryButtonClass} w-full tablet:w-auto`}
                  >
                    Detail<span className="sr-only"> invoice {invoice.reference}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
