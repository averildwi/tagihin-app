import type { ProposalFact } from '@/lib/types';

const factLabels: Record<ProposalFact['kind'], string> = {
  MILESTONE: 'Termin',
  INVOICE: 'Invoice',
  PAYMENT: 'Pembayaran',
  PAYMENT_PROMISE: 'Janji pembayaran',
  PROJECT_COST: 'Biaya proyek',
};

export function ProposalFactList({ facts }: { facts: ProposalFact[] }) {
  if (!facts.length) {
    return <p className="text-small text-ink-muted">Belum ada bukti tercatat.</p>;
  }
  return (
    <ul role="list" className="flex flex-col gap-2">
      {facts.map((fact, index) => (
        <li
          key={`${fact.kind}-${fact.recordId}-${index}`}
          className="relative min-w-0 pl-[18px] text-[0.875rem] leading-[1.5] text-ink-secondary wrap-anywhere"
        >
          <span
            aria-hidden="true"
            className="absolute top-2 left-0.5 size-1.5 rounded-pill bg-primary"
          />
          <span className="font-medium text-ink-muted">
            {factLabels[fact.kind] ?? 'Bukti lain'}{' '}
          </span>
          {fact.summary}
        </li>
      ))}
    </ul>
  );
}

type Email = {
  recipientEmail: string | null;
  emailSubject: string | null;
  emailBody: string | null;
};

export function SavedEmailPreview({
  email,
  issuance,
  showRecipient = true,
}: {
  email: Email;
  issuance: boolean;
  showRecipient?: boolean;
}) {
  return (
    <div className="min-w-0 space-y-3 wrap-anywhere text-[0.875rem] leading-[1.5]">
      {showRecipient ? (
        <div className="space-y-1">
          <p className="text-caption leading-4 text-ink-muted">Penerima email (hanya baca)</p>
          <p className="rounded-control bg-surface-muted px-3.5 py-2.5 text-ink-secondary">
            {email.recipientEmail || 'Belum tersedia'}
          </p>
        </div>
      ) : null}
      <div className="space-y-1">
        <p className="text-caption leading-4 text-ink-muted">Subjek email</p>
        <p className="font-medium text-ink">{email.emailSubject || 'Belum tersedia'}</p>
      </div>
      <div className="space-y-1 border-t border-divider pt-3">
        <p className="text-caption leading-4 text-ink-muted">Isi email</p>
        <p className="whitespace-pre-wrap text-ink-secondary">
          {email.emailBody || 'Belum tersedia'}
        </p>
      </div>
      {issuance ? (
        <p className="rounded-control bg-surface-muted px-3.5 py-2.5 text-[0.78125rem] leading-[1.45] text-ink-muted">
          Penanda <code className="font-mono text-ink">{'{{shareUrl}}'}</code> diganti dengan tautan
          invoice saat email diajukan ke penyedia setelah persetujuan.
        </p>
      ) : null}
    </div>
  );
}
