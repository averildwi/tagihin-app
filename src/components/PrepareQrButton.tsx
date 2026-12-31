'use client';

import { useCallback, useEffect, useId, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Badge, buttonClass, secondaryButtonClass } from '@/components/ui';
import { ApiError } from '@/lib/api/errors';
import { offersSandboxQr, prepareSandboxQr, refreshPublicInvoice } from '@/lib/api/public-invoices';
import { formatDate, formatDateTime, formatIdr } from '@/lib/format';
import type { PublicInvoice } from '@/lib/types';

const sandbox = 'Mode uji coba. Tidak ada pembayaran sungguhan.';
const unavailable = 'Petunjuk pembayaran belum tersedia.';
const expired = 'QRIS uji coba telah kedaluwarsa.';
const displayAmount = 'text-[clamp(1.5rem,6vw,2.25rem)] leading-tight font-bold tabular-nums';

type Code = { extent: number; path: string; expiresAt: string };

export function InvoiceLinkMissing() {
  return <Card className="space-y-compact">
    <h1 className="text-h1">Tautan invoice tidak ditemukan</h1>
    <p className="text-small text-ink-muted">Minta tautan terbaru kepada penerbit invoice.</p>
  </Card>;
}

export function RetryInvoiceRead() {
  const router = useRouter();
  const [pending, startRefresh] = useTransition();
  return <button type="button" className={secondaryButtonClass} disabled={pending} aria-busy={pending}
    onClick={() => startRefresh(() => router.refresh())}>{pending ? 'Memuat invoice…' : 'Coba lagi'}</button>;
}

