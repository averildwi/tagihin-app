import { describe, expect, it } from 'vitest';
import {
  AUDIT_DEFAULT_LIMIT,
  auditActionLabel,
  auditActorLabel,
  auditApiPath,
  auditHref,
  auditParse,
  historyPath,
  historyQuery,
  isAuditEvent,
} from './audit-events';
import type { AuditEvent } from '../types';

const PROPOSAL_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

function event(overrides: Partial<AuditEvent> = {}): AuditEvent {
  return {
    id: 'a1a1a1a1-0000-4000-8000-000000000101',
    proposalId: PROPOSAL_ID,
    actorKind: 'OWNER',
    actorUserId: 'user-001',
    action: 'PROPOSAL_APPROVED',
    version: 2,
    outcome: null,
    createdAt: '2026-12-31T03:20:00.000Z',
    ...overrides,
  };
}

describe('auditParse', () => {
  it('defaults page 1 and limit 20 and keeps a valid proposal context', () => {
    expect(auditParse({})).toEqual({ kind: 'ok', query: { page: '1', limit: '20' } });
    expect(
      auditParse({
        proposalId: ` ${PROPOSAL_ID.toUpperCase()} `,
        page: '2',
        limit: '10',
      }),
    ).toEqual({
      kind: 'ok',
      query: { proposalId: PROPOSAL_ID, page: '2', limit: '10' },
    });
    expect(auditParse({ proposalId: '', page: '1' })).toEqual({
      kind: 'ok',
      query: { page: '1', limit: '20' },
    });
    expect(auditParse({ limit: '100' })).toEqual({
      kind: 'ok',
      query: { page: '1', limit: '100' },
    });
  });

  it('rejects invalid page, limit and proposal ids', () => {
    expect(auditParse({ page: '0' })).toEqual({ kind: 'invalid' });
    expect(auditParse({ page: '1.5' })).toEqual({ kind: 'invalid' });
    expect(auditParse({ page: ['1', '2'] })).toEqual({ kind: 'invalid' });
    expect(auditParse({ limit: '0' })).toEqual({ kind: 'invalid' });
    expect(auditParse({ limit: '101' })).toEqual({ kind: 'invalid' });
    expect(auditParse({ proposalId: 'not-a-uuid' })).toEqual({ kind: 'invalid' });
    expect(auditParse({ proposalId: ['a', 'b'] })).toEqual({ kind: 'invalid' });
  });
});

describe('audit paths', () => {
  it('builds the API read path with optional context, page and limit', () => {
    expect(auditApiPath({ page: '1', limit: '20' })).toBe('/audit-events?page=1&limit=20');
    expect(auditApiPath({ proposalId: PROPOSAL_ID, page: '2', limit: '10' })).toBe(
      `/audit-events?proposalId=${PROPOSAL_ID}&page=2&limit=10`,
    );
  });

  it('builds list URLs that reset the page and omit defaults', () => {
    expect(auditHref({})).toBe('/audit');
    expect(auditHref({ limit: String(AUDIT_DEFAULT_LIMIT) })).toBe('/audit');
    expect(auditHref({ proposalId: PROPOSAL_ID })).toBe(`/audit?proposalId=${PROPOSAL_ID}`);
    expect(auditHref({ proposalId: PROPOSAL_ID, limit: '10' })).toBe(
      `/audit?proposalId=${PROPOSAL_ID}&limit=10`,
    );
    expect(auditHref({ limit: '10' })).toBe('/audit?limit=10');
  });

  it('keeps the proposal history helpers', () => {
    expect(historyQuery({})).toEqual({ page: '1', limit: '20' });
    expect(historyQuery({ page: '0' })).toBeNull();
    expect(historyQuery({ limit: '101' })).toBeNull();
    expect(historyPath(PROPOSAL_ID, { page: '2', limit: '20' })).toBe(
      `/audit-events?proposalId=${PROPOSAL_ID}&page=2&limit=20`,
    );
  });
});

describe('audit labels', () => {
  it('labels known actions including payment promises and falls back safely', () => {
    expect(auditActionLabel('PROPOSAL_CREATED')).toBe('Proposal dibuat');
    expect(auditActionLabel('EMAIL_DISPATCHED')).toBe('Hasil pengajuan email');
    expect(auditActionLabel('PAYMENT_PROMISE_RECORDED')).toBe('Janji pembayaran dicatat');
    expect(auditActionLabel('SOMETHING_ELSE')).toBe('Tindakan lain');
  });

  it('shows "Anda" only when the actor id matches the signed-in profile', () => {
    expect(auditActorLabel(event(), 'user-001')).toBe('Anda');
    expect(auditActorLabel(event())).toBe('Pemilik workspace');
    expect(auditActorLabel(event({ actorUserId: 'user-999' }), 'user-001')).toBe('Pemilik workspace');
    expect(auditActorLabel(event({ actorKind: 'AGENT', actorUserId: null }), 'user-001')).toBe('Agent');
    expect(auditActorLabel(event({ actorKind: 'SYSTEM', actorUserId: null }))).toBe('Sistem');
    expect(auditActorLabel(event({ actorKind: 'EXTERNAL', actorUserId: null }))).toBe('Pelaku tidak diketahui');
  });
});

describe('isAuditEvent', () => {
  it('accepts list events and rejects malformed values', () => {
    expect(isAuditEvent(event())).toBe(true);
    expect(
      isAuditEvent(
        event({ proposalId: null, actorKind: 'SYSTEM', actorUserId: null, action: 'EMAIL_DISPATCHED', outcome: 'EXECUTED' }),
      ),
    ).toBe(true);
    expect(isAuditEvent(event({ id: '' }))).toBe(false);
    expect(isAuditEvent(event({ proposalId: 42 as unknown as string }))).toBe(false);
    expect(isAuditEvent(event({ proposalId: '' }))).toBe(false);
    expect(isAuditEvent(event({ actorKind: '' }))).toBe(false);
    expect(isAuditEvent(event({ action: '' }))).toBe(false);
    expect(isAuditEvent(event({ createdAt: undefined as unknown as string }))).toBe(false);
    expect(isAuditEvent(event({ version: '2' as unknown as number }))).toBe(false);
    expect(isAuditEvent(event({ outcome: 7 as unknown as string }))).toBe(false);
    expect(isAuditEvent(event({ actorUserId: 7 as unknown as string }))).toBe(false);
    expect(isAuditEvent(null)).toBe(false);
  });
});
