import { errorMessage } from './format';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

export async function apiFetch<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const response = await fetch(`/api/proxy${normalized}`, {
    method: options.method ?? 'GET',
    headers: {
      Accept: 'application/json',
      ...(options.body !== undefined
        ? { 'Content-Type': 'application/json' }
        : {}),
    },
    ...(options.body !== undefined
      ? { body: JSON.stringify(options.body) }
      : {}),
    credentials: 'same-origin',
  });
  const body = (await response.json().catch(() => null)) as {
    message?: unknown;
    data?: T;
  } | null;
  if (!response.ok) {
    throw new ApiError(errorMessage(body?.message), response.status);
  }
  return (body?.data ?? null) as T;
}
