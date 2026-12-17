import { cookies } from 'next/headers';
import { isPageRequest, requestEnvelope } from '../api/client';
import { ApiError, safeApiMessage } from '../api/errors';
import type { Success } from '../api/types';

export const SESSION_COOKIE = 'tagihin_session';
export const DOCUMENT_TOKEN = /^[A-Za-z0-9_-]{43}$/;

function configuredOrigin(name: 'NEST_API_URL' | 'APP_ORIGIN'): string {
  const value = process.env[name]?.trim() ?? '';
  const allowedPath = name === 'NEST_API_URL' ? '(?:/api)?/?' : '/?';
  const shape = new RegExp(`^https?://[^/\\\\?#@\\s]+${allowedPath}$`, 'i');
  let url: URL | undefined;
  if (shape.test(value)) {
    try {
      url = new URL(value);
    } catch {
      // Report the setting name without echoing its value.
    }
  }
  if (!url || url.username || url.password) {
    throw new Error(`${name} must be an explicit HTTP(S) ${name === 'APP_ORIGIN' ? 'origin' : 'backend URL (optionally ending in /api)'}`);
  }
  return url.origin;
}

export function nestApiBase(): string {
  return `${configuredOrigin('NEST_API_URL')}/api`;
}

export function appOrigin(): string {
  return configuredOrigin('APP_ORIGIN');
}

export async function getSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

export interface NestResult<T> {
  ok: boolean;
  status: number;
  body: Success<T> | null;
}

export async function nestEnvelope<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string | null;
  } = {},
): Promise<Success<T>> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const pathname = normalizedPath.split('?')[0];
  const isPublic = pathname.startsWith('/public-invoices/');
  if (isPublic && !DOCUMENT_TOKEN.test(pathname.split('/')[2])) {
    throw new ApiError(404, 'Link not found', [], 'Not Found');
  }
  const token =
    isPublic ? null : options.token === undefined ? await getSessionToken() : options.token;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  const method = options.method?.toUpperCase() ?? 'GET';
  const url = `${nestApiBase()}${normalizedPath}`;
  return requestEnvelope<T>(() => fetch(url, {
    method,
    headers,
    ...(options.body !== undefined
      ? { body: JSON.stringify(options.body) }
      : {}),
    cache: 'no-store',
    redirect: 'manual',
  }), { method, paginated: isPageRequest(method, normalizedPath) });
}

export async function nestRequest<T>(
  path: string,
  options?: Parameters<typeof nestEnvelope>[1],
): Promise<NestResult<T>> {
  try {
    const body = await nestEnvelope<T>(path, options);
    return { ok: true, status: body.statusCode, body };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, status: error.status, body: null };
    throw error;
  }
}

async function requireNestEnvelope<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<Success<T>> {
  try {
    return await nestEnvelope<T>(path, options);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status === 401) {
      const { redirect } = await import('next/navigation');
      redirect('/login');
    }
    throw new Error(safeApiMessage(error, options.method?.toUpperCase() ?? 'GET', path));
  }
}

export async function nestData<T>(
  path: string,
  options?: { method?: string; body?: unknown },
): Promise<T> {
  return (await requireNestEnvelope<T>(path, options)).data;
}

export async function nestPage<T>(path: string) {
  const { data, meta } = await requireNestEnvelope<T>(path);
  return { data, meta };
}
