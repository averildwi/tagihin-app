import { Suspense } from 'react';
import Link from 'next/link';
import { ProjectFilter } from '@/components/project-filter';
import { ProjectsList } from '@/components/projects-list';
import { ProjectsScreen } from '@/components/projects-screen';
import { ButtonApp } from '@/components/tagihin/button-app';
import { CardApp } from '@/components/tagihin/card-app';
import { PageHeaderApp } from '@/components/tagihin/page-header-app';
import { ForbiddenState, Skeleton } from '@/components/tagihin/states';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import {
  isProjectSummary,
  projectsApiPath,
  projectsQuery,
  type ProjectsListResult,
  type ProjectsQuery,
} from '@/lib/api/projects';
import { nestRequest, type NestResult } from '@/lib/server/nest';
import { readAllClients, type ClientsLookup } from '@/lib/server/read-clients';
import type { Project } from '@/lib/types';

export const metadata = { title: 'Projects | Tagihin' };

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

function errorStatus(projects: NestResult<Project[]> | null, clients: ClientsLookup): number {
  if (projects?.status === 429) return 429;
  if (clients.status === 429) return 429;
  if (clients.ok) return projects?.status ?? 502;
  return clients.status;
}

async function Projects({ query }: { query: ProjectsQuery | null }) {
  const [projectsResult, clientsLookup] = await Promise.all([
    query ? readBlock(nestRequest<Project[]>(projectsApiPath(query))) : Promise.resolve(null),
    readAllClients(),
  ]);

  if (projectsResult?.status === 403 || clientsLookup.status === 403) return <ForbiddenView />;

  const items = projectsResult?.body?.data;
  const meta = projectsResult?.body?.meta;
  const projectsOk = Boolean(
    projectsResult?.ok && Array.isArray(items) && items.every(isProjectSummary) && meta,
  );
  const invalid = !query || projectsResult?.status === 400;

  let list: ProjectsListResult;
  if (invalid) list = { kind: 'invalid' };
  else if (!clientsLookup.ok) list = { kind: 'error', status: errorStatus(projectsResult, clientsLookup) };
  else if (projectsOk && items && meta) list = { kind: 'ok', items, meta };
  else list = { kind: 'error', status: errorStatus(projectsResult, clientsLookup) };

  const filteredEmpty =
    list.kind === 'ok' && list.meta.total === 0 && Boolean(query?.clientId);

  return (
    <ProjectsScreen clients={clientsLookup.clients} clientsOk={clientsLookup.ok}>
      {query ? (
        <ProjectFilter
          key={query.clientId ?? 'all'}
          clientId={query.clientId}
          limit={query.limit}
          clients={clientsLookup.clients}
          showReset={Boolean(query.clientId) && !filteredEmpty}
        />
      ) : null}
      <ProjectsList query={query} result={list} clients={clientsLookup.clients} />
    </ProjectsScreen>
  );
}

function ProjectsLoading() {
  return (
    <div className="page-enter" aria-busy="true">
      <PageHeaderApp
        title="Projects"
        description="Daftar project dan termin dalam workspace kamu."
        actions={
          <ButtonApp type="button" disabled className="w-full tablet:w-auto">
            Tambah project
          </ButtonApp>
        }
      />
      <p role="status" className="sr-only">
        Sedang memuat daftar project.
      </p>
      <div className="mt-5 flex flex-col gap-4">
        <div aria-hidden="true" className="flex w-full flex-wrap items-end gap-2.5">
          <div className="w-full tablet:w-[272px]">
            <Skeleton className="h-4 w-14" />
            <Skeleton className="mt-2 h-11 w-full" />
          </div>
          <Skeleton className="h-11 w-24" />
        </div>
        <CardApp aria-busy="true" className="min-w-0">
          <div aria-hidden="true">
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-6 w-7 rounded-pill" />
            </div>
            <div className="mt-4 border-t border-divider">
              {Array.from({ length: 5 }, (_, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between gap-4 border-b border-divider py-3.5 last:border-b-0"
                >
                  <div className="min-w-0 flex-1">
                    <Skeleton className="h-4 w-48 max-w-full" />
                    <Skeleton className="mt-2 h-3.5 w-32 max-w-full" />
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

export default async function ProjectsPage({ searchParams }: PageProps<'/projects'>) {
  const query = projectsQuery(await searchParams);
  return (
    <Suspense fallback={<ProjectsLoading />}>
      <Projects query={query} />
    </Suspense>
  );
}
