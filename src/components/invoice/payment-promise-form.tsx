'use client';

import { useState } from 'react';
import { AlertApp } from '@/components/tagihin/alert-app';
import { ButtonApp } from '@/components/tagihin/button-app';
import { Field, fieldDescribedBy } from '@/components/tagihin/field';
import { InputApp } from '@/components/tagihin/input-app';
import { AUTH_COPY, loginHref } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/errors';
import { apiFetch } from '@/lib/client';
import { formatDate, todayWib } from '@/lib/format';

export interface InvoiceNotice {
  tone: 'success' | 'danger';
  message: string;
}

export function PaymentPromiseForm({
  invoiceId,
  disabled = false,
  onBusyChange,
  onNotice,
}: {
  invoiceId: string;
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  onNotice?: (notice: InvoiceNotice | null) => void;
}) {
  const [promisedOn, setPromisedOn] = useState(() => todayWib(3));
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<{ promisedOn?: string; note?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const locked = disabled || busy;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked) return;

    const nextErrors: { promisedOn?: string; note?: string } = {};
    if (!promisedOn) nextErrors.promisedOn = 'Tanggal janji wajib diisi.';
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(promisedOn) || formatDate(promisedOn) === '-') {
      nextErrors.promisedOn = 'Tanggal janji tidak valid.';
    }
    const trimmedNote = note.trim();
    if (trimmedNote.length > 1000) nextErrors.note = 'Catatan maksimal 1000 karakter.';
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
      await apiFetch(`/invoices/${encodeURIComponent(invoiceId)}/payment-promises`, {
        method: 'POST',
        body: { promisedOn, ...(trimmedNote ? { note: trimmedNote } : {}) },
      });
      setNote('');
      onNotice?.({
        tone: 'success',
        message: 'Janji pembayaran tercatat. Jatuh tempo invoice tidak berubah.',
      });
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
          const mapped: { promisedOn?: string; note?: string } = {};
          for (const issue of error.issues) {
            if (issue.field === 'promisedOn') mapped.promisedOn = 'Tanggal janji tidak valid.';
            if (issue.field === 'note') mapped.note = 'Catatan maksimal 1000 karakter.';
          }
          if (Object.keys(mapped).length > 0) {
            setErrors(mapped);
            return;
          }
        }
        if (error.status < 500) {
          setFormError(typeof error.message === 'string' ? error.message : AUTH_COPY.actionUncertain);
          return;
        }
      }
      setFormError(AUTH_COPY.actionUncertain);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 items-start gap-4 tablet:grid-cols-2">
      <Field
        id="invoice-promise-date"
        label="Tanggal janji"
        error={errors.promisedOn}
        className="tablet:col-span-1"
      >
        <InputApp
          id="invoice-promise-date"
          name="promisedOn"
          type="date"
          value={promisedOn}
          onChange={(event) => {
            setPromisedOn(event.target.value);
            setErrors((current) => ({ ...current, promisedOn: undefined }));
          }}
          disabled={locked}
          required
          aria-invalid={Boolean(errors.promisedOn)}
          aria-describedby={fieldDescribedBy('invoice-promise-date', { error: errors.promisedOn })}
        />
      </Field>

      <Field
        id="invoice-promise-note"
        label="Catatan"
        optional
        error={errors.note}
        className="tablet:col-span-1"
      >
        <InputApp
          id="invoice-promise-note"
          name="note"
          type="text"
          maxLength={1000}
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
            setErrors((current) => ({ ...current, note: undefined }));
          }}
          placeholder="Mis. client bilang bayar hari Jumat"
          disabled={locked}
          aria-invalid={Boolean(errors.note)}
          aria-describedby={fieldDescribedBy('invoice-promise-note', { error: errors.note })}
        />
      </Field>

      {formError ? (
        <div className="tablet:col-span-2">
          <AlertApp tone="danger" title={formError} />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 tablet:col-span-2">
        <p className="max-w-[46ch] flex-1 basis-[240px] text-[0.78125rem] leading-[1.45] text-ink-muted">
          Janji pembayaran tidak mengubah jatuh tempo atau status invoice.
        </p>
        <ButtonApp
          type="submit"
          variant="soft"
          disabled={locked}
          isLoading={busy}
          aria-busy={busy || undefined}
          className="w-full tablet:w-auto"
        >
          {busy ? 'Menyimpan janji pembayaran…' : 'Simpan janji pembayaran'}
        </ButtonApp>
      </div>
      <p role="status" className="sr-only">
        {busy ? 'Menyimpan janji pembayaran.' : ''}
      </p>
    </form>
  );
}
