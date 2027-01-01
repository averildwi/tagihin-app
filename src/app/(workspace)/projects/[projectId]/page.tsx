import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ListChecks } from 'lucide-react';
import { MilestoneRow } from '@/components/milestone-actions';
import { RetryWorkspaceRead } from '@/components/workspace-navigation';
import { BadgeApp } from '@/components/tagihin/badge-app';
import { ButtonApp } from '@/components/tagihin/button-app';
import { CardApp } from '@/components/tagihin/card-app';
import { EmptyState, ErrorState, ForbiddenState, Skeleton } from '@/components/tagihin/states';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { isProjectWithMilestones } from '@/lib/api/milestones';
import { formatWibDate } from '@/lib/format';
import { nestRequest, type NestResult } from '@/lib/server/nest';
import { readAllClients } from '@/lib/server/read-clients';
import type { Project } from '@/lib/types';

export const metadata = { title: 'Project | Tagihin' };

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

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
        title="Anda tidak memiliki akses ke project ini"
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

function LoadError({ status }: { status: number }) {
  return (
    <div className="grid min-h-[40svh] place-items-center py-8">
      <ErrorState title="Project belum bisa dimuat" action={<RetryWorkspaceRead />}>
        {status === 429
          ? 'Terlalu banyak percobaan. Coba lagi nanti.'
          : 'Muat ulang data project.'}
      </ErrorState>
    </div>
  );
}

async function ProjectDetail({ projectId }: { projectId: string }) {
  if (!UUID.test(projectId)) notFound();

  const result = await readBlock(nestRequest<Project>(`/projects/${encodeURIComponent(projectId)}`));
  if (result.status === 404) notFound();
  if (result.status === 403) return <ForbiddenView />;

  const project = result.body?.data;
  if (
    !result.ok ||
    !isProjectWithMilestones(project) ||
    project.id.toLowerCase() !== projectId.toLowerCase()
  ) {
    return <LoadError status={result.status} />;
  }

  const lookup = await readAllClients();
  const clientName = lookup.ok
    ? (lookup.clients.find(
        (client) => client.id.toLowerCase() === project.clientId.toLowerCase(),
      )?.displayName ?? null)
    : null;
  const milestones = project.milestones;

  return (
    <div className="page-enter">
      <div className="-ml-3 mb-3.5">
        <ButtonApp variant="ghost" asChild>
          <Link href="/projects" prefetch={false}>
            <ArrowLeft className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
            Kembali ke projects
          </Link>
        </ButtonApp>
      </div>

      <header className="mb-5 flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between max-[739.98px]:mb-[18px]">
        <div className="min-w-0">
          <p className="mb-2 font-mono text-caption leading-4 font-medium tracking-[0.07em] text-ink-muted uppercase">
            Project
          </p>
          <h1 className="text-[1.625rem] leading-[1.12] font-[650] tracking-[-0.03em] text-ink wrap-anywhere tablet:text-h1">
            {project.title}
          </h1>
          <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.90625rem] leading-[1.375rem] text-ink-muted">
            {clientName ? (
              <span>
                Client{' '}
                <b className="font-semibold text-ink-secondary wrap-anywhere">{clientName}</b>
              </span>
            ) : null}
            <span>
              Dibuat{' '}
              <b className="font-semibold text-ink-secondary tabular-nums">
                {formatWibDate(project.createdAt)}
              </b>
            </span>
          </p>
        </div>
      </header>

      <CardApp
        id="project-milestones"
        title={
          <span className="flex items-center gap-2">
            Milestone
            <BadgeApp className="h-6 min-w-6 justify-center px-2 font-sans text-caption leading-none text-ink-secondary tabular-nums">
              {milestones.length}
            </BadgeApp>
          </span>
        }
        className="min-w-0"
      >
        {milestones.length === 0 ? (
          <div className="border-t border-divider pt-2">
            <EmptyState icon={ListChecks} title="Project ini belum memiliki milestone.">
              Tidak ada tindakan tambah atau ubah milestone di halaman ini.
            </EmptyState>
          </div>
        ) : (
          <ul role="list" className="divide-y divide-divider border-t border-divider">
            {milestones.map((milestone) => (
              <MilestoneRow key={milestone.id} milestone={milestone} />
            ))}
          </ul>
        )}
      </CardApp>
    </div>
  );
}

function ProjectLoading() {
  return (
    <div className="page-enter" aria-busy="true">
      <p role="status" className="sr-only">
        Sedang memuat project.
      </p>
      <div aria-hidden="true">
        <Skeleton className="mb-3.5 h-11 w-44" />
        <div className="mb-5">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="mt-2 h-8 w-64 max-w-full" />
          <Skeleton className="mt-2 h-4 w-56 max-w-full" />
        </div>
        <div className="min-w-0 rounded-card bg-surface px-4 pt-[18px] pb-3.5 shadow-card tablet:px-6 tablet:pt-6 tablet:pb-5">
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-6 w-7 rounded-pill" />
          </div>
          <div className="mt-4 border-t border-divider">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="border-b border-divider py-4 last:border-b-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Skeleton className="h-4 w-40 max-w-full" />
                  <Skeleton className="h-6 w-32 rounded-pill" />
                </div>
                <Skeleton className="mt-2 h-4 w-28" />
                <Skeleton className="mt-2.5 h-3.5 w-52 max-w-full" />
                <Skeleton className="mt-1.5 h-3.5 w-44 max-w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function ProjectDetailPage({
  params,
}: PageProps<'/projects/[projectId]'>) {
  const { projectId } = await params;
  return (
    <Suspense fallback={<ProjectLoading />}>
      <ProjectDetail projectId={projectId} />
    </Suspense>
  );
}
