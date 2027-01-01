'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, ShieldAlert } from 'lucide-react';
import { AlertApp } from './tagihin/alert-app';
import { ButtonApp } from './tagihin/button-app';
import { CardApp } from './tagihin/card-app';
import { ConfirmDialog } from './confirm-dialog';
import { Field, fieldDescribedBy } from './tagihin/field';
import { InputApp } from './tagihin/input-app';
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
  kind: 'success' | 'uncertain' | 'error';
  message: string;
}

interface ApiBody {
  message?: unknown;
  issues?: unknown;
}

const SECURITY_PATH = '/settings/security';
const NEW_PASSWORD_HELPER = 'Minimal 8 karakter.';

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

  const busyRef = useRef(false);
  const leavingRef = useRef(false);
  const pendingFocusRef = useRef<PasswordField | null>(null);
  const currentRef = useRef<HTMLInputElement>(null);
  const newRef = useRef<HTMLInputElement>(null);
  const redirectTimerRef = useRef<number | null>(null);

  function lock(action: Exclude<BusyAction, null>) {
    if (busyRef.current) return false;
    busyRef.current = true;
    setBusyAction(action);
    return true;
  }

  function unlock() {
    busyRef.current = false;
    setBusyAction(null);
  }

  useEffect(() => {
    if (!pendingFocusRef.current || busyAction !== null) return;
    const field = pendingFocusRef.current;
    pendingFocusRef.current = null;
    (field === 'currentPassword' ? currentRef : newRef).current?.focus();
  }, [busyAction, fieldErrors]);

  useEffect(
    () => () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    },
    [],
  );

  function updatePasswordField(field: PasswordField, value: string) {
    if (field === 'currentPassword') setCurrentPassword(value);
    else setNewPassword(value);
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
    if (passwordOutcome && passwordOutcome.kind !== 'uncertain') setPasswordOutcome(null);
  }

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busyRef.current || passwordOutcome?.kind === 'uncertain') return;

    const validation = validateChangePasswordInput({ currentPassword, newPassword });
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      pendingFocusRef.current = firstField(validation.errors);
      return;
    }

    if (!lock('password')) return;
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
        leavingRef.current = true;
        window.location.replace(loginHref(SECURITY_PATH, true));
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
            pendingFocusRef.current = firstField(nextFieldErrors);
            setFieldErrors(nextFieldErrors);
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
      if (!leavingRef.current) unlock();
    }
  }

  async function confirmLogoutAll() {
    if (!lock('logout-all')) return;
    setLogoutAllOutcome(null);
    let succeeded = false;
    try {
      const response = await fetch('/api/auth/logout-all', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
      });
      if (response.status === 401) {
        leavingRef.current = true;
        window.location.replace(loginHref(SECURITY_PATH, true));
        return;
      }
      if (response.status === 403) {
        setForbidden(true);
        return;
      }
      if (!response.ok) {
        setLogoutAllOutcome(
          response.status === 429
            ? { kind: 'error', message: AUTH_COPY.tooManyAttempts }
            : { kind: 'uncertain', message: AUTH_COPY.logoutAllUncertain },
        );
        return;
      }

      succeeded = true;
      setLogoutAllOutcome({ kind: 'success', message: AUTH_COPY.allSessionsEnded });
      redirectTimerRef.current = window.setTimeout(() => {
        router.push('/login');
        router.refresh();
      }, 900);
    } catch {
      setLogoutAllOutcome({ kind: 'uncertain', message: AUTH_COPY.logoutAllUncertain });
    } finally {
      if (!succeeded && !leavingRef.current) unlock();
    }
  }

  async function localLogout() {
    if (!lock('local')) return;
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
      leavingRef.current = true;
      router.push('/login');
      router.refresh();
    } catch {
      setLocalOutcome(AUTH_COPY.localLogoutFailed);
    } finally {
      if (!leavingRef.current) unlock();
    }
  }

  if (forbidden) {
    return (
      <section
        role="alert"
        className="w-full max-w-[480px] rounded-card bg-surface p-6 shadow-panel tablet:p-9"
      >
        <span
          aria-hidden="true"
          className="grid size-11 place-items-center rounded-control bg-accent-soft text-accent-ink"
        >
          <ShieldAlert className="size-5" strokeWidth={1.8} />
        </span>
        <h2 className="mt-5 text-[1.5rem] leading-8 font-[650] tracking-[-0.02em] text-ink wrap-anywhere">
          {AUTH_COPY.forbidden}
        </h2>
        <p className="mt-2 max-w-[42ch] text-[0.875rem] leading-[1.45] text-ink-muted wrap-anywhere">
          Akunmu tidak punya izin untuk membuka data ini.
        </p>
        <div className="mt-5">
          <ButtonApp asChild>
            <Link href="/" prefetch={false}>
              Kembali ke dashboard
            </Link>
          </ButtonApp>
        </div>
      </section>
    );
  }

  const passwordLocked = busyAction !== null || passwordOutcome?.kind === 'uncertain';

  return (
    <>
      <CardApp id="account-card" title="Akun" className="min-w-0">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-divider pt-4 tablet:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-[0.8125rem] leading-[1.125rem] font-[550] text-ink-secondary">
              Email
            </dt>
            <dd className="mt-1 text-[0.875rem] leading-[1.45] text-ink wrap-anywhere">
              {profile.email}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[0.8125rem] leading-[1.125rem] font-[550] text-ink-secondary">
              Peran
            </dt>
            <dd className="mt-1 text-[0.875rem] leading-[1.45] text-ink">Freelancer</dd>
          </div>
        </dl>
      </CardApp>

      <CardApp id="password-card" title="Ganti kata sandi" className="min-w-0">
        <form
          onSubmit={submitPassword}
          noValidate
          aria-label="Ganti kata sandi"
          aria-busy={busyAction === 'password' || undefined}
          className="border-t border-divider pt-4"
        >
          <div className="flex flex-col gap-4">
            <Field
              id="security-current-password"
              label="Kata sandi saat ini"
              error={fieldErrors.currentPassword}
            >
              <InputApp
                ref={currentRef}
                id="security-current-password"
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                required
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.currentPassword)}
                aria-describedby={fieldDescribedBy('security-current-password', {
                  error: fieldErrors.currentPassword,
                })}
                value={currentPassword}
                onChange={(event) => updatePasswordField('currentPassword', event.target.value)}
                disabled={passwordLocked}
                maxLength={AUTH_LIMITS.passwordMax}
              />
            </Field>

            <Field
              id="security-new-password"
              label="Kata sandi baru"
              helper={NEW_PASSWORD_HELPER}
              error={fieldErrors.newPassword}
            >
              <InputApp
                ref={newRef}
                id="security-new-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                required
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.newPassword)}
                aria-describedby={fieldDescribedBy('security-new-password', {
                  error: fieldErrors.newPassword,
                  helper: NEW_PASSWORD_HELPER,
                })}
                value={newPassword}
                onChange={(event) => updatePasswordField('newPassword', event.target.value)}
                disabled={passwordLocked}
                minLength={AUTH_LIMITS.newPasswordMin}
                maxLength={AUTH_LIMITS.passwordMax}
              />
            </Field>
          </div>

          <p
            id="password-consequence"
            className="mt-4 max-w-[58ch] text-[0.875rem] leading-[1.45] text-ink-muted wrap-anywhere"
          >
            {AUTH_COPY.passwordConsequence}
          </p>

          <div className="mt-4">
            <ButtonApp
              type="submit"
              variant="soft"
              disabled={passwordLocked}
              isLoading={busyAction === 'password'}
              aria-busy={busyAction === 'password' || undefined}
              aria-describedby="password-consequence"
              className="w-full tablet:w-auto tablet:min-w-[11rem]"
            >
              Simpan kata sandi
            </ButtonApp>
            <p role="status" aria-live="polite" className="sr-only">
              {busyAction === 'password' ? 'Sedang menyimpan kata sandi.' : ''}
            </p>
          </div>

          {passwordOutcome ? (
            <AlertApp
              className="mt-3"
              tone={
                passwordOutcome.kind === 'success'
                  ? 'success'
                  : passwordOutcome.kind === 'uncertain'
                    ? 'warning'
                    : 'danger'
              }
              title={passwordOutcome.message}
              action={
                passwordOutcome.kind === 'uncertain' ? (
                  <ButtonApp type="button" variant="soft" onClick={() => window.location.reload()}>
                    Muat ulang status
                  </ButtonApp>
                ) : undefined
              }
            />
          ) : null}
        </form>
      </CardApp>

      <CardApp id="session-card" title="Sesi" className="min-w-0">
        <section aria-labelledby="logout-all-heading" className="border-t border-divider pt-4">
          <h3
            id="logout-all-heading"
            className="text-[1.03125rem] leading-6 font-[640] tracking-[-0.015em] text-ink"
          >
            Keluar dari semua perangkat
          </h3>
          <p
            id="logout-all-consequence"
            className="mt-1.5 max-w-[58ch] text-[0.875rem] leading-[1.45] text-ink-muted wrap-anywhere"
          >
            {AUTH_COPY.logoutAllConsequence}
          </p>
          <div className="mt-4">
            <ConfirmDialog
              title={AUTH_COPY.logoutAllDialogTitle}
              description={AUTH_COPY.logoutAllDialogConsequence}
              triggerLabel="Keluar dari semua perangkat"
              confirmLabel="Keluar dari semua perangkat"
              destructive
              triggerVariant="soft"
              disabled={busyAction !== null}
              triggerDescribedBy="logout-all-consequence"
              triggerClassName="w-full tablet:w-auto"
              onConfirm={confirmLogoutAll}
            />
            <p role="status" aria-live="polite" className="sr-only">
              {busyAction === 'logout-all' ? 'Sedang mengakhiri semua sesi.' : ''}
            </p>
          </div>
          {logoutAllOutcome ? (
            <AlertApp
              className="mt-3"
              tone={
                logoutAllOutcome.kind === 'success'
                  ? 'success'
                  : logoutAllOutcome.kind === 'uncertain'
                    ? 'warning'
                    : 'danger'
              }
              title={logoutAllOutcome.message}
            />
          ) : null}
        </section>

        <section
          aria-labelledby="local-logout-heading"
          className="mt-5 border-t border-divider pt-4"
        >
          <h3
            id="local-logout-heading"
            className="text-[1.03125rem] leading-6 font-[640] tracking-[-0.015em] text-ink"
          >
            Keluar dari perangkat ini
          </h3>
          <p
            id="local-logout-consequence"
            className="mt-1.5 max-w-[58ch] text-[0.875rem] leading-[1.45] text-ink-muted wrap-anywhere"
          >
            {AUTH_COPY.localLogoutConsequence}
          </p>
          <div className="mt-4">
            <ButtonApp
              type="button"
              variant="ghost"
              onClick={() => void localLogout()}
              disabled={busyAction !== null}
              isLoading={busyAction === 'local'}
              aria-busy={busyAction === 'local' || undefined}
              aria-describedby="local-logout-consequence"
              leftIcon={
                <LogOut className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              }
              className="w-full justify-center tablet:w-auto"
            >
              Keluar dari perangkat ini
            </ButtonApp>
            <p role="status" aria-live="polite" className="sr-only">
              {busyAction === 'local' ? 'Sedang keluar dari perangkat ini.' : ''}
            </p>
            {localOutcome ? (
              <AlertApp className="mt-3" tone="danger" title={localOutcome} />
            ) : null}
          </div>
        </section>
      </CardApp>
    </>
  );
}
