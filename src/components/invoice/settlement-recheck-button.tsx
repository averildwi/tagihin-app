'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AlertApp } from '@/components/tagihin/alert-app';
import { ButtonApp } from '@/components/tagihin/button-app';
import { InlineNotice } from '@/components/tagihin/inline-notice';
import { checkFailure, runAgentCheck, uncertainCheck } from '@/lib/api/agent-checks';
import { loginHref } from '@/lib/api/auth';
import { ApiError } from '@/lib/client';
import type { AgentCheckResult } from '@/lib/types';

export function SettlementRecheckButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AgentCheckResult | null>(null);
  const pending = busy || refreshing;

  async function run() {
    if (pending) return;
    setBusy(true);
    setError(null);
    setResult(null);
    let shouldRefresh = true;
    try {
      setResult(await runAgentCheck());
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        window.location.replace(loginHref(window.location.pathname + window.location.search, true));
        return;
      }
      const message = checkFailure(err);
      setError(message);
      if (message !== uncertainCheck) shouldRefresh = false;
    } finally {
      setBusy(false);
    }
    if (shouldRefresh) startRefresh(() => router.refresh());
  }

  return (
    <div className="flex w-full flex-col items-stretch gap-3 tablet:w-auto tablet:items-end">
      <ButtonApp
        type="button"
        onClick={() => void run()}
        disabled={pending}
        isLoading={pending}
        aria-busy={pending || undefined}
        className="w-full min-w-[204px] tablet:w-auto"
      >
        {busy ? 'Sedang mengevaluasi…' : refreshing ? 'Memuat data terbaru.' : 'Jalankan cek agent'}
      </ButtonApp>
      {error ? (
        <AlertApp
          tone={error === uncertainCheck ? 'warning' : 'danger'}
          title={error}
          className="text-left tablet:max-w-[26rem]"
        />
      ) : null}
      {result ? (
        <InlineNotice tone="success" className="text-left">
          Cek selesai. {result.proposalCount} proposal dibuat, {result.discardedStaleCount} saran
          basi dibuang.
        </InlineNotice>
      ) : null}
      <p role="status" className="sr-only">
        {busy ? 'Sedang mengevaluasi.' : refreshing ? 'Memuat data terbaru.' : ''}
      </p>
    </div>
  );
}
