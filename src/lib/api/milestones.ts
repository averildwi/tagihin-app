import { apiFetch } from '../client';
import type { Invoice, Milestone, Project } from '../types';
import { ProtocolError } from './errors';
import { isProjectSummary } from './projects';
import type { ErrorIssue } from './types';

const DIGITS = /^\d+$/;

export const MILESTONE_CHANGED = 'Status milestone berubah. Muat ulang.';
export const AMBIGUOUS_WRITE =
  'Hasil tindakan belum bisa dipastikan. Periksa project sebelum mencoba lagi.';

function isOptionalString(value: unknown) {
  return value === undefined || value === null || typeof value === 'string';
}

export function isMilestone(value: Milestone | null | undefined): value is Milestone {
  if (!value || typeof value !== 'object') return false;
  const milestone = value as unknown as Record<string, unknown>;
  return (
    typeof milestone.id === 'string' &&
    milestone.id.length > 0 &&
    typeof milestone.label === 'string' &&
    typeof milestone.amountIdr === 'string' &&
    DIGITS.test(milestone.amountIdr) &&
    (milestone.trigger === 'DATE' || milestone.trigger === 'PROGRESS') &&
    (milestone.status === 'BLOCKED' ||
      milestone.status === 'READY' ||
      milestone.status === 'INVOICED') &&
    isOptionalString(milestone.readyOn) &&
    isOptionalString(milestone.progressCondition) &&
    isOptionalString(milestone.progressConfirmedAt) &&
    isOptionalString(milestone.agreedDueOn) &&
    isOptionalString(milestone.invoiceId)
  );
}

export function isProjectWithMilestones(
  value: Project | null | undefined,
): value is Project & { milestones: Milestone[] } {
  return Boolean(
    isProjectSummary(value) &&
      Array.isArray(value.milestones) &&
      value.milestones.every((milestone) => isMilestone(milestone)),
  );
}

export const confirmProgressPath = (milestoneId: string) =>
  `/milestones/${encodeURIComponent(milestoneId)}/confirm-progress`;

export const issueInvoicePath = (milestoneId: string) =>
  `/milestones/${encodeURIComponent(milestoneId)}/issue-invoice`;

export async function confirmMilestoneProgress(milestoneId: string) {
  const milestone = await apiFetch<Milestone>(confirmProgressPath(milestoneId), {
    method: 'POST',
  });
  if (
    !isMilestone(milestone) ||
    milestone.id !== milestoneId ||
    milestone.trigger !== 'PROGRESS' ||
    typeof milestone.progressConfirmedAt !== 'string' ||
    !milestone.progressConfirmedAt
  ) {
    throw new ProtocolError(200, 'POST');
  }
  return milestone;
}

export async function issueMilestoneInvoice(milestoneId: string, dueOn?: string) {
  const invoice = await apiFetch<Invoice>(issueInvoicePath(milestoneId), {
    method: 'POST',
    body: dueOn ? { dueOn } : {},
  });
  if (
    !invoice ||
    typeof invoice.id !== 'string' ||
    !invoice.id ||
    typeof invoice.shareUrl !== 'string' ||
    !invoice.shareUrl
  ) {
    throw new ProtocolError(200, 'POST');
  }
  return invoice;
}

export interface IssueDueErrors {
  dueOn?: string;
}

export function issueInvoiceFieldErrors(
  issues: ErrorIssue[],
  agreedDueDate: boolean,
): IssueDueErrors {
  const errors: IssueDueErrors = {};
  for (const issue of issues) {
    if (issue.field !== 'dueOn' || errors.dueOn) continue;
    if (/wajib diisi|empty|required|defined/i.test(issue.message)) {
      errors.dueOn = 'Jatuh tempo invoice wajib diisi.';
    } else if (agreedDueDate) {
      errors.dueOn = 'Jatuh tempo tidak sesuai kesepakatan.';
    } else {
      errors.dueOn = 'Jatuh tempo invoice tidak valid.';
    }
  }
  return errors;
}
