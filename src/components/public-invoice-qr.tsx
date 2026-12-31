'use client';

import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard } from 'lucide-react';
import { ButtonApp } from './tagihin/button-app';
import { EmptyState } from './tagihin/states';
import { InlineNotice } from './tagihin/inline-notice';
import { PublicNotFoundCard, SandboxNote } from './public-invoice-parts';
import { ApiError } from '@/lib/api/errors';
import { offersSandboxQr, prepareSandboxQr, refreshPublicInvoice } from '@/lib/api/public-invoices';
import { formatDateTime } from '@/lib/format';
import type { PublicInvoice } from '@/lib/types';

type Code = { extent: number; path: string; expiresAt: string };
type Note = { tone: 'success' | 'danger' | 'neutral'; text: string };

export function RetryInvoiceRead() {
  const router = useRouter();
  const [pending, startRefresh] = useTransition();
  return (
    <ButtonApp
      variant="soft"
      isLoading={pending}
      disabled={pending}
      onClick={() => startRefresh(() => router.refresh())}
    >
      {pending ? 'Memuat invoice.' : 'Coba lagi'}
    </ButtonApp>
  );
}

export function PublicInvoiceQr({
  token,
  initial,
}: {
  token: string;
  initial: PublicInvoice;
}) {
  const router = useRouter();
  const [invoice, setInvoice] = useState(initial);
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState<'prepare' | 'refresh' | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [code, setCode] = useState<Code | null>(null);
  const [prepareFailed, setPrepareFailed] = useState(false);
  const inFlight = useRef(false);

  const open = invoice.status === 'OPEN';
  const available = offersSandboxQr(invoice);
  const hasSandboxOption = invoice.paymentOptions.length > 0;

  const run = useCallback(
    async (action: 'prepare' | 'refresh', presetNote?: string) => {
      if (inFlight.current) return;
      if (action === 'prepare' && (!open || !available)) return;
      inFlight.current = true;
      setBusy(action);
      setNote(null);
      setCode(null);
      let step: 'prepare' | 'refresh' = action;
      try {
        const instructions = action === 'prepare' ? await prepareSandboxQr(token) : null;
        step = 'refresh';
        const persisted = await refreshPublicInvoice(token);
        setInvoice(persisted);
        router.refresh();
        if (!instructions || !offersSandboxQr(persisted)) {
          if (action === 'prepare') {
            if (persisted.status !== 'OPEN') {
              setNote({ tone: 'success', text: 'Status invoice diperbarui.' });
            } else {
              setPrepareFailed(true);
              setNote({ tone: 'neutral', text: 'Petunjuk pembayaran belum tersedia.' });
            }
            return;
          }
          if (persisted.status === 'PAYMENT_REVIEW') {
            setNote({ tone: 'success', text: 'Status diperbarui. Pembayaran masih menunggu tinjauan.' });
          } else if (persisted.status === 'PAID') {
            setNote(null);
          } else if (persisted.status === 'OPEN' && !offersSandboxQr(persisted)) {
            setNote({
              tone: 'success',
              text: 'Status diperbarui. Petunjuk pembayaran masih belum tersedia.',
            });
          } else if (persisted.status === 'OPEN') {
            setNote({
              tone: 'success',
              text: presetNote ?? 'Status diperbarui. Pembayaran belum diterima.',
            });
          }
          return;
        }

        const { create } = await import('qrcode');
        const { modules } = create(instructions.qrString, { errorCorrectionLevel: 'M' });
        if (Date.parse(instructions.expiresAt) <= Date.now()) {
          setNote({ tone: 'neutral', text: 'QRIS uji coba telah kedaluwarsa.' });
          return;
        }
        const quietZone = 4;
        const rectangles: string[] = [];
        for (let row = 0; row < modules.size; row += 1) {
          for (let col = 0; col < modules.size; col += 1) {
            if (modules.get(row, col)) rectangles.push(`M${col + quietZone} ${row + quietZone}h1v1h-1z`);
          }
        }
        setPrepareFailed(false);
        setCode({
          extent: modules.size + quietZone * 2,
          path: rectangles.join(''),
          expiresAt: instructions.expiresAt,
        });
        setNote({ tone: 'success', text: 'QRIS uji coba siap dipindai.' });
      } catch (error) {
        setCode(null);
        if (error instanceof ApiError && error.status === 404) {
          setMissing(true);
          return;
        }
        if (error instanceof ApiError && error.status === 429) {
          setNote({ tone: 'danger', text: 'Terlalu banyak percobaan. Coba lagi nanti.' });
          return;
        }
        if (step === 'prepare' && error instanceof ApiError && error.status === 400) {
          setNote({ tone: 'neutral', text: 'Status invoice berubah. Perbarui status.' });
          try {
            const fresh = await refreshPublicInvoice(token);
            setInvoice(fresh);
            router.refresh();
            if (fresh.status === 'OPEN') setPrepareFailed(false);
          } catch (readError) {
            if (readError instanceof ApiError && readError.status === 404) setMissing(true);
            else setNote({ tone: 'danger', text: 'Status belum bisa dimuat.' });
          }
          return;
        }
        if (action === 'prepare') {
          setPrepareFailed(true);
          setNote({ tone: 'danger', text: 'Petunjuk pembayaran belum tersedia.' });
          return;
        }
        setNote({
          tone: 'danger',
          text: presetNote
            ? `${presetNote} Status belum bisa dimuat.`
            : 'Status belum bisa dimuat.',
        });
      } finally {
        inFlight.current = false;
        setBusy(null);
      }
    },
    [available, open, router, token],
  );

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
        void run('refresh', 'QRIS uji coba telah kedaluwarsa.');
      }
    }
    timer = setTimeout(expireWhenDue, Math.min(Math.max(0, expiry - Date.now()), 2_147_483_647));
    document.addEventListener('visibilitychange', expireWhenDue);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', expireWhenDue);
    };
  }, [code, run]);

  if (missing) return <PublicNotFoundCard />;

  if (invoice.status === 'PAID') {
    return (
      <div>
        <p className="text-h3 leading-[1.45] text-ink">
          Pembayaran sudah diterima dan invoice lunas.
        </p>
        <p className="mt-2 text-[0.84375rem] leading-[1.5] text-ink-muted">
          Tidak ada petunjuk pembayaran atau tindakan lain untuk invoice ini.
        </p>
        {note ? (
          <InlineNotice tone={note.tone} className="mt-3">
            {note.text}
          </InlineNotice>
        ) : null}
      </div>
    );
  }

  if (invoice.status === 'PAYMENT_REVIEW') {
    return (
      <div>
        <p className="text-h3 leading-[1.45] text-ink">
          Pembayaran terdeteksi, sedang ditinjau.
        </p>
        <p className="mt-2 text-[0.84375rem] leading-[1.5] text-ink-muted">
          Tidak ada petunjuk pembayaran atau tindakan lain selama pembayaran menunggu tinjauan
          penerbit invoice.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <ButtonApp
            type="button"
            variant="soft"
            disabled={Boolean(busy)}
            isLoading={busy === 'refresh'}
            aria-busy={busy === 'refresh' || undefined}
            onClick={() => void run('refresh')}
          >
            {busy === 'refresh' ? 'Memuat status…' : 'Perbarui status'}
          </ButtonApp>
        </div>
        {busy === 'refresh' ? (
          <p role="status" className="sr-only">
            Memuat status invoice.
          </p>
        ) : null}
        {note ? (
          <InlineNotice tone={note.tone} className="mt-3">
            {note.text}
          </InlineNotice>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      {hasSandboxOption ? <SandboxNote /> : null}

      {available && !prepareFailed ? (
        code ? (
          <>
            <figure className="flex flex-col items-center gap-3 rounded-row bg-surface-muted p-[18px] text-center">
              <div className="grid size-[180px] place-items-center rounded-control bg-surface p-2.5 ring-1 ring-divider max-[739.98px]:size-[164px]">
                <svg
                  role="img"
                  aria-label="Kode QRIS uji coba untuk invoice ini"
                  viewBox={`0 0 ${code.extent} ${code.extent}`}
                  width="100%"
                  height="100%"
                  shapeRendering="crispEdges"
                  className="block size-full text-ink forced-color-adjust-none"
                >
                  <path d={code.path} fill="currentColor" />
                </svg>
              </div>
              <figcaption className="flex flex-col gap-1 text-[0.8125rem] leading-[1.45] text-ink-muted">
                <span>
                  <b className="font-semibold text-ink">QRIS uji coba</b> · Berlaku sampai{' '}
                  <time dateTime={code.expiresAt} className="tabular-nums">
                    {formatDateTime(code.expiresAt)}
                  </time>
                </span>
                <span className="max-w-[42ch]">
                  Pindai kode untuk simulasi pembayaran uji coba.
                </span>
              </figcaption>
            </figure>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonApp
                type="button"
                variant="soft"
                disabled={Boolean(busy)}
                isLoading={busy === 'refresh'}
                aria-busy={busy === 'refresh' || undefined}
                onClick={() => void run('refresh')}
              >
                {busy === 'refresh' ? 'Memuat status…' : 'Perbarui status'}
              </ButtonApp>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap gap-2">
            <ButtonApp
              type="button"
              disabled={Boolean(busy)}
              isLoading={busy === 'prepare'}
              aria-busy={busy === 'prepare' || undefined}
              onClick={() => void run('prepare')}
            >
              {busy === 'prepare' ? 'Menyiapkan QRIS…' : 'Tampilkan QRIS uji coba'}
            </ButtonApp>
          </div>
        )
      ) : (
        <EmptyState
          icon={CreditCard}
          title="Petunjuk pembayaran belum tersedia"
          action={
            <ButtonApp
              type="button"
              variant="soft"
              disabled={Boolean(busy)}
              isLoading={busy === 'refresh'}
              aria-busy={busy === 'refresh' || undefined}
              onClick={() => {
                setPrepareFailed(false);
                void run('refresh');
              }}
            >
              {busy === 'refresh' ? 'Memuat status…' : 'Perbarui status'}
            </ButtonApp>
          }
        >
          Petunjuk pembayaran belum tersedia. Coba perbarui status beberapa saat lagi.
        </EmptyState>
      )}

      {busy === 'prepare' ? (
        <p role="status" className="sr-only">
          Menyiapkan petunjuk pembayaran.
        </p>
      ) : busy === 'refresh' ? (
        <p role="status" className="sr-only">
          Memuat status invoice.
        </p>
      ) : null}
      {note ? (
        <InlineNotice tone={note.tone} className="mt-3">
          {note.text}
        </InlineNotice>
      ) : null}
    </div>
  );
}
