import type { ActionQueueItem } from '../types';

export const queueKinds: ActionQueueItem['kind'][] = [
  'RECONCILE_PAYMENT',
  'REVIEW_PAYMENT',
  'REVIEW_PROPOSAL',
  'BILL_MILESTONE',
];
