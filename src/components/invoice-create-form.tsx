'use client';

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertApp } from './tagihin/alert-app';
import { ButtonApp } from './tagihin/button-app';
import { CardApp } from './tagihin/card-app';
import { Field, fieldDescribedBy } from './tagihin/field';
import { InputApp } from './tagihin/input-app';
import { SelectApp } from './tagihin/select-app';
import { AUTH_COPY, loginHref } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/errors';
import {
  createInvoice,
  firstInvalidInvoiceField,
  hasInvoiceFieldErrors,
  invoiceFieldErrors,
  type InvoiceFieldErrors,
} from '@/lib/api/invoices';
import type { Client } from '@/lib/types';

type Notice = { tone: 'danger'; message: string; backToDashboard?: boolean };
type Phase = 'idle' | 'saving' | 'leaving';

const AMBIGUOUS_CREATE =
  'Invoice belum bisa dipastikan tersimpan. Periksa daftar sebelum mencoba lagi.';
const EMPTY_ERRORS: InvoiceFieldErrors = {};

export function InvoiceCreateForm({
  id,
  clients,
  onClose,
}: {
  id: string;
  clients: Client[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [clientId, setClientId] = useState('');
  const [amountIdr, setAmountIdr] = useState('');
  const [dueOn, setDueOn] = useState('');
  const [errors, setErrors] = useState<InvoiceFieldErrors>(EMPTY_ERRORS);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [refreshing, startRefresh] = useTransition();
  const [focusRequest, setFocusRequest] = useState<{ id: string; seq: number } | null>(null);
  const inFlight = useRef(false);
  const locked = phase !== 'idle' || refreshing;
  const hasClients = clients.length > 0;
  const selectedClientId = clients.some((client) => client.id === clientId) ? clientId : '';

  useEffect(() => {
    (document.getElementById('invoice-client') ?? document.getElementById('invoice-amount'))?.focus();
  }, []);

  useEffect(() => {
    if (!focusRequest) return;
    document.getElementById(focusRequest.id)?.focus();
  }, [focusRequest]);

  function requestFocus(fieldId: string) {
    setFocusRequest((current) => ({ id: fieldId, seq: (current?.seq ?? 0) + 1 }));
  }

  function reread() {
    startRefresh(() => router.refresh());
  }

  function selectClient(value: string) {
    setClientId(value);
    setErrors((current) => ({ ...current, clientId: undefined }));
    setNotice(null);
  }

  function changeAmount(value: string) {
    setAmountIdr(value);
    setErrors((current) => ({ ...current, amountIdr: undefined }));
    setNotice(null);
  }

  function changeDueOn(value: string) {
    setDueOn(value);
    setErrors((current) => ({ ...current, dueOn: undefined }));
    setNotice(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || locked) return;
    setNotice(null);

    if (!selectedClientId) {
      setErrors({ clientId: 'Client wajib dipilih.' });
      requestFocus('invoice-client');
      return;
    }

    inFlight.current = true;
    setErrors(EMPTY_ERRORS);
    setPhase('saving');
    try {
      const created = await createInvoice({
        clientId: selectedClientId,
        amountIdr: amountIdr.trim(),
        dueOn,
      });
      setPhase('leaving');
      router.push(`/invoices/manage/${encodeURIComponent(created.id)}`);
    } catch (error) {
      setPhase('idle');
      if (error instanceof ApiError) {
        if (error.status === 401) {
          window.location.replace(loginHref(window.location.pathname + window.location.search, true));
          return;
        }
        if (error.status === 429) {
          setNotice({ tone: 'danger', message: AUTH_COPY.tooManyAttempts });
          return;
        }
        if (error.status === 400 && error.issues.length > 0) {
          const mapped = invoiceFieldErrors(error.issues);
          if (hasInvoiceFieldErrors(mapped)) {
            setErrors(mapped);
            const target = firstInvalidInvoiceField(mapped);
            if (target) requestFocus(target);
            return;
          }
        }
        if (error.status === 400) {
          setNotice({
            tone: 'danger',
            message: typeof error.message === 'string' ? error.message : AUTH_COPY.checkFields,
          });
          return;
        }
        if (error.status === 404) {
          setNotice({ tone: 'danger', message: 'Client tidak ditemukan.' });
          reread();
          return;
        }
        if (error.status === 403) {
          setNotice({ tone: 'danger', message: AUTH_COPY.forbidden, backToDashboard: true });
          return;
        }
      }
      setNotice({ tone: 'danger', message: AMBIGUOUS_CREATE });
      reread();
    } finally {
      inFlight.current = false;
    }
  }

  const submitLabel =
    phase === 'saving'
      ? 'Menyimpan invoice…'
      : phase === 'leaving'
        ? 'Membuka invoice…'
        : refreshing
          ? 'Memuat daftar…'
          : 'Simpan invoice';
  const liveStatus =
    phase === 'saving'
      ? 'Menyimpan invoice.'
      : phase === 'leaving'
        ? 'Membuka halaman invoice.'
        : refreshing
          ? 'Memuat ulang data invoice.'
          : '';

  return (
    <CardApp id={id} title="Buat invoice" className="min-w-0">
      <form
        onSubmit={submit}
        noValidate
        aria-label="Buat invoice"
        className="grid grid-cols-1 items-start gap-4 tablet:grid-cols-2"
      >
        {hasClients ? (
          <Field id="invoice-client" label="Client" error={errors.clientId}>
            <SelectApp
              id="invoice-client"
              value={selectedClientId || undefined}
              onValueChange={selectClient}
              options={clients.map((client) => ({ value: client.id, label: client.displayName }))}
              placeholder="Pilih client"
              disabled={locked}
              aria-invalid={Boolean(errors.clientId)}
              aria-describedby={fieldDescribedBy('invoice-client', { error: errors.clientId })}
            />
          </Field>
        ) : (
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[0.8125rem] leading-[1.125rem] font-[550] text-ink-secondary">
              Client
            </span>
            <div className="flex min-h-target flex-wrap items-center gap-x-1 gap-y-1 rounded-control bg-surface-muted px-3.5 py-1 text-small leading-[1.4] text-ink-secondary">
              <span>Belum ada client</span>
              <Link
                href="/clients"
                prefetch={false}
                className="-my-1 inline-flex min-h-target items-center rounded-[8px] px-1.5 font-semibold text-primary underline underline-offset-4 transition-colors duration-140 hover:text-accent-ink focus-visible:bg-accent-soft focus-visible:text-accent-ink"
              >
                Tambah client
              </Link>
            </div>
          </div>
        )}

        <Field id="invoice-amount" label="Nominal" error={errors.amountIdr}>
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[0.875rem] leading-none font-medium text-ink-muted"
            >
              Rp
            </span>
            <InputApp
              id="invoice-amount"
              name="amountIdr"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={amountIdr}
              onChange={(event) => changeAmount(event.target.value)}
              disabled={locked}
              required
              aria-invalid={Boolean(errors.amountIdr)}
              aria-describedby={fieldDescribedBy('invoice-amount', { error: errors.amountIdr })}
              placeholder="1800000"
              className="pl-10 tabular-nums"
            />
          </div>
        </Field>

        <Field id="invoice-due" label="Jatuh tempo" error={errors.dueOn}>
          <InputApp
            id="invoice-due"
            name="dueOn"
            type="date"
            value={dueOn}
            onChange={(event) => changeDueOn(event.target.value)}
            disabled={locked}
            required
            aria-invalid={Boolean(errors.dueOn)}
            aria-describedby={fieldDescribedBy('invoice-due', { error: errors.dueOn })}
          />
        </Field>

        {notice ? (
          <div className="tablet:col-span-2">
            <AlertApp
              tone="danger"
              title={notice.message}
              action={
                notice.backToDashboard ? (
                  <ButtonApp variant="soft" asChild>
                    <Link href="/" prefetch={false}>
                      Kembali ke dashboard
                    </Link>
                  </ButtonApp>
                ) : undefined
              }
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-3 border-t border-divider pt-4 tablet:col-span-2 tablet:flex-row tablet:items-center tablet:justify-between">
          <p className="max-w-[46ch] text-[0.78125rem] leading-[1.45] text-ink-muted">
            Setelah disimpan, halaman invoice terbuka dengan link publik.
          </p>
          <div className="flex flex-col-reverse gap-2 tablet:flex-row tablet:items-center">
            <ButtonApp type="button" variant="ghost" onClick={onClose} disabled={locked}>
              Batal
            </ButtonApp>
            <ButtonApp
              type="submit"
              variant="soft"
              disabled={locked || !hasClients}
              isLoading={locked}
              aria-busy={locked || undefined}
              className="w-full tablet:w-auto"
            >
              {submitLabel}
            </ButtonApp>
          </div>
        </div>
        <p role="status" className="sr-only">
          {liveStatus}
        </p>
      </form>
    </CardApp>
  );
}
