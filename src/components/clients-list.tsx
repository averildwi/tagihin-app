import Link from 'next/link';
import { SearchX, Users } from 'lucide-react';
import { BadgeApp } from './tagihin/badge-app';
import { ButtonApp } from './tagihin/button-app';
import { CardApp } from './tagihin/card-app';
import { ListPagination } from './tagihin/list-pagination';
import { EmptyState, ErrorState } from './tagihin/states';
import { RetryWorkspaceRead } from './workspace-navigation';
import { ClientSearch } from './client-search';
import { OpenClientForm } from './clients-screen';
import { clientsHref, type ClientsListResult, type ClientsQuery } from '@/lib/api/clients';
import { formatWibDate } from '@/lib/format';
import type { Client } from '@/lib/types';

function ClientRow({ client }: { client: Client }) {
  return (
    <li className="grid gap-1 py-3.5 min-[1024px]:grid-cols-[minmax(0,1fr)_auto] min-[1024px]:items-center min-[1024px]:gap-x-6">
      <div className="min-w-0">
        <p className="text-[0.9375rem] leading-[1.35] font-semibold tracking-[-0.005em] text-ink wrap-anywhere">
          {client.displayName}
        </p>
        <p className="mt-0.5 text-small leading-[1.4] text-ink-muted wrap-anywhere">{client.email}</p>
      </div>
      <p className="text-small leading-[1.4] text-ink-muted tabular-nums">
        Dibuat{' '}
        <time dateTime={client.createdAt} className="font-mono text-[0.8125rem] font-medium text-ink-secondary">
          {formatWibDate(client.createdAt)}
        </time>
      </p>
    </li>
  );
}

function FilterInvalid() {
  return (
    <ErrorState
      title="Filter tidak valid. Hapus filter untuk melanjutkan."
      action={
        <ButtonApp variant="soft" asChild>
          <Link href="/clients" scroll={false}>
            Hapus filter
          </Link>
        </ButtonApp>
      }
    />
  );
}

export function ClientsList({
  query,
  result,
}: {
  query: ClientsQuery | null;
  result: ClientsListResult;
}) {
  const invalid = result.kind === 'invalid';
  const search = invalid ? '' : (query?.search ?? '');
  const limit = invalid ? '20' : (query?.limit ?? '20');
  const customLimit = limit === '20' ? undefined : limit;
  const paginationQuery = {
    ...(search ? { search } : {}),
    ...(customLimit ? { limit: customLimit } : {}),
  };

  const meta = result.kind === 'ok' ? result.meta : null;
  const items = result.kind === 'ok' ? result.items : [];
  const outOfRange = Boolean(meta && meta.page > Math.max(1, meta.totalPages));
  const isEmpty = Boolean(meta && meta.total === 0 && items.length === 0);
  const miss = isEmpty && Boolean(search);

  return (
    <CardApp
      id="clients-list"
      title={
        <span className="flex items-center gap-2">
          Daftar client
          {meta && !outOfRange ? (
            <BadgeApp className="h-6 min-w-6 justify-center px-2 font-sans text-caption leading-none text-ink-secondary tabular-nums">
              {meta.total}
            </BadgeApp>
          ) : null}
        </span>
      }
      className="min-w-0"
    >
      <div className="flex flex-col gap-4">
        <ClientSearch
          initialSearch={search}
          limit={limit}
          showClear={Boolean(search) && result.kind === 'ok' && !miss && !outOfRange}
        />

        {result.kind === 'invalid' ? (
          <FilterInvalid />
        ) : result.kind === 'error' ? (
          <ErrorState title="Daftar client belum bisa dimuat" action={<RetryWorkspaceRead />}>
            {result.status === 429
              ? 'Terlalu banyak percobaan. Coba lagi nanti.'
              : 'Muat ulang daftar client.'}
          </ErrorState>
        ) : outOfRange ? (
          <div className="border-t border-divider pt-2">
            <EmptyState
              icon={Users}
              title="Halaman ini di luar jangkauan"
              action={
                <ButtonApp variant="soft" asChild>
                  <Link href={clientsHref({ search, limit: customLimit })} scroll={false}>
                    Kembali ke halaman 1
                  </Link>
                </ButtonApp>
              }
            >
              Daftar client tidak punya halaman ini.
            </EmptyState>
          </div>
        ) : isEmpty ? (
          <div className="border-t border-divider pt-2">
            {miss ? (
              <EmptyState
                icon={SearchX}
                title="Client tidak ditemukan"
                action={
                  <ButtonApp variant="soft" asChild>
                    <Link href={clientsHref({ limit: customLimit })} scroll={false}>
                      Hapus pencarian
                    </Link>
                  </ButtonApp>
                }
              >
                Tidak ada client yang cocok dengan pencarian ini.
              </EmptyState>
            ) : (
              <EmptyState
                icon={Users}
                title="Belum ada client"
                action={<OpenClientForm />}
              >
                Tambahkan client pertama untuk mulai membuat project dan invoice.
              </EmptyState>
            )}
          </div>
        ) : (
          <>
            <ul role="list" className="divide-y divide-divider border-t border-divider">
              {items.map((client) => (
                <ClientRow key={client.id} client={client} />
              ))}
            </ul>
            {meta ? (
              <ListPagination
                pathname="/clients"
                query={paginationQuery}
                meta={meta}
                label="Halaman daftar client"
              />
            ) : null}
          </>
        )}
      </div>
    </CardApp>
  );
}
