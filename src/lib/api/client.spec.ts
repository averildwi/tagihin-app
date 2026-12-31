import { describe, expect, it, vi } from 'vitest';
import { request, requestPage, requestRaw } from './client';
import { ApiError, NetworkError, ProtocolError, safeApiMessage } from './errors';

const timestamp = '2026-12-17T00:00:00.000Z';
const success = { statusCode: 200, message: 'Success', timestamp };
const json = (body: unknown, status = 200) => async () => Response.json(body, { status });

describe('API envelope', () => {
  it('accepts explicit null, including on a write', async () => {
    expect(await request(json({ ...success, data: null }), { method: 'POST' })).toBeNull();
  });

  it('requestRaw returns the full Success envelope without unwrapping', async () => {
    const data = { reference: 'INV-001' };
    const send = json({ ...success, data });
    await expect(requestRaw<{ reference: string }>(send)).resolves.toEqual({
      statusCode: 200,
      message: 'Success',
      data,
      timestamp,
    });
    await expect(requestRaw(send)).resolves.not.toBe(data);
  });

  it('requestRaw validates the envelope like the other read modes', async () => {
    await expect(requestRaw(json({ ...success, data: null, error: 'Bad Request' }))).rejects.toBeInstanceOf(ProtocolError);
  });

  it('accepts empty and out-of-range pages with valid meta', async () => {
    const meta = { page: 9, limit: 20, total: 0, totalPages: 0 };
    expect(await requestPage(json({ ...success, data: [], meta }))).toEqual({ items: [], meta });
  });

  it.each([
    null, [], success, { ...success, statusCode: 201, data: null },
    { ...success, data: null, error: 'Bad Request' },
    { ...success, timestamp: 'invalid', data: null },
    { ...success, message: ['Unexpected'], data: null },
  ])('rejects malformed success: %j', async (body) => {
    await expect(request(json(body))).rejects.toBeInstanceOf(ProtocolError);
  });

  it.each([undefined, null, {}, { page: 1, limit: 0, total: 0, totalPages: 0 }])('rejects missing or invalid meta: %j', async (meta) => {
    await expect(requestPage(json({ ...success, data: [], meta }))).rejects.toBeInstanceOf(ProtocolError);
  });

  it('requires array data for a page', async () => {
    await expect(requestPage(json({ ...success, data: null, meta: {
      page: 1, limit: 20, total: 0, totalPages: 0,
    } }))).rejects.toBeInstanceOf(ProtocolError);
  });

  it('rejects HTML and contradictory errors', async () => {
    await expect(request(async () => new Response('<html/>', { status: 503 }))).rejects.toBeInstanceOf(ProtocolError);
    await expect(request(json({ ...success, data: null, error: 'Bad Request' }, 400))).rejects.toBeInstanceOf(ProtocolError);
  });

  it('keeps field paths and splits on the first separator only', async () => {
    const message = ['milestones.0.dueOn: Expected: YYYY-MM-DD', 'Unknown validation issue'];
    await expect(request(json({ statusCode: 400, message, data: null, error: 'Bad Request', timestamp }, 400)))
      .rejects.toMatchObject({ status: 400, code: 'Bad Request', message, issues: [
        { field: 'milestones.0.dueOn', message: 'Expected: YYYY-MM-DD' },
        { message: 'Unknown validation issue' },
      ] });
  });

  it.each([[400, 'P2003'], [400, 'P2014'], [404, 'P2025'], [409, 'P2002']])('preserves Prisma status %i and code %s without displaying diagnostics', async (status, code) => {
    const message = 'private database diagnostic';
    await expect(request(json({ statusCode: status, message, data: null, error: code, timestamp }, status)))
      .rejects.toMatchObject({ status, code, issues: [] });
    expect(safeApiMessage(new ApiError(status, message, [], code), 'POST', '/clients')).not.toContain(message);
  });

  it('does not retry or surface a transport diagnostic on writes', async () => {
    const send = vi.fn().mockRejectedValue(new Error('private URL'));
    await expect(request(send, { method: 'POST' })).rejects.toBeInstanceOf(NetworkError);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('distinguishes a known agent 503 from other 503s', () => {
    const known = new ApiError(503, 'Agent check unavailable', []);
    const unknown = new ApiError(503, 'Unexpected response', []);
    expect(safeApiMessage(known, 'POST', '/agent-checks')).toBe('Cek agent belum bisa dijalankan.');
    expect(safeApiMessage(unknown, 'POST', '/agent-checks')).toContain('belum bisa dipastikan');
  });
});
