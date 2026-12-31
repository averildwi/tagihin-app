'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertApp } from './tagihin/alert-app';
import { ButtonApp } from './tagihin/button-app';
import { Field, fieldDescribedBy } from './tagihin/field';
import { InputApp } from './tagihin/input-app';
import {
  AUTH_COPY,
  safeReturnTo,
  validateLoginInput,
  type AuthFieldErrors,
} from '@/lib/api/auth';

interface LoginFormProps {
  returnTo?: string;
  sessionExpired?: boolean;
}

interface LoginErrorBody {
  message?: unknown;
  issues?: unknown;
  code?: unknown;
  kind?: unknown;
}

function serverFieldErrors(body: LoginErrorBody | null): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  if (!Array.isArray(body?.issues)) return errors;
  for (const issue of body.issues) {
    if (issue === null || typeof issue !== 'object') continue;
    const candidate = issue as { field?: unknown; message?: unknown };
    if (
      (candidate.field === 'email' || candidate.field === 'password') &&
      typeof candidate.message === 'string' &&
      !errors[candidate.field]
    ) {
      errors[candidate.field] = candidate.message;
    }
  }
  return errors;
}

export function LoginForm({ returnTo = '/', sessionExpired = false }: LoginFormProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);
  const focusAfterSubmit = useRef<'email' | 'password' | null>(null);
  const cleanupRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    if (!sessionExpired || cleanupRef.current) return;
    cleanupRef.current = fetch('/api/auth/session-expired', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    }).then(() => undefined).catch(() => undefined);
  }, [sessionExpired]);

  useEffect(() => {
    if (busy || !focusAfterSubmit.current) return;
    const field = focusAfterSubmit.current === 'email' ? emailRef : passwordRef;
    field.current?.focus();
    focusAfterSubmit.current = null;
  }, [busy, fieldErrors, formError]);

  function clearFieldError(field: 'email' | 'password') {
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    if (formError) setFormError(null);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;

    const data = new FormData(event.currentTarget);
    const validation = validateLoginInput({ email: data.get('email'), password: data.get('password') });
    if (!validation.ok) {
      focusAfterSubmit.current = validation.errors.email ? 'email' : 'password';
      setFieldErrors(validation.errors);
      setFormError(null);
      return;
    }

    submittingRef.current = true;
    setBusy(true);
    setFormError(null);
    setFieldErrors({});
    try {
      // Finish stale-session cleanup before creating a new session, so a late
      // cleanup response cannot clear the cookie set by this sign-in.
      if (cleanupRef.current) await cleanupRef.current;

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(validation.value),
      });
      const body = (await response.json().catch(() => null)) as LoginErrorBody | null;
      if (!response.ok) {
        if ((response.status === 401 || response.status === 403) && body?.code !== 'ORIGIN_REJECTED') {
          setFormError(AUTH_COPY.invalidLogin);
          if (passwordRef.current) passwordRef.current.value = '';
          focusAfterSubmit.current = 'password';
          return;
        }
        if (response.status === 400) {
          const nextFieldErrors = serverFieldErrors(body);
          if (nextFieldErrors.email || nextFieldErrors.password) {
            focusAfterSubmit.current = nextFieldErrors.email ? 'email' : 'password';
            setFieldErrors(nextFieldErrors);
            return;
          }
        }
        if (response.status === 429) {
          setFormError(AUTH_COPY.tooManyAttempts);
          return;
        }
        if (response.status >= 500 || body?.kind === 'network' || body?.kind === 'protocol') {
          setFormError(AUTH_COPY.loginUnavailable);
          return;
        }
        const message = typeof body?.message === 'string' && body.message.length > 0
          ? body.message
          : AUTH_COPY.actionUncertain;
        setFormError(message);
        return;
      }

      router.push(safeReturnTo(returnTo));
      router.refresh();
    } catch {
      setFormError(AUTH_COPY.loginUnavailable);
    } finally {
      submittingRef.current = false;
      setBusy(false);
    }
  }

  return (
    <form
      action="/api/auth/login"
      method="post"
      onSubmit={submit}
      noValidate
      aria-labelledby="login-title"
      className="flex flex-col gap-4"
    >
      {sessionExpired || formError ? (
        <div className="flex flex-col gap-3">
          {sessionExpired ? <AlertApp tone="info" title={AUTH_COPY.sessionExpired} /> : null}
          {formError ? <AlertApp tone="danger" title={formError} /> : null}
        </div>
      ) : null}

      <Field id="login-email" label="Email" error={fieldErrors.email}>
        <InputApp
          id="login-email"
          name="email"
          ref={emailRef}
          type="email"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="nama@studio.id"
          required
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldDescribedBy('login-email', { error: fieldErrors.email })}
          onChange={() => clearFieldError('email')}
          disabled={busy}
        />
      </Field>

      <Field id="login-password" label="Kata sandi" error={fieldErrors.password}>
        <InputApp
          id="login-password"
          name="password"
          ref={passwordRef}
          type="password"
          autoComplete="current-password"
          enterKeyHint="go"
          placeholder="Masukkan kata sandi"
          required
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={fieldDescribedBy('login-password', { error: fieldErrors.password })}
          onChange={() => clearFieldError('password')}
          disabled={busy}
        />
      </Field>

      <div className="pt-1">
        <ButtonApp
          type="submit"
          fullWidth
          disabled={busy}
          isLoading={busy}
          aria-busy={busy || undefined}
        >
          {busy ? 'Memeriksa.' : 'Masuk'}
        </ButtonApp>
        <p role="status" className="sr-only">
          {busy ? 'Memeriksa email dan kata sandi.' : ''}
        </p>
      </div>
    </form>
  );
}
