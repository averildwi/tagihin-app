'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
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

const inputClasses =
  'min-h-11 w-full rounded-control border border-border bg-surface px-3 py-2 text-base leading-6 text-ink disabled:bg-surface-muted disabled:text-ink-muted aria-[invalid=true]:border-danger';

export function LoginForm({ returnTo = '/', sessionExpired = false }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const cleanupRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    if (!sessionExpired || cleanupRef.current) return;
    cleanupRef.current = fetch('/api/auth/session-expired', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    }).then(() => undefined).catch(() => undefined);
  }, [sessionExpired]);

  function clearFieldError(field: 'email' | 'password') {
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    if (formError) setFormError(null);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const validation = validateLoginInput({ email, password });
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      setFormError(null);
      if (validation.errors.email) emailRef.current?.focus();
      else if (validation.errors.password) passwordRef.current?.focus();
      return;
    }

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
        const nextFieldErrors = serverFieldErrors(body);
        if (Object.keys(nextFieldErrors).length > 0) {
          setFieldErrors(nextFieldErrors);
          if (nextFieldErrors.email) emailRef.current?.focus();
          else passwordRef.current?.focus();
          return;
        }
        const fallback =
          response.status === 401 || response.status === 403
            ? AUTH_COPY.invalidLogin
            : AUTH_COPY.actionUncertain;
        const message = typeof body?.message === 'string' && body.message.length > 0
          ? body.message
          : fallback;
        setFormError(message);
        if (response.status === 401 || response.status === 403) {
          setPassword('');
          passwordRef.current?.focus();
        }
        return;
      }

      router.push(safeReturnTo(returnTo));
      router.refresh();
    } catch {
      setFormError(AUTH_COPY.actionUncertain);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate aria-busy={busy} className="space-y-5">
      {sessionExpired ? (
        <p
          role="status"
          className="rounded-control border border-warning bg-surface px-3 py-2 text-sm leading-5 text-warning"
        >
          {AUTH_COPY.sessionExpired}
        </p>
      ) : null}

      {formError ? (
        <p
          id="login-form-error"
          role="alert"
          className="rounded-control border border-danger bg-surface px-3 py-2 text-sm leading-5 text-danger"
        >
          {formError}
        </p>
      ) : null}

      <div>
        <label htmlFor="login-email" className="mb-1 block text-sm font-semibold leading-5 text-ink">
          Email
        </label>
        <input
          id="login-email"
          ref={emailRef}
          type="email"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          aria-required="true"
          aria-invalid={fieldErrors.email ? 'true' : undefined}
          aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            clearFieldError('email');
          }}
          disabled={busy}
          className={inputClasses}
        />
        {fieldErrors.email ? (
          <p id="login-email-error" className="mt-1 text-sm leading-5 text-danger">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="login-password" className="mb-1 block text-sm font-semibold leading-5 text-ink">
          Kata sandi
        </label>
        <input
          id="login-password"
          ref={passwordRef}
          type="password"
          autoComplete="current-password"
          required
          aria-required="true"
          aria-invalid={fieldErrors.password ? 'true' : undefined}
          aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearFieldError('password');
          }}
          disabled={busy}
          className={inputClasses}
        />
        {fieldErrors.password ? (
          <p id="login-password-error" className="mt-1 text-sm leading-5 text-danger">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-control bg-primary px-4 py-2 text-sm font-semibold leading-5 text-primary-fg hover:bg-ink active:bg-ink disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted"
      >
        {busy ? 'Memproses...' : 'Masuk'}
      </button>
      <p role="status" aria-live="polite" className="sr-only">
        {busy ? 'Sedang memeriksa email dan kata sandi.' : ''}
      </p>
    </form>
  );
}