export function PublicInvoiceDocument({ token, initial }: { token: string; initial: PublicInvoice }) {
  const [invoice, setInvoice] = useState(initial);
  const [missing, setMissing] = useState(false);
  const [checked, setChecked] = useState(true);
  const [busy, setBusy] = useState<'prepare' | 'refresh' | null>(null);
  const [message, setMessage] = useState('');
  const [code, setCode] = useState<Code | null>(null);
  const inFlight = useRef(false);
  const sandboxId = useId();
  const open = invoice.status === 'OPEN';
  const available = offersSandboxQr(invoice);

  const run = useCallback(async (action: 'prepare' | 'refresh', note = '') => {
    if (inFlight.current || (action === 'prepare' && (!available || !checked))) return;
    inFlight.current = true;
    setBusy(action);
    setMessage(note);
    setCode(null);
    setChecked(false);
    let step: 'prepare' | 'refresh' = action;
    try {
      const instructions = action === 'prepare' ? await prepareSandboxQr(token) : null;
      step = 'refresh';
      const persisted = await refreshPublicInvoice(token);
      setInvoice(persisted);
      setChecked(true);
      if (!instructions || !offersSandboxQr(persisted)) {
        if (persisted.status !== 'OPEN') setMessage('Status invoice diperbarui.');
        return;
      }
      const { create } = await import('qrcode');
      const { modules } = create(instructions.qrString, { errorCorrectionLevel: 'M' });
      if (Date.parse(instructions.expiresAt) <= Date.now()) {
        setMessage(expired);
        return;
      }
      const quietZone = 4;
      const rectangles: string[] = [];
      for (let row = 0; row < modules.size; row++) {
        for (let col = 0; col < modules.size; col++) {
          if (modules.get(row, col)) rectangles.push(`M${col + quietZone} ${row + quietZone}h1v1h-1z`);
        }
      }
      setCode({ extent: modules.size + quietZone * 2, path: rectangles.join(''), expiresAt: instructions.expiresAt });
      setMessage('QRIS uji coba siap dipindai.');
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setMissing(true);
      } else if (error instanceof ApiError && error.status === 429) {
        setMessage('Terlalu banyak percobaan. Coba lagi nanti.');
      } else if (step === 'prepare' && error instanceof ApiError && error.status === 400) {
        setMessage('Status invoice berubah. Perbarui status.');
        try {
          setInvoice(await refreshPublicInvoice(token));
          setChecked(true);
        } catch (readError) {
          if (readError instanceof ApiError && readError.status === 404) setMissing(true);
        }
      } else {
        setMessage(action === 'prepare' ? unavailable : [note, 'Status belum bisa dimuat.'].filter(Boolean).join(' '));
      }
    } finally {
      inFlight.current = false;
      setBusy(null);
    }
  }, [available, checked, token]);

  useEffect(() => {
    if (!code) return;
    const expiry = Date.parse(code.expiresAt);
    let timer: ReturnType<typeof setTimeout>;
    function expireWhenDue() {
      clearTimeout(timer);
      const remaining = expiry - Date.now();
      if (remaining > 0) {
        timer = setTimeout(expireWhenDue, Math.min(remaining, 2_147_483_647));
      } else {
        void run('refresh', expired);
      }
    }
    timer = setTimeout(expireWhenDue, Math.min(Math.max(0, expiry - Date.now()), 2_147_483_647));
    document.addEventListener('visibilitychange', expireWhenDue);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', expireWhenDue);
    };
  }, [code, run]);

  if (missing) return <InvoiceLinkMissing />;

  return (
    <Card className="space-y-section wrap-anywhere [&_.rounded-pill]:[inline-size:auto]">
      <header className="space-y-row">
        <h1 className="flex flex-wrap items-baseline gap-x-row gap-y-unit text-h1">Invoice <span className="font-mono text-body font-medium text-ink-muted">{invoice.reference}</span></h1>
        <div className="space-y-compact">
          <Badge value={invoice.status} label={invoice.status === 'PAYMENT_REVIEW'
            ? invoice.statusLabel ?? 'Pembayaran terdeteksi, sedang ditinjau' : undefined} />
          <p className={invoice.amountIdr.length > 12 ? displayAmount : 'text-display tabular-nums'}>{formatIdr(invoice.amountIdr)}</p>
          <p className="text-small text-ink-muted">Jatuh tempo <time dateTime={invoice.dueOn}>{formatDate(invoice.dueOn)}</time></p>
        </div>
      </header>
      <dl className="grid gap-gutter border-t border-divider pt-gutter tablet:grid-cols-2">
        <div><dt className="text-small text-ink-muted">Penerbit</dt><dd className="text-body">{invoice.issuerName}</dd></div>
        <div><dt className="text-small text-ink-muted">Klien</dt><dd className="text-body">{invoice.clientName}</dd></div>
      </dl>
      {invoice.status === 'PAYMENT_REVIEW' && <p className="max-w-reading border-t border-divider pt-gutter text-small text-ink-muted">Penerbit invoice sedang memeriksa pembayaran. Anda tidak perlu melakukan pembayaran baru.</p>}
      {invoice.status === 'PAID' && <p className="max-w-reading border-t border-divider pt-gutter text-small text-ink-muted">Penerbit invoice telah mencatat pembayaran.</p>}
      {open && (
        <section className="space-y-row border-t border-divider pt-gutter">
          <h2 className="text-h2">Cara pembayaran</h2>
          {available && (
            <p id={sandboxId} className="w-fit max-w-reading rounded-indicator bg-surface-muted px-row py-compact text-small text-info">{sandbox}</p>
          )}
          {!available && <p className="text-small text-ink-muted">{unavailable}</p>}
          {code && available && checked && (
            <figure className="space-y-compact">
              <svg role="img" aria-label="Kode QRIS uji coba untuk invoice ini" width="240" height="240" viewBox={`0 0 ${code.extent} ${code.extent}`} shapeRendering="crispEdges" className="block h-auto max-w-full border border-divider bg-surface text-ink forced-color-adjust-none">
                <path d={code.path} fill="currentColor" />
              </svg>
              <figcaption className="max-w-reading text-small text-ink-muted">Pindai kode untuk simulasi. Berlaku sampai <time dateTime={code.expiresAt}>{formatDateTime(code.expiresAt)}</time>.</figcaption>
            </figure>
          )}
          <div className="flex flex-wrap gap-row">
            {available && !code && (
              <button className={buttonClass} disabled={Boolean(busy) || !checked} aria-describedby={sandboxId} type="button" onClick={() => void run('prepare')}>
                {busy === 'prepare' ? 'Menyiapkan QRIS…' : 'Tampilkan QRIS uji coba'}
              </button>
            )}
            <button className={secondaryButtonClass} disabled={Boolean(busy)} type="button" onClick={() => void run('refresh')}>
              Perbarui status
            </button>
          </div>
        </section>
      )}
      <p role="status" className="empty:hidden text-small text-ink-muted">
        {busy === 'refresh' ? 'Memuat status invoice…' : busy === 'prepare' ? 'Menyiapkan petunjuk pembayaran…' : message}
      </p>
    </Card>
  );
}
