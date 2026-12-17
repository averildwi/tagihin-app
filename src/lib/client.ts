import { isPageRequest, request, requestPage } from './api/client';
import { ApiError, safeApiMessage } from './api/errors';

export { ApiError } from './api/errors';

export async function apiFetch<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const method = options.method?.toUpperCase() ?? 'GET';
  const send = () => fetch(`/api/proxy${normalized}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'manual',
  });
  try {
    if (isPageRequest(method, normalized)) {
      const { items, meta } = await requestPage(send, { method, source: 'bff' });
      return { data: items, meta } as T;
    }
    return await request<T>(send, { method, source: 'bff' });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    throw new ApiError(error.status, safeApiMessage(error, method, normalized), error.issues, error.code, error.source);
  }
}
