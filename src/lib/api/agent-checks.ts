import { apiFetch } from '../client';
import type { AgentCheckResult } from '../types';
import { ApiError, ProtocolError } from './errors';

export const uncertainCheck = 'Hasil cek agent belum bisa dipastikan. Periksa proposal dan antrean terbaru.';

export function checkFailure(error: unknown) {
  if (error instanceof ApiError && typeof error.message === 'string') {
    if (error.status < 500 || (error.status === 503 && error.message === 'Cek agent belum bisa dijalankan.')) {
      return error.message;
    }
  }
  return uncertainCheck;
}

function count(value: number) {
  return Number.isSafeInteger(value) && value >= 0;
}

export async function runAgentCheck() {
  const result = await apiFetch<AgentCheckResult>('/agent-checks', { method: 'POST', body: {} });
  if (!result || !count(result.proposalCount) || !count(result.discardedStaleCount) ||
    !Array.isArray(result.trace) || !result.trace.every((entry) =>
      typeof entry?.tool === 'string' && count(entry.recordCount) &&
      Number.isFinite(entry.durationMs) && entry.durationMs >= 0 &&
      (entry.outcome === 'OK' || entry.outcome === 'ERROR')
    )) {
    throw new ProtocolError(200, 'POST');
  }
  return result;
}
