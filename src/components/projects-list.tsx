import Link from 'next/link';
import { FolderKanban, FolderSearch } from 'lucide-react';
import { BadgeApp } from './tagihin/badge-app';
import { ButtonApp } from './tagihin/button-app';
import { CardApp } from './tagihin/card-app';
import { ListPagination } from './tagihin/list-pagination';
import { EmptyState, ErrorState } from './tagihin/states';
import { RetryWorkspaceRead } from './workspace-navigation';
import { OpenProjectForm } from './projects-screen';
import { projectsHref, type ProjectsListResult, type ProjectsQuery } from '@/lib/api/projects';
import { formatWibDate } from '@/lib/format';
import type { Client, Project } from '@/lib/types';

function ProjectRow({ project, clientName }: { project: Project; clientName?: string }) {
  return (
    <li className="grid gap-1 py-3.5 min-[1024px]:grid-cols-[minmax(0,1fr)_auto] min-[1024px]:items-center min-[1024px]:gap-x-6">
      <div className="min-w-0">
        <Link
          href={`/projects/${encodeURIComponent(project.id)}`}
          prefetch={false}
          className="inline-flex min-h-target max-w-full items-center rounded-[10px] text-[0.9375rem] leading-[1.35] font-semibold tracking-[-0.005em] text-ink transition-colors duration-140 hover:text-primary focus-visible:text-primary focus-visible:underline focus-visible:underline-offset-4"
        >
          <span className="wrap-anywhere">{project.title}</span>
        </Link>
        {clientName ? (
          <p className="mt-0.5 text-small leading-[1.4] text-ink-muted wrap-anywhere">{clientName}</p>
        ) : null}
      </div>
      <p className="text-small leading-[1.4] text-ink-muted tabular-nums">
        Dibuat{' '}
        <time
          dateTime={project.createdAt}
          className="font-mono text-[0.8125rem] font-medium text-ink-secondary"
        >
          {formatWibDate(project.createdAt)}
        </time>
      </p>
    </li>
  );
}

export function ProjectsList({
  query,
  result,
  clients,
}: {
  query: ProjectsQuery | null;
  result: ProjectsListResult;
  clients: Client[];
}) {
  const clientId = query?.clientId;
  const limit = query?.limit ?? '20';
  const customLimit = limit === '20' ? undefined : limit;
  const paginationQuery = {
    ...(clientId ? { clientId } : {}),
    ...(customLimit ? { limit: customLimit } : {}),
  };
  const clientNames = new Map(
    clients.map((client) => [client.id.toLowerCase(), client.displayName]),
  );
  const meta = result.kind === 'ok' ? result.meta : null;
  const items = result.kind === 'ok' ? result.items : [];
  const outOfRange = Boolean(meta && meta.page > Math.max(1, meta.totalPages));
  const isEmpty = Boolean(meta && meta.total === 0 && items.length === 0);
  const filtered = Boolean(clientId);
  const clearHref = projectsHref({ limit: customLimit });

  return (
    <CardApp
      id="projects-list"
      title={
        <span className="flex items-center gap-2">
          Daftar project
          {meta && !outOfRange ? (
            <BadgeApp className="h-6 min-w-6 justify-center px-2 font-sans text-caption leading-none text-ink-secondary tabular-nums">
              {meta.total}
            </BadgeApp>
          ) : null}
        </span>
      }
      className="min-w-0"
    >
      {result.kind === 'invalid' ? (
        <ErrorState
          title="Filter tidak valid. Hapus filter untuk melanjutkan."
          action={
            <ButtonApp variant="soft" asChild>
              <Link href="/projects" scroll={false}>
                Hapus filter
              </Link>
            </ButtonApp>
          }
        />
      ) : result.kind === 'error' ? (
        <ErrorState title="Daftar project belum bisa dimuat" action={<RetryWorkspaceRead />}>
          {result.status === 429
            ? 'Terlalu banyak percobaan. Coba lagi nanti.'
            : 'Muat ulang daftar project.'}
        </ErrorState>
      ) : outOfRange ? (
        <div className="border-t border-divider pt-2">
          <EmptyState
            icon={FolderKanban}
            title="Halaman ini di luar jangkauan"
            action={
              <ButtonApp variant="soft" asChild>
                <Link href={projectsHref({ clientId, limit: customLimit })} scroll={false}>
                  Kembali ke halaman 1
                </Link>
              </ButtonApp>
            }
          >
            Daftar project tidak punya halaman ini.
          </EmptyState>
        </div>
      ) : isEmpty ? (
        <div className="border-t border-divider pt-2">
          {filtered ? (
            <EmptyState
              icon={FolderSearch}
              title="Belum ada project untuk client ini"
              action={
                <ButtonApp variant="soft" asChild>
                  <Link href={clearHref} scroll={false}>
                    Hapus filter
                  </Link>
                </ButtonApp>
              }
            >
              Tidak ada project yang tercatat untuk client ini.
            </EmptyState>
          ) : (
            <EmptyState icon={FolderKanban} title="Belum ada project" action={<OpenProjectForm />}>
              Buat project pertama untuk mulai menyusun termin penagihan.
            </EmptyState>
          )}
        </div>
      ) : (
        <>
          <ul role="list" className="divide-y divide-divider border-t border-divider">
            {items.map((project) => (
              <ProjectRow
                key={project.id}
                project={project}
                clientName={clientNames.get(project.clientId.toLowerCase())}
              />
            ))}
          </ul>
          {meta ? (
            <ListPagination
              pathname="/projects"
              query={paginationQuery}
              meta={meta}
              label="Halaman daftar project"
            />
          ) : null}
        </>
      )}
    </CardApp>
  );
}
