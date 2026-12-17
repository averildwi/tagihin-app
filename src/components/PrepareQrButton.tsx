'use client';

import { useState } from 'react';
import { buttonClass, ErrorText } from '@/components/ui';
import { apiFetch } from '@/lib/client';
import { errorMessage, formatDateTime } from '@/lib/format';
import type { QrInstructions } from '@/lib/types';

export function PrepareQrButton({ token }: { token: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qr, setQr] = useState<QrInstructions | null>(null);

  async function prepare() {
    setBusy(true);
    setError(null);
    try {
      const instructions = await apiFetch<QrInstructions>(
        `/public-invoices/${encodeURIComponent(token)}/prepare-qr`,
        { method: 'POST' },
      );
      setQr(instructions);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={prepare}
        disabled={busy}
        className={buttonClass}
      >
        {busy ? 'Menyiapkan QRIS test...' : 'Tampilkan QRIS test mode'}
      </button>
      <ErrorText message={error} />
      {qr ? (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
              TEST MODE · {qr.channel}
            </span>
            <span className="text-xs text-slate-500">
              Berlaku sampai {formatDateTime(qr.expiresAt)}
            </span>
          </div>
          <p className="mt-3 break-all rounded-lg bg-slate-100 p-3 font-mono text-xs text-slate-700">
            {qr.qrString}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Ini pembayaran simulasi Xendit test mode, bukan uang sungguhan.
          </p>
        </div>
      ) : null}
    </div>
  );
}
