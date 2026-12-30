import { Suspense } from 'react';
import Link from 'next/link';
import { unstable_rethrow } from 'next/navigation';
import { ForbiddenState, RetryState } from '@/components/data-state';
import { RetryReadButton, SecurityForm } from '@/components/security-form';
import { secondaryButtonClass } from '@/components/ui';
import { AUTH_COPY, isProfile, type Profile } from '@/lib/api/auth';
import { nestRequest, type NestResult } from '@/lib/server/nest';

export const metadata = {
  title: 'Keamanan akun - Tagihin',
};

const stateActionClass = `${secondaryButtonClass} w-full sm:w-auto`;

function SecuritySkeleton() {
  return (
    <div aria-busy="true" className="rounded-panel border border-border bg-surface">
      <span role="status" className="sr-only">Memuat data akun.</span>
      <div aria-hidden="true">
        <div className="space-y-3 p-5 sm:p-6">
          <div className="h-7 w-24 rounded-control bg-surface-muted" />
          <div className="h-5 w-48 max-w-full rounded-control bg-surface-muted" />
          <div className="h-5 w-32 rounded-control bg-surface-muted" />
        </div>
        <div className="space-y-4 border-t border-border p-5 sm:p-6">
          <div className="h-7 w-40 rounded-control bg-surface-muted" />
          <div className="space-y-1">
            <div className="h-5 w-32 rounded-control bg-surface-muted" />
            <div className="h-11 w-full rounded-control bg-surface-muted" />
          </div>
          <div className="space-y-1">
            <div className="h-5 w-28 rounded-control bg-surface-muted" />
            <div className="h-11 w-full rounded-control bg-surface-muted" />
          </div>
          <div className="h-5 w-3/4 max-w-reading rounded-control bg-surface-muted" />
          <div className="h-11 w-full rounded-control bg-surface-muted sm:w-48" />
        </div>
        <div className="space-y-3 border-t border-border p-5 sm:p-6">
          <div className="h-7 w-56 max-w-full rounded-control bg-surface-muted" />
          <div className="h-5 w-3/4 max-w-reading rounded-control bg-surface-muted" />
          <div className="h-11 w-full rounded-control bg-surface-muted sm:w-64" />
        </div>
        <div className="space-y-3 border-t border-border p-5 sm:p-6">
          <div className="h-7 w-48 max-w-full rounded-control bg-surface-muted" />
          <div className="h-5 w-3/4 max-w-reading rounded-control bg-surface-muted" />
          <div className="h-11 w-full rounded-control bg-surface-muted sm:w-56" />
        </div>
      </div>
    </div>
  );
}

function AccountUnavailable() {
  return (
    <RetryState title={AUTH_COPY.dataUnavailable} action={<RetryReadButton className={stateActionClass} />} />
  );
}

function AccountForbidden() {
  return (
    <ForbiddenState title="" action={<Link href="/" className={stateActionClass}>Kembali ke dashboard</Link>}>
      {AUTH_COPY.forbidden}
    </ForbiddenState>
  );
}

async function SecurityContent() {
  let result: NestResult<Profile>;
  try {
    result = await nestRequest<Profile>('/auth/me');
  } catch (error) {
    unstable_rethrow(error);
    return <AccountUnavailable />;
  }

  if (!result.ok || result.body === null) {
    if (result.status === 403) return <AccountForbidden />;
    return <AccountUnavailable />;
  }

  const profile = result.body.data;
  if (!isProfile(profile)) return <AccountUnavailable />;

  return <SecurityForm profile={profile} />;
}

export default function SecurityPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-6">
        <h1 className="text-h1 text-ink">Keamanan akun</h1>
        <p className="mt-2 max-w-reading text-small leading-5 text-ink-muted">
          Kelola kata sandi dan sesi akun kamu.
        </p>
      </header>
      <Suspense fallback={<SecuritySkeleton />}>
        <SecurityContent />
      </Suspense>
    </div>
  );
}
