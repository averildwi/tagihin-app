import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiFetch } from '@/lib/client';
import { nestEnvelope } from '@/lib/server/nest';
import { GET, PATCH, POST } from './route';

const { cookies } = vi.hoisted(() => ({ cookies: vi.fn() }));
vi.mock('next/headers', () => ({ cookies }));

const origin = 'https://web.example.test';
const backend = 'https://nest.example.test';
const token = 'T'.repeat(43);
const id = '11111111-1111-4111-8111-111111111111';
const timestamp = '2026-12-17T00:00:00.000Z';
const upstream = vi.fn<typeof fetch>();

function operation(path: string, method: 'GET' | 'POST' | 'PATCH', init: Pick<RequestInit, 'headers' | 'body'> = {}) {
  const request = new NextRequest(`${origin}/api/proxy${path}`, { ...init, method });
  const params = Promise.resolve({ path: path.split('?')[0].slice(1).split('/') });
  return () => method === 'PATCH' ? PATCH() : (method === 'GET' ? GET : POST)(request, { params });
}

function success(statusCode = 200, data: unknown = null) {
  return Response.json({ statusCode, message: 'Success', timestamp, data }, { status: statusCode });
}

function failure(statusCode: number, message: string | string[], error: string) {
  return Response.json({ statusCode, message, error, timestamp, data: null }, { status: statusCode });
}

