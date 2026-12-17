import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProposalActions } from '@/components/ProposalActions';
import { Badge, Card, PageHeader } from '@/components/ui';
import { formatDate, formatDateTime } from '@/lib/format';
import { nestRequest } from '@/lib/server/nest';
import type { AuditEvent, Proposal } from '@/lib/types';

export default async function ProposalDetailPage({
  params,
}: {
  params: Promise<{ proposalId: string }>;
}) {
  const { proposalId } = await params;
  const result = await nestRequest<Proposal>(
    `/proposals/${encodeURIComponent(proposalId)}`,
  );
  if (result.status === 404) notFound();
  if (!result.ok || !result.body || !('data' in result.body)) {
    throw new Error('Proposal tidak dapat dimuat');
  }
  const proposal = result.body.data as Proposal;
  const auditResult = await nestRequest<AuditEvent[]>(
    `/audit-events?proposalId=${encodeURIComponent(proposalId)}&limit=50`,
  );
  const audits = auditResult.ok
    ? ((auditResult.body as { data?: AuditEvent[] } | null)?.data ?? [])
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Review proposal"
        description={`Proposal ${proposal.id}`}
        action={
          <Link href="/proposals" className="text-sm text-slate-600 underline">
            Kembali ke proposals
          </Link>
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge value={proposal.type} />
              <Badge value={proposal.status} />
              <span className="text-xs text-slate-500">
                versi {proposal.version}
              </span>
            </div>
            <p className="text-sm text-slate-700">{proposal.reason}</p>
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <span className="text-slate-500">Due date: </span>
                {formatDate(proposal.dueOn)}
              </div>
              <div>
                <span className="text-slate-500">Recipient: </span>
                {proposal.recipientEmail ?? '-'}
              </div>
              <div>
                <span className="text-slate-500">Approved: </span>
                {proposal.approvedAt
                  ? formatDateTime(proposal.approvedAt)
                  : '-'}
              </div>
              <div>
                <span className="text-slate-500">Dibuat: </span>
                {formatDateTime(proposal.createdAt)}
              </div>
            </div>
            {proposal.milestoneId ? (
              <p className="text-xs text-slate-500">
                Milestone ID:{' '}
                <span className="font-mono">{proposal.milestoneId}</span>
              </p>
            ) : null}
            {proposal.invoiceId ? (
              <p className="text-sm">
                Invoice:{' '}
                <Link
                  href={`/invoices/manage/${proposal.invoiceId}`}
                  className="underline"
                >
                  buka invoice
                </Link>
              </p>
            ) : null}
          </Card>

          <Card>
            <h2 className="mb-3 text-base font-semibold text-slate-900">
              Fakta pendukung
            </h2>
            <ul className="space-y-2 text-sm">
              {proposal.facts.map((fact) => (
                <li
                  key={`${fact.kind}-${fact.recordId}`}
                  className="rounded-lg bg-slate-50 p-3"
                >
                  <span className="font-mono text-xs text-slate-500">
                    {fact.kind} · {fact.recordId}
                  </span>
                  <p className="mt-1 text-slate-700">{fact.summary}</p>
                </li>
              ))}
            </ul>
          </Card>

          {proposal.emailSubject || proposal.emailBody ? (
            <Card>
              <h2 className="mb-3 text-base font-semibold text-slate-900">
                Preview email
              </h2>
              <p className="text-sm font-medium text-slate-800">
                {proposal.emailSubject}
              </p>
              <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-sans text-sm text-slate-700">
                {proposal.emailBody}
              </pre>
              {proposal.type === 'ISSUE_INVOICE' ? (
                <p className="mt-2 text-xs text-slate-500">
                  Penanda <code>{'{{shareUrl}}'}</code> dipertahankan apa adanya
                  dan baru diganti link invoice setelah approval.
                </p>
              ) : null}
            </Card>
          ) : null}

          <ProposalActions proposal={proposal} />

          <Card>
            <h2 className="mb-3 text-base font-semibold text-slate-900">
              Riwayat audit
            </h2>
            {audits.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada audit.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {audits.map((event) => (
                  <li
                    key={event.id}
                    className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-2 last:border-b-0"
                  >
                    <span>
                      <span className="font-medium">{event.action}</span>
                      {event.version ? ` v${event.version}` : ''}
                      {event.outcome ? ` · ${event.outcome}` : ''}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatDateTime(event.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
