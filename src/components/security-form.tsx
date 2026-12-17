'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AUTH_COPY,
  AUTH_LIMITS,
  loginHref,
  validateChangePasswordInput,
  type AuthFieldErrors,
  type Profile,
} from '@/lib/api/auth';

type BusyAction = 'password' | 'logout-all' | 'local' | null;
type PasswordField = 'currentPassword' | 'newPassword';

interface PasswordOutcome {
  kind: 'success' | 'error' | 'uncertain';
  message: string;
}

interface LogoutAllOutcome {
  kind: 'success' | 'error';
  message: string;
}

interface ApiBody {
  message?: unknown;
  issues?: unknown;
}

const inputClasses =
  'min-h-11 w-full rounded-control border border-border bg-surface px-3 py-2 text-body text-ink disabled:bg-surface-muted disabled:text-ink-muted aria-[invalid=true]:border-danger';
const primaryButtonClasses =
  'inline-flex min-h-11 w-full items-center justify-center rounded-control bg-primary px-4 py-2 text-small font-semibold leading-5 text-primary-fg hover:bg-ink active:bg-ink disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted sm:w-auto';
const neutralButtonClasses =
  'inline-flex min-h-11 w-full items-center justify-center rounded-control border border-border bg-surface px-4 py-2 text-small font-semibold leading-5 text-ink hover:bg-surface-muted active:bg-surface-muted disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted sm:w-auto';
const dangerButtonClasses =
  'inline-flex min-h-11 w-full items-center justify-center rounded-control bg-danger px-4 py-2 text-small font-semibold leading-5 text-danger-fg hover:bg-ink active:bg-ink disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted sm:w-auto';
const errorClasses =
  'rounded-control border border-danger bg-surface px-3 py-2 text-small leading-5 text-danger';
const successClasses =
  'rounded-control border border-success bg-surface px-3 py-2 text-small leading-5 text-success';
const warningClasses =
  'rounded-control border border-warning bg-surface px-3 py-2 text-small leading-5 text-warning';

async function readBody(response: Response): Promise<ApiBody | null> {
  try {
    return (await response.json()) as ApiBody;
  } catch {
    return null;
  }
}

function serverFieldErrors(body: ApiBody | null): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  if (!Array.isArray(body?.issues)) return errors;
  for (const issue of body.issues) {
    if (issue === null || typeof issue !== 'object') continue;
    const candidate = issue as { field?: unknown; message?: unknown };
    if (
      (candidate.field === 'currentPassword' || candidate.field === 'newPassword') &&
      typeof candidate.message === 'string' &&
      !errors[candidate.field]
    ) {
      errors[candidate.field] = candidate.message;
    }
  }
  return errors;
}

function firstField(errors: AuthFieldErrors): PasswordField | null {
  if (errors.currentPassword) return 'currentPassword';
  if (errors.newPassword) return 'newPassword';
  return null;
}

export function RetryReadButton({ className }: { className: string }) {
  return (
    <button type="button" onClick={() => window.location.reload()} className={className}>
      Coba lagi
    </button>
  );
}

