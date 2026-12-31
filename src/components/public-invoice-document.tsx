import { FitAmount } from '@/components/tagihin/fit-amount';
import { StatusBadge } from '@/components/tagihin/status-badge';
import { formatDate, formatIdr } from '@/lib/format';
import type { PublicInvoice } from '@/lib/types';
import { PublicInvoiceQr } from './public-invoice-qr';

function PaidBlock() {
  return (
    <div>
      <p className="text-h3 leading-[1.45] text-ink">
        Pembayaran sudah diterima dan invoice lunas.
      </p>
      <p className="mt-2 text-[0.84375rem] leading-[1.5] text-ink-muted">
        Tidak ada petunjuk pembayaran atau tindakan lain untuk invoice ini.
      </p>
    </div>
  );
}

export function PublicInvoiceDocument({
  token,
  invoice,
}: {
  token: string;
  invoice: PublicInvoice;
}) {
  return (
    <article
      aria-labelledby="public-invoice-title"
      className="mx-auto w-full max-w-[42rem] rounded-panel bg-surface px-[18px] py-[22px] shadow-panel wrap-anywhere tablet:p-8"
    >
      <header className="mb-5 flex flex-wrap items-start justify-between gap-x-3 gap-y-2.5">
        <div className="min-w-0">
          <h1
            id="public-invoice-title"
            className="text-[1.625rem] leading-[1.1] font-[650] tracking-[-0.03em] text-ink tablet:text-h1"
          >
            Invoice
          </h1>
          <p className="mt-1.5 font-mono text-[0.8125rem] leading-[1.4] tracking-[0.02em] text-ink-muted">
            {invoice.reference}
          </p>
        </div>
        <StatusBadge value={invoice.status} />
      </header>

      <div className="min-w-0">
        <FitAmount
          value={formatIdr(invoice.amountIdr)}
          className="text-display leading-[1.05] max-[739.98px]:text-[2.125rem] max-[739.98px]:leading-[1.05]"
        />
      </div>

      <p className="mt-2.5 text-[0.875rem] leading-[1.5] text-ink-muted">
        Jatuh tempo{' '}
        <b className="font-semibold text-ink-secondary tabular-nums">
          <time dateTime={invoice.dueOn}>{formatDate(invoice.dueOn)}</time>
        </b>
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-divider pt-5">
        <div className="min-w-0">
          <dt className="mb-1 text-[0.78125rem] leading-[1.35] text-ink-muted">Penerbit</dt>
          <dd className="text-[0.9375rem] leading-[1.4] font-semibold text-ink wrap-anywhere">
            {invoice.issuerName}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="mb-1 text-[0.78125rem] leading-[1.35] text-ink-muted">Klien</dt>
          <dd className="text-[0.9375rem] leading-[1.4] font-semibold text-ink wrap-anywhere">
            {invoice.clientName}
          </dd>
        </div>
      </dl>

      <div className="mt-5 border-t border-divider pt-5">
        {invoice.status === 'PAID' ? (
          <PaidBlock />
        ) : (
          <PublicInvoiceQr token={token} initial={invoice} />
        )}
      </div>
    </article>
  );
}
