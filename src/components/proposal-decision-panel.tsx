'use client';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { CardApp } from '@/components/tagihin/card-app';
import { StatusBadge } from '@/components/tagihin/status-badge';
import { statusLabel } from '@/lib/format';
import type { Proposal } from '@/lib/types';
import { SkipButton } from './skip-button';

export type ProposalDecision = readonly [string, string];

export function ProposalDecisionPanel({
  proposal,
  decision,
  pending,
  canApprove,
  approvalHelp,
  locked,
  onApprove,
  onSkip,
}: {
  proposal: Proposal;
  decision: ProposalDecision | null;
  pending: boolean;
  canApprove: boolean;
  approvalHelp: string;
  locked: boolean;
  onApprove: () => Promise<void>;
  onSkip: () => Promise<void>;
}) {
  const email = proposal.type === 'ISSUE_INVOICE' || proposal.type === 'SEND_REMINDER';
  const blocked = !decision || approvalHelp !== decision[1];
  const skipDescription =
    proposal.type === 'SETTLE_PAYMENT'
      ? 'Bukti pembayaran tetap terdeteksi. Pembayaran belum dicatat.'
      : 'Tindakan pada versi ini tidak akan dijalankan.';

  const lead = pending
    ? blocked && decision
      ? approvalHelp
      : decision?.[1] ?? approvalHelp
    : statusLabel(proposal.status, proposal.type);

  const help = pending
    ? blocked && decision
      ? decision[1]
      : email && proposal.recipientEmail
        ? `Penerima: ${proposal.recipientEmail}`
        : null
    : proposal.status === 'SKIPPED'
      ? skipDescription
      : proposal.status === 'EXECUTED' && email
        ? 'Email tidak dikirim ulang dari halaman ini.'
        : proposal.status === 'FAILED'
          ? 'Invoice tetap bisa dibagikan; email tidak dikirim ulang dari halaman ini.'
          : proposal.status === 'UNCONFIRMED'
            ? 'Periksa invoice dan riwayat; email tidak dikirim ulang dari halaman ini.'
            : null;

  return (
    <CardApp
      id="proposal-decision"
      title="Keputusan"
      className="min-w-0 min-[1100px]:sticky min-[1100px]:top-5"
    >
      <p
        id="proposal-approval-help"
        role="status"
        className="text-[0.9375rem] leading-[1.45] font-semibold text-ink wrap-anywhere"
      >
        {lead}
      </p>
      {help ? (
        <p className="mt-2 text-[0.84375rem] leading-[1.5] text-ink-muted wrap-anywhere">{help}</p>
      ) : null}

      {pending && decision ? (
        <div className="mt-4 flex flex-col gap-2">
          <ConfirmDialog
            title={`Setujui versi ${proposal.version}?`}
            description={
              <>
                {decision[1]}
                {email && proposal.recipientEmail ? (
                  <span className="mt-1 block">Penerima: {proposal.recipientEmail}</span>
                ) : null}
              </>
            }
            triggerLabel={decision[0]}
            confirmLabel={decision[0]}
            disabled={!canApprove}
            triggerClassName="w-full"
            triggerDescribedBy="proposal-approval-help"
            onConfirm={onApprove}
          />
          <SkipButton
            version={proposal.version}
            description={skipDescription}
            disabled={locked}
            onConfirm={onSkip}
          />
        </div>
      ) : null}

      {!pending && !decision ? <StatusBadge value={proposal.status} proposalType={proposal.type} /> : null}
    </CardApp>
  );
}
