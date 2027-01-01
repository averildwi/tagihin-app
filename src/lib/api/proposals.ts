import { apiFetch } from '../client';
import type { Proposal, ProposalApprovalResult } from '../types';
import { ApiError, ProtocolError } from './errors';
import type { PageMeta } from './types';

export const PROPOSAL_DEFAULT_LIMIT = 20;
export const PROPOSAL_LIMIT_MAX = 100;
export const PROPOSAL_STATUSES = [
  'ADVISORY',
  'PENDING',
  'APPROVED',
  'SKIPPED',
  'CANCELLED',
  'EXECUTED',
  'FAILED',
  'UNCONFIRMED',
] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];
export const PROPOSAL_TYPES = [
  'ISSUE_INVOICE',
  'SEND_REMINDER',
  'SETTLE_PAYMENT',
  'WAIT',
  'NEEDS_CONTEXT',
] as const;
export type ProposalType = (typeof PROPOSAL_TYPES)[number];

export interface ProposalsFilter {
  status?: ProposalStatus;
  type?: ProposalType;
  invoiceId?: string;
  milestoneId?: string;
}

export interface ProposalsQuery extends ProposalsFilter {
  page: string;
  limit: string;
}

export type ProposalsParse = { kind: 'ok'; query: ProposalsQuery } | { kind: 'invalid' };

export type ProposalsListResult =
  | { kind: 'ok'; items: Proposal[]; meta: PageMeta }
  | { kind: 'invalid' }
  | { kind: 'error'; status: number };

type Search = Record<string, string | string[] | undefined>;

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

function positiveInteger(value: Search[string], fallback: number) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}

function single(value: Search[string]): string | undefined | null {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') return null;
  return value.trim();
}

export function proposalsParse(search: Search): ProposalsParse {
  const page = positiveInteger(search.page, 1);
  const limit = positiveInteger(search.limit, PROPOSAL_DEFAULT_LIMIT);
  if (!page || !limit || limit > PROPOSAL_LIMIT_MAX) return { kind: 'invalid' };

  const rawStatus = single(search.status);
  const rawType = single(search.type);
  const rawInvoice = single(search.invoiceId);
  const rawMilestone = single(search.milestoneId);
  if (rawStatus === null || rawType === null || rawInvoice === null || rawMilestone === null) {
    return { kind: 'invalid' };
  }

  const status = rawStatus ?? '';
  if (status && !PROPOSAL_STATUSES.includes(status as ProposalStatus)) return { kind: 'invalid' };
  const type = rawType ?? '';
  if (type && !PROPOSAL_TYPES.includes(type as ProposalType)) return { kind: 'invalid' };
  const invoiceId = (rawInvoice ?? '').toLowerCase();
  if (invoiceId && !UUID.test(invoiceId)) return { kind: 'invalid' };
  const milestoneId = (rawMilestone ?? '').toLowerCase();
  if (milestoneId && !UUID.test(milestoneId)) return { kind: 'invalid' };

  const filter: ProposalsFilter = {
    ...(status ? { status: status as ProposalStatus } : {}),
    ...(type ? { type: type as ProposalType } : {}),
    ...(invoiceId ? { invoiceId } : {}),
    ...(milestoneId ? { milestoneId } : {}),
  };
  return { kind: 'ok', query: { ...filter, page: String(page), limit: String(limit) } };
}

export function proposalsApiPath(query: ProposalsQuery): string {
  const params = new URLSearchParams();
  if (query.status) params.set('status', query.status);
  if (query.type) params.set('type', query.type);
  if (query.invoiceId) params.set('invoiceId', query.invoiceId);
  if (query.milestoneId) params.set('milestoneId', query.milestoneId);
  params.set('page', query.page);
  params.set('limit', query.limit);
  return `/proposals?${params}`;
}

export function proposalsHref({
  status,
  type,
  invoiceId,
  milestoneId,
  limit,
}: ProposalsFilter & { limit?: string }): string {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (type) params.set('type', type);
  if (invoiceId) params.set('invoiceId', invoiceId);
  if (milestoneId) params.set('milestoneId', milestoneId);
  if (limit && limit !== String(PROPOSAL_DEFAULT_LIMIT)) params.set('limit', limit);
  const query = params.toString();
  return query ? `/proposals?${query}` : '/proposals';
}

export function isProposalSummary(value: Proposal | null | undefined): value is Proposal {
  if (!value) return false;
  if (typeof value.id !== 'string' || value.id.length === 0) return false;
  if (!PROPOSAL_TYPES.includes(value.type as ProposalType)) return false;
  if (!PROPOSAL_STATUSES.includes(value.status as ProposalStatus)) return false;
  if (!Number.isSafeInteger(value.version) || value.version < 1) return false;
  if (typeof value.reason !== 'string' || typeof value.createdAt !== 'string') return false;
  for (const key of ['milestoneId', 'invoiceId', 'dueOn'] as const) {
    const field = value[key];
    if (field !== undefined && field !== null && typeof field !== 'string') return false;
  }
  return true;
}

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
