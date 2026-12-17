import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { isSameOrigin, rejectCrossOrigin } from './origin';

function request(headers: Record<string, string>) {
  return new NextRequest('https://tagihin.averil.tech/api/proxy/clients', {
    method: 'POST',
    headers,
  });
}

describe('BFF same-origin validation', () => {
  it('accepts a matching Origin header', () => {
    const req = request({ origin: 'https://tagihin.averil.tech' });
    expect(isSameOrigin(req)).toBe(true);
    expect(rejectCrossOrigin(req)).toBeNull();
  });

  it('rejects a foreign Origin header', async () => {
    const req = request({ origin: 'https://evil.example.test' });
    expect(isSameOrigin(req)).toBe(false);
    const rejected = rejectCrossOrigin(req);
    expect(rejected?.status).toBe(403);
    expect(await rejected?.json()).toMatchObject({
      message: 'Cross-origin request rejected',
    });
  });

  it('accepts browser same-origin fetch metadata when Origin is absent', () => {
    expect(isSameOrigin(request({ 'sec-fetch-site': 'same-origin' }))).toBe(
      true,
    );
  });

  it('rejects mutations without same-origin evidence', () => {
    expect(isSameOrigin(request({}))).toBe(false);
  });
});
