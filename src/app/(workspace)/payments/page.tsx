import Link from 'next/link';
import {
  Badge,
  EmptyState,
  PageHeader,
  textLinkClass,
} from '@/components/ui';
import { formatDateTime, formatIdr } from '@/lib/format';
import { nestData } from '@/lib/server/nest';
import type { Payment } from '@/lib/types';

export default async function PaymentsPage() {
  const payments = await nestData<Payment[]>('/payments?limit=100');
  return (
    <div>
      <PageHeader
        title="Payments"
        description="Pembayaran terdeteksi dari Xendit dan transfer manual yang tercatat."
      />
      {payments.length === 0 ? (
        <EmptyState appearance="quiet" title="Belum ada pembayaran">
          Pembayaran yang terdeteksi atau tercatat akan tampil di sini.
        </EmptyState>
      ) : (
        <ul role="list" className="divide-y divide-divider rounded-panel border border-divider bg-surface">
          {payments.map((payment) => (
            <li
              key={payment.id}
              className="grid gap-row p-gutter tablet:grid-cols-[minmax(0,1fr)_auto] tablet:items-start tablet:gap-gutter"
            >
              <div className="min-w-0 space-y-compact">
                <div className="flex flex-wrap items-center gap-compact">
                  <Link
                    href={`/invoices/manage/${payment.invoiceId}`}
                    className={`${textLinkClass} inline-flex min-h-target items-center wrap-anywhere font-mono text-caption`}
                  >
                    {payment.invoiceId}
                  </Link>
                  <Badge value={payment.status} />
                </div>
                <p className="flex flex-wrap items-center gap-x-row gap-y-unit text-caption text-ink-muted">
                  <span>Sumber: {payment.source}</span>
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
    </div>
  );
}