export function SecurityForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [passwordOutcome, setPasswordOutcome] = useState<PasswordOutcome | null>(null);
  const [logoutAllOutcome, setLogoutAllOutcome] = useState<LogoutAllOutcome | null>(null);
  const [localOutcome, setLocalOutcome] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [forbidden, setForbidden] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const pendingFocusRef = useRef<PasswordField | null>(null);
  const currentRef = useRef<HTMLInputElement>(null);
  const newRef = useRef<HTMLInputElement>(null);
  const logoutAllButtonRef = useRef<HTMLButtonElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const dialogPanelRef = useRef<HTMLDivElement>(null);
  const dialogWasOpenRef = useRef(false);
  const redirectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!pendingFocusRef.current || busyAction !== null) return;
    const field = pendingFocusRef.current;
    pendingFocusRef.current = null;
    if (field === 'currentPassword') currentRef.current?.focus();
    else newRef.current?.focus();
  }, [busyAction, fieldErrors]);

  useEffect(() => () => {
    if (redirectTimerRef.current !== null) {
      window.clearTimeout(redirectTimerRef.current);
    }
  }, []);

  useEffect(() => {
    if (!dialogOpen) {
      if (dialogWasOpenRef.current) {
        dialogWasOpenRef.current = false;
        logoutAllButtonRef.current?.focus();
      }
      return;
    }
    const justOpened = !dialogWasOpenRef.current;
    dialogWasOpenRef.current = true;
    if (justOpened) cancelButtonRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (busyAction === 'logout-all') return;
        event.preventDefault();
        setDialogOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const panel = dialogPanelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [dialogOpen, busyAction]);

  function updatePasswordField(field: PasswordField, value: string) {
    if (field === 'currentPassword') setCurrentPassword(value);
    else setNewPassword(value);
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    if (passwordOutcome && passwordOutcome.kind !== 'uncertain') setPasswordOutcome(null);
  }

  async function submitPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyAction !== null || passwordOutcome?.kind === 'uncertain') return;

    const validation = validateChangePasswordInput({ currentPassword, newPassword });
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      setPasswordOutcome(null);
      pendingFocusRef.current = firstField(validation.errors);
      return;
    }

    setBusyAction('password');
    setFieldErrors({});
    setPasswordOutcome(null);
    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(validation.value),
      });
      const body = await readBody(response);

      if (response.status === 401) {
        router.push(loginHref('/settings/security', true));
        router.refresh();
        return;
      }
      if (response.status === 403) {
        setForbidden(true);
        return;
      }
      if (!response.ok) {
        if (response.status === 400) {
          const nextFieldErrors = serverFieldErrors(body);
          if (Object.keys(nextFieldErrors).length > 0) {
            setFieldErrors(nextFieldErrors);
            pendingFocusRef.current = firstField(nextFieldErrors);
            return;
          }
          setPasswordOutcome({
            kind: 'error',
            message:
              typeof body?.message === 'string' && body.message.length > 0
                ? body.message
                : AUTH_COPY.checkFields,
          });
          return;
        }
        if (response.status === 429) {
          setPasswordOutcome({ kind: 'error', message: AUTH_COPY.tooManyAttempts });
          return;
        }
        setPasswordOutcome({ kind: 'uncertain', message: AUTH_COPY.actionUncertain });
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setFieldErrors({});
      setPasswordOutcome({ kind: 'success', message: AUTH_COPY.passwordUpdated });
    } catch {
      setPasswordOutcome({ kind: 'uncertain', message: AUTH_COPY.actionUncertain });
    } finally {
      setBusyAction(null);
    }
  }

  function openLogoutAllDialog() {
    if (busyAction !== null) return;
    setDialogOpen(true);
  }

  async function confirmLogoutAll() {
    if (busyAction !== null) return;
    setBusyAction('logout-all');
    setLogoutAllOutcome(null);
    let succeeded = false;
    try {
      const response = await fetch('/api/auth/logout-all', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
      });
      if (response.status === 401) {
        setDialogOpen(false);
        router.push(loginHref('/settings/security', true));
        router.refresh();
        return;
      }
      if (response.status === 403) {
        setDialogOpen(false);
        setForbidden(true);
        return;
      }
      if (!response.ok) {
        setDialogOpen(false);
        setLogoutAllOutcome({
          kind: 'error',
          message:
            response.status === 429 ? AUTH_COPY.tooManyAttempts : AUTH_COPY.logoutAllUncertain,
        });
        return;
      }

      succeeded = true;
      setDialogOpen(false);
      setLogoutAllOutcome({ kind: 'success', message: AUTH_COPY.allSessionsEnded });
      redirectTimerRef.current = window.setTimeout(() => {
        router.push('/login');
        router.refresh();
      }, 900);
    } catch {
      setDialogOpen(false);
      setLogoutAllOutcome({ kind: 'error', message: AUTH_COPY.logoutAllUncertain });
    } finally {
      if (!succeeded) setBusyAction(null);
    }
  }

  async function localLogout() {
    if (busyAction !== null) return;
    setBusyAction('local');
    setLocalOutcome(null);
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        const body = await readBody(response);
        setLocalOutcome(
          typeof body?.message === 'string' && body.message.length > 0
            ? body.message
            : AUTH_COPY.localLogoutFailed,
        );
        return;
      }
      router.push('/login');
      router.refresh();
    } catch {
      setLocalOutcome(AUTH_COPY.localLogoutFailed);
    } finally {
      setBusyAction(null);
    }
  }

  if (forbidden) {
    return (
      <section className="rounded-panel border border-border bg-surface p-5 sm:p-6" role="alert">
        <h2 className="text-h2 text-ink">{AUTH_COPY.forbidden}</h2>
        <Link
          href="/"
          className="mt-4 inline-flex min-h-11 items-center text-small font-semibold text-primary underline hover:text-ink"
        >
          Kembali ke dashboard
        </Link>
      </section>
    );
  }

  const passwordLocked = busyAction !== null || passwordOutcome?.kind === 'uncertain';

  return (
    <>
      <div className="rounded-panel border border-border bg-surface">
        <section aria-labelledby="account-heading" className="p-5 sm:p-6">
          <h2 id="account-heading" className="text-h2 text-ink">Akun</h2>
          <dl className="mt-4 space-y-3">
            <div>
              <dt className="text-caption font-semibold text-ink-muted">Email</dt>
              <dd className="mt-1 break-words text-body text-ink">{profile.email}</dd>
            </div>
            <div>
              <dt className="text-caption font-semibold text-ink-muted">Peran</dt>
              <dd className="mt-1 text-body text-ink">Freelancer</dd>
            </div>
          </dl>
        </section>

        <section
          aria-labelledby="password-heading"
          className="border-t border-border p-5 sm:p-6"
        >
          <h2 id="password-heading" className="text-h2 text-ink">Ganti kata sandi</h2>
          <form
            onSubmit={submitPassword}
            noValidate
            aria-busy={busyAction === 'password'}
            className="mt-4 space-y-5"
          >
            <div>
              <label
                htmlFor="security-current-password"
                className="mb-1 block text-small font-semibold leading-5 text-ink"
              >
                Kata sandi saat ini
              </label>
              <input
                id="security-current-password"
                ref={currentRef}
                type="password"
                autoComplete="current-password"
                required
                aria-required="true"
                aria-invalid={fieldErrors.currentPassword ? 'true' : undefined}
                aria-describedby={
                  fieldErrors.currentPassword ? 'security-current-password-error' : undefined
                }
                value={currentPassword}
                onChange={(event) => updatePasswordField('currentPassword', event.target.value)}
                disabled={passwordLocked}
                maxLength={AUTH_LIMITS.passwordMax}
                className={inputClasses}
              />
              {fieldErrors.currentPassword ? (
                <p
                  id="security-current-password-error"
                  className="mt-1 text-small leading-5 text-danger"
                >
                  {fieldErrors.currentPassword}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="security-new-password"
                className="mb-1 block text-small font-semibold leading-5 text-ink"
              >
                Kata sandi baru
              </label>
              <input
                id="security-new-password"
                ref={newRef}
                type="password"
                autoComplete="new-password"
                required
                aria-required="true"
                aria-invalid={fieldErrors.newPassword ? 'true' : undefined}
                aria-describedby={fieldErrors.newPassword ? 'security-new-password-error' : undefined}
                value={newPassword}
                onChange={(event) => updatePasswordField('newPassword', event.target.value)}
                disabled={passwordLocked}
                minLength={AUTH_LIMITS.newPasswordMin}
                maxLength={AUTH_LIMITS.passwordMax}
                className={inputClasses}
              />
              {fieldErrors.newPassword ? (
                <p
                  id="security-new-password-error"
                  className="mt-1 text-small leading-5 text-danger"
                >
                  {fieldErrors.newPassword}
                </p>
              ) : null}
            </div>

            <p
              id="password-consequence"
              className="max-w-reading text-small leading-5 text-ink-muted"
            >
              {AUTH_COPY.passwordConsequence}
            </p>

            <div className="space-y-2">
              <button
                type="submit"
                disabled={passwordLocked}
                aria-busy={busyAction === 'password'}
                aria-describedby="password-consequence"
                className={primaryButtonClasses}
              >
                Simpan kata sandi
              </button>
              <p role="status" aria-live="polite" className="sr-only">
                {busyAction === 'password' ? 'Sedang menyimpan kata sandi.' : ''}
              </p>
              {passwordOutcome ? (
                <div className="space-y-2">
                  <p
                    role={passwordOutcome.kind === 'success' ? 'status' : 'alert'}
                    className={
                      passwordOutcome.kind === 'success'
                        ? successClasses
                        : passwordOutcome.kind === 'uncertain'
                          ? warningClasses
                          : errorClasses
                    }
                  >
                    {passwordOutcome.message}
                  </p>
                  {passwordOutcome.kind === 'uncertain' ? (
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="inline-flex min-h-11 items-center text-small font-semibold text-primary underline hover:text-ink active:text-ink"
                    >
                      Muat ulang status
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </form>
        </section>

        <section
          aria-labelledby="logout-all-heading"
          className="border-t border-border p-5 sm:p-6"
        >
          <h2 id="logout-all-heading" className="text-h2 text-ink">
            Keluar dari semua perangkat
          </h2>
          <p
            id="logout-all-consequence"
            className="mt-2 max-w-reading text-small leading-5 text-ink-muted"
          >
            {AUTH_COPY.logoutAllConsequence}
          </p>
          <div className="mt-4 space-y-2">
            <button
              ref={logoutAllButtonRef}
              type="button"
              onClick={openLogoutAllDialog}
              disabled={busyAction !== null}
              aria-busy={busyAction === 'logout-all'}
              aria-describedby="logout-all-consequence"
              className={dangerButtonClasses}
            >
              Keluar dari semua perangkat
            </button>
            <p role="status" aria-live="polite" className="sr-only">
              {busyAction === 'logout-all' ? 'Sedang mengakhiri semua sesi.' : ''}
            </p>
            {logoutAllOutcome ? (
              <p
                role={logoutAllOutcome.kind === 'success' ? 'status' : 'alert'}
                className={logoutAllOutcome.kind === 'success' ? successClasses : errorClasses}
              >
                {logoutAllOutcome.message}
              </p>
            ) : null}
          </div>
        </section>

        <section
          aria-labelledby="local-logout-heading"
          className="border-t border-border p-5 sm:p-6"
        >
          <h2 id="local-logout-heading" className="text-h2 text-ink">
            Keluar dari perangkat ini
          </h2>
          <p
            id="local-logout-consequence"
            className="mt-2 max-w-reading text-small leading-5 text-ink-muted"
          >
            {AUTH_COPY.localLogoutConsequence}
          </p>
          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={localLogout}
              disabled={busyAction !== null}
              aria-busy={busyAction === 'local'}
              aria-describedby="local-logout-consequence"
              className={neutralButtonClasses}
            >
              Keluar dari perangkat ini
            </button>
            <p role="status" aria-live="polite" className="sr-only">
              {busyAction === 'local' ? 'Sedang keluar dari perangkat ini.' : ''}
            </p>
            {localOutcome ? (
              <p role="alert" className={errorClasses}>
                {localOutcome}
              </p>
            ) : null}
          </div>
        </section>
      </div>

      {dialogOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div
            ref={dialogPanelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-all-dialog-title"
            aria-describedby="logout-all-dialog-description"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-panel border border-border bg-surface p-5 shadow-overlay sm:p-6"
          >
            <h2 id="logout-all-dialog-title" className="text-h2 text-ink">
              {AUTH_COPY.logoutAllDialogTitle}
            </h2>
            <p
              id="logout-all-dialog-description"
              className="mt-2 max-w-reading text-small leading-5 text-ink-muted"
            >
              {AUTH_COPY.logoutAllDialogConsequence}
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                ref={cancelButtonRef}
                type="button"
                onClick={() => setDialogOpen(false)}
                disabled={busyAction === 'logout-all'}
                className={neutralButtonClasses}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmLogoutAll}
                disabled={busyAction !== null}
                aria-busy={busyAction === 'logout-all'}
                className={dangerButtonClasses}
              >
                Keluar dari semua perangkat
              </button>
            </div>
            <p role="status" aria-live="polite" className="sr-only">
              {busyAction === 'logout-all' ? 'Sedang mengakhiri semua sesi.' : ''}
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
