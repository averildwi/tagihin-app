import Link from 'next/link';
import { notFound } from 'next/navigation';
import { InvoiceActions } from '@/components/InvoiceActions';
import { Badge, EmptyState, PageHeader, textLinkClass } from '@/components/ui';
import { formatDate, formatDateTime, formatIdr } from '@/lib/format';
import { nestPage, nestRequest } from '@/lib/server/nest';
import type { Invoice, Payment } from '@/lib/types';

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;
  const result = await nestRequest<Invoice>(
    `/invoices/${encodeURIComponent(invoiceId)}`,
  );
  if (result.status === 404) notFound();
  if (!result.ok || !result.body || !('data' in result.body)) {
    throw new Error('Invoice tidak dapat dimuat');
  }
  const invoice = result.body.data as Invoice;
  const paymentsResult = await nestPage<Payment[]>(
    `/payments?invoiceId=${encodeURIComponent(invoiceId)}&limit=100`,
  );

  return (
    <div>
      <PageHeader
        title={`Invoice ${invoice.reference}`}
        description={`Dibuat ${formatDateTime(invoice.createdAt)}`}
        action={
          <Link href="/invoices" className={`${textLinkClass} inline-flex min-h-target items-center text-small font-control`}>
            Kembali ke invoices
          </Link>
        }
      />

      <div className="space-y-section">
        <section className="rounded-panel border border-divider bg-surface">
          <dl className="grid gap-gutter p-gutter tablet:grid-cols-2 tablet:p-section laptop:grid-cols-4">
            <div>
              <dt className="text-caption text-ink-muted">Nominal</dt>
              <dd className="mt-unit wrap-anywhere text-h2 font-control tabular-nums text-ink">
                {formatIdr(invoice.amountIdr)}
              </dd>
            </div>
            <div>
              <dt className="text-caption text-ink-muted">Status</dt>
              <dd className="mt-unit">
                <Badge value={invoice.status} />
              </dd>
            </div>
            <div>
              <dt className="text-caption text-ink-muted">Jatuh tempo</dt>
              <dd className="mt-unit text-small font-control text-ink tabular-nums">
                {formatDate(invoice.dueOn)}
              </dd>
            </div>
            <div>
              <dt className="text-caption text-ink-muted">Sumber</dt>
              <dd className="mt-unit text-small text-ink">
                {invoice.milestoneId ? 'Milestone project' : 'One-off invoice'}
              </dd>
            </div>
          </dl>
          {invoice.reconciliation ? (
            <div className="mx-gutter mb-gutter space-y-unit rounded-control border border-warning bg-surface p-row text-small text-warning tablet:mx-section tablet:mb-section">
              <p className="font-control">Rekonsiliasi pembayaran perlu dicek</p>
              <p className="wrap-anywhere text-caption">{invoice.reconciliation.reason}</p>
              <p className="wrap-anywhere font-mono text-caption">
                Event {invoice.reconciliation.eventId}
              </p>
            </div>
          ) : null}
        </section>

        <InvoiceActions invoice={invoice} />

        <section className="space-y-row">
          <h2 className="text-h2">Pembayaran tercatat/terdeteksi</h2>
          {paymentsResult.data.length === 0 ? (
            <EmptyState appearance="quiet" title="Belum ada pembayaran">
              Pembayaran yang terdeteksi atau tercatat untuk invoice ini akan tampil di sini.
            </EmptyState>
          ) : (
            <ul role="list" className="divide-y divide-divider rounded-panel border border-divider bg-surface">
              {paymentsResult.data.map((payment) => (
                <li
                  key={payment.id}
                  className="grid gap-row p-gutter tablet:grid-cols-[minmax(0,1fr)_auto] tablet:items-start tablet:gap-gutter"
                >
                  <div className="min-w-0 space-y-compact">
                    <div className="flex flex-wrap items-center gap-compact">
                      <Badge value={payment.status} />
                      <span className="text-small text-ink">Sumber: {payment.source}</span>
                    </div>
                    <p className="flex flex-wrap items-center gap-x-row gap-y-unit text-caption text-ink-muted">
                      <span className="tabular-nums">Waktu bayar: {formatDateTime(payment.paidAt)}</span>
                      {payment.bankReference ? (
                        <span className="wrap-anywhere">
                          Referensi: <span className="font-mono">{payment.bankReference}</span>
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <p className="wrap-anywhere text-small font-control tabular-nums text-ink tablet:text-end">
                    {formatIdr(payment.amountIdr)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
