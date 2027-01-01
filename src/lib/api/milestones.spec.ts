import { describe, expect, it } from 'vitest';
import {
  confirmProgressPath,
  isMilestone,
  isProjectWithMilestones,
  issueInvoiceFieldErrors,
  issueInvoicePath,
} from './milestones';
import type { Milestone } from '../types';

const BASE: Milestone = {
  id: 'd00d0000-0000-4000-8000-000000000202',
  label: 'Revisi desain',
  amountIdr: '800000',
  trigger: 'PROGRESS',
  readyOn: null,
  progressCondition: 'Revisi desain disetujui',
  progressConfirmedAt: null,
  agreedDueOn: null,
  status: 'BLOCKED',
  invoiceId: null,
};

describe('milestone paths', () => {
  it('encodes milestone ids for confirm and issue actions', () => {
    expect(confirmProgressPath('ms 1')).toBe('/milestones/ms%201/confirm-progress');
    expect(issueInvoicePath('ms 1')).toBe('/milestones/ms%201/issue-invoice');
  });
});

describe('isMilestone', () => {
  it('accepts a complete milestone and optional nullable fields', () => {
    expect(isMilestone(BASE)).toBe(true);
    expect(isMilestone({ ...BASE, trigger: 'DATE', readyOn: '2027-01-05', progressCondition: undefined } as unknown as Milestone)).toBe(true);
    expect(isMilestone({ ...BASE, status: 'READY', progressConfirmedAt: '2026-12-28T02:00:00.000Z' })).toBe(true);
    expect(isMilestone({ ...BASE, status: 'INVOICED', invoiceId: 'inv-1' })).toBe(true);
  });

  it('rejects malformed milestones', () => {
    expect(isMilestone(null)).toBe(false);
    expect(isMilestone({ ...BASE, id: '' })).toBe(false);
    expect(isMilestone({ ...BASE, amountIdr: '12.000' })).toBe(false);
    expect(isMilestone({ ...BASE, trigger: 'OTHER' as unknown as 'DATE' })).toBe(false);
    expect(isMilestone({ ...BASE, status: 'OPEN' as unknown as 'READY' })).toBe(false);
    expect(isMilestone({ ...BASE, agreedDueOn: 20270115 as unknown as string })).toBe(false);
  });
});

describe('isProjectWithMilestones', () => {
  it('requires a project summary and a valid milestone list', () => {
    const project = {
      id: 'c0ffee00-0000-4000-8000-000000000201',
      clientId: 'a1111111-1111-4111-8111-111111111111',
      title: 'Website company profile',
      createdAt: '2026-12-30T04:10:00.000Z',
      milestones: [BASE],
    };
    expect(isProjectWithMilestones(project)).toBe(true);
    expect(isProjectWithMilestones({ ...project, milestones: [] })).toBe(true);
    expect(isProjectWithMilestones({ ...project, milestones: undefined })).toBe(false);
    expect(isProjectWithMilestones({ ...project, milestones: [{ ...BASE, status: 'BAD' as unknown as Milestone['status'] }] })).toBe(false);
    expect(isProjectWithMilestones({ ...project, title: 1 as unknown as string })).toBe(false);
  });
});

describe('issueInvoiceFieldErrors', () => {
  it('maps required due date issues to the missing-date copy', () => {
    expect(
      issueInvoiceFieldErrors([{ field: 'dueOn', message: 'Isian ini wajib diisi.' }], false),
    ).toEqual({ dueOn: 'Jatuh tempo invoice wajib diisi.' });
    expect(
      issueInvoiceFieldErrors([{ field: 'dueOn', message: 'Isian ini wajib diisi.' }], true),
    ).toEqual({ dueOn: 'Jatuh tempo invoice wajib diisi.' });
  });

  it('maps disagreements to the agreed-date copy and other issues to the invalid copy', () => {
    expect(
      issueInvoiceFieldErrors(
        [{ field: 'dueOn', message: 'Periksa format atau nilai isian ini.' }],
        true,
      ),
    ).toEqual({ dueOn: 'Jatuh tempo tidak sesuai kesepakatan.' });
    expect(
      issueInvoiceFieldErrors(
        [{ field: 'dueOn', message: 'Periksa format atau nilai isian ini.' }],
        false,
      ),
    ).toEqual({ dueOn: 'Jatuh tempo invoice tidak valid.' });
  });

  it('ignores unrelated fields and keeps the first dueOn issue', () => {
    expect(
      issueInvoiceFieldErrors(
        [
          { field: 'milestoneId', message: 'x' },
          { field: 'dueOn', message: 'Isian ini wajib diisi.' },
          { field: 'dueOn', message: 'Periksa format atau nilai isian ini.' },
          { message: 'no field' },
        ],
        false,
      ),
    ).toEqual({ dueOn: 'Jatuh tempo invoice wajib diisi.' });
    expect(issueInvoiceFieldErrors([], true)).toEqual({});
  });
});
