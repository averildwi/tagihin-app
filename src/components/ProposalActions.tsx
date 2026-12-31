'use client';

import { useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ProposalDecisionPanel, type ProposalDecision } from './proposal-decision-panel';
import {
  ProposalReviewForm,
  type ProposalDraft,
  type ProposalField,
  type ProposalFieldErrors,
} from './proposal-review-form';
import { ProposalFactList } from './proposal-review-content';
import { AlertApp } from './tagihin/alert-app';
import { BadgeApp } from './tagihin/badge-app';
import { ButtonApp } from './tagihin/button-app';
import { CardApp } from './tagihin/card-app';
import { StatusBadge, proposalTypeLabel } from './tagihin/status-badge';
import { TextActionLink } from './tagihin/action-link';
import { loginHref } from '@/lib/api/auth';
import { ApiError, ProtocolError } from '@/lib/api/errors';
import {
  approveProposal,
  isProposal,
  needsProposalReload,
  proposalChanged,
  proposalPath,
  updateProposal,
  type RevisionInput,
} from '@/lib/api/proposals';
import { apiFetch } from '@/lib/client';
import { formatDateTime, statusLabel } from '@/lib/format';
import type { AuditEvent, Paginated, Proposal } from '@/lib/types';

const decisions: Partial<Record<Proposal['type'], ProposalDecision>> = {
  ISSUE_INVOICE: [
    'Setujui penerbitan dan email',
    'Invoice akan diterbitkan dan email versi ini diajukan ke penyedia.',
  ],
  SEND_REMINDER: [
    'Setujui pengiriman pengingat',
    'Email pengingat versi ini akan diajukan ke penyedia.',
  ],
  SETTLE_PAYMENT: [
    'Setujui pencatatan pembayaran',
    'Pembayaran terdeteksi akan dicatat dan invoice ditandai lunas.',
  ],
};

type Field = ProposalField;
type Action = 'revise' | 'approve' | 'skip' | 'reload';
type Feedback = { message: string; error?: boolean; reload?: boolean };

const revisionKey = (proposal: Proposal) => `${proposal.version}:${proposal.status}`;

function fieldElementId(field: Field): string {
  if (field === 'dueOn') return 'proposal-due';
  if (field === 'emailSubject') return 'proposal-subject';
  return 'proposal-body';
}

function outcomeDescription(proposal: Proposal, email: boolean): string | undefined {
  if (proposal.status === 'EXECUTED' && email) {
    return 'Invoice sudah terbit dan link publiknya bisa dibagikan. Email belum tentu sudah masuk ke kotak masuk penerima.';
  }
  if (proposal.status === 'EXECUTED' && proposal.type === 'SETTLE_PAYMENT') {
    return 'Pembayaran tercatat dan invoice ditandai lunas.';
  }
  if (proposal.status === 'FAILED') {
    return 'Invoice tetap bisa dibagikan; email tidak dikirim ulang dari halaman ini.';
  }
  if (proposal.status === 'UNCONFIRMED') {
    return 'Periksa invoice dan riwayat; email tidak dikirim ulang dari halaman ini.';
  }
  if (proposal.status === 'APPROVED') {
    return 'Tindakan sedang diproses. Hasil akhir akan tampil di status proposal ini.';
  }
  if (proposal.status === 'SKIPPED') {
    return proposal.type === 'SETTLE_PAYMENT'
      ? 'Pembayaran tetap terdeteksi dan belum dicatat melalui proposal ini.'
      : 'Tidak ada invoice atau email yang dikirim dari proposal ini.';
  }
  if (proposal.status === 'CANCELLED') {
    return 'Proposal dibatalkan dan tidak dijalankan.';
  }
  return undefined;
}

export function ProposalActions({
  proposal,
  auditPath,
  history,
}: {
  proposal: Proposal;
  auditPath: string;
  history: ReactNode;
}) {
  const router = useRouter();
  const [accepted, setAccepted] = useState<{ base: Proposal; proposal: Proposal }>();
  const [feedback, setFeedback] = useState<Feedback>();
  const [refreshing, refresh] = useTransition();
  const current = accepted?.base === proposal ? accepted.proposal : proposal;
  const invoiceId =
    current.invoiceId ??
    (accepted && revisionKey(accepted.proposal) === revisionKey(current)
      ? accepted.proposal.invoiceId
      : null);

  return (
    <ProposalReview
      key={revisionKey(current)}
      proposal={current}
      invoiceId={invoiceId}
      auditPath={auditPath}
      history={history}
      feedback={feedback}
      setFeedback={setFeedback}
      refreshing={refreshing}
      onPersisted={(next, focus) => {
        setAccepted({ base: proposal, proposal: next });
        if (focus) {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              const heading = document.getElementById('proposal-preview-title');
              if (heading) {
                heading.setAttribute('tabindex', '-1');
                heading.focus();
              }
            });
          });
        }
        refresh(() => router.refresh());
      }}
    />
  );
}

