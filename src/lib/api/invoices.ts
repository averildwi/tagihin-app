import { apiFetch } from '../client';
import type { Invoice } from '../types';
import { ProtocolError } from './errors';
import type { ErrorIssue, PageMeta } from './types';

export const INVOICE_DEFAULT_LIMIT = 20;
export const INVOICE_LIMIT_MAX = 100;
export const INVOICE_STATUSES = ['OPEN', 'PAYMENT_REVIEW', 'PAID'] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const INVOICE_RANGE_ERROR =
  'Rentang jatuh tempo tidak valid. Periksa tanggal dari dan sampai.';

export interface InvoicesFilter {
  clientId?: string;
  status?: InvoiceStatus;
  dueFrom?: string;
  dueTo?: string;
}

export interface InvoicesQuery extends InvoicesFilter {
  page: string;
  limit: string;
}

export type InvoicesParse =
  | { kind: 'ok'; query: InvoicesQuery }
  | { kind: 'invalid-range'; filter: InvoicesFilter; limit: string }
  | { kind: 'invalid' };

export type InvoicesListResult =
  | { kind: 'ok'; items: Invoice[]; meta: PageMeta }
  | { kind: 'invalid' }
  | { kind: 'error'; status: number };

export interface InvoiceFieldErrors {
  clientId?: string;
  amountIdr?: string;
  dueOn?: string;
}

type Search = Record<string, string | string[] | undefined>;

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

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

function realDate(value: string) {
  if (!DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function invoicesParse(search: Search): InvoicesParse {
  const page = positiveInteger(search.page, 1);
  const limit = positiveInteger(search.limit, INVOICE_DEFAULT_LIMIT);
  if (!page || !limit || limit > INVOICE_LIMIT_MAX) return { kind: 'invalid' };

  const rawClient = single(search.clientId);
  const rawStatus = single(search.status);
  const rawFrom = single(search.dueFrom);
  const rawTo = single(search.dueTo);
  if (rawClient === null || rawStatus === null || rawFrom === null || rawTo === null) {
    return { kind: 'invalid' };
  }

  const clientId = (rawClient ?? '').toLowerCase();
  if (clientId && !UUID.test(clientId)) return { kind: 'invalid' };

  const status = rawStatus ?? '';
  if (status && !INVOICE_STATUSES.includes(status as InvoiceStatus)) {
    return { kind: 'invalid' };
  }

  const filter: InvoicesFilter = {
    ...(clientId ? { clientId } : {}),
    ...(status ? { status: status as InvoiceStatus } : {}),
    ...(rawFrom ? { dueFrom: rawFrom } : {}),
    ...(rawTo ? { dueTo: rawTo } : {}),
  };
  const limitText = String(limit);
  const fromValid = !rawFrom || realDate(rawFrom);
  const toValid = !rawTo || realDate(rawTo);
  if (!fromValid || !toValid) return { kind: 'invalid-range', filter, limit: limitText };
  if (rawFrom && rawTo && rawFrom > rawTo) {
    return { kind: 'invalid-range', filter, limit: limitText };
  }
  return { kind: 'ok', query: { ...filter, page: String(page), limit: limitText } };
}

export function invoicesApiPath(query: InvoicesQuery): string {
  const params = new URLSearchParams();
  if (query.clientId) params.set('clientId', query.clientId);
  if (query.status) params.set('status', query.status);
  if (query.dueFrom) params.set('dueFrom', query.dueFrom);
  if (query.dueTo) params.set('dueTo', query.dueTo);
  params.set('page', query.page);
  params.set('limit', query.limit);
  return `/invoices?${params}`;
}

export function invoicesHref({
  clientId,
  status,
  dueFrom,
  dueTo,
  limit,
}: InvoicesFilter & { limit?: string }): string {
  const params = new URLSearchParams();
  if (clientId) params.set('clientId', clientId);
  if (status) params.set('status', status);
  if (dueFrom) params.set('dueFrom', dueFrom);
  if (dueTo) params.set('dueTo', dueTo);
  if (limit && limit !== String(INVOICE_DEFAULT_LIMIT)) params.set('limit', limit);
  const query = params.toString();
  return query ? `/invoices?${query}` : '/invoices';
}

export function isInvoiceSummary(value: Invoice | null | undefined): value is Invoice {
  return Boolean(
    value &&
      typeof value.id === 'string' &&
      value.id.length > 0 &&
      typeof value.reference === 'string' &&
      typeof value.clientId === 'string' &&
      typeof value.amountIdr === 'string' &&
      /^\d+$/.test(value.amountIdr) &&
      typeof value.dueOn === 'string' &&
      INVOICE_STATUSES.includes(value.status as InvoiceStatus) &&
      typeof value.createdAt === 'string',
  );
}

function requiredMessage(message: string) {
  return /wajib diisi|empty|defined|required/i.test(message);
}

export function invoiceFieldErrors(issues: ErrorIssue[]): InvoiceFieldErrors {
  const errors: InvoiceFieldErrors = {};
  for (const issue of issues) {
    if (issue.field === 'clientId' && !errors.clientId) {
      errors.clientId = requiredMessage(issue.message)
        ? 'Client wajib dipilih.'
        : 'Client tidak ditemukan.';
    }
    if (issue.field === 'amountIdr' && !errors.amountIdr) {
      errors.amountIdr = 'Nominal harus berupa angka rupiah bulat lebih dari 0.';
    }
    if (issue.field === 'dueOn' && !errors.dueOn) {
      errors.dueOn = requiredMessage(issue.message)
        ? 'Jatuh tempo wajib diisi.'
        : 'Tanggal jatuh tempo tidak valid.';
    }
  }
  return errors;
}

export function hasInvoiceFieldErrors(errors: InvoiceFieldErrors): boolean {
  return Boolean(errors.clientId || errors.amountIdr || errors.dueOn);
}

export function firstInvalidInvoiceField(errors: InvoiceFieldErrors): string | null {
  if (errors.clientId) return 'invoice-client';
  if (errors.amountIdr) return 'invoice-amount';
  if (errors.dueOn) return 'invoice-due';
  return null;
}

export async function createInvoice(input: {
  clientId: string;
  amountIdr: string;
  dueOn: string;
}) {
  const invoice = await apiFetch<Invoice>('/invoices', { method: 'POST', body: input });
  if (
    !invoice ||
    typeof invoice.id !== 'string' ||
    !invoice.id ||
    typeof invoice.shareUrl !== 'string' ||
    !invoice.shareUrl
  ) {
    throw new ProtocolError(200, 'POST');
  }
  return invoice;
}
