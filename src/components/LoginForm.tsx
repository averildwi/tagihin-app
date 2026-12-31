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
  code?: unknown;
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
  'min-h-region w-full min-w-0 rounded-control border border-control bg-surface px-row py-compact text-body text-ink placeholder:text-ink-muted enabled:hover:border-ink disabled:bg-surface-muted disabled:text-ink-muted aria-invalid:border-danger aria-invalid:hover:border-danger';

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
        const nextFieldErrors = response.status === 400 ? serverFieldErrors(body) : {};
        if (nextFieldErrors.email || nextFieldErrors.password) {
          focusAfterSubmit.current = nextFieldErrors.email ? 'email' : 'password';
          setFieldErrors(nextFieldErrors);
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
      setFormError(AUTH_COPY.actionUncertain);
    } finally {
      submittingRef.current = false;
      setBusy(false);
    }
  }

  return (
    <form action="/api/auth/login" method="post" onSubmit={submit} noValidate aria-labelledby="login-title" className="grid gap-gutter">
      {sessionExpired ? (
        <p
          role="status"
          className="rounded-control border border-warning bg-surface-muted px-row py-compact text-small text-warning"
        >
          {AUTH_COPY.sessionExpired}
        </p>
      ) : null}

      {formError ? (
        <p
          role="alert"
          className="flex items-baseline gap-compact rounded-control border border-danger bg-surface-muted p-row text-small font-control text-danger"
        >
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-indicator bg-danger" />
          <span>{formError}</span>
        </p>
      ) : null}

      <div>
        <label htmlFor="login-email" className="mb-unit block text-small font-control">
          Email
        </label>
        <input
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
          aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
          onChange={() => clearFieldError('email')}
          disabled={busy}
          className={inputClasses}
        />
        {fieldErrors.email ? (
          <p id="login-email-error" className="mt-unit text-small text-danger">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="login-password" className="mb-unit block text-small font-control">
          Kata sandi
        </label>
        <input
          id="login-password"
          name="password"
          ref={passwordRef}
          type="password"
          autoComplete="current-password"
          enterKeyHint="go"
          placeholder="Masukkan kata sandi"
          required
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
          onChange={() => clearFieldError('password')}
          disabled={busy}
          className={inputClasses}
        />
        {fieldErrors.password ? (
          <p id="login-password-error" className="mt-unit text-small text-danger">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <div className="relative pt-unit tablet:pt-compact">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-region w-full items-center justify-center gap-compact rounded-control bg-primary px-gutter py-compact text-small font-control text-primary-fg enabled:hover:underline enabled:active:underline enabled:active:decoration-2 disabled:bg-surface-muted disabled:text-ink-muted"
        >
          {busy && (
            <span
              aria-hidden="true"
              className="size-icon shrink-0 rounded-full border-2 border-current border-e-transparent motion-safe:animate-spin [animation-iteration-count:4]"
            />
          )}
          {busy ? 'Sedang masuk…' : 'Masuk'}
        </button>
        <p role="status" className="mt-compact text-small text-ink-muted empty:sr-only">
          {busy ? 'Memeriksa email dan kata sandi…' : ''}
        </p>
      </div>
    </form>
  );
}
