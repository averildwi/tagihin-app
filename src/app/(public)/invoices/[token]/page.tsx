import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { PublicInvoiceDocument } from '@/components/public-invoice-document';
import {
  PublicInvoiceSkeleton,
  PublicShell,
} from '@/components/public-invoice-parts';
import { RetryInvoiceRead } from '@/components/public-invoice-qr';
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
  const result = await nestRequest<PublicInvoice>(invoiceDocumentPath(token), { token: null }).catch(
    (error: unknown) => {
      if (error instanceof NetworkError || error instanceof ProtocolError) return null;
      throw error;
    },
  );
  if (result?.status === 404) notFound();
  const invoice = projectPublicInvoice(result?.body?.data);
  if (!invoice) {
    return (
      <section className="mx-auto w-full max-w-[42rem] rounded-panel bg-surface p-6 shadow-panel tablet:p-8">
        <h1 className="text-[1.625rem] leading-[1.15] font-[650] tracking-[-0.03em] text-ink tablet:text-h1">
          Invoice belum bisa dimuat
        </h1>
        <p className="mt-2 max-w-[54ch] text-[0.90625rem] leading-[1.5] text-ink-muted">
          {result?.status === 429
            ? 'Terlalu banyak percobaan. Coba lagi nanti.'
            : 'Muat ulang data invoice.'}
        </p>
        <div className="mt-5">
          <RetryInvoiceRead />
        </div>
      </section>
    );
  }
  return <PublicInvoiceDocument key={token} token={token} invoice={invoice} />;
}

export default async function PublicInvoicePage({ params }: PageProps<'/invoices/[token]'>) {
  const { token } = await params;
  if (!DOCUMENT_TOKEN.test(token)) notFound();
  return (
    <PublicShell>
      <Suspense fallback={<PublicInvoiceSkeleton />}>
        <InvoiceContent token={token} />
      </Suspense>
    </PublicShell>
  );
}