describe('P0 BFF routes', () => {
  beforeEach(() => {
    vi.stubEnv('APP_ORIGIN', origin);
    vi.stubEnv('NEST_API_URL', `${backend}/api`);
    vi.stubGlobal('fetch', upstream.mockReset());
    cookies.mockReset().mockResolvedValue({ get: () => ({ value: 'synthetic-session' }) });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it.each([
    ['GET', '/workspaces/current'], ['GET', '/clients'], ['GET', '/projects'], ['GET', `/projects/${id}`],
    ['GET', '/invoices'], ['GET', `/invoices/${id}`], ['GET', '/payments'], ['GET', '/proposals'],
    ['GET', `/proposals/${id}`], ['GET', '/audit-events'], ['GET', '/income-summaries/current'],
    ['GET', '/action-queues/current/items'], ['GET', `/public-invoices/${token}`],
    ['POST', '/clients'], ['POST', `/clients/${id}/projects`],
    ['POST', `/milestones/${id}/confirm-progress`], ['POST', `/milestones/${id}/issue-invoice`],
    ['POST', '/invoices'], ['POST', `/invoices/${id}/payment-promises`], ['POST', `/invoices/${id}/record-transfer`],
    ['POST', `/public-invoices/${token}/prepare-qr`], ['POST', '/agent-checks'],
    ['POST', `/proposals/${id}/revise`], ['POST', `/proposals/${id}/approve`], ['POST', `/proposals/${id}/skip`],
  ] as const)('permits %s %s', async (method, path) => {
    upstream.mockResolvedValueOnce(failure(429, 'Rate limit', 'Too Many Requests'));
    const response = await operation(path, method, { headers: { origin } })();
    expect(response.status).toBe(429);
    expect(response.headers.get('cache-control')).toContain('no-store');
    expect(upstream).toHaveBeenCalledExactlyOnceWith(`${backend}/api${path}`, expect.objectContaining({ method }));
  });

  it.each([
    ['POST', '/webhooks/xendit', 404], ['POST', '/auth/login', 404],
    ['POST', '/projects', 404], ['GET', `/proposals/${id}/approve`, 404],
    ['POST', `/proposals/${id}/extra`, 404], ['GET', '/projects/not-an-id', 404],
    ['PATCH', '/clients', 405], ['GET', '/public-invoices/malformed', 404],
  ] as const)('rejects %s %s before forwarding', async (method, path, status) => {
    const response = await operation(path, method, { headers: { origin } })();
    expect(response.status).toBe(status);
    expect(upstream).not.toHaveBeenCalled();
    expect(cookies).not.toHaveBeenCalled();
  });

  it('validates write origins before session and upstream access', async () => {
    const response = await operation('/clients', 'POST', {
      headers: { origin: 'https://other.example.test', 'sec-fetch-site': 'same-origin' },
    })();
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ source: 'bff', code: 'ORIGIN_REJECTED' });
    expect(cookies).not.toHaveBeenCalled();
    expect(upstream).not.toHaveBeenCalled();
  });

  it('forwards private JSON and query using only the server session for authorization', async () => {
    upstream.mockResolvedValueOnce(success(201, { displayName: 'Fixture' }));
    const response = await operation('/clients?limit=20', 'POST', {
      body: '{"displayName":"Fixture"}',
      headers: { origin, authorization: 'Bearer ignored', 'x-real-ip': '192.0.2.1', 'x-forwarded-for': '192.0.2.2' },
    })();
    expect(response.status).toBe(201);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(upstream).toHaveBeenCalledWith(`${backend}/api/clients?limit=20`, {
      method: 'POST', cache: 'no-store', redirect: 'manual', body: '{"displayName":"Fixture"}',
      headers: { Accept: 'application/json', Authorization: 'Bearer synthetic-session', 'Content-Type': 'application/json' },
    });
  });

  it('omits authorization from both public transports and never clears a session on public errors', async () => {
    upstream.mockResolvedValueOnce(success());
    await nestEnvelope(`/public-invoices/${token}`, { token: 'synthetic-session' });
    upstream.mockResolvedValueOnce(failure(401, 'Unexpected', 'Unauthorized'));
    const response = await operation(`/public-invoices/${token}/prepare-qr`, 'POST', {
      headers: { origin, cookie: 'tagihin_session=synthetic-session', authorization: 'Bearer ignored' },
    })();
    expect(response.headers.has('set-cookie')).toBe(false);
    expect(cookies).not.toHaveBeenCalled();
    expect(upstream.mock.calls.map(([, init]) => init?.headers)).toEqual([
      { Accept: 'application/json' }, { Accept: 'application/json' },
    ]);
  });

  it('scopes a private 401 cookie expiration to the session cookie', async () => {
    upstream.mockResolvedValueOnce(failure(401, 'Unauthorized', 'Unauthorized'));
    const response = await operation('/clients', 'POST', { headers: { origin } })();
    expect(response.headers.get('set-cookie')).toMatch(/tagihin_session=; Path=\/;.*Max-Age=0;.*HttpOnly/i);
  });

  it('keeps the public link failure and QR input scoped', async () => {
    upstream.mockResolvedValueOnce(failure(404, 'Link not found', 'Not Found'));
    const unknown = await operation(`/public-invoices/${token}`, 'GET')();
    const malformed = await operation('/public-invoices/malformed', 'GET')();
    expect(await unknown.json()).toEqual(await malformed.json());
    const invalidQr = await operation(`/public-invoices/${token}/prepare-qr`, 'POST', {
      body: '{"amountIdr":"1000"}', headers: { origin },
    })();
    expect(invalidQr.status).toBe(400);
    expect(upstream).toHaveBeenCalledTimes(1);
  });

  it('redacts diagnostic text and preserves the Prisma code', async () => {
    upstream.mockResolvedValueOnce(failure(400, `private diagnostic for ${token}`, 'P2003'));
    const response = await operation('/clients', 'POST', { headers: { origin } })();
    const body = await response.json();
    expect(body).toMatchObject({ source: 'bff', statusCode: 400, code: 'P2003', issues: [] });
    expect(JSON.stringify(body)).not.toContain(token);
  });

  it('keeps known field paths but redacts unexpected request keys', async () => {
    upstream.mockResolvedValueOnce(failure(400, [
      'email: email must be an email', `${token}: property ${token} should not exist`,
    ], 'Bad Request'));
    const response = await operation('/clients', 'POST', { headers: { origin } })();
    const body = await response.json();
    expect(body.issues).toEqual([
      { field: 'email', message: 'Gunakan alamat email yang valid.' },
      { message: 'Periksa format atau nilai isian ini.' },
    ]);
    expect(JSON.stringify(body)).not.toContain(token);
  });

  it('preserves the network/protocol distinction through the browser adapter', async () => {
    for (const kind of ['network', 'protocol']) {
      if (kind === 'network') upstream.mockRejectedValueOnce(new Error(`private URL with ${token}`));
      else upstream.mockResolvedValueOnce(new Response(token, { status: 503 }));
      const response = await operation('/agent-checks', 'POST', { headers: { origin } })();
      expect(response.status).toBe(502);
      expect(await response.clone().json()).toMatchObject({ kind });
      expect(await response.clone().text()).not.toContain(token);
      upstream.mockResolvedValueOnce(response);
      await expect(apiFetch('/agent-checks', { method: 'POST' })).rejects.toMatchObject({
        name: kind === 'network' ? 'NetworkError' : 'ProtocolError',
        message: 'Hasil tindakan belum bisa dipastikan. Periksa status terbaru.',
      });
    }
  });
});
