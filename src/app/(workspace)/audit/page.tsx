import Link from 'next/link';
import { PageHeader } from '@/components/ui';
import { formatDateTime } from '@/lib/format';
import { nestData } from '@/lib/server/nest';
import type { AuditEvent } from '@/lib/types';

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ proposalId?: string }>;
}) {
  const params = await searchParams;
  const proposalId = params.proposalId ?? '';
  const query = proposalId
    ? `?proposalId=${encodeURIComponent(proposalId)}&limit=100`
    : '?limit=100';
  const events = await nestData<AuditEvent[]>(`/audit-events${query}`);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit"
        description="Jejak proposal, approval, pembatalan, dan hasil pengiriman."
      />
      {proposalId ? (
        <Link href="/audit" className="text-sm text-slate-600 underline">
          Hapus filter proposal
        </Link>
      ) : null}
      {events.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          Belum ada audit event.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3">Aksi</th>
                <th className="px-4 py-3">Aktor</th>
                <th className="px-4 py-3">Proposal</th>
                <th className="px-4 py-3">Versi</th>
                <th className="px-4 py-3">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((event) => (
                <tr key={event.id}>
                  <td className="px-4 py-3 text-slate-500">
                    {formatDateTime(event.createdAt)}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {event.action}
                    {event.revision ? (
                      <p className="mt-1 text-xs font-normal text-slate-500">
                        Revision v{event.revision.version} · due date{' '}
                        {event.revision.dueOn ?? '-'}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {event.actorKind}
                  </td>
                  <td className="px-4 py-3">
                    {event.proposalId ? (
                      <Link
                        href={`/proposals/${event.proposalId}`}
                        className="font-mono text-xs underline"
                      >
                        {event.proposalId}
                      </Link>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {event.version ? `v${event.version}` : '-'}
                  </td>
                  <td className="px-4 py-3">{event.outcome ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
