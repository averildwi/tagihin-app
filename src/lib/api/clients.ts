import { apiFetch } from '../client';
import type { Client } from '../types';
import { ProtocolError } from './errors';
import type { ErrorIssue, PageMeta } from './types';

export const CLIENT_SEARCH_MAX = 100;
export const CLIENT_DEFAULT_LIMIT = 20;
export const CLIENT_LIMIT_MAX = 100;

export interface ClientsQuery {
  search?: string;
  page: string;
  limit: string;
}

export type ClientsListResult =
  | { kind: 'ok'; items: Client[]; meta: PageMeta }
  | { kind: 'invalid' }
  | { kind: 'error'; status: number };

type Search = Record<string, string | string[] | undefined>;

function positiveInteger(value: Search[string], fallback: number) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}

export function clientsQuery(search: Search): ClientsQuery | null {
  const page = positiveInteger(search.page, 1);
  const limit = positiveInteger(search.limit, CLIENT_DEFAULT_LIMIT);
  const raw = search.search;
  if (!page || !limit || limit > CLIENT_LIMIT_MAX) return null;
  if (raw !== undefined && typeof raw !== 'string') return null;
  const term = (raw ?? '').trim();
  if (term.length > CLIENT_SEARCH_MAX) return null;
  return { page: String(page), limit: String(limit), ...(term ? { search: term } : {}) };
}

export function clientsApiPath(query: ClientsQuery): string {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  params.set('page', query.page);
  params.set('limit', query.limit);
  return `/clients?${params}`;
}

export function clientsHref({ search, limit }: { search?: string; limit?: string }): string {
  const params = new URLSearchParams();
  const term = search?.trim();
  if (term) params.set('search', term);
  if (limit && limit !== String(CLIENT_DEFAULT_LIMIT)) params.set('limit', limit);
  const query = params.toString();
  return query ? `/clients?${query}` : '/clients';
}

export function isClient(value: Client | null | undefined): value is Client {
  return Boolean(
    value &&
      typeof value.id === 'string' &&
      value.id.length > 0 &&
      typeof value.displayName === 'string' &&
      typeof value.email === 'string' &&
      typeof value.createdAt === 'string',
  );
}

export async function createClient(input: { displayName: string; email: string }) {
  const client = await apiFetch<Client>('/clients', { method: 'POST', body: input });
  if (!isClient(client)) throw new ProtocolError(200, 'POST');
  return client;
}

export interface ClientFieldErrors {
  displayName?: string;
  email?: string;
}

export function clientFieldErrors(issues: ErrorIssue[]): ClientFieldErrors {
  const errors: ClientFieldErrors = {};
  for (const issue of issues) {
    if (issue.field === 'displayName' && !errors.displayName) {
      errors.displayName = /wajib diisi|empty|required|defined/i.test(issue.message)
        ? 'Nama wajib diisi.'
        : 'Nama maksimal 120 karakter.';
    }
    if (issue.field === 'email' && !errors.email) {
      errors.email = /panjang|karakter|characters|longer|shorter|length/i.test(issue.message)
        ? 'Email maksimal 254 karakter.'
        : 'Email tidak valid.';
    }
  }
  return errors;
}
