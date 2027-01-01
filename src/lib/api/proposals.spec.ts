import { describe, expect, it } from 'vitest';
import { isProposalSummary, proposalsApiPath, proposalsHref, proposalsParse } from './proposals';
import type { Proposal } from '../types';

const INVOICE_ID = '11111111-1111-4111-8111-111111111111';
const MILESTONE_ID = 'd00d0000-0000-4000-8000-000000000202';

function summary(overrides: Partial<Proposal> = {}): Proposal {
  return {
    id: 'b0b0b0b0-0000-4000-8000-000000000101',
    type: 'ISSUE_INVOICE',
    status: 'PENDING',
    version: 2,
    milestoneId: null,
    invoiceId: null,
    reason: 'Termin siap ditagihkan.',
    facts: [],
    dueOn: '2027-01-12',
    dueOnSource: 'AGREED',
    dueOnEditable: true,
    recipientEmail: null,
    emailSubject: null,
    emailBody: null,
    canApprove: false,
    approvedById: null,
    approvedAt: null,
    createdAt: '2026-12-30T09:42:00.000Z',
    ...overrides,
  };
}

describe('proposalsParse', () => {
  it('defaults page 1 and limit 20 and keeps valid filters', () => {
    expect(proposalsParse({})).toEqual({ kind: 'ok', query: { page: '1', limit: '20' } });
    expect(
      proposalsParse({
        status: ' PENDING ',
        type: 'ISSUE_INVOICE',
        invoiceId: ` ${INVOICE_ID.toUpperCase()} `,
        milestoneId: MILESTONE_ID,
        page: '2',
        limit: '10',
      }),
    ).toEqual({
      kind: 'ok',
      query: {
        status: 'PENDING',
        type: 'ISSUE_INVOICE',
        invoiceId: INVOICE_ID,
        milestoneId: MILESTONE_ID,
        page: '2',
        limit: '10',
      },
    });
    expect(proposalsParse({ status: '', type: ' ', invoiceId: '', milestoneId: '' })).toEqual({
      kind: 'ok',
      query: { page: '1', limit: '20' },
    });
    expect(proposalsParse({ status: 'ADVISORY', limit: '100' })).toEqual({
      kind: 'ok',
      query: { status: 'ADVISORY', page: '1', limit: '100' },
    });
  });

  it('rejects invalid page, limit, status, type and context ids', () => {
    expect(proposalsParse({ page: '0' })).toEqual({ kind: 'invalid' });
    expect(proposalsParse({ page: '1.5' })).toEqual({ kind: 'invalid' });
    expect(proposalsParse({ limit: '0' })).toEqual({ kind: 'invalid' });
    expect(proposalsParse({ limit: '101' })).toEqual({ kind: 'invalid' });
    expect(proposalsParse({ status: 'DRAFT' })).toEqual({ kind: 'invalid' });
    expect(proposalsParse({ type: 'REFUND' })).toEqual({ kind: 'invalid' });
    expect(proposalsParse({ invoiceId: 'not-a-uuid' })).toEqual({ kind: 'invalid' });
    expect(proposalsParse({ milestoneId: 'ms-2' })).toEqual({ kind: 'invalid' });
    expect(proposalsParse({ status: ['PENDING', 'ADVISORY'] })).toEqual({ kind: 'invalid' });
  });
});

describe('proposals paths', () => {
  it('builds the API read path with filters, page and limit', () => {
    expect(proposalsApiPath({ page: '1', limit: '20' })).toBe('/proposals?page=1&limit=20');
    expect(
      proposalsApiPath({
        status: 'PENDING',
        type: 'SETTLE_PAYMENT',
        invoiceId: INVOICE_ID,
        milestoneId: MILESTONE_ID,
        page: '2',
        limit: '10',
      }),
    ).toBe(
      `/proposals?status=PENDING&type=SETTLE_PAYMENT&invoiceId=${INVOICE_ID}&milestoneId=${MILESTONE_ID}&page=2&limit=10`,
    );
  });

  it('builds list URLs that reset the page and omit defaults', () => {
    expect(proposalsHref({})).toBe('/proposals');
    expect(proposalsHref({ limit: '20' })).toBe('/proposals');
    expect(proposalsHref({ status: 'ADVISORY' })).toBe('/proposals?status=ADVISORY');
    expect(
      proposalsHref({ type: 'WAIT', invoiceId: INVOICE_ID, milestoneId: MILESTONE_ID, limit: '10' }),
    ).toBe(`/proposals?type=WAIT&invoiceId=${INVOICE_ID}&milestoneId=${MILESTONE_ID}&limit=10`);
  });
});

describe('isProposalSummary', () => {
  it('accepts a list proposal and rejects malformed values', () => {
    expect(isProposalSummary(summary())).toBe(true);
    expect(isProposalSummary(summary({ dueOn: null, invoiceId: INVOICE_ID }))).toBe(true);
    expect(isProposalSummary(summary({ type: 'REFUND' as Proposal['type'] }))).toBe(false);
    expect(isProposalSummary(summary({ status: 'DRAFT' as Proposal['status'] }))).toBe(false);
    expect(isProposalSummary(summary({ version: 0 }))).toBe(false);
    expect(isProposalSummary(summary({ id: '' }))).toBe(false);
    expect(isProposalSummary(summary({ reason: undefined as unknown as string }))).toBe(false);
    expect(isProposalSummary(summary({ createdAt: undefined as unknown as string }))).toBe(false);
    expect(isProposalSummary(summary({ invoiceId: 42 as unknown as string }))).toBe(false);
    expect(isProposalSummary(null)).toBe(false);
  });
});
