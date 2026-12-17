import { notFound } from 'next/navigation';
import { PrepareQrButton } from '@/components/PrepareQrButton';
import { Badge, Card } from '@/components/ui';
import { formatDate, formatIdr, statusLabel } from '@/lib/format';
import { nestRequest } from '@/lib/server/nest';
import type { PublicInvoice } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function PublicInvoicePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const result = await nestRequest<PublicInvoice>(
    `/public-invoices/${encodeURIComponent(token)}`,
    { token: null },
  );
  if (result.status === 404) notFound();
  if (!result.ok || !result.body || !('data' in result.body)) {
    throw new Error('Tagihan tidak dapat dimuat');
  }
  const invoice = result.body.data as PublicInvoice;
  const qrisOption = invoice.paymentOptions.find(
    (option) => option.channel === 'QRIS',
  );

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <span className="text-xl font-bold text-slate-900">Tagihin</span>
        <Badge value={invoice.status} />
      </div>
      <Card className="space-y-5">
        <div>
          <p className="text-sm text-slate-500">Tagihan dari</p>
          <h1 className="text-xl font-semibold text-slate-900">
            {invoice.issuerName}
          </h1>
          <p className="text-sm text-slate-500">
            Untuk {invoice.clientName}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Nominal</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {formatIdr(invoice.amountIdr)}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            {invoice.reference} · jatuh tempo {formatDate(invoice.dueOn)}
          </p>
        </div>

        {invoice.status === 'PAYMENT_REVIEW' ? (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
            <p className="font-medium text-blue-900">
              {invoice.statusLabel ??
                'Pembayaran terdeteksi, sedang ditinjau'}
            </p>
            <p className="mt-1 text-sm text-blue-800">
              Pembayaran sedang diperiksa pemilik workspace. Tidak ada aksi
              pembayaran baru yang tersedia.
            </p>
          </div>
        ) : null}

        {invoice.status === 'PAID' ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="font-medium text-emerald-900">
              Tagihan sudah lunas
            </p>
            <p className="mt-1 text-sm text-emerald-800">
              Pembayaran sudah dicatat oleh pemilik workspace.
            </p>
          </div>
        ) : null}

        {invoice.status === 'OPEN' ? (
          <div className="space-y-3">
            <h2 className="font-semibold text-slate-900">Cara pembayaran</h2>
            {qrisOption?.available ? (
              <>
                <p className="text-sm text-slate-600">
                  Scan QRIS di bawah ini. Mode uji Xendit, tidak memotong uang
                  sungguhan.
                </p>
                <PrepareQrButton token={token} />
              </>
            ) : (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                Instruksi QRIS sedang tidak tersedia. Silakan hubungi penerbit
                tagihan.
              </div>
            )}
          </div>
        ) : null}
      </Card>
      <p className="mt-4 text-center text-xs text-slate-400">
        {statusLabel(invoice.status)} · halaman publik credential-scoped
      </p>
    </main>
  );
}
