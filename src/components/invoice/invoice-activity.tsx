'use client';

import { useState, type ReactNode } from 'react';
import { CardApp } from '@/components/tagihin/card-app';
import { InlineNotice } from '@/components/tagihin/inline-notice';
import type { Invoice } from '@/lib/types';
import { PaymentPromiseForm, type InvoiceNotice } from './payment-promise-form';
import { RecordTransferForm } from './record-transfer-form';

export function InvoiceActivity({
  invoice,
  paymentsCard,
}: {
  invoice: Invoice;
  paymentsCard: ReactNode;
}) {
  const [notice, setNotice] = useState<InvoiceNotice | null>(null);
  const [busyAction, setBusyAction] = useState<'promise' | 'transfer' | null>(null);

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {paymentsCard}
      {notice ? (
        <InlineNotice tone={notice.tone} className="px-1 text-small">
          {notice.message}
        </InlineNotice>
      ) : null}
      {invoice.status === 'OPEN' ? (
        <>
          <CardApp id="invoice-promise" title="Janji pembayaran client">
            <PaymentPromiseForm
              invoiceId={invoice.id}
              disabled={busyAction !== null && busyAction !== 'promise'}
              onBusyChange={(busy) => setBusyAction(busy ? 'promise' : null)}
              onNotice={setNotice}
            />
          </CardApp>
          <CardApp id="invoice-transfer" title="Catat transfer manual" className="scroll-mt-4">
            <RecordTransferForm
              invoice={invoice}
              disabled={busyAction !== null && busyAction !== 'transfer'}
              onBusyChange={(busy) => setBusyAction(busy ? 'transfer' : null)}
              onNotice={setNotice}
            />
          </CardApp>
        </>
      ) : null}
    </div>
  );
}
