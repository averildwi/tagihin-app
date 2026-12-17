'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  buttonClass,
  Card,
  dangerButtonClass,
  ErrorText,
  inputClass,
  secondaryButtonClass,
  SuccessText,
} from '@/components/ui';
import { apiFetch } from '@/lib/client';
import { errorMessage } from '@/lib/format';
import type { Proposal, ProposalApprovalResult } from '@/lib/types';

export function ProposalActions({ proposal }: { proposal: Proposal }) {
  const router = useRouter();
  const [dueOn, setDueOn] = useState(proposal.dueOn ?? '');
  const [emailSubject, setEmailSubject] = useState(
    proposal.emailSubject ?? '',
  );
  const [emailBody, setEmailBody] = useState(proposal.emailBody ?? '');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ProposalApprovalResult | null>(null);

  const editable =
    proposal.status === 'PENDING' &&
    (proposal.type === 'ISSUE_INVOICE' ||
      proposal.type === 'SEND_REMINDER');

  async function revise() {
    const body: Record<string, unknown> = { version: proposal.version };
    if (
      proposal.type === 'ISSUE_INVOICE' &&
      proposal.dueOnEditable &&
      dueOn &&
      dueOn !== (proposal.dueOn ?? '')
    ) {
      body.dueOn = dueOn;
    }
    if (emailSubject.trim() !== (proposal.emailSubject ?? '')) {
      body.emailSubject = emailSubject;
    }
    if (emailBody.trim() !== (proposal.emailBody ?? '')) {
      body.emailBody = emailBody;
    }
    if (Object.keys(body).length === 1) {
      setError('Ubah minimal satu field sebelum menyimpan revisi');
      return;
    }
    setBusy('revise');
    setError(null);
    setMessage(null);
    try {
      await apiFetch<Proposal>(`/proposals/${proposal.id}/revise`, {
        method: 'POST',
        body,
      });
      setMessage('Revisi tersimpan sebagai versi baru');
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function approve() {
    setBusy('approve');
    setError(null);
    setMessage(null);
    setResult(null);
    try {
      const approved = await apiFetch<ProposalApprovalResult>(
        `/proposals/${proposal.id}/approve`,
        { method: 'POST', body: { version: proposal.version } },
      );
      setResult(approved);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function skip() {
    setBusy('skip');
    setError(null);
    setMessage(null);
    try {
      await apiFetch<Proposal>(`/proposals/${proposal.id}/skip`, {
        method: 'POST',
        body: { version: proposal.version },
      });
      setMessage('Proposal dilewati');
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card className="space-y-4">
      {proposal.status === 'PENDING' ? (
        <>
          {editable ? (
            <div className="space-y-3">
              {proposal.type === 'ISSUE_INVOICE' ? (
                proposal.dueOnEditable ? (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Due date invoice
                    </label>
                    <input
                      type="date"
                      value={dueOn}
                      onChange={(event) => setDueOn(event.target.value)}
                      className={inputClass}
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      {proposal.dueOnSource === 'OWNER'
                        ? 'Tanggal ini diisi freelancer dan masih bisa direvisi sebelum approval.'
                        : 'Wajib diisi sebelum approval jika agreement belum punya due date.'}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                    Due date dikunci dari agreement:{' '}
                    <span className="font-medium text-slate-800">
                      {proposal.dueOn ?? '-'}
                    </span>
                  </div>
                )
              ) : null}
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Subject email
                </label>
                <input
                  value={emailSubject}
                  maxLength={200}
                  onChange={(event) => setEmailSubject(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Body email
                </label>
                <textarea
                  rows={8}
                  maxLength={5000}
                  value={emailBody}
                  onChange={(event) => setEmailBody(event.target.value)}
                  className={inputClass}
                />
              </div>
              <button
                type="button"
                onClick={revise}
                disabled={busy !== null}
                className={secondaryButtonClass}
              >
                {busy === 'revise' ? 'Menyimpan...' : 'Simpan revisi'}
              </button>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={approve}
              disabled={!proposal.canApprove || busy !== null}
              className={buttonClass}
            >
              {busy === 'approve' ? 'Memproses...' : 'Approve'}
            </button>
            <button
              type="button"
              onClick={skip}
              disabled={busy !== null}
              className={dangerButtonClass}
            >
              {busy === 'skip' ? 'Memproses...' : 'Skip'}
            </button>
            {!proposal.canApprove ? (
              <span className="self-center text-xs text-slate-500">
                Approval belum tersedia: lengkapi due date atau status proposal
                tidak dapat dieksekusi.
              </span>
            ) : null}
          </div>
        </>
      ) : null}

      <ErrorText message={error} />
      <SuccessText message={message} />
      {result ? (
        <div className="space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
          <p className="font-medium">
            Outcome: {result.outcome}
          </p>
          {result.invoiceId ? (
            <p>
              Invoice:{' '}
              <Link
                href={`/invoices/manage/${result.invoiceId}`}
                className="underline"
              >
                {result.invoiceId}
              </Link>
            </p>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
