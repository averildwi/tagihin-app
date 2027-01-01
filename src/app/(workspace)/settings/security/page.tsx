import { Suspense } from 'react';
import Link from 'next/link';
import { SecurityForm } from '@/components/security-form';
import { ButtonApp } from '@/components/tagihin/button-app';
import { CardApp } from '@/components/tagihin/card-app';
import { PageHeaderApp } from '@/components/tagihin/page-header-app';
import { ErrorState, ForbiddenState, Skeleton } from '@/components/tagihin/states';
import { RetryWorkspaceRead } from '@/components/workspace-navigation';
import { AUTH_COPY, isProfile, type Profile } from '@/lib/api/auth';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { nestRequest, type NestResult } from '@/lib/server/nest';

export const metadata = { title: 'Keamanan akun | Tagihin' };

const DESCRIPTION = 'Kelola kata sandi dan sesi akun kamu.';

async function readBlock<T>(request: Promise<NestResult<T>>): Promise<NestResult<T>> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof NetworkError || error instanceof ProtocolError) {
      return { ok: false, status: 502, body: null };
    }
    throw error;
  }
}

function ForbiddenView() {
  return (
    <div className="grid place-items-center py-8">
      <ForbiddenState
        title="Anda tidak memiliki akses ke data ini"
        action={
          <ButtonApp asChild>
            <Link href="/" prefetch={false}>
              Kembali ke dashboard
            </Link>
          </ButtonApp>
        }
      />
    </div>
  );
}

function SecurityLoading() {
  return (
    <div className="page-enter" aria-busy="true">
      <PageHeaderApp title="Keamanan akun" description={DESCRIPTION} />
      <p role="status" className="sr-only">
        Sedang memuat data akun.
      </p>
      <div className="mt-5 flex flex-col gap-4">
        <CardApp aria-busy="true" className="min-w-0">
          <div aria-hidden="true">
            <Skeleton className="h-6 w-24" />
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-divider pt-4 tablet:grid-cols-2">
              <div>
                <Skeleton className="h-3.5 w-16" />
                <Skeleton className="mt-2 h-4 w-44 max-w-full" />
              </div>
              <div>
                <Skeleton className="h-3.5 w-16" />
                <Skeleton className="mt-2 h-4 w-24" />
              </div>
            </div>
          </div>
        </CardApp>
        <CardApp aria-busy="true" className="min-w-0">
          <div aria-hidden="true">
            <Skeleton className="h-6 w-40" />
            <div className="mt-4 border-t border-divider pt-4">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="mt-2 h-11 w-full" />
              <Skeleton className="mt-4 h-3.5 w-28" />
              <Skeleton className="mt-2 h-11 w-full" />
              <Skeleton className="mt-4 h-3.5 w-3/4 max-w-[360px]" />
              <Skeleton className="mt-4 h-11 w-40 max-w-full" />
            </div>
          </div>
        </CardApp>
        <CardApp aria-busy="true" className="min-w-0">
          <div aria-hidden="true">
            <Skeleton className="h-6 w-16" />
            <div className="mt-4 border-t border-divider pt-4">
              <Skeleton className="h-5 w-56 max-w-full" />
              <Skeleton className="mt-2 h-3.5 w-3/4 max-w-[320px]" />
              <Skeleton className="mt-4 h-11 w-64 max-w-full" />
              <div className="mt-6 border-t border-divider pt-4">
                <Skeleton className="h-5 w-48 max-w-full" />
                <Skeleton className="mt-2 h-3.5 w-1/2 max-w-[260px]" />
                <Skeleton className="mt-4 h-11 w-56 max-w-full" />
              </div>
            </div>
          </div>
        </CardApp>
      </div>
    </div>
  );
}

async function SecurityContent() {
  const result = await readBlock(nestRequest<Profile>('/auth/me'));
  if (result.status === 403) return <ForbiddenView />;

  const profile = result.ok ? result.body?.data : null;
  if (!result.ok || !profile || !isProfile(profile)) {
    return (
      <div className="page-enter">
        <PageHeaderApp title="Keamanan akun" description={DESCRIPTION} />
        <div className="mt-5">
          <CardApp id="security-error" className="min-w-0">
            <ErrorState title={AUTH_COPY.dataUnavailable} action={<RetryWorkspaceRead />} />
          </CardApp>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <PageHeaderApp title="Keamanan akun" description={DESCRIPTION} />
      <div className="mt-5 flex flex-col gap-4">
        <SecurityForm profile={profile} />
      </div>
    </div>
  );
}

export default function SecurityPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Suspense fallback={<SecurityLoading />}>
        <SecurityContent />
      </Suspense>
    </div>
  );
}
