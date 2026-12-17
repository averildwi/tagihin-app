import Link from 'next/link';
import { AgentCheckButton } from '@/components/AgentCheckButton';
import { Badge, EmptyState, PageHeader } from '@/components/ui';
import { formatDateTime } from '@/lib/format';
import { nestData } from '@/lib/server/nest';
import type { Proposal } from '@/lib/types';

const STATUS_FILTERS = [
  { value: '', label: 'Semua' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ADVISORY', label: 'Advisory' },
  { value: 'EXECUTED', label: 'Executed' },
  { value: 'SKIPPED', label: 'Skipped' },
];

export default async function ProposalsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status = params.status ?? '';
  const query = status
    ? `?status=${encodeURIComponent(status)}&limit=100`
    : '?limit=100';
  const proposals = await nestData<Proposal[]>(`/proposals${query}`);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Proposals"
        description="Review rekomendasi agent sebelum ada invoice atau email yang dikirim."
        action={<AgentCheckButton />}
      />
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((filter) => (
          <Link
            key={filter.value}
            href={
              filter.value ? `/proposals?status=${filter.value}` : '/proposals'
            }
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              status === filter.value
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      {proposals.length === 0 ? (
        <EmptyState>Belum ada proposal untuk filter ini.</EmptyState>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Tipe</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Alasan</th>
                <th className="px-4 py-3">Versi</th>
                <th className="px-4 py-3">Dibuat</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {proposals.map((proposal) => (
                <tr key={proposal.id}>
                  <td className="px-4 py-3">
                    <Badge value={proposal.type} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge value={proposal.status} />
                  </td>
                  <td className="max-w-sm px-4 py-3 text-slate-700">
                    <p className="line-clamp-2">{proposal.reason}</p>
                  </td>
                  <td className="px-4 py-3">v{proposal.version}</td>
                  <td className="px-4 py-3 text-slate-500">
                    {formatDateTime(proposal.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/proposals/${proposal.id}`}
                      className="text-slate-700 underline"
                    >
                      Detail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
