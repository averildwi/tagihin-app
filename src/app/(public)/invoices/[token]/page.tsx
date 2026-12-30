import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { DataSkeleton, RetryState } from '@/components/data-state';
import { PublicInvoiceDocument, RetryInvoiceRead } from '@/components/PrepareQrButton';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { invoiceDocumentPath, projectPublicInvoice } from '@/lib/api/public-invoices';
import { DOCUMENT_TOKEN, nestRequest } from '@/lib/server/nest';
import type { PublicInvoice } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Invoice | Tagihin',
  description: 'Lihat nominal, jatuh tempo, dan status invoice.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
} as const;

async function InvoiceContent({ token }: { token: string }) {
  if (!DOCUMENT_TOKEN.test(token)) notFound();
  const result = await nestRequest<PublicInvoice>(invoiceDocumentPath(token), { token: null }).catch((error: unknown) => {
    if (error instanceof NetworkError || error instanceof ProtocolError) return null;
    throw error;
  });
  if (result?.status === 404) notFound();
  const invoice = projectPublicInvoice(result?.body?.data);
  if (!invoice) {
    return <div className="space-y-gutter">
      <h1 className="text-h1">Invoice belum bisa dimuat</h1>
      <RetryState title="" action={<RetryInvoiceRead />}>
        {result?.status === 429 && 'Terlalu banyak percobaan. Coba lagi nanti.'}
      </RetryState>
    </div>;
  }
  return <PublicInvoiceDocument key={token} token={token} initial={invoice} />;
}

export default async function PublicInvoicePage({ params }: PageProps<'/invoices/[token]'>) {
  const { token } = await params;
  return (
    <div className="px-gutter py-block tablet:px-section tablet:py-region">
      <header className="mx-auto mb-section flex max-w-paper items-center gap-compact">
        <span aria-hidden="true" className="grid size-8 place-items-center rounded-control bg-primary text-small font-bold text-primary-fg">
          T
        </span>
        <span className="text-h3">Tagihin</span>
      </header>
      <main className="mx-auto max-w-paper">
        <Suspense fallback={<div aria-busy="true"><DataSkeleton shape="invoice" label="Sedang memuat invoice." /></div>}>
          <InvoiceContent token={token} />
        </Suspense>
      </main>
    </div>
  );
}
