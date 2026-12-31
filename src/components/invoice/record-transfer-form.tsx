'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AlertApp } from '@/components/tagihin/alert-app';
import { ButtonApp } from '@/components/tagihin/button-app';
import { Field, fieldDescribedBy } from '@/components/tagihin/field';
import { InputApp } from '@/components/tagihin/input-app';
import { AUTH_COPY, loginHref } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/errors';
import { apiFetch } from '@/lib/client';
import { formatIdr, nowWibInstant } from '@/lib/format';
import type { Invoice } from '@/lib/types';
import type { InvoiceNotice } from './payment-promise-form';

function amountDigits(amountIdr: string): string {
  return new Intl.NumberFormat('id-ID').format(BigInt(amountIdr));
}

function wibLocalToInstant(value: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const instant = `${value}:00+07:00`;
  const date = new Date(instant);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  const roundTrip = `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
  return roundTrip === value ? instant : null;
}

export function RecordTransferForm({
  invoice,
  disabled = false,
  onBusyChange,
  onNotice,
}: {
  invoice: Invoice;
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  onNotice?: (notice: InvoiceNotice | null) => void;
}) {
  const router = useRouter();
  const [amount, setAmount] = useState(() => amountDigits(invoice.amountIdr));
  const [paidAt, setPaidAt] = useState(() => nowWibInstant().slice(0, 16));
  const [bankReference, setBankReference] = useState('');
  const [errors, setErrors] = useState<{
    amountIdr?: string;
    paidAt?: string;
    bankReference?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const locked = disabled || busy || refreshing;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked) return;

    const nextErrors: { amountIdr?: string; paidAt?: string; bankReference?: string } = {};
    const rawAmount = amount.trim();
    const digits = rawAmount.replace(/\./g, '');
    if (!/^\d[\d.]*$/.test(rawAmount) || !/^\d+$/.test(digits) || BigInt(digits) <= BigInt(0)) {
      nextErrors.amountIdr = 'Nominal harus berupa angka rupiah bulat lebih dari 0.';
    } else if (digits !== invoice.amountIdr) {
      nextErrors.amountIdr = 'Nominal transfer harus sama dengan nominal invoice.';
    }
    const instant = wibLocalToInstant(paidAt);
    if (!paidAt) nextErrors.paidAt = 'Waktu transfer wajib diisi.';
    else if (!instant) nextErrors.paidAt = 'Waktu transfer tidak valid.';
    const reference = bankReference.trim();
    if (reference.length > 120) nextErrors.bankReference = 'Referensi bank maksimal 120 karakter.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError(null);
      onNotice?.(null);
      return;
    }

    setErrors({});
    setFormError(null);
    onNotice?.(null);
    setBusy(true);
    onBusyChange?.(true);
    try {
      await apiFetch(`/invoices/${encodeURIComponent(invoice.id)}/record-transfer`, {
        method: 'POST',
        body: {
          amountIdr: digits,
          paidAt: instant,
          ...(reference ? { bankReference: reference } : {}),
        },
      });
      onNotice?.({ tone: 'success', message: 'Transfer tercatat. Invoice lunas.' });
      startRefresh(() => router.refresh());
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          window.location.replace(loginHref(window.location.pathname + window.location.search, true));
          return;
        }
        if (error.status === 429) {
          setFormError(AUTH_COPY.tooManyAttempts);
          return;
        }
        if (error.status === 400 && error.issues.length > 0) {
          const mapped: { amountIdr?: string; paidAt?: string; bankReference?: string } = {};
          for (const issue of error.issues) {
            if (issue.field === 'amountIdr') {
              mapped.amountIdr = /equal|sama/i.test(issue.message)
                ? 'Nominal transfer harus sama dengan nominal invoice.'
                : 'Nominal harus berupa angka rupiah bulat lebih dari 0.';
            }
            if (issue.field === 'paidAt') mapped.paidAt = 'Waktu transfer tidak valid.';
            if (issue.field === 'bankReference') {
              mapped.bankReference = 'Referensi bank maksimal 120 karakter.';
            }
          }
          if (Object.keys(mapped).length > 0) {
            setErrors(mapped);
            return;
          }
        }
        if (error.status === 400 || error.status === 409) {
          setFormError('Invoice sudah berubah. Muat ulang sebelum mencatat transfer.');
          startRefresh(() => router.refresh());
          return;
        }
        if (error.status === 403 || error.status === 404) {
          setFormError(typeof error.message === 'string' ? error.message : AUTH_COPY.actionUncertain);
          startRefresh(() => router.refresh());
          return;
        }
      }
      setFormError(
        'Hasil pencatatan transfer belum bisa dipastikan. Periksa invoice dan riwayat pembayaran sebelum mencoba lagi.',
      );
      startRefresh(() => router.refresh());
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 items-start gap-4 tablet:grid-cols-2">
      <Field
        id="invoice-transfer-amount"
        label="Nominal transfer"
        error={errors.amountIdr}
        helper={`Harus sama dengan nominal invoice, ${formatIdr(invoice.amountIdr)}.`}
      >
        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[0.875rem] leading-none font-medium text-ink-muted"
          >
            Rp
          </span>
          <InputApp
            id="invoice-transfer-amount"
            name="amountIdr"
            type="text"
            inputMode="numeric"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              setErrors((current) => ({ ...current, amountIdr: undefined }));
            }}
            disabled={locked}
            required
            aria-invalid={Boolean(errors.amountIdr)}
            aria-describedby={fieldDescribedBy('invoice-transfer-amount', {
              error: errors.amountIdr,
              helper: `Harus sama dengan nominal invoice, ${formatIdr(invoice.amountIdr)}.`,
            })}
            className="pl-10 tabular-nums"
          />
        </div>
      </Field>

      <Field
        id="invoice-transfer-time"
        label="Tanggal dan waktu transfer (WIB)"
        error={errors.paidAt}
      >
        <InputApp
          id="invoice-transfer-time"
          name="paidAt"
          type="datetime-local"
          value={paidAt}
          onChange={(event) => {
            setPaidAt(event.target.value);
            setErrors((current) => ({ ...current, paidAt: undefined }));
          }}
          disabled={locked}
          required
          aria-invalid={Boolean(errors.paidAt)}
          aria-describedby={fieldDescribedBy('invoice-transfer-time', { error: errors.paidAt })}
        />
      </Field>

      <Field
        id="invoice-transfer-reference"
        label="Referensi bank"
        optional
        error={errors.bankReference}
        className="tablet:col-span-2"
      >
        <InputApp
          id="invoice-transfer-reference"
          name="bankReference"
          type="text"
          maxLength={120}
          value={bankReference}
          onChange={(event) => {
            setBankReference(event.target.value);
            setErrors((current) => ({ ...current, bankReference: undefined }));
          }}
          placeholder="BANK-DEMO-01"
          disabled={locked}
          aria-invalid={Boolean(errors.bankReference)}
          aria-describedby={fieldDescribedBy('invoice-transfer-reference', {
            error: errors.bankReference,
          })}
        />
      </Field>

      {formError ? (
        <div className="tablet:col-span-2">
          <AlertApp tone="danger" title={formError} />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 tablet:col-span-2">
        <p className="max-w-[46ch] flex-1 basis-[240px] text-[0.78125rem] leading-[1.45] text-ink-muted">
          Invoice ditandai lunas dan pengingat dibatalkan. Catat hanya transfer yang sudah kamu
          periksa.
        </p>
        <ButtonApp
          type="submit"
          variant="soft"
          disabled={locked}
          isLoading={busy || refreshing}
          aria-busy={busy || refreshing || undefined}
          className="w-full tablet:w-auto"
        >
          {busy || refreshing ? 'Mencatat transfer…' : 'Catat transfer'}
        </ButtonApp>
      </div>
      <p role="status" className="sr-only">
        {busy ? 'Mencatat transfer.' : refreshing ? 'Memuat data terbaru.' : ''}
      </p>
    </form>
  );
}
