import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PrepareQrButton } from '@/components/PrepareQrButton';
import { Badge, Card } from '@/components/ui';
import { formatDate, formatIdr } from '@/lib/format';
import { nestRequest } from '@/lib/server/nest';
import type { PublicInvoice } from '@/lib/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Invoice | Tagihin',
  description: 'Lihat nominal, jatuh tempo, dan status invoice.',
};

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
    <div className="px-gutter py-block tablet:px-section tablet:py-region">
      <header className="mx-auto mb-section max-w-paper text-h2">Tagihin</header>
      <main className="mx-auto max-w-paper">
        <Card className="space-y-section">
          <header className="space-y-compact wrap-anywhere">
            <h1 className="text-h1">Invoice <span className="font-mono text-body font-medium">{invoice.reference}</span></h1>
            <Badge
              value={invoice.status}
              label={invoice.status === 'PAYMENT_REVIEW'
                ? invoice.statusLabel ?? 'Pembayaran terdeteksi, sedang ditinjau'
                : undefined}
            />
            <p className="text-display tabular-nums">
              {formatIdr(invoice.amountIdr)}
            </p>
            <p className="text-small text-ink-muted">Jatuh tempo {formatDate(invoice.dueOn)}</p>
          </header>
          <dl className="grid gap-gutter border-t border-border pt-section wrap-anywhere">
            <div>
              <dt className="text-small text-ink-muted">Tagihan dari</dt>
              <dd className="text-body">{invoice.issuerName}</dd>
            </div>
            <div>
              <dt className="text-small text-ink-muted">Ditagihkan kepada</dt>
              <dd className="text-body">{invoice.clientName}</dd>
            </div>
          </dl>

          {invoice.status === 'PAYMENT_REVIEW' ? (
            <div className="border-t border-border pt-section">
              <p className="max-w-reading text-small text-ink-muted">
                Penerbit invoice sedang memeriksa pembayaran. Anda tidak perlu melakukan pembayaran baru.
              </p>
            </div>
          ) : null}

          {invoice.status === 'PAID' ? (
            <div className="border-t border-border pt-section">
              <p className="max-w-reading text-small text-ink-muted">Penerbit invoice telah mencatat pembayaran.</p>
            </div>
          ) : null}

          {invoice.status === 'OPEN' ? (
            <section className="space-y-row border-t border-border pt-section">
              <h2 className="text-h2">Cara pembayaran</h2>
              {qrisOption?.available ? (
                <>
                  <p className="max-w-reading text-small text-ink-muted">
                    Mode uji coba. Tidak ada pembayaran sungguhan.
                  </p>
                  <PrepareQrButton token={token} />
                </>
              ) : (
                <p className="max-w-reading text-small text-ink-muted">
                  Petunjuk pembayaran belum tersedia. Hubungi penerbit invoice.
                </p>
              )}
            </section>
          ) : null}
        </Card>
      </main>
    </div>
  );
}
