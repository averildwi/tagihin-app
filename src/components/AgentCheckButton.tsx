'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge, buttonClass, textLinkClass } from '@/components/ui';
import { checkFailure, runAgentCheck, uncertainCheck } from '@/lib/api/agent-checks';
import { loginHref } from '@/lib/api/auth';
import { ApiError } from '@/lib/client';
import type { AgentCheckResult } from '@/lib/types';

export function AgentCheckButton({
  label = 'Jalankan cek agent',
  readsReady = true,
}: {
  label?: string;
  readsReady?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AgentCheckResult | null>(null);
  const uncertain = error === uncertainCheck;
  const disabled = busy || refreshing || (uncertain && !readsReady);

  async function run() {
    if (disabled) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await runAgentCheck());
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        window.location.replace(loginHref(window.location.pathname + window.location.search, true));
        return;
      }
      const message = checkFailure(err);
      setError(message);
      if (message !== uncertainCheck) return;
    } finally {
      setBusy(false);
    }
    startRefresh(() => router.refresh());
  }

  return (
    <div className="min-w-0 wrap-anywhere text-small">
      <button
        type="button"
        onClick={run}
        disabled={disabled}
        aria-busy={busy || refreshing}
        className={`${buttonClass} w-full tablet:ms-auto tablet:flex tablet:w-auto`}
      >
        <span className="grid">
          <span className={`col-start-1 row-start-1 ${busy ? 'invisible' : ''}`}>{label}</span>
          <span className={`col-start-1 row-start-1 ${busy ? '' : 'invisible'}`}>Sedang mengevaluasi…</span>
        </span>
      </button>
      <div role="status" aria-atomic="true">
        {busy && <span className="sr-only">Sedang mengevaluasi…</span>}
        {refreshing && <span className="sr-only">Memuat data terbaru.</span>}
        {error && <p className={`mt-row max-w-reading ${uncertain ? 'text-warning' : 'text-danger'}`}>{error}</p>}
        {result && (
          <p className="mt-row max-w-reading">
            Proposal baru: <strong>{result.proposalCount}</strong>. Usulan yang diabaikan karena data berubah: <strong>{result.discardedStaleCount}</strong>.
          </p>
        )}
      </div>
      {result && (
        <>
          <Link href="/proposals?status=ADVISORY" className={`${textLinkClass} inline-flex min-h-target items-center font-control`}>
            Lihat saran agent
          </Link>
          <ul className="divide-y divide-border" aria-label="Jejak alat agent">
            {result.trace.map((entry, index) => (
              <li key={`${entry.tool}-${index}`} className="flex flex-wrap items-center gap-x-row gap-y-unit py-compact [&>.rounded-pill]:[inline-size:auto]">
                <span className="font-mono">{entry.tool}</span>
                <Badge value={entry.outcome} />
                <span className="font-mono text-caption text-ink-muted">{entry.recordCount} data · {entry.durationMs} ms</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
