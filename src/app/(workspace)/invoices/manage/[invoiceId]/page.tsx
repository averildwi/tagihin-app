import Link from 'next/link';
import { notFound } from 'next/navigation';
import { InvoiceActions } from '@/components/InvoiceActions';
import { Badge, Card, PageHeader } from '@/components/ui';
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
    <div className="space-y-6">
      <PageHeader
        title={`Invoice ${invoice.reference}`}
        description={`Dibuat ${formatDateTime(invoice.createdAt)}`}
        action={
          <Link href="/invoices" className="text-sm text-slate-600 underline">
            Kembali ke invoices
          </Link>
        }
      />

      <Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Nominal</p>
            <p className="mt-1 text-xl font-semibold">
              {formatIdr(invoice.amountIdr)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Status</p>
            <div className="mt-1">
              <Badge value={invoice.status} />
            </div>
          </div>
          <div>
            <p className="text-xs text-slate-500">Jatuh tempo</p>
            <p className="mt-1 font-medium">{formatDate(invoice.dueOn)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Sumber</p>
            <p className="mt-1 text-sm text-slate-700">
              {invoice.milestoneId ? 'Milestone project' : 'One-off invoice'}
            </p>
          </div>
        </div>
        {invoice.reconciliation ? (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            <p className="font-medium">Rekonsiliasi pembayaran perlu dicek</p>
            <p className="mt-1 text-xs">{invoice.reconciliation.reason}</p>
            <p className="mt-1 font-mono text-xs">
              Event {invoice.reconciliation.eventId}
            </p>
          </div>
        ) : null}
      </Card>

      <InvoiceActions invoice={invoice} />

      <section>
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Pembayaran tercatat/terdeteksi
        </h2>
        {paymentsResult.data.length === 0 ? (
          <Card>
            <p className="text-sm text-slate-500">Belum ada pembayaran.</p>
          </Card>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Sumber</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Nominal</th>
                  <th className="px-4 py-3">Waktu bayar</th>
                  <th className="px-4 py-3">Referensi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paymentsResult.data.map((payment) => (
                  <tr key={payment.id}>
                    <td className="px-4 py-3">{payment.source}</td>
                    <td className="px-4 py-3">
                      <Badge value={payment.status} />
                    </td>
                    <td className="px-4 py-3">
                      {formatIdr(payment.amountIdr)}
                    </td>
                    <td className="px-4 py-3">
                      {formatDateTime(payment.paidAt)}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {payment.bankReference ?? '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
