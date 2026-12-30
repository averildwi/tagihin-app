import type { ReactNode } from 'react';
import type { ProposalFact } from '@/lib/types';

export const proposalPanel = 'min-w-0 rounded-panel border border-divider bg-surface p-gutter';
export const proposalGrid = 'grid items-start gap-section @min-[52rem]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @min-[52rem]:gap-x-block';

const factLabels: Record<ProposalFact['kind'], string> = {
  MILESTONE: 'Termin',
  INVOICE: 'Invoice',
  PAYMENT: 'Pembayaran',
  PAYMENT_PROMISE: 'Janji pembayaran',
  PROJECT_COST: 'Biaya proyek',
};

export function ProposalFacts({ facts }: { facts: ProposalFact[] }) {
  if (!facts.length) return <p className="text-small text-ink-muted">Belum ada bukti tercatat.</p>;
  return (
    <ul role="list" className="divide-y divide-divider">
      {facts.map((fact, index) => (
        <li key={`${fact.kind}-${fact.recordId}-${index}`} className="space-y-unit py-compact last:pb-0">
          <p className="text-caption text-ink-muted">{factLabels[fact.kind] ?? 'Bukti lain'}</p>
          <p className="text-small font-control tabular-nums">{fact.summary}</p>
        </li>
      ))}
    </ul>
  );
}

type Email = { recipientEmail: string | null; emailSubject: string | null; emailBody: string | null };

export function SavedEmail({ email, issuance, editor }: { email: Email; issuance: boolean; editor?: ReactNode }) {
  return (
    <div className="space-y-row wrap-anywhere text-small">
      <dl className="space-y-row">
        <div className="space-y-unit">
          <dt className="text-caption text-ink-muted">Penerima email (hanya baca)</dt>
          <dd className="rounded-control bg-surface-muted px-row py-compact font-control">{email.recipientEmail || 'Belum tersedia'}</dd>
        </div>
        {!editor && <div className="space-y-unit">
          <dt className="text-caption text-ink-muted">Subjek email</dt>
          <dd className="font-control">{email.emailSubject || 'Belum tersedia'}</dd>
        </div>}
        {!editor && <div className="space-y-unit border-t border-divider pt-row">
          <dt className="text-caption text-ink-muted">Isi email</dt>
          <dd className="whitespace-pre-wrap">{email.emailBody || 'Belum tersedia'}</dd>
        </div>}
      </dl>
      {editor}
      {issuance && (
        <p className="rounded-control bg-surface-muted px-row py-compact text-caption text-ink-muted">
          Penanda <code className="text-ink">{'{{shareUrl}}'}</code> diganti dengan tautan invoice saat email diajukan ke penyedia setelah persetujuan.
        </p>
      )}
    </div>
  );
}
