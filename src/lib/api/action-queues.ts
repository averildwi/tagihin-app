import { nestRequest } from '../server/nest';
import type { ActionQueueItem } from '../types';

export const queueKinds: ActionQueueItem['kind'][] = [
  'RECONCILE_PAYMENT', 'REVIEW_PAYMENT', 'REVIEW_PROPOSAL', 'BILL_MILESTONE',
];

type Search = Record<string, string | string[] | undefined>;

function positiveInteger(value: Search[string], fallback: number) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}

export function queueQuery(search: Search) {
  const page = positiveInteger(search.page, 1);
  const limit = positiveInteger(search.limit, 20);
  const kind = queueKinds.find((value) => value === search.kind);
  if (!page || !limit || limit > 100 || (search.kind && !kind)) return null;
  return { page: String(page), limit: String(limit), ...(kind ? { kind } : {}) };
}

export function readQueue(query: Record<string, string>) {
  return nestRequest<ActionQueueItem[]>(`/action-queues/current/items?${new URLSearchParams(query)}`);
}

export function queueTarget(item: ActionQueueItem) {
  const { kind, proposalId, invoiceId, projectId } = item;
  if ((kind === 'REVIEW_PROPOSAL' || kind === 'REVIEW_PAYMENT') && proposalId) {
    return { href: `/proposals/${encodeURIComponent(proposalId)}`, label: 'Buka proposal' };
  }
  if ((kind === 'REVIEW_PAYMENT' || kind === 'RECONCILE_PAYMENT') && invoiceId) {
    return { href: `/invoices/manage/${encodeURIComponent(invoiceId)}`, label: 'Buka invoice' };
  }
  if (kind === 'BILL_MILESTONE' && projectId) {
    return { href: `/projects/${encodeURIComponent(projectId)}`, label: 'Buka proyek' };
  }
  return null;
}
