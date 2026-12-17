'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  buttonClass,
  Card,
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
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Link publik
        </h2>
        {invoice.shareUrl ? (
          <div className="space-y-2">
            <p className="break-all rounded-lg bg-slate-100 p-2 font-mono text-xs text-slate-700">
              {invoice.shareUrl}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyShareUrl}
                className={secondaryButtonClass}
              >
                Copy link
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
          <p className="text-sm text-slate-500">Link belum tersedia.</p>
        )}
        <SuccessText message={message} />
        <ErrorText message={error} />
      </Card>

      {invoice.status === 'OPEN' ? (
        <>
          <Card>
            <h2 className="mb-3 text-base font-semibold text-slate-900">
              Catat transfer manual
            </h2>
            <p className="mb-3 text-xs text-slate-500">
              Gunakan setelah transfer dicek langsung di rekening. Jumlah harus
              sama persis dengan tagihan ({formatIdr(invoice.amountIdr)}).
            </p>
            <form onSubmit={recordTransfer} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Nominal (IDR)
                </label>
                <input
                  required
                  value={amountIdr}
                  onChange={(event) => setAmountIdr(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Waktu bayar (ISO dengan offset)
                </label>
                <input
                  required
                  value={paidAt}
                  onChange={(event) => setPaidAt(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Referensi bank (opsional)
                </label>
                <input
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
                className={buttonClass}
              >
                {busy === 'transfer' ? 'Menyimpan...' : 'Catat transfer'}
              </button>
            </form>
          </Card>

          <Card>
            <h2 className="mb-3 text-base font-semibold text-slate-900">
              Janji pembayaran client
            </h2>
            <p className="mb-3 text-xs text-slate-500">
              Menunda pengingat sampai tanggal yang dijanjikan (inklusif, WIB).
              Tidak mengubah due date invoice.
            </p>
            <form onSubmit={recordPromise} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Tanggal janji bayar
                </label>
                <input
                  required
                  type="date"
                  value={promisedOn}
                  onChange={(event) => setPromisedOn(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Catatan (opsional)
                </label>
                <textarea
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
                className={buttonClass}
              >
                {busy === 'promise' ? 'Menyimpan...' : 'Catat janji bayar'}
              </button>
            </form>
          </Card>
        </>
      ) : null}
    </div>
  );
}
