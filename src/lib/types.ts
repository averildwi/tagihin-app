export interface Envelope<T> {
  statusCode: number;
  message: string | string[];
  data: T;
  timestamp: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface Profile {
  id: string;
  email: string;
  role: 'FREELANCER';
  emailVerifiedAt: string | null;
  createdAt: string;
}

export interface Workspace {
  id: string;
  displayName: string;
}

export interface Client {
  id: string;
  displayName: string;
  email: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  label: string;
  amountIdr: string;
  trigger: 'DATE' | 'PROGRESS';
  readyOn: string | null;
  progressCondition: string | null;
  progressConfirmedAt: string | null;
  agreedDueOn: string | null;
  status: 'BLOCKED' | 'READY' | 'INVOICED';
  invoiceId: string | null;
}

export interface Project {
  id: string;
  clientId: string;
  title: string;
  createdAt: string;
  milestones?: Milestone[];
}

export interface Invoice {
  id: string;
  reference: string;
  clientId: string;
  milestoneId: string | null;
  amountIdr: string;
  dueOn: string;
  status: 'OPEN' | 'PAYMENT_REVIEW' | 'PAID';
  createdAt: string;
  shareUrl?: string;
  reconciliation?: {
    eventId: string;
    createdAt: string;
    reconciliationStatus: 'NEEDS_REVIEW';
    reason: string;
  } | null;
}

export interface PublicInvoice {
  reference: string;
  issuerName: string;
  clientName: string;
  amountIdr: string;
  currency: 'IDR';
  dueOn: string;
  status: 'OPEN' | 'PAYMENT_REVIEW' | 'PAID';
  statusLabel: string | null;
  paymentOptions: {
    channel: 'QRIS';
    testMode: true;
    available: boolean;
  }[];
}

export interface QrInstructions {
  channel: 'QRIS';
  testMode: true;
  qrString: string;
  expiresAt: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  source: 'XENDIT_TEST' | 'MANUAL_TRANSFER';
  status: 'DETECTED' | 'RECORDED';
  amountIdr: string;
  paidAt: string;
  recordedAt: string | null;
  recordedById: string | null;
  bankReference: string | null;
}

export interface ProposalFact {
  kind: 'MILESTONE' | 'INVOICE' | 'PAYMENT' | 'PAYMENT_PROMISE' | 'PROJECT_COST';
  recordId: string;
  summary: string;
}

export interface Proposal {
  id: string;
  type:
    | 'ISSUE_INVOICE'
    | 'SEND_REMINDER'
    | 'SETTLE_PAYMENT'
    | 'WAIT'
    | 'NEEDS_CONTEXT';
  status:
    | 'ADVISORY'
    | 'PENDING'
    | 'APPROVED'
    | 'SKIPPED'
    | 'CANCELLED'
    | 'EXECUTED'
    | 'FAILED'
    | 'UNCONFIRMED';
  version: number;
  milestoneId: string | null;
  invoiceId: string | null;
  reason: string;
  facts: ProposalFact[];
  dueOn: string | null;
  dueOnSource: 'AGREED' | 'OWNER' | 'MISSING' | null;
  dueOnEditable: boolean;
  recipientEmail: string | null;
  emailSubject: string | null;
  emailBody: string | null;
  canApprove: boolean;
  approvedById: string | null;
  approvedAt: string | null;
  createdAt: string;
}

export interface ProposalApprovalResult {
  proposal: Proposal;
  invoiceId?: string;
  outcome: 'APPROVED' | 'CANCELLED' | 'EXECUTED' | 'FAILED' | 'UNCONFIRMED';
}

export interface ProposalRevision {
  version: number;
  reason: string;
  facts: ProposalFact[];
  dueOn: string | null;
  recipientEmail: string | null;
  emailSubject: string | null;
  emailBody: string | null;
}

export interface AuditEvent {
  id: string;
  proposalId: string | null;
  actorKind: string;
  actorUserId: string | null;
  action: string;
  version: number | null;
  outcome: string | null;
  createdAt: string;
  revision?: ProposalRevision;
}

export interface IncomeSummary {
  currency: 'IDR';
  recordedIdr: string;
  detectedIdr: string;
  outstandingIdr: string;
  readyUnbilledIdr: string;
  notReadyIdr: string;
}

export interface AgentCheckResult {
  proposalCount: number;
  discardedStaleCount: number;
  trace: {
    tool: string;
    durationMs: number;
    outcome: 'OK' | 'ERROR';
    recordCount: number;
  }[];
}

export interface ActionQueueItem {
  kind:
    | 'REVIEW_PROPOSAL'
    | 'REVIEW_PAYMENT'
    | 'RECONCILE_PAYMENT'
    | 'BILL_MILESTONE';
  proposalId: string | null;
  invoiceId: string | null;
  eventId: string | null;
  reconciliationStatus: 'NEEDS_REVIEW' | null;
  projectId: string | null;
  milestoneId: string | null;
  title: string;
  amountIdr: string | null;
  dueOn: string | null;
}
