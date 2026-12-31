import { Suspense } from 'react';
import Link from 'next/link';
import { ClientsList } from '@/components/clients-list';
import { ClientsScreen } from '@/components/clients-screen';
import { ButtonApp } from '@/components/tagihin/button-app';
import { CardApp } from '@/components/tagihin/card-app';
import { PageHeaderApp } from '@/components/tagihin/page-header-app';
import { ForbiddenState, Skeleton } from '@/components/tagihin/states';
import {
  clientsApiPath,
  clientsQuery,
  type ClientsListResult,
  type ClientsQuery,
} from '@/lib/api/clients';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { nestRequest, type NestResult } from '@/lib/server/nest';
import type { Client } from '@/lib/types';

export const metadata = { title: 'Clients | Tagihin' };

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

async function Clients({ query }: { query: ClientsQuery | null }) {
  if (!query) {
    return (
      <ClientsScreen>
        <ClientsList query={null} result={{ kind: 'invalid' }} />
      </ClientsScreen>
    );
  }

  const result = await readBlock(nestRequest<Client[]>(clientsApiPath(query)));
  if (result.status === 403) return <ForbiddenView />;

  const items = result.body?.data;
  const meta = result.body?.meta;
  const list: ClientsListResult =
    result.status === 400
      ? { kind: 'invalid' }
      : result.ok && items && meta
        ? { kind: 'ok', items, meta }
        : { kind: 'error', status: result.status };

  return (
    <ClientsScreen>
      <ClientsList query={query} result={list} />
    </ClientsScreen>
  );
}

function ClientsLoading() {
  return (
    <div className="page-enter" aria-busy="true">
      <PageHeaderApp
        title="Clients"
        description="Daftar client dalam workspace kamu."
        actions={
          <ButtonApp type="button" disabled className="w-full tablet:w-auto">
            Tambah client
          </ButtonApp>
        }
      />
      <p role="status" className="sr-only">
        Sedang memuat daftar client.
      </p>
      <div className="mt-5">
        <CardApp aria-busy="true" className="min-w-0">
          <div aria-hidden="true">
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-6 w-7 rounded-pill" />
            </div>
            <div className="mt-4 max-w-[28rem]">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-2 h-11 w-full" />
            </div>
            <div className="mt-4 border-t border-divider">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between gap-4 border-b border-divider py-3.5 last:border-b-0"
                >
                  <div className="min-w-0 flex-1">
                    <Skeleton className="h-4 w-40 max-w-full" />
                    <Skeleton className="mt-2 h-3.5 w-56 max-w-full" />
                  </div>
                  <Skeleton className="hidden h-3.5 w-28 min-[1024px]:block" />
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between gap-4 border-t border-divider pt-gutter">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-11 w-44" />
            </div>
          </div>
        </CardApp>
      </div>
    </div>
  );
}

export default async function ClientsPage({ searchParams }: PageProps<'/clients'>) {
  const query = clientsQuery(await searchParams);
  return (
    <Suspense fallback={<ClientsLoading />}>
      <Clients query={query} />
    </Suspense>
  );
}
