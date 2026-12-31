'use client';

import {
  createContext,
  useContext,
  useState,
  useTransition,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';
import { AlertApp } from './tagihin/alert-app';
import { ButtonApp } from './tagihin/button-app';
import { TextActionLink } from './tagihin/action-link';
import { cn } from './tagihin/cn';
import { checkFailure, runAgentCheck, uncertainCheck } from '@/lib/api/agent-checks';
import { loginHref } from '@/lib/api/auth';
import { ApiError } from '@/lib/client';
import type { AgentCheckResult } from '@/lib/types';

interface AgentCheckState {
  run: () => Promise<void>;
  busy: boolean;
  refreshing: boolean;
  error: string | null;
  result: AgentCheckResult | null;
  disabled: boolean;
}

const AgentCheckContext = createContext<AgentCheckState | null>(null);

function useAgentCheck(): AgentCheckState {
  const context = useContext(AgentCheckContext);
  if (!context) throw new Error('AgentCheckProvider is required');
  return context;
}

export function AgentCheckProvider({
  readsReady,
  children,
}: {
  readsReady: boolean;
  children: ReactNode;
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
    <AgentCheckContext.Provider value={{ run, busy, refreshing, error, result, disabled }}>
      {children}
    </AgentCheckContext.Provider>
  );
}

export function AgentCheckButton({
  label = 'Jalankan cek agent',
  className,
}: {
  label?: string;
  className?: string;
}) {
  const { run, busy, refreshing, disabled } = useAgentCheck();
  const pending = busy || refreshing;
  const text = busy ? 'Sedang mengevaluasi.' : refreshing ? 'Memuat data terbaru.' : label;

  return (
    <ButtonApp
      type="button"
      onClick={() => void run()}
      disabled={disabled}
      isLoading={pending}
      aria-busy={pending || undefined}
      className={cn('w-full min-w-[204px] tablet:w-auto', className)}
    >
      {text}
    </ButtonApp>
  );
}

export function AgentCheckTrigger({
  label = 'Jalankan cek agent',
  className,
}: {
  label?: string;
  className?: string;
}) {
  const { run, busy, refreshing, disabled } = useAgentCheck();
  const pending = busy || refreshing;
  const text = busy ? 'Sedang mengevaluasi.' : refreshing ? 'Memuat data terbaru.' : label;

  return (
    <ButtonApp
      type="button"
      variant="soft"
      onClick={() => void run()}
      disabled={disabled}
      isLoading={pending}
      aria-busy={pending || undefined}
      className={className}
    >
      {text}
    </ButtonApp>
  );
}

export function AgentCheckFeedback() {
  const { busy, refreshing, error, result } = useAgentCheck();
  const uncertain = error === uncertainCheck;
  if (!busy && !refreshing && !error && !result) return null;

  return (
    <div aria-live="polite" className="min-w-0">
      <p role="status" aria-atomic="true" className="sr-only">
        {busy ? 'Sedang mengevaluasi.' : refreshing ? 'Memuat data terbaru.' : ''}
      </p>
      {error ? (
        <AlertApp tone={uncertain ? 'warning' : 'danger'} title={error} className="mt-4" />
      ) : null}
      {result ? (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-row bg-accent-soft px-4 py-3 text-accent-ink motion-safe:animate-[agent-result-in_240ms_cubic-bezier(0.2,0.8,0.2,1)]">
          <span className="grid size-[34px] shrink-0 place-items-center rounded-[11px] bg-surface text-primary">
            <Check className="size-[17px]" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <p className="min-w-0 text-[0.875rem] leading-[1.45] font-semibold wrap-anywhere">
            Cek selesai.{' '}
            <span className="font-normal">
              {result.proposalCount} proposal dibuat, {result.discardedStaleCount} saran basi dibuang.
            </span>
          </p>
          {result.trace.length > 0 ? (
            <ul aria-label="Jejak alat agent" className="flex min-w-0 flex-wrap gap-x-2 gap-y-1.5">
              {result.trace.map((entry, index) => (
                <li
                  key={`${entry.tool}-${index}`}
                  className="inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 rounded-pill bg-surface px-2.5 py-1 text-caption leading-4 text-ink-secondary"
                >
                  <span className="font-mono wrap-anywhere">{entry.tool}</span>
                  <span className="font-mono text-ink-muted tabular-nums">{entry.durationMs} ms</span>
                  <span
                    className={cn(
                      'font-semibold',
                      entry.outcome === 'OK' ? 'text-success' : 'text-danger',
                    )}
                  >
                    {entry.outcome}
                  </span>
                  <span className="font-mono text-ink-muted tabular-nums">
                    {entry.recordCount} data
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          <TextActionLink href="/proposals?status=ADVISORY" className="ml-auto">
            Lihat saran agent
          </TextActionLink>
        </div>
      ) : null}
    </div>
  );
}
