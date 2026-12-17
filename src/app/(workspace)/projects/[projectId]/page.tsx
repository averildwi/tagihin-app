import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MilestoneAction } from '@/components/MilestoneAction';
import { Badge, Card, PageHeader } from '@/components/ui';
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

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.title}
        description={`Project ID ${project.id}`}
        action={
          <Link href="/projects" className="text-sm text-slate-600 underline">
            Kembali ke projects
          </Link>
        }
      />
      <Card className="p-4 text-sm text-slate-600">
        Dibuat {formatDateTime(project.createdAt)} · Client ID{' '}
        <span className="font-mono text-xs">{project.clientId}</span>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Milestones</h2>
        {(project.milestones ?? []).length === 0 ? (
          <Card>
            <p className="text-sm text-slate-500">Tidak ada milestone.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {(project.milestones ?? []).map((milestone) => (
              <Card key={milestone.id}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {milestone.label}
                      </h3>
                      <Badge value={milestone.status} />
                      <Badge value={milestone.trigger} />
                    </div>
                    <p className="text-lg font-semibold text-slate-800">
                      {formatIdr(milestone.amountIdr)}
                    </p>
                    <div className="text-xs text-slate-500">
                      {milestone.trigger === 'DATE' ? (
                        <p>Ready on: {formatDate(milestone.readyOn)}</p>
                      ) : (
                        <p>
                          Kondisi: {milestone.progressCondition}
                          {milestone.progressConfirmedAt
                            ? ` · dikonfirmasi ${formatDateTime(
                                milestone.progressConfirmedAt,
                              )}`
                            : ''}
                        </p>
                      )}
                      <p>Due date agreed: {formatDate(milestone.agreedDueOn)}</p>
                      {milestone.invoiceId ? (
                        <p>
                          Invoice:{' '}
                          <Link
                            href={`/invoices/manage/${milestone.invoiceId}`}
                            className="underline"
                          >
                            buka invoice
                          </Link>
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="lg:text-right">
                    <MilestoneAction milestone={milestone} />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
