import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MilestoneAction } from '@/components/MilestoneAction';
import { Badge, EmptyState, PageHeader, textLinkClass } from '@/components/ui';
import { formatDate, formatIdr, formatDateTime } from '@/lib/format';
import { nestRequest } from '@/lib/server/nest';
import type { Project } from '@/lib/types';

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const result = await nestRequest<Project>(
    `/projects/${encodeURIComponent(projectId)}`,
  );
  if (result.status === 404) notFound();
  if (!result.ok || !result.body || !('data' in result.body)) {
    throw new Error('Project tidak dapat dimuat');
  }
  const project = result.body.data as Project;
  const milestones = project.milestones ?? [];

  return (
    <div>
      <PageHeader
        title={project.title}
        description={`Project ID ${project.id}`}
        action={
          <Link href="/projects" className={`${textLinkClass} inline-flex min-h-target items-center text-small font-control`}>
            Kembali ke projects
          </Link>
        }
      />
      <div className="space-y-section">
        <section className="rounded-panel border border-divider bg-surface p-gutter tablet:p-section">
          <dl className="grid gap-gutter tablet:grid-cols-2">
            <div>
              <dt className="text-caption text-ink-muted">Dibuat</dt>
              <dd className="mt-unit text-small text-ink tabular-nums">
                {formatDateTime(project.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-caption text-ink-muted">Client ID</dt>
              <dd className="mt-unit wrap-anywhere font-mono text-caption text-ink">
                {project.clientId}
              </dd>
            </div>
          </dl>
        </section>

        <section className="space-y-row">
          <h2 className="text-h2">Milestones</h2>
          {milestones.length === 0 ? (
            <EmptyState appearance="quiet" title="Tidak ada milestone">
              Tambahkan milestone saat membuat project baru.
            </EmptyState>
          ) : (
            <ul role="list" className="divide-y divide-divider rounded-panel border border-divider bg-surface">
              {milestones.map((milestone) => (
                <li
                  key={milestone.id}
                  className="grid gap-gutter p-gutter tablet:p-section laptop:grid-cols-[minmax(0,1fr)_auto] laptop:items-start"
                >
                  <div className="min-w-0 space-y-compact">
                    <div className="flex flex-wrap items-center gap-compact">
                      <h3 className="text-h3 text-ink">{milestone.label}</h3>
                      <Badge value={milestone.status} />
                      <Badge value={milestone.trigger} />
                    </div>
                    <p className="wrap-anywhere text-h2 font-control tabular-nums text-ink">
                      {formatIdr(milestone.amountIdr)}
                    </p>
                    <div className="space-y-unit text-caption text-ink-muted">
                      {milestone.trigger === 'DATE' ? (
                        <p>Siap pada: {formatDate(milestone.readyOn)}</p>
                      ) : (
                        <p className="wrap-anywhere">
                          Kondisi: {milestone.progressCondition}
                          {milestone.progressConfirmedAt
                            ? ` · dikonfirmasi ${formatDateTime(
                                milestone.progressConfirmedAt,
                              )}`
                            : ''}
                        </p>
                      )}
                      {milestone.agreedDueOn ? (
                        <p>Jatuh tempo disepakati: {formatDate(milestone.agreedDueOn)}</p>
                      ) : null}
                      {milestone.invoiceId ? (
                        <p>
                          <Link
                            href={`/invoices/manage/${milestone.invoiceId}`}
                            className={`${textLinkClass} inline-flex min-h-target items-center font-control`}
                          >
                            Buka invoice
                          </Link>
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="min-w-0 laptop:text-right">
                    <MilestoneAction milestone={milestone} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
