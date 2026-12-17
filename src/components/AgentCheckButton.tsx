'use client';

import { useState, useTransition, type ReactNode } from 'react';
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
  heading,
}: {
  label?: string;
  readsReady?: boolean;
  heading?: ReactNode;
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

  const adviceLink = result && (
    <Link href="/proposals?status=ADVISORY" className={`${textLinkClass} inline-flex min-h-target items-center font-control`}>
      Lihat saran agent
    </Link>
  );
  const controls = (
    <div className={heading ? 'flex flex-wrap items-center gap-x-row @min-[42rem]:shrink-0 @min-[42rem]:justify-end' : undefined}>
      {heading && adviceLink}
      <button
        type="button"
        onClick={run}
        disabled={disabled}
        aria-busy={busy || refreshing}
        className={`${buttonClass} w-full ${heading ? '@min-[42rem]:w-auto' : 'tablet:ms-auto tablet:flex tablet:w-auto'}`}
      >
        <span className="grid">
          <span className={`col-start-1 row-start-1 ${busy || refreshing ? 'invisible' : ''}`}>{label}</span>
          <span className={`col-start-1 row-start-1 ${busy ? '' : 'invisible'}`}>Sedang mengevaluasi…</span>
          <span className={`col-start-1 row-start-1 ${refreshing && !busy ? '' : 'invisible'}`}>Memuat data terbaru…</span>
        </span>
      </button>
    </div>
  );
  const feedback = (
    <div
      data-result={result ? '' : undefined}
      className={heading && (result || error) ? 'agent-feedback mt-row rounded-panel border border-surface-muted bg-surface px-gutter py-row' : undefined}
    >
      <div role="status" aria-atomic="true">
        {busy && <span className="sr-only">Sedang mengevaluasi…</span>}
        {refreshing && <span className="sr-only">Memuat data terbaru.</span>}
        {error && <p className={`${heading ? '' : 'mt-row'} max-w-reading ${uncertain ? 'text-warning' : 'text-danger'}`}>{error}</p>}
        {result && (
          <p className={heading ? 'max-w-reading' : 'mt-row max-w-reading'}>
            Proposal baru: <strong>{result.proposalCount}</strong>. Usulan yang diabaikan karena data berubah: <strong>{result.discardedStaleCount}</strong>.
          </p>
        )}
      </div>
      {result && (
        <>
          {!heading && adviceLink}
          <ul role="list" className={heading ? 'mt-compact divide-y divide-surface-muted border-t border-surface-muted' : 'divide-y divide-border'} aria-label="Jejak alat agent">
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

  if (heading) {
    return (
      <header className="min-w-0 wrap-anywhere text-small">
        <div className="flex flex-col gap-row @min-[42rem]:flex-row @min-[42rem]:items-end @min-[42rem]:justify-between">
          {heading}
          {controls}
        </div>
        {feedback}
      </header>
    );
  }

  return <div className="min-w-0 wrap-anywhere text-small">{controls}{feedback}</div>;
}
