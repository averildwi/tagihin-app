import Link from 'next/link';
import { InvoiceCreateForm } from '@/components/InvoiceCreateForm';
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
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
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="One-off invoice dan invoice hasil milestone."
      />
      <Card>
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Buat one-off invoice
        </h2>
        <InvoiceCreateForm clients={clients} />
      </Card>

      <section>
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Semua invoice
        </h2>
        {invoices.length === 0 ? (
          <EmptyState>Belum ada invoice.</EmptyState>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Nominal</th>
                  <th className="px-4 py-3">Jatuh tempo</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {invoice.reference}
                    </td>
                    <td className="px-4 py-3">
                      {formatIdr(invoice.amountIdr)}
                    </td>
                    <td className="px-4 py-3">
                      {formatDate(invoice.dueOn)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge value={invoice.status} />
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/invoices/manage/${invoice.id}`}
                        className="text-slate-700 underline"
                      >
                        Detail
                      </Link>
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
