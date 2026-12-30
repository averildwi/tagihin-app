import { Suspense } from 'react';
import Link from 'next/link';
import { unstable_rethrow } from 'next/navigation';
import { ForbiddenState, RetryState } from '@/components/data-state';
import { RetryReadButton, SecurityForm } from '@/components/security-form';
import { PageHeader, secondaryButtonClass } from '@/components/ui';
import { AUTH_COPY, isProfile, type Profile } from '@/lib/api/auth';
import { nestRequest, type NestResult } from '@/lib/server/nest';

export const metadata = {
  title: 'Keamanan akun - Tagihin',
};

const stateActionClass = `${secondaryButtonClass} w-full tablet:w-auto`;

function SecuritySkeleton() {
  return (
    <div aria-busy="true" className="rounded-panel border border-divider bg-surface">
      <span role="status" className="sr-only">Memuat data akun.</span>
      <div aria-hidden="true">
        <div className="space-y-row p-gutter tablet:p-section">
          <div className="h-6 w-24 rounded-control bg-divider" />
          <div className="h-4 w-48 max-w-full rounded-control bg-divider" />
          <div className="h-4 w-32 rounded-control bg-divider" />
        </div>
        <div className="space-y-gutter border-t border-divider p-gutter tablet:p-section">
          <div className="h-6 w-40 max-w-full rounded-control bg-divider" />
          <div className="space-y-unit">
            <div className="h-4 w-32 rounded-control bg-divider" />
            <div className="h-11 w-full rounded-control bg-divider" />
          </div>
          <div className="space-y-unit">
            <div className="h-4 w-28 rounded-control bg-divider" />
            <div className="h-11 w-full rounded-control bg-divider" />
          </div>
          <div className="h-4 w-3/4 max-w-reading rounded-control bg-divider" />
          <div className="h-11 w-full rounded-control bg-divider tablet:w-48" />
        </div>
        <div className="space-y-row border-t border-divider p-gutter tablet:p-section">
          <div className="h-6 w-56 max-w-full rounded-control bg-divider" />
          <div className="h-4 w-3/4 max-w-reading rounded-control bg-divider" />
          <div className="h-11 w-full rounded-control bg-divider tablet:w-64" />
        </div>
        <div className="space-y-row border-t border-divider p-gutter tablet:p-section">
          <div className="h-6 w-48 max-w-full rounded-control bg-divider" />
          <div className="h-4 w-3/4 max-w-reading rounded-control bg-divider" />
          <div className="h-11 w-full rounded-control bg-divider tablet:w-56" />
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
      <PageHeader
        title="Keamanan akun"
        description="Kelola kata sandi dan sesi akun kamu."
      />
      <Suspense fallback={<SecuritySkeleton />}>
        <SecurityContent />
      </Suspense>
    </div>
  );
}
