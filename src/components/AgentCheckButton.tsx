'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ErrorText, buttonClass } from '@/components/ui';
import { apiFetch } from '@/lib/client';
import { errorMessage } from '@/lib/format';
import type { AgentCheckResult } from '@/lib/types';

export function AgentCheckButton({
  label = 'Jalankan agent check',
}: {
  label?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AgentCheckResult | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const data = await apiFetch<AgentCheckResult>('/agent-checks', {
        method: 'POST',
        body: {},
      });
      setResult(data);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className={buttonClass}
      >
        {busy ? 'Mengevaluasi...' : label}
      </button>
      <ErrorText message={error} />
      {result ? (
        <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-600">
          <p className="font-medium text-slate-800">
            Proposal baru: {result.proposalCount} · kandidat stale dibuang:{' '}
            {result.discardedStaleCount}
          </p>
          <ul className="mt-2 space-y-1">
            {result.trace.map((entry, index) => (
              <li key={`${entry.tool}-${index}`} className="font-mono">
                {entry.tool} · {entry.outcome} · {entry.recordCount} record ·{' '}
                {entry.durationMs}ms
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
