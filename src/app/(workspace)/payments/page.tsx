import Link from 'next/link';
import { Badge, PageHeader } from '@/components/ui';
import { formatDateTime, formatIdr } from '@/lib/format';
import { nestData } from '@/lib/server/nest';
import type { Payment } from '@/lib/types';

export default async function PaymentsPage() {
  const payments = await nestData<Payment[]>('/payments?limit=100');
  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Pembayaran terdeteksi dari Xendit dan transfer manual yang tercatat."
      />
      {payments.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          Belum ada pembayaran.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Sumber</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Nominal</th>
                <th className="px-4 py-3">Waktu bayar</th>
                <th className="px-4 py-3">Referensi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/invoices/manage/${payment.invoiceId}`}
                      className="underline"
                    >
                      {payment.invoiceId}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{payment.source}</td>
                  <td className="px-4 py-3">
                    <Badge value={payment.status} />
                  </td>
                  <td className="px-4 py-3">
                    {formatIdr(payment.amountIdr)}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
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
    </div>
  );
}
