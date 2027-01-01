'use client';

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AlertApp } from './tagihin/alert-app';
import { ButtonApp } from './tagihin/button-app';
import { Field, fieldDescribedBy } from './tagihin/field';
import { InputApp } from './tagihin/input-app';
import { StatusBadge } from './tagihin/status-badge';
import { TextActionLink } from './tagihin/action-link';
import { AUTH_COPY, loginHref } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/errors';
import {
  AMBIGUOUS_WRITE,
  MILESTONE_CHANGED,
  confirmMilestoneProgress,
  issueInvoiceFieldErrors,
  issueMilestoneInvoice,
} from '@/lib/api/milestones';
import { formatDate, formatIdr, formatWibDate } from '@/lib/format';
import type { Milestone } from '@/lib/types';

type Notice = { tone: 'success' | 'danger'; message: string };
type Pending = 'confirm' | 'issue' | 'leaving' | null;

export function MilestoneRow({ milestone }: { milestone: Milestone }) {
  const router = useRouter();
  const [pending, setPending] = useState<Pending>(null);
  const [refreshing, startRefresh] = useTransition();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [dueOn, setDueOn] = useState(() => milestone.agreedDueOn ?? '');
  const [dueError, setDueError] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ id: string; seq: number } | null>(null);
  const inFlight = useRef(false);
  const locked = pending !== null || refreshing;

  const id = milestone.id;
  const confirmHelpId = `milestone-${id}-confirm-help`;
  const dueId = `issue-due-${id}`;
  const agreedId = `issue-agreed-${id}`;
  const submitId = `issue-submit-${id}`;
  const panelId = `issue-panel-${id}`;
  const triggerId = `issue-trigger-${id}`;

  const showConfirmProgress =
    milestone.trigger === 'PROGRESS' &&
    !milestone.progressConfirmedAt &&
    milestone.status === 'BLOCKED';
  const showIssue = milestone.status === 'READY';
  const invoiceId = milestone.status === 'INVOICED' ? milestone.invoiceId : null;
  const panelOpen = confirmOpen && showIssue;
  const agreedDueOn = milestone.agreedDueOn ?? null;

  useEffect(() => {
    if (!focusRequest) return;
    document.getElementById(focusRequest.id)?.focus();
  }, [focusRequest]);

  function requestFocus(fieldId: string) {
    setFocusRequest((current) => ({ id: fieldId, seq: (current?.seq ?? 0) + 1 }));
  }

  function reread() {
    startRefresh(() => router.refresh());
  }

  function redirectToLogin() {
    window.location.replace(loginHref(window.location.pathname + window.location.search, true));
  }

  function openIssue() {
    setConfirmOpen(true);
    setDueError(null);
    setNotice(null);
    setDueOn(agreedDueOn ?? '');
    requestFocus(agreedDueOn ? submitId : dueId);
  }

  function closeIssue() {
    if (locked) return;
    setConfirmOpen(false);
    setDueError(null);
    setNotice(null);
    window.setTimeout(() => document.getElementById(triggerId)?.focus(), 0);
  }

  async function confirmProgress() {
    if (inFlight.current || locked) return;
    inFlight.current = true;
    setNotice(null);
    setPending('confirm');
    try {
      await confirmMilestoneProgress(id);
      setNotice({ tone: 'success', message: 'Progres dikonfirmasi.' });
      reread();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          redirectToLogin();
          return;
        }
        if (error.status === 429) {
          setNotice({ tone: 'danger', message: AUTH_COPY.tooManyAttempts });
          return;
        }
        if (error.status === 400 || error.status === 403 || error.status === 404) {
          setNotice({ tone: 'danger', message: MILESTONE_CHANGED });
          reread();
          return;
        }
      }
      setNotice({ tone: 'danger', message: AMBIGUOUS_WRITE });
      reread();
    } finally {
      inFlight.current = false;
      setPending(null);
    }
  }

  async function issueInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || locked || !showIssue) return;
    inFlight.current = true;
    setDueError(null);
    setNotice(null);
    setPending('issue');
    const due = agreedDueOn ?? (dueOn || undefined);
    try {
      const invoice = await issueMilestoneInvoice(id, due);
      setPending('leaving');
      router.push(`/invoices/manage/${encodeURIComponent(invoice.id)}`);
    } catch (error) {
      setPending(null);
      if (error instanceof ApiError) {
        if (error.status === 401) {
          redirectToLogin();
          return;
        }
        if (error.status === 429) {
          setNotice({ tone: 'danger', message: AUTH_COPY.tooManyAttempts });
          return;
        }
        if (error.status === 400 && error.issues.length > 0) {
          const mapped = issueInvoiceFieldErrors(error.issues, Boolean(agreedDueOn));
          if (mapped.dueOn) {
            setDueError(mapped.dueOn);
            requestFocus(agreedDueOn ? agreedId : dueId);
            return;
          }
        }
        if (error.status === 400) {
          setNotice({
            tone: 'danger',
            message: typeof error.message === 'string' ? error.message : AUTH_COPY.checkFields,
          });
          reread();
          return;
        }
        if (error.status === 409) {
          setNotice({ tone: 'danger', message: 'Milestone ini sudah ditagih.' });
          reread();
          return;
        }
        if (error.status === 403 || error.status === 404) {
          setNotice({ tone: 'danger', message: MILESTONE_CHANGED });
          reread();
          return;
        }
      }
      setNotice({ tone: 'danger', message: AMBIGUOUS_WRITE });
      reread();
    } finally {
      inFlight.current = false;
    }
  }

  const issuing = pending === 'issue' || pending === 'leaving';
  const liveStatus =
    pending === 'confirm'
      ? 'Mengonfirmasi progres.'
      : issuing
        ? 'Menerbitkan invoice.'
        : refreshing
          ? 'Memuat ulang project.'
          : '';

  return (
    <li className="py-4">
      <div className="grid gap-4 min-[1024px]:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] min-[1024px]:items-start min-[1024px]:gap-x-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <h3 className="text-[0.9375rem] leading-[1.35] font-semibold tracking-[-0.005em] text-ink wrap-anywhere">
              {milestone.label}
            </h3>
            <StatusBadge value={milestone.status} />
          </div>
          <p className="mt-1.5 text-[0.9375rem] leading-[1.35] font-[620] text-ink tabular-nums">
            {formatIdr(milestone.amountIdr)}
          </p>
          <div className="mt-2 flex flex-col gap-1 text-small leading-[1.45] text-ink-muted">
            {milestone.trigger === 'DATE' ? (
              <p>
                Siap pada{' '}
                <b className="font-medium text-ink-secondary tabular-nums">
                  {formatDate(milestone.readyOn)}
                </b>
              </p>
            ) : (
              <>
                <p className="wrap-anywhere">
                  <span className="font-medium text-ink-secondary">Syarat progres:</span>{' '}
                  {milestone.progressCondition || '-'}
                </p>
                {milestone.progressConfirmedAt ? (
                  <p>
                    Progres dikonfirmasi{' '}
                    <b className="font-medium text-ink-secondary tabular-nums">
                      {formatWibDate(milestone.progressConfirmedAt)}
                    </b>
                  </p>
                ) : null}
              </>
            )}
            {agreedDueOn ? (
              <p>
                Jatuh tempo disepakati{' '}
                <b className="font-medium text-ink-secondary tabular-nums">
                  {formatDate(agreedDueOn)}
                </b>
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-2 min-[1024px]:items-end">
          {!panelOpen && notice ? (
            <AlertApp tone={notice.tone} title={notice.message} className="w-full" />
          ) : null}

          {showConfirmProgress ? (
            <>
              <ButtonApp
                type="button"
                variant="ghost"
                disabled={locked}
                isLoading={pending === 'confirm'}
                aria-busy={pending === 'confirm' || undefined}
                aria-describedby={confirmHelpId}
                onClick={() => void confirmProgress()}
                className="w-full min-[1024px]:w-auto"
              >
                {pending === 'confirm' ? 'Mengonfirmasi…' : 'Konfirmasi progres'}
              </ButtonApp>
              <p
                id={confirmHelpId}
                className="max-w-[36ch] text-[0.8125rem] leading-[1.45] text-ink-muted min-[1024px]:text-right"
              >
                Menandai progres selesai membuka kesiapan tagih. Tidak menerbitkan invoice atau
                mengirim email.
              </p>
            </>
          ) : null}

          {showIssue && !confirmOpen ? (
            <ButtonApp
              id={triggerId}
              type="button"
              variant="ghost"
              disabled={locked}
              onClick={openIssue}
              className="w-full min-[1024px]:w-auto"
            >
              Terbitkan invoice
            </ButtonApp>
          ) : null}

          {invoiceId ? (
            <TextActionLink
              href={`/invoices/manage/${encodeURIComponent(invoiceId)}`}
              edge="end"
              className="min-[1024px]:-mr-3"
            >
              Buka invoice
            </TextActionLink>
          ) : null}
        </div>
      </div>

      {panelOpen ? (
        <div id={panelId} className="mt-4 rounded-[0.875rem] bg-surface-muted px-4 py-4">
          <form
            onSubmit={issueInvoice}
            noValidate
            aria-label={`Terbitkan invoice untuk ${milestone.label}`}
            className="flex flex-col gap-3"
          >
            <div className="grid grid-cols-1 items-start gap-x-6 gap-y-3 tablet:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
              {agreedDueOn ? (
                <Field
                  id={agreedId}
                  label="Jatuh tempo sesuai kesepakatan"
                  error={dueError}
                  helper="Tanggal mengikuti kesepakatan dan tidak diubah di sini."
                >
                  <InputApp
                    id={agreedId}
                    value={formatDate(agreedDueOn)}
                    readOnly
                    aria-readonly="true"
                    aria-invalid={Boolean(dueError)}
                    aria-describedby={fieldDescribedBy(agreedId, {
                      error: dueError,
                      helper: 'Tanggal mengikuti kesepakatan dan tidak diubah di sini.',
                    })}
                  />
                </Field>
              ) : (
                <Field id={dueId} label="Jatuh tempo invoice" error={dueError}>
                  <InputApp
                    id={dueId}
                    name="dueOn"
                    type="date"
                    value={dueOn}
                    onChange={(event) => {
                      setDueOn(event.target.value);
                      setDueError(null);
                    }}
                    disabled={locked}
                    required
                    aria-invalid={Boolean(dueError)}
                    aria-describedby={fieldDescribedBy(dueId, { error: dueError })}
                  />
                </Field>
              )}

              <div className="flex min-w-0 flex-col gap-2">
                <p className="text-small leading-[1.45] text-ink-muted">
                  Invoice terbit dengan link publik. Email tidak dikirim otomatis.
                </p>
                {notice ? <AlertApp tone={notice.tone} title={notice.message} /> : null}
                <div className="flex flex-col-reverse gap-2 tablet:flex-row tablet:items-center">
                  <ButtonApp type="button" variant="ghost" onClick={closeIssue} disabled={locked}>
                    Batal
                  </ButtonApp>
                  <ButtonApp
                    id={submitId}
                    type="submit"
                    variant="soft"
                    disabled={locked}
                    isLoading={issuing}
                    aria-busy={issuing || undefined}
                    className="w-full tablet:w-auto"
                  >
                    {issuing ? 'Menerbitkan…' : 'Terbitkan invoice'}
                  </ButtonApp>
                </div>
              </div>
            </div>
          </form>
        </div>
      ) : null}

      <p role="status" className="sr-only">
        {liveStatus}
      </p>
    </li>
  );
}
