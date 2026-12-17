'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  buttonClass,
  ErrorText,
  inputClass,
  secondaryButtonClass,
} from '@/components/ui';
import { apiFetch } from '@/lib/client';
import { errorMessage, todayWib } from '@/lib/format';
import type { Invoice, Milestone } from '@/lib/types';

export function MilestoneAction({ milestone }: { milestone: Milestone }) {
  const router = useRouter();
  const [dueOn, setDueOn] = useState(milestone.agreedDueOn ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function confirmProgress() {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await apiFetch<Milestone>(
        `/milestones/${milestone.id}/confirm-progress`,
        { method: 'POST' },
      );
      setMessage('Progres dikonfirmasi');
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function issueInvoice() {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const body = dueOn ? { dueOn } : {};
      const invoice = await apiFetch<Invoice>(
        `/milestones/${milestone.id}/issue-invoice`,
        { method: 'POST', body },
      );
      setMessage(`Invoice ${invoice.reference} diterbitkan`);
      router.push(`/invoices/manage/${invoice.id}`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {milestone.status === 'BLOCKED' &&
      milestone.trigger === 'PROGRESS' ? (
        <button
          type="button"
          disabled={busy}
          onClick={confirmProgress}
          className={secondaryButtonClass}
        >
          Konfirmasi progres
        </button>
      ) : null}
      {milestone.status === 'READY' ? (
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label className="mb-1 block text-xs text-slate-500">
              Due date invoice
            </label>
            <input
              type="date"
              value={dueOn}
              min={todayWib(-3650)}
              disabled={Boolean(milestone.agreedDueOn)}
              onChange={(event) => setDueOn(event.target.value)}
              className={`${inputClass} w-40`}
            />
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={issueInvoice}
            className={buttonClass}
          >
            {busy ? 'Memproses...' : 'Terbitkan invoice'}
          </button>
        </div>
      ) : null}
      <ErrorText message={error} />
      {message ? (
        <p className="text-xs text-emerald-700">{message}</p>
      ) : null}
    </div>
  );
}
