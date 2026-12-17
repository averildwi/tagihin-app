import Link from 'next/link';
import { AgentCheckButton } from '@/components/AgentCheckButton';
import { Badge, Card, EmptyState, PageHeader } from '@/components/ui';
import { formatDate, formatIdr } from '@/lib/format';
import { nestPage } from '@/lib/server/nest';
import type {
  ActionQueueItem,
  IncomeSummary,
  Proposal,
} from '@/lib/types';

export default async function DashboardPage() {
  const [summaryResult, queueResult, proposalsResult] = await Promise.all([
    nestPage<IncomeSummary>('/income-summaries/current'),
    nestPage<ActionQueueItem[]>('/action-queues/current/items?limit=50'),
    nestPage<Proposal[]>('/proposals?status=PENDING&limit=5'),
  ]);
  const summary = summaryResult.data;
  const queue = queueResult.data;
  const pending = proposalsResult.data;

  const cards = [
    { label: 'Tercatat', value: summary.recordedIdr, tone: 'text-emerald-700' },
    {
      label: 'Terdeteksi / ditinjau',
      value: summary.detectedIdr,
      tone: 'text-blue-700',
    },
    {
      label: 'Outstanding',
      value: summary.outstandingIdr,
      tone: 'text-amber-700',
    },
    {
      label: 'Siap ditagih',
      value: summary.readyUnbilledIdr,
      tone: 'text-indigo-700',
    },
    { label: 'Belum siap', value: summary.notReadyIdr, tone: 'text-slate-600' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Ringkasan uang dan pekerjaan billing yang perlu perhatian."
        action={<AgentCheckButton />}
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <Card key={card.label} className="p-4">
            <p className="text-xs font-medium text-slate-500">{card.label}</p>
            <p className={`mt-2 text-xl font-semibold ${card.tone}`}>
              {formatIdr(card.value)}
            </p>
          </Card>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Action queue
            </h2>
            <Link href="/proposals" className="text-sm text-slate-600 underline">
              Lihat proposals
            </Link>
          </div>
          {queue.length === 0 ? (
            <EmptyState>Belum ada aksi yang perlu ditinjau.</EmptyState>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Jenis</th>
                    <th className="px-4 py-3">Judul</th>
                    <th className="px-4 py-3">Nominal</th>
                    <th className="px-4 py-3">Jatuh tempo</th>
                    <th className="px-4 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {queue.map((item, index) => (
                    <tr key={`${item.kind}-${item.proposalId ?? item.invoiceId ?? item.eventId ?? item.milestoneId ?? index}`}>
                      <td className="px-4 py-3">
                        <Badge value={item.kind} />
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {item.title}
                        {item.reconciliationStatus ? (
                          <span className="ml-2 text-xs text-rose-600">
                            {item.reconciliationStatus}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        {formatIdr(item.amountIdr)}
                      </td>
                      <td className="px-4 py-3">
                        {formatDate(item.dueOn)}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {item.proposalId ? (
                          <Link
                            href={`/proposals/${item.proposalId}`}
                            className="text-slate-700 underline"
                          >
                            Review proposal
                          </Link>
                        ) : item.invoiceId ? (
                          <Link
                            href={`/invoices/manage/${item.invoiceId}`}
                            className="text-slate-700 underline"
                          >
                            Buka invoice
                          </Link>
                        ) : item.milestoneId && item.projectId ? (
                          <Link
                            href={`/projects/${item.projectId}`}
                            className="text-slate-700 underline"
                          >
                            Buka project
                          </Link>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Proposal menunggu
            </h2>
          </div>
          {pending.length === 0 ? (
            <EmptyState>Tidak ada proposal pending.</EmptyState>
          ) : (
            <div className="space-y-3">
              {pending.map((proposal) => (
                <Link
                  key={proposal.id}
                  href={`/proposals/${proposal.id}`}
                  className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-slate-400"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge value={proposal.type} />
                    <span className="text-xs text-slate-500">
                      v{proposal.version}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-700">
                    {proposal.reason}
                  </p>
                  {proposal.dueOn ? (
                    <p className="mt-1 text-xs text-slate-500">
                      Due date: {formatDate(proposal.dueOn)}
                    </p>
                  ) : null}
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
