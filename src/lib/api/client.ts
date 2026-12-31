import { ApiError, NetworkError, ProtocolError, validationIssues } from './errors';
import type { PageMeta, Success } from './types';

const LIST_PATHS = new Set([
  '/clients', '/projects', '/invoices', '/payments', '/proposals',
  '/audit-events', '/action-queues/current/items',
]);

export function isPageRequest(method: string, path: string): boolean {
  return method === 'GET' && LIST_PATHS.has(path.split('?')[0]);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isInteger(value: unknown, min: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min;
}

function isPageMeta(value: unknown): value is PageMeta {
  return isRecord(value) && isInteger(value.total, 0) && isInteger(value.page, 1) &&
    isInteger(value.limit, 1) && isInteger(value.totalPages, 0);
}

function isErrorMessage(value: unknown): value is string | string[] {
  return typeof value === 'string' ||
    (Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === 'string'));
}

type RequestOptions = { method?: string; source?: 'nest' | 'bff'; paginated?: boolean };

export async function requestEnvelope<T>(
  send: () => Promise<Response>,
  { method = 'GET', source = 'nest', paginated = false }: RequestOptions = {},
): Promise<Success<T>> {
  let response: Response;
  let text: string;
  try {
    response = await send();
    text = await response.text();
  } catch {
    throw new NetworkError(method);
  }

  const { status } = response;
  const protocol = () => new ProtocolError(status, method);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw protocol();
  }
  if (!isRecord(body) || body.statusCode !== status || !Object.hasOwn(body, 'data')) throw protocol();

  if (!response.ok && source === 'bff' && body.source === 'bff' && body.data === null) {
    if (body.kind === 'network') throw new NetworkError(method);
    if (body.kind === 'protocol') throw protocol();
    if (body.kind !== 'http' || typeof body.message !== 'string' || !Array.isArray(body.issues) ||
      !body.issues.every((issue) => isRecord(issue) && typeof issue.message === 'string' &&
        (issue.field === undefined || typeof issue.field === 'string')) ||
      (body.code !== undefined && typeof body.code !== 'string')) throw protocol();
    throw new ApiError(status, body.message, body.issues, body.code, 'bff');
  }

  if (typeof body.timestamp !== 'string' || !Number.isFinite(Date.parse(body.timestamp))) throw protocol();

  if (!response.ok) {
    if (status < 400 || !isErrorMessage(body.message) || body.data !== null ||
      typeof body.error !== 'string' || 'meta' in body) throw protocol();
    throw new ApiError(status, body.message, validationIssues(status, body.message), body.error);
  }

  if (typeof body.message !== 'string' || 'error' in body) throw protocol();
  if ((paginated || 'meta' in body) && (!Array.isArray(body.data) || !isPageMeta(body.meta))) throw protocol();
  return {
    statusCode: status,
    message: body.message,
    data: body.data as T,
    timestamp: body.timestamp,
    ...(isPageMeta(body.meta) ? { meta: body.meta } : {}),
  };
}

export async function request<T>(send: () => Promise<Response>, options?: RequestOptions): Promise<T> {
  return (await requestEnvelope<T>(send, options)).data;
}

/** Returns the full Success<T> envelope; reserved for RawResponse endpoints (none in P0). */
export async function requestRaw<T>(send: () => Promise<Response>, options?: RequestOptions): Promise<Success<T>> {
  return requestEnvelope<T>(send, options);
}

export async function requestPage<T>(send: () => Promise<Response>, options?: RequestOptions) {
  const { data, meta, statusCode } = await requestEnvelope<T[]>(send, { ...options, paginated: true });
  if (!meta) throw new ProtocolError(statusCode, options?.method ?? 'GET');
  return { items: data, meta };
}
