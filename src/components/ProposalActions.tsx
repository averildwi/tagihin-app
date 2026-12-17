'use client';

import { useId, useRef, useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ConfirmDialog } from './confirm-dialog';
import { ProposalFacts, SavedEmail, proposalGrid, proposalPanel } from './proposal-review-content';
import { Badge, ErrorText, buttonClass, inputClass, secondaryButtonClass, textLinkClass } from './ui';
import { loginHref } from '@/lib/api/auth';
import { ApiError, ProtocolError } from '@/lib/api/errors';
import { approveProposal, isProposal, needsProposalReload, proposalChanged, proposalPath, updateProposal, type RevisionInput } from '@/lib/api/proposals';
import { apiFetch } from '@/lib/client';
import { formatDate, formatDateTime, statusLabel } from '@/lib/format';
import type { AuditEvent, Paginated, Proposal } from '@/lib/types';

const decisions = {
  ISSUE_INVOICE: ['Setujui penerbitan dan email', 'Invoice akan diterbitkan dan email versi ini diajukan ke penyedia.'],
  SEND_REMINDER: ['Setujui pengiriman pengingat', 'Email pengingat versi ini akan diajukan ke penyedia.'],
  SETTLE_PAYMENT: ['Setujui pencatatan pembayaran', 'Pembayaran terdeteksi akan dicatat dan invoice ditandai lunas.'],
} as const;

const fields = ['dueOn', 'emailSubject', 'emailBody'] as const;
type Field = typeof fields[number];
type FieldErrors = Partial<Record<Field, string>>;
type Action = 'revise' | 'approve' | 'skip' | 'reload';
type Feedback = { message: string; error?: boolean; reload?: boolean };
const revisionKey = (proposal: Proposal) => `${proposal.version}:${proposal.status}`;

export function ProposalActions({ proposal, auditPath }: { proposal: Proposal; auditPath: string }) {
  const router = useRouter();
  const [accepted, setAccepted] = useState<{ base: Proposal; proposal: Proposal }>();
  const [feedback, setFeedback] = useState<Feedback>();
  const [refreshing, refresh] = useTransition();
  const focusPreview = useRef(false);
  const current = accepted?.base === proposal ? accepted.proposal : proposal;
  const invoiceId = current.invoiceId ?? (accepted && revisionKey(accepted.proposal) === revisionKey(current) ? accepted.proposal.invoiceId : null);

  return (
    <Review
      key={revisionKey(current)} proposal={current} invoiceId={invoiceId} auditPath={auditPath}
      feedback={feedback} setFeedback={setFeedback} refreshing={refreshing}
      previewRef={(node) => {
        if (node && focusPreview.current) {
          focusPreview.current = false;
          node.focus();
        }
      }}
      onPersisted={(next, focus) => {
        focusPreview.current = focus;
        setAccepted({ base: proposal, proposal: next });
        refresh(() => router.refresh());
      }}
    />
  );
}

