import type { Payment } from '../types';
import type { PageMeta } from './types';

export const PAYMENT_DEFAULT_LIMIT = 20;
export const PAYMENT_LIMIT_MAX = 100;
export const PAYMENT_STATUSES = ['DETECTED', 'RECORDED'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export const PAYMENT_SOURCES = ['XENDIT_TEST', 'MANUAL_TRANSFER'] as const;
export type PaymentSource = (typeof PAYMENT_SOURCES)[number];

const PAYMENT_SOURCE_LABELS: Record<PaymentSource, string> = {
  XENDIT_TEST: 'QRIS uji coba',
  MANUAL_TRANSFER: 'Transfer manual',
};

export function paymentSourceLabel(source: PaymentSource): string {
  return PAYMENT_SOURCE_LABELS[source];
}

export interface PaymentsFilter {
  status?: PaymentStatus;
  source?: PaymentSource;
  invoiceId?: string;
}

export interface PaymentsQuery extends PaymentsFilter {
  page: string;
  limit: string;
}

export type PaymentsParse = { kind: 'ok'; query: PaymentsQuery } | { kind: 'invalid' };

export type PaymentsListResult =
  | { kind: 'ok'; items: Payment[]; meta: PageMeta }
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

export function paymentsParse(search: Search): PaymentsParse {
  const page = positiveInteger(search.page, 1);
  const limit = positiveInteger(search.limit, PAYMENT_DEFAULT_LIMIT);
  if (!page || !limit || limit > PAYMENT_LIMIT_MAX) return { kind: 'invalid' };

  const rawStatus = single(search.status);
  const rawSource = single(search.source);
  const rawInvoice = single(search.invoiceId);
  if (rawStatus === null || rawSource === null || rawInvoice === null) return { kind: 'invalid' };

  const status = rawStatus ?? '';
  if (status && !PAYMENT_STATUSES.includes(status as PaymentStatus)) return { kind: 'invalid' };
  const source = rawSource ?? '';
  if (source && !PAYMENT_SOURCES.includes(source as PaymentSource)) return { kind: 'invalid' };
  const invoiceId = (rawInvoice ?? '').toLowerCase();
  if (invoiceId && !UUID.test(invoiceId)) return { kind: 'invalid' };

  const filter: PaymentsFilter = {
    ...(status ? { status: status as PaymentStatus } : {}),
    ...(source ? { source: source as PaymentSource } : {}),
    ...(invoiceId ? { invoiceId } : {}),
  };
  return { kind: 'ok', query: { ...filter, page: String(page), limit: String(limit) } };
}

export function paymentsApiPath(query: PaymentsQuery): string {
  const params = new URLSearchParams();
  if (query.invoiceId) params.set('invoiceId', query.invoiceId);
  if (query.status) params.set('status', query.status);
  if (query.source) params.set('source', query.source);
  params.set('page', query.page);
  params.set('limit', query.limit);
  return `/payments?${params}`;
}

export function paymentsHref({
  status,
  source,
  invoiceId,
  limit,
}: PaymentsFilter & { limit?: string }): string {
  const params = new URLSearchParams();
  if (invoiceId) params.set('invoiceId', invoiceId);
  if (status) params.set('status', status);
  if (source) params.set('source', source);
  if (limit && limit !== String(PAYMENT_DEFAULT_LIMIT)) params.set('limit', limit);
  const query = params.toString();
  return query ? `/payments?${query}` : '/payments';
}

export function isPaymentSummary(value: Payment | null | undefined): value is Payment {
  if (!value) return false;
  if (typeof value.id !== 'string' || value.id.length === 0) return false;
  if (typeof value.invoiceId !== 'string' || value.invoiceId.length === 0) return false;
  if (!PAYMENT_SOURCES.includes(value.source as PaymentSource)) return false;
  if (!PAYMENT_STATUSES.includes(value.status as PaymentStatus)) return false;
  if (typeof value.amountIdr !== 'string' || !/^\d+$/.test(value.amountIdr)) return false;
  if (typeof value.paidAt !== 'string') return false;
  for (const key of ['recordedAt', 'recordedById', 'bankReference'] as const) {
    const field = value[key];
    if (field !== undefined && field !== null && typeof field !== 'string') return false;
  }
  return true;
}
