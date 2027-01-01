import type { AuditEvent } from '../types';
import type { PageMeta } from './types';

export const AUDIT_DEFAULT_LIMIT = 20;
export const AUDIT_LIMIT_MAX = 100;

export interface AuditFilter {
  proposalId?: string;
}

export interface AuditQuery extends AuditFilter {
  page: string;
  limit: string;
}

export type AuditParse = { kind: 'ok'; query: AuditQuery } | { kind: 'invalid' };

export type AuditListResult =
  | { kind: 'ok'; items: AuditEvent[]; meta: PageMeta }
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

export function auditParse(search: Search): AuditParse {
  const page = positiveInteger(search.page, 1);
  const limit = positiveInteger(search.limit, AUDIT_DEFAULT_LIMIT);
  if (!page || !limit || limit > AUDIT_LIMIT_MAX) return { kind: 'invalid' };

  const rawProposal = single(search.proposalId);
  if (rawProposal === null) return { kind: 'invalid' };
  const proposalId = (rawProposal ?? '').toLowerCase();
  if (proposalId && !UUID.test(proposalId)) return { kind: 'invalid' };

  const filter: AuditFilter = proposalId ? { proposalId } : {};
  return { kind: 'ok', query: { ...filter, page: String(page), limit: String(limit) } };
}

export function auditApiPath(query: AuditQuery): string {
  const params = new URLSearchParams();
  if (query.proposalId) params.set('proposalId', query.proposalId);
  params.set('page', query.page);
  params.set('limit', query.limit);
  return `/audit-events?${params}`;
}

export function auditHref({ proposalId, limit }: AuditFilter & { limit?: string }): string {
  const params = new URLSearchParams();
  if (proposalId) params.set('proposalId', proposalId);
  if (limit && limit !== String(AUDIT_DEFAULT_LIMIT)) params.set('limit', limit);
  const query = params.toString();
  return query ? `/audit?${query}` : '/audit';
}

export function isAuditEvent(value: AuditEvent | null | undefined): value is AuditEvent {
  if (!value) return false;
  if (typeof value.id !== 'string' || value.id.length === 0) return false;
  if (value.proposalId !== null && (typeof value.proposalId !== 'string' || value.proposalId.length === 0)) {
    return false;
  }
  if (typeof value.actorKind !== 'string' || value.actorKind.length === 0) return false;
  if (typeof value.action !== 'string' || value.action.length === 0) return false;
  if (typeof value.createdAt !== 'string' || value.createdAt.length === 0) return false;
  for (const key of ['actorUserId', 'outcome'] as const) {
    const field = value[key];
    if (field !== undefined && field !== null && typeof field !== 'string') return false;
  }
  if (
    value.version !== undefined &&
    value.version !== null &&
    (typeof value.version !== 'number' || !Number.isFinite(value.version))
  ) {
    return false;
  }
  return true;
}

export function historyQuery(search: Record<string, string | string[] | undefined>) {
  const page = search.page ?? '1';
  const limit = search.limit ?? '20';
  if (
    typeof page !== 'string' ||
    typeof limit !== 'string' ||
    !/^[1-9]\d*$/.test(page) ||
    !/^[1-9]\d*$/.test(limit) ||
    !Number.isSafeInteger(Number(page)) ||
    Number(limit) > 100
  ) {
    return null;
  }
  return { page, limit };
}

export function historyPath(
  proposalId: string,
  query: { page: string; limit: string },
) {
  return `/audit-events?${new URLSearchParams({ proposalId, ...query })}`;
}

const actions: Record<string, string> = {
  PROPOSAL_CREATED: 'Proposal dibuat',
  PROPOSAL_REVISED: 'Revisi disimpan',
  PROPOSAL_APPROVED: 'Proposal disetujui',
  PROPOSAL_SKIPPED: 'Proposal dilewati',
  PROPOSAL_CANCELLED: 'Proposal dibatalkan',
  PROPOSAL_EXECUTED: 'Tindakan dijalankan',
  EMAIL_DISPATCHED: 'Hasil pengajuan email',
  PAYMENT_PROMISE_RECORDED: 'Janji pembayaran dicatat',
};

export function auditActionLabel(action: string) {
  return Object.hasOwn(actions, action) ? actions[action] : 'Tindakan lain';
}

export function auditActorLabel(
  event: Pick<AuditEvent, 'actorKind' | 'actorUserId'>,
  userId?: string,
) {
  if (userId && event.actorUserId === userId) return 'Anda';
  if (event.actorKind === 'OWNER') return 'Pemilik workspace';
  if (event.actorKind === 'AGENT') return 'Agent';
  if (event.actorKind === 'SYSTEM') return 'Sistem';
  return 'Pelaku tidak diketahui';
}
