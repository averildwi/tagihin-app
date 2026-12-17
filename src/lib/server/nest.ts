import { cookies } from 'next/headers';
import type { Envelope } from '../types';

export const SESSION_COOKIE = 'tagihin_session';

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
  body: Envelope<T> | { message?: unknown; data?: null } | null;
}

export async function nestRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string | null;
    cache?: RequestCache;
  } = {},
): Promise<NestResult<T>> {
  const token =
    options.token === undefined ? await getSessionToken() : options.token;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${nestApiBase()}${normalizedPath}`, {
    method: options.method ?? 'GET',
    headers,
    ...(options.body !== undefined
      ? { body: JSON.stringify(options.body) }
      : {}),
    cache: options.cache ?? 'no-store',
  });
  let body: NestResult<T>['body'] = null;
  try {
    body = (await response.json()) as NestResult<T>['body'];
  } catch {
    body = null;
  }
  return { ok: response.ok, status: response.status, body };
}

export async function nestData<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const result = await nestRequest<T>(path, options);
  if (result.status === 401) {
    const { redirect } = await import('next/navigation');
    redirect('/login');
  }
  if (!result.ok || !result.body || !('data' in result.body)) {
    const message =
      result.body && 'message' in result.body
        ? result.body.message
        : 'Request failed';
    throw new Error(
      Array.isArray(message) ? message.join('; ') : String(message),
    );
  }
  return result.body.data as T;
}

export async function nestPage<T>(
  path: string,
): Promise<{ data: T; meta?: Envelope<T>['meta'] }> {
  const result = await nestRequest<T>(path);
  if (result.status === 401) {
    const { redirect } = await import('next/navigation');
    redirect('/login');
  }
  if (!result.ok || !result.body || !('data' in result.body)) {
    const message =
      result.body && 'message' in result.body
        ? result.body.message
        : 'Request failed';
    throw new Error(
      Array.isArray(message) ? message.join('; ') : String(message),
    );
  }
  return {
    data: result.body.data as T,
    meta: 'meta' in result.body ? result.body.meta : undefined,
  };
}
