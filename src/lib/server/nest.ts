import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import { isPageRequest, requestEnvelope } from '../api/client';
import { loginHref, safeReturnTo } from '../api/auth';
import { ApiError, safeApiMessage } from '../api/errors';
import type { Success } from '../api/types';

export const SESSION_COOKIE = 'tagihin_session';
export const DOCUMENT_TOKEN = /^[A-Za-z0-9_-]{43}$/;
const SESSION_TTL_CAP_SECONDS = 60 * 60 * 24 * 7;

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

function jwtExpirySeconds(token: string, nowMs: number): number | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as { exp?: unknown };
    if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) return null;
    return Math.max(0, Math.floor(payload.exp - nowMs / 1000));
  } catch {
    return null;
  }
}

export function sessionCookieMaxAge(token: string, nowMs = Date.now()): number {
  const upstream = jwtExpirySeconds(token, nowMs);
  if (upstream === null) return SESSION_TTL_CAP_SECONDS;
  return Math.min(SESSION_TTL_CAP_SECONDS, upstream);
}

export function sessionCookieSettings(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}

export function setSessionCookie(response: NextResponse, token: string) {
  response.cookies.set(SESSION_COOKIE, token, sessionCookieSettings(sessionCookieMaxAge(token)));
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, '', sessionCookieSettings(0));
}

function isPublicPath(path: string): boolean {
  return path.split('?')[0].startsWith('/public-invoices/');
}

async function currentReturnTo(): Promise<string> {
  try {
    const mod = await import('next/headers');
    const readHeaders = (mod as { headers?: () => Promise<{ get(name: string): string | null }> }).headers;
    if (typeof readHeaders !== 'function') return '/';
    const requestHeaders = await readHeaders();
    const candidate = requestHeaders.get('x-pathname') ?? requestHeaders.get('next-url');
    if (!candidate) return '/';
    if (candidate.startsWith('/')) return safeReturnTo(candidate);
    try {
      const origin = appOrigin();
      const url = new URL(candidate, origin);
      if (url.origin !== origin) return '/';
      return safeReturnTo(`${url.pathname}${url.search}`);
    } catch {
      return '/';
    }
  } catch {
    return '/';
  }
}

export async function redirectToLogin({ expired = false }: { expired?: boolean } = {}): Promise<never> {
  const returnTo = await currentReturnTo();
  const { redirect } = await import('next/navigation');
  return redirect(loginHref(returnTo, expired));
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
  const isPublic = isPublicPath(normalizedPath);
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
  const isPublic = isPublicPath(path.startsWith('/') ? path : `/${path}`);
  if (!isPublic && !(await getSessionToken())) {
    await redirectToLogin({ expired: false });
  }
  try {
    const body = await nestEnvelope<T>(path, options);
    return { ok: true, status: body.statusCode, body };
  } catch (error) {
    if (error instanceof ApiError) {
      if (!isPublic && error.status === 401) {
        await redirectToLogin({ expired: true });
      }
      return { ok: false, status: error.status, body: null };
    }
    throw error;
  }
}

async function requireNestEnvelope<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<Success<T>> {
  if (!isPublicPath(path) && !(await getSessionToken())) {
    await redirectToLogin({ expired: false });
  }
  try {
    return await nestEnvelope<T>(path, options);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status === 401) {
      const hadToken = (await getSessionToken()) !== null;
      await redirectToLogin({ expired: hadToken });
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
