import { Suspense } from 'react';
import Link from 'next/link';
import { AuditList } from '@/components/audit-list';
import { AlertApp } from '@/components/tagihin/alert-app';
import { ButtonApp } from '@/components/tagihin/button-app';
import { CardApp } from '@/components/tagihin/card-app';
import { PageHeaderApp } from '@/components/tagihin/page-header-app';
import { ForbiddenState, Skeleton } from '@/components/tagihin/states';
import {
  AUDIT_DEFAULT_LIMIT,
  auditApiPath,
  auditHref,
  auditParse,
  isAuditEvent,
  type AuditFilter,
  type AuditListResult,
  type AuditParse,
  type AuditQuery,
} from '@/lib/api/audit-events';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { nestRequest, type NestResult } from '@/lib/server/nest';
import type { AuditEvent, Profile } from '@/lib/types';

export const metadata = { title: 'Audit | Tagihin' };

const DESCRIPTION = 'Jejak proposal, persetujuan, pembatalan, dan hasil pengiriman email.';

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

function filterFromQuery(query: AuditQuery): AuditFilter {
  return { ...(query.proposalId ? { proposalId: query.proposalId } : {}) };
}

function ContextNotice({ href }: { href: string }) {
  return (
    <AlertApp
      tone="info"
      title="Untuk proposal ini"
      action={
        <ButtonApp variant="soft" asChild>
          <Link href={href} prefetch={false} scroll={false}>
            Hapus filter
          </Link>
        </ButtonApp>
      }
    />
  );
}

async function Audit({ parsed }: { parsed: AuditParse }) {
  const [result, profile] =
    parsed.kind === 'ok'
      ? await Promise.all([
          readBlock(nestRequest<AuditEvent[]>(auditApiPath(parsed.query))),
          readBlock(nestRequest<Profile>('/auth/me')),
        ])
      : [null, null];

  if (result?.status === 403) return <ForbiddenView />;

  const items = result?.body?.data;
  const meta = result?.body?.meta;
  const listOk = Boolean(result?.ok && Array.isArray(items) && items.every(isAuditEvent) && meta);

  let list: AuditListResult;
  if (parsed.kind === 'invalid' || result?.status === 400) {
    list = { kind: 'invalid' };
  } else if (listOk && items && meta) {
    list = { kind: 'ok', items, meta };
  } else {
    list = { kind: 'error', status: result?.status ?? 502 };
  }

  const filter: AuditFilter = parsed.kind === 'ok' ? filterFromQuery(parsed.query) : {};
  const limit = parsed.kind === 'ok' ? parsed.query.limit : String(AUDIT_DEFAULT_LIMIT);
  const customLimit = limit === String(AUDIT_DEFAULT_LIMIT) ? undefined : limit;
  const clearContextHref = auditHref({ limit: customLimit });
  const userId = profile?.body?.data?.id;

  return (
    <div className="page-enter">
      <PageHeaderApp title="Audit" description={DESCRIPTION} />
      <div className="mt-5 flex flex-col gap-4">
        {filter.proposalId ? <ContextNotice href={clearContextHref} /> : null}
        <AuditList filter={filter} limit={limit} result={list} userId={userId} />
      </div>
    </div>
  );
}

function AuditLoading({ parsed }: { parsed: AuditParse }) {
  const filter = parsed.kind === 'ok' ? filterFromQuery(parsed.query) : {};
  const limit = parsed.kind === 'ok' ? parsed.query.limit : String(AUDIT_DEFAULT_LIMIT);
  const customLimit = limit === String(AUDIT_DEFAULT_LIMIT) ? undefined : limit;

  return (
    <div className="page-enter" aria-busy="true">
      <PageHeaderApp title="Audit" description={DESCRIPTION} />
      <p role="status" className="sr-only">
        Sedang memuat riwayat tindakan.
      </p>
      <div className="mt-5 flex flex-col gap-4">
        {filter.proposalId ? <ContextNotice href={auditHref({ limit: customLimit })} /> : null}
        <CardApp aria-busy="true" className="min-w-0">
          <div aria-hidden="true">
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-44" />
              <Skeleton className="h-6 w-7 rounded-pill" />
            </div>
            <div className="mt-4 border-t border-divider">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="border-b border-divider py-4 last:border-b-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-6 w-28 rounded-pill" />
                    <Skeleton className="h-6 w-10 rounded-pill" />
                  </div>
                  <Skeleton className="mt-2 h-3.5 w-48 max-w-full" />
                  <div className="mt-2 flex items-center justify-between gap-4">
                    <Skeleton className="h-3.5 w-36 max-w-full" />
                    <Skeleton className="h-11 w-32 max-w-full" />
                  </div>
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

export default async function AuditPage({ searchParams }: PageProps<'/audit'>) {
  const parsed = auditParse(await searchParams);
  return (
    <Suspense fallback={<AuditLoading parsed={parsed} />}>
      <Audit parsed={parsed} />
    </Suspense>
  );
}
