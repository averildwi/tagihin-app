'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  buttonClass,
  ErrorText,
  inputClass,
  secondaryButtonClass,
  SuccessText,
} from '@/components/ui';
import { apiFetch } from '@/lib/client';
import {
  errorMessage,
  formatIdr,
  nowWibInstant,
  todayWib,
} from '@/lib/format';
import type { Invoice, Payment } from '@/lib/types';

const panel = 'rounded-panel border border-divider bg-surface';
const panelHeader = 'border-b border-divider px-gutter py-row text-h3';
const panelBody = 'space-y-row p-gutter tablet:p-section';
const labelClass = 'mb-unit block text-small font-control text-ink';

export function InvoiceActions({ invoice }: { invoice: Invoice }) {
  const router = useRouter();
  const [amountIdr, setAmountIdr] = useState(invoice.amountIdr);
  const [paidAt, setPaidAt] = useState(nowWibInstant());
  const [bankReference, setBankReference] = useState('');
  const [promisedOn, setPromisedOn] = useState(todayWib(3));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function recordTransfer(event: React.FormEvent) {
    event.preventDefault();
    setBusy('transfer');
    setError(null);
    setMessage(null);
    try {
      await apiFetch<Payment>(`/invoices/${invoice.id}/record-transfer`, {
        method: 'POST',
        body: {
          amountIdr,
          paidAt,
          ...(bankReference ? { bankReference } : {}),
        },
      });
      setMessage('Transfer berhasil dicatat');
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function recordPromise(event: React.FormEvent) {
    event.preventDefault();
    setBusy('promise');
    setError(null);
    setMessage(null);
    try {
      await apiFetch(`/invoices/${invoice.id}/payment-promises`, {
        method: 'POST',
        body: { promisedOn, ...(note ? { note } : {}) },
      });
      setNote('');
      setMessage('Janji pembayaran dicatat');
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function copyShareUrl() {
    if (!invoice.shareUrl) return;
    try {
      await navigator.clipboard.writeText(invoice.shareUrl);
      setMessage('Link invoice disalin');
    } catch {
      setMessage(invoice.shareUrl);
    }
  }

  return (
    <div className="grid gap-section laptop:grid-cols-2">
      {message || error ? (
        <div className="space-y-compact laptop:col-span-2">
          <SuccessText message={message} />
          <ErrorText message={error} />
        </div>
      ) : null}

      <section className={`${panel} laptop:col-span-2`}>
        <h2 className={panelHeader}>Link publik</h2>
        <div className={panelBody}>
          {invoice.shareUrl ? (
            <div className="space-y-row">
              <p className="wrap-anywhere rounded-control bg-surface-muted px-row py-compact font-mono text-caption text-ink">
                {invoice.shareUrl}
              </p>
              <div className="flex flex-wrap gap-row">
                <button
                  type="button"
                  onClick={copyShareUrl}
                  className={secondaryButtonClass}
                >
                  Salin link
                </button>
                <a
                  href={invoice.shareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={secondaryButtonClass}
                >
                  Buka halaman publik
                </a>
              </div>
            </div>
          ) : (
            <p className="text-small text-ink-muted">Link belum tersedia.</p>
          )}
        </div>
      </section>

      {invoice.status === 'OPEN' ? (
        <>
          <section className={panel}>
            <h2 className={panelHeader}>Catat transfer manual</h2>
            <div className={panelBody}>
              <p className="text-small text-ink-muted">
                Gunakan setelah transfer dicek langsung di rekening. Jumlah harus
                sama persis dengan tagihan ({formatIdr(invoice.amountIdr)}).
              </p>
              <form onSubmit={recordTransfer} className="space-y-gutter">
                <div>
                  <label htmlFor="invoice-transfer-amount" className={labelClass}>
                    Nominal (IDR)
                  </label>
                  <input
                    id="invoice-transfer-amount"
                    required
                    value={amountIdr}
                    onChange={(event) => setAmountIdr(event.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="invoice-transfer-paid-at" className={labelClass}>
                    Waktu bayar (ISO dengan offset)
                  </label>
                  <input
                    id="invoice-transfer-paid-at"
                    required
                    value={paidAt}
                    onChange={(event) => setPaidAt(event.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="invoice-transfer-reference" className={labelClass}>
                    Referensi bank (opsional)
                  </label>
                  <input
                    id="invoice-transfer-reference"
                    maxLength={120}
                    value={bankReference}
                    onChange={(event) => setBankReference(event.target.value)}
                    className={inputClass}
                    placeholder="BANK-DEMO-01"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy !== null}
                  aria-busy={busy === 'transfer'}
                  className={`${buttonClass} w-full`}
                >
                  {busy === 'transfer' ? 'Menyimpan…' : 'Catat transfer'}
                </button>
              </form>
            </div>
          </section>

          <section className={panel}>
            <h2 className={panelHeader}>Janji pembayaran client</h2>
            <div className={panelBody}>
              <p className="text-small text-ink-muted">
                Menunda pengingat sampai tanggal yang dijanjikan (inklusif, WIB).
                Tidak mengubah due date invoice.
              </p>
              <form onSubmit={recordPromise} className="space-y-gutter">
                <div>
                  <label htmlFor="invoice-promise-date" className={labelClass}>
                    Tanggal janji bayar
                  </label>
                  <input
                    id="invoice-promise-date"
                    required
                    type="date"
                    value={promisedOn}
                    onChange={(event) => setPromisedOn(event.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="invoice-promise-note" className={labelClass}>
                    Catatan (opsional)
                  </label>
                  <textarea
                    id="invoice-promise-note"
                    maxLength={1000}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    className={inputClass}
                    rows={2}
                    placeholder="Client bilang bayar hari Jumat"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy !== null}
                  aria-busy={busy === 'promise'}
                  className={`${buttonClass} w-full`}
                >
                  {busy === 'promise' ? 'Menyimpan…' : 'Catat janji bayar'}
                </button>
              </form>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
