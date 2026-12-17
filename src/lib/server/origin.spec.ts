import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { appOrigin, nestApiBase } from './nest';
import { isSameOrigin, rejectCrossOrigin } from './origin';

function request(headers: Record<string, string>) {
  return new NextRequest('https://tagihin.averil.tech/api/proxy/clients', {
    method: 'POST',
    headers,
  });
}

describe('BFF same-origin validation', () => {
  beforeEach(() => vi.stubEnv('APP_ORIGIN', 'https://tagihin.averil.tech'));
  afterEach(() => vi.unstubAllEnvs());
  it('accepts a matching Origin header', () => {
    const req = request({ origin: 'https://tagihin.averil.tech' });
    expect(isSameOrigin(req)).toBe(true);
    expect(rejectCrossOrigin(req)).toBeNull();
  });

  it('rejects a foreign Origin header', async () => {
    const req = request({ origin: 'https://other.example.test', 'sec-fetch-site': 'same-origin' });
    expect(isSameOrigin(req)).toBe(false);
    const rejected = rejectCrossOrigin(req);
    expect(rejected?.status).toBe(403);
    expect(await rejected?.json()).toMatchObject({
      message: 'Cross-origin request rejected',
    });
  });

  it('requires Origin even with same-origin fetch metadata', () => {
    expect(isSameOrigin(request({ 'sec-fetch-site': 'same-origin' }))).toBe(
      false,
    );
  });

  it('rejects mutations without same-origin evidence', () => {
    expect(isSameOrigin(request({}))).toBe(false);
  });

  it('uses only the configured origin, independent of the request host', () => {
    vi.stubEnv('APP_ORIGIN', 'http://localhost:3001/');
    expect(isSameOrigin(request({ origin: 'http://localhost:3001' }))).toBe(true);
    expect(isSameOrigin(request({ origin: 'http://localhost:3001/' }))).toBe(false);
    expect(isSameOrigin(request({ origin: 'https://tagihin.averil.tech' }))).toBe(false);
  });
});

describe('server URL configuration', () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each(['http://localhost:3000', 'https://tagihin-api.averil.tech'])('adds the prefix once to %s', (base) => {
    for (const suffix of ['', '/', '/api', '/api/']) {
      vi.stubEnv('NEST_API_URL', base + suffix);
      expect(nestApiBase()).toBe(`${base}/api`);
    }
  });

  it.each([undefined, ' ', 'file:///api', 'http://:99', 'https://user:secret@example.test', 'https://example.test/?query=1', 'https://example.test/#', 'https://example.test/other', 'https://example.test/api/api'])('rejects missing or invalid backend configuration', (value) => {
    vi.stubEnv('NEST_API_URL', value);
    expect(nestApiBase).toThrow(/^NEST_API_URL must/);
  });

  it.each([undefined, 'https://example.test/api', 'https://example.test?'])('rejects missing or invalid app configuration', (value) => {
    vi.stubEnv('APP_ORIGIN', value);
    expect(appOrigin).toThrow(/^APP_ORIGIN must/);
  });
});
