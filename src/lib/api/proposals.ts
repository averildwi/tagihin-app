import { apiFetch } from '../client';
import type { Proposal, ProposalApprovalResult } from '../types';
import { ApiError, ProtocolError } from './errors';

export interface RevisionInput {
  version: number;
  dueOn?: string;
  emailSubject?: string;
  emailBody?: string;
}

export const proposalPath = (id: string) => `/proposals/${encodeURIComponent(id)}`;
export const proposalChanged = 'Proposal berubah. Tinjau versi terbaru.';

export function isProposal(value: Proposal | null | undefined): value is Proposal {
  return Boolean(
    value &&
      typeof value.id === 'string' &&
      Number.isSafeInteger(value.version) &&
      typeof value.reason === 'string' &&
      Array.isArray(value.facts) &&
      typeof value.dueOnEditable === 'boolean' &&
      typeof value.canApprove === 'boolean',
  );
}

export async function updateProposal(
  id: string,
  action: 'revise' | 'skip',
  body: RevisionInput,
) {
  const proposal = await apiFetch<Proposal>(`${proposalPath(id)}/${action}`, {
    method: 'POST',
    body,
  });
  if (
    !isProposal(proposal) ||
    proposal.id !== id ||
    (action === 'revise'
      ? proposal.version <= body.version
      : proposal.status !== 'SKIPPED')
  ) {
    throw new ProtocolError(200, 'POST');
  }
  return proposal;
}

export async function approveProposal(id: string, version: number) {
  const result = await apiFetch<ProposalApprovalResult>(
    `${proposalPath(id)}/approve`,
    { method: 'POST', body: { version } },
  );
  if (
    !isProposal(result?.proposal) ||
    result.proposal.id !== id ||
    result.proposal.version !== version ||
    !['APPROVED', 'CANCELLED', 'EXECUTED', 'FAILED', 'UNCONFIRMED'].includes(
      result.outcome,
    )
  ) {
    throw new ProtocolError(200, 'POST');
  }
  return result;
}

export function needsProposalReload(error: unknown) {
  return (
    !(error instanceof ApiError) ||
    error.status >= 500 ||
    [403, 404, 409].includes(error.status) ||
    (error.status === 400 &&
      typeof error.message === 'string' &&
      [
        proposalChanged,
        'Tindakan ini tidak tersedia untuk proposal saat ini.',
      ].includes(error.message))
  );
}
