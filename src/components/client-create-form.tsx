'use client';

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertApp } from './tagihin/alert-app';
import { ButtonApp } from './tagihin/button-app';
import { CardApp } from './tagihin/card-app';
import { Field, fieldDescribedBy } from './tagihin/field';
import { InputApp } from './tagihin/input-app';
import { AUTH_COPY, loginHref } from '@/lib/api/auth';
import {
  clientFieldErrors,
  createClient,
  type ClientFieldErrors,
} from '@/lib/api/clients';
import { ApiError } from '@/lib/api/errors';

type Notice =
  | { tone: 'success'; message: string }
  | { tone: 'danger'; message: string; backToDashboard?: boolean };

const AMBIGUOUS_CREATE =
  'Client belum bisa dipastikan tersimpan. Periksa daftar sebelum mencoba lagi.';

export function ClientCreateForm({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<ClientFieldErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ field: 'displayName' | 'email'; seq: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const inFlight = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const locked = busy || refreshing;

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!focusRequest) return;
    (focusRequest.field === 'displayName' ? nameRef : emailRef).current?.focus();
  }, [focusRequest]);

  function changeName(value: string) {
    setDisplayName(value);
    setErrors((current) => ({ ...current, displayName: undefined }));
    setNotice(null);
  }

  function changeEmail(value: string) {
    setEmail(value);
    setErrors((current) => ({ ...current, email: undefined }));
    setNotice(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || locked) return;
    inFlight.current = true;
    setBusy(true);
    setErrors({});
    setNotice(null);
    try {
      await createClient({ displayName: displayName.trim(), email: email.trim() });
      setDisplayName('');
      setEmail('');
      setNotice({ tone: 'success', message: 'Client ditambahkan.' });
      startRefresh(() => router.refresh());
    } catch (error) {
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
          const mapped = clientFieldErrors(error.issues);
          if (mapped.displayName || mapped.email) {
            setErrors(mapped);
            const field = mapped.displayName ? 'displayName' : 'email';
            setFocusRequest((current) => ({ field, seq: (current?.seq ?? 0) + 1 }));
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
        if (error.status === 403) {
          setNotice({ tone: 'danger', message: AUTH_COPY.forbidden, backToDashboard: true });
          return;
        }
      }
      setNotice({ tone: 'danger', message: AMBIGUOUS_CREATE });
      startRefresh(() => router.refresh());
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <CardApp id={id} title="Tambah client" className="min-w-0">
      <form
        onSubmit={submit}
        noValidate
        aria-label="Tambah client"
        className="grid grid-cols-1 items-start gap-4 tablet:grid-cols-2"
      >
        <Field id="client-name" label="Nama" error={errors.displayName}>
          <InputApp
            ref={nameRef}
            id="client-name"
            name="displayName"
            type="text"
            autoComplete="off"
            value={displayName}
            onChange={(event) => changeName(event.target.value)}
            disabled={locked}
            required
            aria-invalid={Boolean(errors.displayName)}
            aria-describedby={fieldDescribedBy('client-name', { error: errors.displayName })}
            placeholder="Nadya Studio"
          />
        </Field>

        <Field id="client-email" label="Email" error={errors.email}>
          <InputApp
            ref={emailRef}
            id="client-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="off"
            value={email}
            onChange={(event) => changeEmail(event.target.value)}
            disabled={locked}
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={fieldDescribedBy('client-email', { error: errors.email })}
            placeholder="nama@contoh.test"
          />
        </Field>

        {notice ? (
          <div className="tablet:col-span-2">
            <AlertApp
              tone={notice.tone}
              title={notice.message}
              action={
                notice.tone === 'danger' && notice.backToDashboard ? (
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

        <div className="flex flex-col-reverse gap-2 pt-1 tablet:col-span-2 tablet:flex-row tablet:items-center tablet:justify-end">
          <ButtonApp type="button" variant="ghost" onClick={onClose} disabled={locked}>
            Batal
          </ButtonApp>
          <ButtonApp
            type="submit"
            variant="soft"
            disabled={locked}
            isLoading={locked}
            aria-busy={locked || undefined}
            className="w-full tablet:w-auto"
          >
            {busy ? 'Menyimpan client…' : refreshing ? 'Memuat daftar…' : 'Simpan client'}
          </ButtonApp>
        </div>
        <p role="status" className="sr-only">
          {busy ? 'Menyimpan client.' : refreshing ? 'Memuat ulang daftar client.' : ''}
        </p>
      </form>
    </CardApp>
  );
}
