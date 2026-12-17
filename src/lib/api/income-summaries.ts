import { nestRequest } from '../server/nest';
import type { IncomeSummary } from '../types';
import { ProtocolError } from './errors';

export const incomeFields = [
  ['recordedIdr', 'Tercatat'],
  ['detectedIdr', 'Menunggu tinjauan pembayaran'],
  ['outstandingIdr', 'Belum dibayar'],
  ['readyUnbilledIdr', 'Siap ditagih'],
  ['notReadyIdr', 'Belum siap ditagih'],
] as const;

export async function readIncomeSummary() {
  const result = await nestRequest<IncomeSummary>('/income-summaries/current');
  const data = result.body?.data;
  if (result.ok && (data?.currency !== 'IDR' || incomeFields.some(([field]) =>
    typeof data[field] !== 'string' || !/^\d+$/.test(data[field])
  ))) {
    throw new ProtocolError(result.status, 'GET');
  }
  return result;
}
