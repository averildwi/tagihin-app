import { Suspense } from 'react';
import Link from 'next/link';
import { unstable_rethrow } from 'next/navigation';
import { RetryReadButton, SecurityForm } from '@/components/security-form';
import { AUTH_COPY, isProfile, type Profile } from '@/lib/api/auth';
import { nestRequest, type NestResult } from '@/lib/server/nest';

export const metadata = {
  title: 'Keamanan akun - Tagihin',
};

const panelClasses = 'rounded-panel border border-border bg-surface p-5 sm:p-6';
const secondaryLinkClasses =
  'inline-flex min-h-11 items-center justify-center rounded-control border border-border bg-surface px-4 py-2 text-small font-semibold leading-5 text-ink hover:bg-surface-muted active:bg-surface-muted';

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
    <section className={`${panelClasses} space-y-4`} role="alert">
      <p className="max-w-reading text-body text-ink">{AUTH_COPY.dataUnavailable}</p>
      <RetryReadButton className={`${secondaryLinkClasses} w-full sm:w-auto`} />
    </section>
  );
}

function AccountForbidden() {
  return (
    <section className={`${panelClasses} space-y-4`} role="alert">
      <h2 className="text-h2 text-ink">{AUTH_COPY.forbidden}</h2>
      <Link href="/" className={`${secondaryLinkClasses} w-full sm:w-auto`}>
        Kembali ke dashboard
      </Link>
    </section>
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