function Review({ proposal, invoiceId, auditPath, feedback, setFeedback, refreshing, previewRef, onPersisted }: {
  proposal: Proposal;
  invoiceId: string | null;
  auditPath: string;
  feedback?: Feedback;
  setFeedback: (feedback?: Feedback) => void;
  refreshing: boolean;
  previewRef: (node: HTMLHeadingElement | null) => void;
  onPersisted: (proposal: Proposal, focusPreview: boolean) => void;
}) {
  const router = useRouter();
  const id = useId();
  const decisionHeading = useRef<HTMLHeadingElement>(null);
  const inFlight = useRef(false);
  const [busy, setBusy] = useState<Action>();
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [draft, setDraft] = useState({
    dueOn: proposal.dueOn ?? '', emailSubject: proposal.emailSubject ?? '', emailBody: proposal.emailBody ?? '',
  });

  const issuance = proposal.type === 'ISSUE_INVOICE';
  const email = issuance || proposal.type === 'SEND_REMINDER';
  const advisory = proposal.status === 'ADVISORY' || proposal.type === 'WAIT' || proposal.type === 'NEEDS_CONTEXT';
  const decision = !advisory && decisions[proposal.type as keyof typeof decisions];
  const pending = Boolean(decision && proposal.status === 'PENDING');
  const editable = pending && email;
  const dateEditable = editable && issuance && proposal.dueOnEditable && proposal.dueOnSource !== 'AGREED';
  const missingDate = issuance && !proposal.dueOn;
  const changes: RevisionInput = { version: proposal.version };
  if (dateEditable && draft.dueOn !== (proposal.dueOn ?? '')) changes.dueOn = draft.dueOn;
  if (editable && draft.emailSubject !== (proposal.emailSubject ?? '')) changes.emailSubject = draft.emailSubject;
  if (editable && draft.emailBody !== (proposal.emailBody ?? '')) changes.emailBody = draft.emailBody;
  const dirty = Object.keys(changes).length > 1;
  const working = Boolean(busy || refreshing);
  const locked = working || Boolean(feedback?.reload);
  const canApprove = pending && proposal.canApprove && !missingDate && !dirty && !editing && !locked;

  function showFieldErrors(next: FieldErrors) {
    setErrors(next);
    if (next.emailSubject || next.emailBody) setEditing(true);
    const first = fields.find((field) => next[field]);
    if (first) requestAnimationFrame(() => document.getElementById(`${id}-${first}`)?.focus());
  }

  async function submit(action: Action) {
    if (inFlight.current || (action !== 'reload' && (!pending || locked))) return;
    if (action === 'approve' && !canApprove) return;
    if (action === 'revise') {
      if (!editable || !dirty) return;
      const invalid: FieldErrors = {};
      if (changes.dueOn === '') invalid.dueOn = 'Isi tanggal jatuh tempo.';
      if (changes.emailSubject !== undefined && !draft.emailSubject.trim()) invalid.emailSubject = 'Isi subjek email.';
      if (changes.emailBody !== undefined && !draft.emailBody.trim()) invalid.emailBody = 'Isi email.';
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
        if (!isProposal(latest) || latest.id !== proposal.id || !audit?.meta) throw new ProtocolError(200, 'GET');
        setDraft({ dueOn: latest.dueOn ?? '', emailSubject: latest.emailSubject ?? '', emailBody: latest.emailBody ?? '' });
        setEditing(false);
        setFeedback({ message: `Versi ${latest.version} dimuat ulang. ${statusLabel(latest.status, latest.type)}.` });
        onPersisted(latest, true);
      } else if (action === 'approve') {
        const result = await approveProposal(proposal.id, proposal.version);
        setFeedback({ message: statusLabel(result.outcome, proposal.type) });
        onPersisted({ ...result.proposal, invoiceId: result.invoiceId ?? result.proposal.invoiceId }, true);
      } else {
        const saved = await updateProposal(proposal.id, action, action === 'revise' ? changes : { version: proposal.version });
        setFeedback({ message: action === 'revise' ? `Versi ${saved.version} tersimpan. Tinjau versi ini sebelum menyetujui.` : 'Proposal dilewati.' });
        onPersisted(saved, true);
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        window.location.replace(loginHref(window.location.pathname + window.location.search, true));
        return;
      }
      if (error instanceof ApiError && [403, 404].includes(error.status)) {
        setFeedback({ error: true, reload: true, message: 'Proposal tidak bisa diakses. Muat ulang untuk memeriksa statusnya.' });
        router.refresh();
        return;
      }
      if (action === 'reload') {
        setFeedback({ error: true, reload: true, message: 'Proposal dan riwayat belum bisa diperiksa. Coba muat ulang lagi.' });
        return;
      }
      const fieldErrors: FieldErrors = {};
      if (error instanceof ApiError && action === 'revise') {
        for (const { field, message } of error.issues) {
          if (field === 'emailSubject' || field === 'emailBody' || (field === 'dueOn' && dateEditable)) fieldErrors[field] ??= message;
        }
      }
      showFieldErrors(fieldErrors);
      const reload = needsProposalReload(error);
      const uncertain = !(error instanceof ApiError) || error.status >= 500;
      setFeedback({ error: true, reload, message: uncertain
        ? 'Hasil tindakan belum bisa dipastikan. Muat ulang untuk memeriksa proposal dan riwayat.'
        : reload ? proposalChanged
          : error instanceof ApiError && typeof error.message === 'string' ? error.message : 'Tindakan belum bisa diproses.' });
    } finally {
      inFlight.current = false;
      setBusy(undefined);
    }
  }

  function fieldProps(field: Field) {
    return {
      id: `${id}-${field}`,
      disabled: locked,
      'aria-invalid': Boolean(errors[field]) || (field === 'dueOn' && missingDate && !draft.dueOn),
      'aria-describedby': errors[field] || field === 'dueOn' ? `${id}-${field}-help` : undefined,
      value: draft[field],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = event.target.value;
        setDraft((previous) => ({ ...previous, [field]: value }));
        if (errors[field]) setErrors((previous) => ({ ...previous, [field]: undefined }));
      },
    };
  }

  function revise(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit('revise');
  }

  const approvalHelp = dirty ? 'Persetujuan dinonaktifkan. Simpan revisi dan tinjau versi terbaru terlebih dahulu.'
    : feedback?.reload ? 'Periksa kembali proposal dan riwayat sebelum mengambil keputusan.'
      : missingDate ? 'Isi dan simpan tanggal jatuh tempo sebelum menyetujui.'
        : !proposal.canApprove ? 'Versi tersimpan ini belum bisa disetujui.'
          : editing ? 'Tutup editor untuk meninjau versi tersimpan sebelum menyetujui.' : decision && decision[1];

  const editor = editing && editable ? (
    <div className="space-y-row">
      <p className="text-caption font-control text-warning">Draf email untuk v{proposal.version}</p>
      {(['emailSubject', 'emailBody'] as const).map((field) => (
        <div key={field} className="space-y-unit">
          <div className="flex flex-wrap items-baseline justify-between gap-x-row gap-y-unit">
            <label htmlFor={`${id}-${field}`} className="block text-small font-control">{field === 'emailSubject' ? 'Subjek email' : 'Isi email'}</label>
            {changes[field] !== undefined && <span className="text-caption text-warning">Diubah lokal</span>}
          </div>
          {field === 'emailSubject' ? <input {...fieldProps(field)} maxLength={200} className={inputClass} /> : <textarea {...fieldProps(field)} rows={6} maxLength={5000} className={`${inputClass} field-sizing-content min-h-36 resize-y wrap-anywhere`} />}
          {errors[field] && <p id={`${id}-${field}-help`} role="alert" className="text-caption text-danger">{errors[field]}</p>}
        </div>
      ))}
    </div>
  ) : null;

  return (
    <>
      <header className="space-y-compact border-b border-divider pb-gutter">
        <div className="flex flex-wrap items-center justify-between gap-x-gutter gap-y-unit">
          <Link href="/proposals" className={`${textLinkClass} inline-flex min-h-target items-center text-small font-control`}>Semua proposal</Link>
          <div className="flex min-w-0 flex-wrap items-center gap-compact">
            <span className="rounded-indicator bg-surface-muted px-compact py-unit font-mono text-caption">v{proposal.version}</span>
            <Badge value={proposal.status} proposalType={proposal.type} />
            {dirty && <Badge value="PENDING" label="Perubahan belum disimpan" />}
          </div>
        </div>
        <div className="flex flex-wrap items-baseline gap-x-row gap-y-unit">
          <h1 className="text-h1 tracking-tight">Tinjau proposal</h1>
          <p className="text-small text-ink-muted">{statusLabel(proposal.type)}</p>
        </div>
        {pending && <p className="text-small text-ink-muted">{dirty ? 'Draf lokal belum disimpan.' : <>Anda meninjau versi tersimpan <span className="font-mono text-ink">v{proposal.version}</span>.</>}</p>}
      </header>

      <div className={advisory ? '' : proposalGrid}>
        <section aria-labelledby={`${id}-evidence`} className={`${proposalPanel} space-y-gutter`}>
          <h2 id={`${id}-evidence`} className="text-h3">Alasan dan bukti</h2>
          <div className="space-y-unit">
            <h3 className="text-caption text-ink-muted">Alasan pengajuan</h3>
            <p className="max-w-reading text-small">{proposal.reason}</p>
          </div>
          <div className="space-y-unit border-t border-divider pt-row">
            <h3 className="text-caption text-ink-muted">Bukti pendukung</h3>
            <ProposalFacts facts={proposal.facts} />
          </div>
          {!advisory && (issuance || proposal.dueOn) && (
            <div className="space-y-unit border-t border-divider pt-row">
              <div className="flex flex-wrap items-baseline justify-between gap-x-row gap-y-unit text-caption text-ink-muted">
                <h3>Jatuh tempo tersimpan</h3>
                {proposal.dueOnSource === 'AGREED' && <span>Disepakati di proyek</span>}
                {proposal.dueOnSource === 'OWNER' && <span>Dipilih pemilik workspace</span>}
              </div>
              <p className="text-small font-control">{proposal.dueOn ? formatDate(proposal.dueOn) : 'Belum diisi'}</p>
              {dateEditable && (
                <div className="space-y-unit pt-compact">
                  <label htmlFor={`${id}-dueOn`} className="block text-small font-control">{missingDate ? 'Isi tanggal jatuh tempo' : 'Ubah tanggal jatuh tempo'}</label>
                  <input {...fieldProps('dueOn')} type="date" form={`${id}-revision`} className={inputClass} />
                  <p id={`${id}-dueOn-help`} role={errors.dueOn ? 'alert' : undefined} className={`text-caption ${errors.dueOn || (missingDate && !draft.dueOn) ? 'text-danger' : 'text-ink-muted'}`}>
                    {errors.dueOn ?? (missingDate ? 'Isi dan simpan tanggal sebelum menyetujui penerbitan.' : 'Tanggal dapat diubah sebelum disetujui.')}
                  </p>
                </div>
              )}
            </div>
          )}
          {!advisory && invoiceId && <Link href={`/invoices/manage/${encodeURIComponent(invoiceId)}`} className={`${textLinkClass} inline-flex min-h-target items-center text-small font-control`}>Buka invoice</Link>}
          {!advisory && proposal.approvedAt && <p className="text-caption text-ink-muted">Disetujui {formatDateTime(proposal.approvedAt)}</p>}
        </section>

        {decision && (
          <div className="min-w-0 space-y-section @min-[52rem]:space-y-0 @min-[52rem]:rounded-panel @min-[52rem]:border @min-[52rem]:border-divider @min-[52rem]:bg-surface">
            <section aria-labelledby={`${id}-preview`} className={`${proposalPanel} space-y-row @min-[52rem]:rounded-none @min-[52rem]:border-0 @min-[52rem]:bg-transparent`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-row gap-y-unit border-b border-divider pb-row">
                <h2 id={`${id}-preview`} ref={previewRef} tabIndex={-1} className="text-h3">
                  {issuance ? 'Pratinjau penerbitan dan email' : email ? 'Pratinjau email pengingat' : 'Pencatatan pembayaran'}
                </h2>
                <span className={`rounded-indicator bg-surface-muted px-compact py-unit font-mono text-caption ${editing ? 'text-warning' : 'text-ink-muted'}`}>
                  v{proposal.version} · {editing ? 'Draf' : 'Tersimpan'}
                </span>
              </div>
              {editable ? (
                <form id={`${id}-revision`} aria-label="Revisi proposal" onSubmit={revise} noValidate className="space-y-row">
                  <button type="button" aria-controls={`${id}-email`} className={`${textLinkClass} control-press inline-flex min-h-target items-center text-small font-control disabled:text-ink-muted disabled:no-underline`} disabled={locked} onClick={() => setEditing((open) => !open)}>
                    {editing ? 'Lihat email tersimpan' : 'Edit email'}
                  </button>
                  <div id={`${id}-email`}><SavedEmail email={proposal} issuance={issuance} editor={editor} /></div>
                </form>
              ) : email ? <SavedEmail email={proposal} issuance={issuance} /> : (
                <p className="text-small text-ink-muted">{proposal.status === 'SKIPPED' ? 'Pembayaran tetap terdeteksi dan belum dicatat melalui proposal ini.' : pending ? decision[1] : statusLabel(proposal.status, proposal.type)}</p>
              )}
              {email && proposal.status === 'EXECUTED' && <p className="text-small text-ink-muted">Penerimaan oleh penyedia tidak memastikan email sudah masuk ke kotak masuk penerima.</p>}
            </section>

              <section aria-labelledby={`${id}-decision`} className={`${proposalPanel} space-y-row @min-[52rem]:rounded-none @min-[52rem]:border-0 @min-[52rem]:border-t @min-[52rem]:bg-transparent`}>
                <h2 id={`${id}-decision`} ref={decisionHeading} tabIndex={-1} className="text-h3">Keputusan versi {proposal.version}</h2>
                {pending ? (
                  <>
                    {dirty && <button type="submit" form={`${id}-revision`} disabled={locked} className={`${buttonClass} w-full`}>{busy === 'revise' ? 'Menyimpan revisi…' : 'Simpan revisi'}</button>}
                    <div className="space-y-compact">
                      <ConfirmDialog title={`Setujui versi ${proposal.version}?`} description={<>{decision[1]}{email && proposal.recipientEmail && <p>Penerima: {proposal.recipientEmail}</p>}</>}
                        triggerLabel={decision[0]} confirmLabel={decision[0]} disabled={!canApprove}
                        triggerClassName={`${buttonClass} w-full`} triggerDescribedBy={`${id}-approval-help`}
                        onConfirm={() => void submit('approve')} returnFocusRef={decisionHeading} />
                      <p id={`${id}-approval-help`} role="status" className={`text-caption ${dirty ? 'text-warning' : 'text-ink-muted'}`}>
                        {approvalHelp}{!dirty && !locked && canApprove && email && proposal.recipientEmail && <> Penerima: <span className="font-control">{proposal.recipientEmail}</span></>}
                      </p>
                    </div>
                    <div className="flex flex-col items-stretch @min-[52rem]:flex-row @min-[52rem]:justify-end">
                      <ConfirmDialog title={`Lewati proposal versi ${proposal.version}?`}
                        description={proposal.type === 'SETTLE_PAYMENT' ? 'Bukti pembayaran tetap terdeteksi. Pembayaran belum dicatat.' : 'Tindakan pada versi ini tidak akan dijalankan.'}
                        triggerLabel="Lewati proposal" confirmLabel="Lewati proposal" disabled={locked} destructive triggerClassName={secondaryButtonClass}
                        onConfirm={() => void submit('skip')} returnFocusRef={decisionHeading} />
                    </div>
                  </>
                ) : <Badge value={proposal.status} proposalType={proposal.type} />}
                {working && <p role="status" className="text-small text-ink-muted">{busy === 'revise' ? 'Sedang menyimpan revisi.' : busy === 'approve' || busy === 'skip' ? 'Sedang memproses keputusan.' : 'Sedang memuat proposal dan riwayat.'}</p>}
                {feedback?.error ? <ErrorText message={feedback.message} /> : feedback && <p role="status" className="text-small font-control">{feedback.message}</p>}
                {feedback?.reload && <button type="button" className={secondaryButtonClass} disabled={working} onClick={() => void submit('reload')}>Muat ulang proposal dan riwayat</button>}
              </section>
          </div>
        )}
      </div>
    </>
  );
}