function ProposalReview({
  proposal,
  invoiceId,
  auditPath,
  history,
  feedback,
  setFeedback,
  refreshing,
  onPersisted,
}: {
  proposal: Proposal;
  invoiceId: string | null;
  auditPath: string;
  history: ReactNode;
  feedback?: Feedback;
  setFeedback: (feedback?: Feedback) => void;
  refreshing: boolean;
  onPersisted: (proposal: Proposal, focusPreview: boolean) => void;
}) {
  const router = useRouter();
  const inFlight = useRef(false);
  const [busy, setBusy] = useState<Action>();
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<ProposalFieldErrors>({});
  const [draft, setDraft] = useState<ProposalDraft>({
    dueOn: proposal.dueOn ?? '',
    emailSubject: proposal.emailSubject ?? '',
    emailBody: proposal.emailBody ?? '',
  });

  const issuance = proposal.type === 'ISSUE_INVOICE';
  const email = issuance || proposal.type === 'SEND_REMINDER';
  const advisory =
    proposal.status === 'ADVISORY' || proposal.type === 'WAIT' || proposal.type === 'NEEDS_CONTEXT';
  const decision = advisory ? null : (decisions[proposal.type] ?? null);
  const pending = Boolean(decision && proposal.status === 'PENDING');
  const editable = pending && email;
  const dateEditable =
    editable && issuance && proposal.dueOnEditable && proposal.dueOnSource !== 'AGREED';
  const missingDate = issuance && !proposal.dueOn;

  const changes: RevisionInput = { version: proposal.version };
  if (dateEditable && draft.dueOn !== (proposal.dueOn ?? '')) changes.dueOn = draft.dueOn;
  if (editable && draft.emailSubject !== (proposal.emailSubject ?? '')) {
    changes.emailSubject = draft.emailSubject;
  }
  if (editable && draft.emailBody !== (proposal.emailBody ?? '')) {
    changes.emailBody = draft.emailBody;
  }
  const dirty = Object.keys(changes).length > 1;
  const canSave = editable && (dirty || (dateEditable && missingDate && !draft.dueOn));
  const working = Boolean(busy || refreshing);
  const locked = working || Boolean(feedback?.reload);
  const canApprove =
    pending && proposal.canApprove && !missingDate && !dirty && !editing && !locked;

  function showFieldErrors(next: ProposalFieldErrors) {
    setErrors(next);
    if (next.emailSubject || next.emailBody) setEditing(true);
    const first = (['dueOn', 'emailSubject', 'emailBody'] as const).find((field) => next[field]);
    if (first) {
      requestAnimationFrame(() => document.getElementById(fieldElementId(first))?.focus());
    }
  }

  async function submit(action: Action) {
    if (inFlight.current || (action !== 'reload' && (!pending || locked))) return;
    if (action === 'approve' && !canApprove) return;
    if (action === 'revise') {
      if (!editable || (!dirty && !canSave)) return;
      const invalid: ProposalFieldErrors = {};
      if (dateEditable && !draft.dueOn) invalid.dueOn = 'Jatuh tempo invoice wajib diisi.';
      if (changes.emailSubject !== undefined && !draft.emailSubject.trim()) {
        invalid.emailSubject = 'Isi subjek email.';
      }
      if (changes.emailBody !== undefined && !draft.emailBody.trim()) {
        invalid.emailBody = 'Isi email.';
      }
      if (Object.keys(invalid).length) {
        showFieldErrors(invalid);
        return;
      }
    }

    inFlight.current = true;
    setBusy(action);
    if (action !== 'reload') setFeedback(undefined);
    setErrors({});
    try {
      if (action === 'reload') {
        const latest = await apiFetch<Proposal>(proposalPath(proposal.id));
        const audit = await apiFetch<Paginated<AuditEvent>>(auditPath).catch((error: unknown) => {
          if (error instanceof ApiError && error.status === 401) throw error;
          return null;
        });
        if (!isProposal(latest) || latest.id !== proposal.id || !audit?.meta) {
          throw new ProtocolError(200, 'GET');
        }
        setDraft({
          dueOn: latest.dueOn ?? '',
          emailSubject: latest.emailSubject ?? '',
          emailBody: latest.emailBody ?? '',
        });
        setEditing(false);
        setFeedback({
          message: `Versi ${latest.version} dimuat ulang. ${statusLabel(latest.status, latest.type)}.`,
        });
        onPersisted(latest, true);
      } else if (action === 'approve') {
        const result = await approveProposal(proposal.id, proposal.version);
        setFeedback({ message: statusLabel(result.outcome, proposal.type) });
        onPersisted(
          { ...result.proposal, invoiceId: result.invoiceId ?? result.proposal.invoiceId },
          true,
        );
      } else {
        const saved = await updateProposal(
          proposal.id,
          action,
          action === 'revise' ? changes : { version: proposal.version },
        );
        setFeedback({
          message:
            action === 'revise'
              ? `Revisi tersimpan sebagai versi ${saved.version}. Tinjau versi tersimpan sebelum menyetujui.`
              : 'Proposal dilewati.',
        });
        onPersisted(saved, true);
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        window.location.replace(loginHref(window.location.pathname + window.location.search, true));
        return;
      }
      if (error instanceof ApiError && [403, 404].includes(error.status)) {
        setFeedback({
          error: true,
          reload: true,
          message: 'Proposal tidak bisa diakses. Muat ulang untuk memeriksa statusnya.',
        });
        router.refresh();
        return;
      }
      if (action === 'reload') {
        setFeedback({
          error: true,
          reload: true,
          message: 'Proposal dan riwayat belum bisa diperiksa. Coba muat ulang lagi.',
        });
        return;
      }
      const fieldErrors: ProposalFieldErrors = {};
      if (error instanceof ApiError && action === 'revise') {
        for (const { field, message } of error.issues) {
          if (
            field === 'emailSubject' ||
            field === 'emailBody' ||
            (field === 'dueOn' && dateEditable)
          ) {
            fieldErrors[field] ??= message;
          }
        }
      }
      showFieldErrors(fieldErrors);
      const reload = needsProposalReload(error);
      const uncertain = !(error instanceof ApiError) || error.status >= 500;
      setFeedback({
        error: true,
        reload,
        message: uncertain
          ? 'Hasil tindakan belum bisa dipastikan. Muat ulang untuk memeriksa proposal dan riwayat.'
          : reload
            ? proposalChanged
            : error instanceof ApiError && typeof error.message === 'string'
              ? error.message
              : 'Tindakan belum bisa diproses.',
      });
    } finally {
      inFlight.current = false;
      setBusy(undefined);
    }
  }

  function onChange(field: Field, value: string) {
    setDraft((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: undefined }));
  }

  function revise(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit('revise');
  }

  const approvalHelp = dirty
    ? 'Persetujuan dinonaktifkan. Simpan revisi dan tinjau versi terbaru terlebih dahulu.'
    : feedback?.reload
      ? 'Periksa kembali proposal dan riwayat sebelum mengambil keputusan.'
      : missingDate
        ? 'Isi dan simpan tanggal jatuh tempo sebelum menyetujui.'
        : !proposal.canApprove
          ? 'Versi tersimpan ini belum bisa disetujui.'
          : editing
            ? 'Tutup editor untuk meninjau versi tersimpan sebelum menyetujui.'
            : decision
              ? decision[1]
              : '';

  const isOutcome =
    !pending &&
    !advisory &&
    ['APPROVED', 'EXECUTED', 'FAILED', 'UNCONFIRMED', 'SKIPPED', 'CANCELLED'].includes(
      proposal.status,
    );

  let banner: {
    tone: 'success' | 'warning' | 'danger';
    title: string;
    description?: string;
    reload?: boolean;
  } | null = null;
  if (feedback?.reload) {
    banner = {
      tone: 'warning',
      title: feedback.message,
      description:
        feedback.message === proposalChanged
          ? 'Versi atau fakta proposal ini sudah tidak berlaku. Muat ulang untuk melihat versi terbaru sebelum mengambil keputusan.'
          : 'Muat ulang proposal dan riwayat terbaru sebelum mencoba lagi.',
      reload: true,
    };
  } else if (feedback?.error) {
    banner = { tone: 'danger', title: feedback.message };
  } else if (feedback) {
    banner = {
      tone: 'success',
      title: feedback.message,
      description: outcomeDescription(proposal, email),
    };
  } else if (isOutcome) {
    banner = {
      tone:
        proposal.status === 'FAILED'
          ? 'danger'
          : ['UNCONFIRMED', 'SKIPPED', 'CANCELLED'].includes(proposal.status)
            ? 'warning'
            : 'success',
      title: statusLabel(proposal.status, proposal.type),
      description: outcomeDescription(proposal, email),
    };
  }

  let bannerAction: ReactNode = null;
  if (banner?.reload) {
    bannerAction = (
      <ButtonApp
        variant="soft"
        isLoading={busy === 'reload'}
        disabled={working}
        onClick={() => void submit('reload')}
      >
        Muat ulang versi terbaru
      </ButtonApp>
    );
  } else if (
    banner &&
    invoiceId &&
    ['APPROVED', 'EXECUTED', 'FAILED', 'UNCONFIRMED'].includes(proposal.status)
  ) {
    bannerAction = (
      <ButtonApp asChild>
        <Link href={`/invoices/manage/${encodeURIComponent(invoiceId)}`} prefetch={false}>
          Buka invoice
          <ArrowRight className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
        </Link>
      </ButtonApp>
    );
  }

  const evidenceCard = (
    <CardApp id="proposal-evidence" title="Alasan dan bukti" className="min-w-0">
      <div>
        <p className="mb-1.5 text-[0.8125rem] leading-[1.35] font-[550] text-ink-muted">Alasan</p>
        <p className="text-[0.9375rem] leading-[1.55] text-ink wrap-anywhere">{proposal.reason}</p>
      </div>
      <div className="mt-4 border-t border-divider pt-4">
        <p className="mb-2 text-[0.8125rem] leading-[1.35] font-[550] text-ink-muted">Bukti</p>
        <ProposalFactList facts={proposal.facts} />
      </div>
      {!advisory && invoiceId ? (
        <div className="mt-4">
          <TextActionLink href={`/invoices/manage/${encodeURIComponent(invoiceId)}`}>
            Buka invoice
          </TextActionLink>
        </div>
      ) : null}
      {!advisory && proposal.approvedAt ? (
        <p className="mt-3 text-caption leading-4 text-ink-muted">
          Disetujui {formatDateTime(proposal.approvedAt)}
        </p>
      ) : null}
    </CardApp>
  );

  return (
    <div className="page-enter">
      <div className="-ml-3 mb-3.5">
        <ButtonApp variant="ghost" asChild>
          <Link href="/proposals" prefetch={false}>
            <ArrowLeft className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
            Semua proposal
          </Link>
        </ButtonApp>
      </div>

      {banner ? (
        <div className="mb-5">
          <AlertApp
            tone={banner.tone}
            title={banner.title}
            description={banner.description}
            action={bannerAction}
          />
        </div>
      ) : null}

      <header className="mb-5 flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between max-[739.98px]:mb-[18px]">
        <div className="min-w-0">
          <p className="mb-2 font-mono text-caption leading-4 font-medium tracking-[0.07em] text-ink-muted uppercase">
            Tinjau proposal
          </p>
          <h1 className="text-[1.625rem] leading-[1.12] font-[650] tracking-[-0.03em] text-ink tablet:text-h1">
            Tinjau proposal
          </h1>
          <p className="mt-2 max-w-[58ch] text-[0.90625rem] leading-[1.5] text-ink-muted wrap-anywhere">
            {proposalTypeLabel(proposal.type)} · Versi {proposal.version} ·{' '}
            {statusLabel(proposal.status, proposal.type)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 tablet:shrink-0">
          {dirty && pending ? <BadgeApp tone="warning">Perubahan belum disimpan</BadgeApp> : null}
          <StatusBadge value={proposal.status} proposalType={proposal.type} />
        </div>
      </header>

      {advisory ? (
        <div className="flex flex-col gap-5">
          {evidenceCard}
          {history}
        </div>
      ) : (
        <div className="grid items-start gap-5 min-[1100px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-5 min-[1100px]:col-start-1 min-[1100px]:row-start-1">
            {evidenceCard}
            <ProposalReviewForm
              proposal={proposal}
              draft={draft}
              errors={errors}
              editing={editing}
              locked={locked}
              dirty={dirty}
              canSave={canSave}
              editable={editable}
              dateEditable={dateEditable}
              missingDate={missingDate}
              issuance={issuance}
              email={email}
              busy={busy}
              onChange={onChange}
              onToggleEditing={() => setEditing((open) => !open)}
              onSubmit={revise}
            />
          </div>
          {decision ? (
            <aside className="min-w-0 min-[1100px]:col-start-2 min-[1100px]:row-start-1">
              <ProposalDecisionPanel
                proposal={proposal}
                decision={decision}
                pending={pending}
                canApprove={canApprove}
                approvalHelp={approvalHelp}
                locked={locked}
                onApprove={() => submit('approve')}
                onSkip={() => submit('skip')}
              />
            </aside>
          ) : null}
          <div className="min-w-0 min-[1100px]:col-start-1 min-[1100px]:row-start-2">{history}</div>
        </div>
      )}
    </div>
  );
}
