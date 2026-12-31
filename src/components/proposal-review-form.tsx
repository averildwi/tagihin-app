'use client';

import type { FormEvent } from 'react';
import { ButtonApp } from '@/components/tagihin/button-app';
import { CardApp } from '@/components/tagihin/card-app';
import { Field } from '@/components/tagihin/field';
import { InputApp } from '@/components/tagihin/input-app';
import { TextareaApp } from '@/components/tagihin/textarea-app';
import { formatDate } from '@/lib/format';
import type { Proposal } from '@/lib/types';
import { SavedEmailPreview } from './proposal-review-content';

export type ProposalField = 'dueOn' | 'emailSubject' | 'emailBody';
export type ProposalFieldErrors = Partial<Record<ProposalField, string>>;
export interface ProposalDraft {
  dueOn: string;
  emailSubject: string;
  emailBody: string;
}

export function ProposalReviewForm({
  proposal,
  draft,
  errors,
  editing,
  locked,
  dirty,
  canSave,
  editable,
  dateEditable,
  missingDate,
  issuance,
  email,
  busy,
  onChange,
  onToggleEditing,
  onSubmit,
}: {
  proposal: Proposal;
  draft: ProposalDraft;
  errors: ProposalFieldErrors;
  editing: boolean;
  locked: boolean;
  dirty: boolean;
  canSave: boolean;
  editable: boolean;
  dateEditable: boolean;
  missingDate: boolean;
  issuance: boolean;
  email: boolean;
  busy: string | undefined;
  onChange: (field: ProposalField, value: string) => void;
  onToggleEditing: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const dueHelper =
    missingDate && !draft.dueOn
      ? 'Isi dan simpan tanggal sebelum menyetujui penerbitan.'
      : 'Jatuh tempo menentukan kapan client harus membayar, bukan kapan invoice boleh terbit.';
  const bodyHelper = issuance
    ? '{{shareUrl}} diganti dengan link invoice saat email dikirim setelah persetujuan. Hanya versi tersimpan yang bisa disetujui.'
    : 'Hanya versi tersimpan yang bisa disetujui.';

  return (
    <CardApp id="proposal-preview" title="Pratinjau aksi" className="min-w-0">
      {editable ? (
        <form
          id="proposal-revision-form"
          onSubmit={onSubmit}
          noValidate
          aria-label="Revisi proposal"
          className="grid grid-cols-1 items-start gap-4 tablet:grid-cols-2"
        >
          {dateEditable ? (
            <Field
              id="proposal-due"
              label={missingDate ? 'Isi tanggal jatuh tempo' : 'Ubah tanggal jatuh tempo'}
              error={errors.dueOn}
              helper={dueHelper}
            >
              <InputApp
                id="proposal-due"
                name="dueOn"
                type="date"
                value={draft.dueOn}
                onChange={(event) => onChange('dueOn', event.target.value)}
                disabled={locked}
                aria-invalid={Boolean(errors.dueOn) || (missingDate && !draft.dueOn)}
                aria-describedby={errors.dueOn ? 'proposal-due-error' : 'proposal-due-helper'}
              />
            </Field>
          ) : issuance && proposal.dueOn ? (
            <Field
              id="proposal-due"
              label="Jatuh tempo invoice"
              helper="Tanggal ini tidak dapat diubah pada versi ini."
            >
              <InputApp
                id="proposal-due"
                value={formatDate(proposal.dueOn)}
                readOnly
                aria-readonly="true"
              />
            </Field>
          ) : null}

          <Field
            id="proposal-recipient"
            label="Penerima"
            helper="Penerima ditampilkan dan tidak bisa diubah dari halaman ini."
            className={dateEditable || (issuance && proposal.dueOn) ? '' : 'tablet:col-span-2'}
          >
            <InputApp
              id="proposal-recipient"
              value={proposal.recipientEmail ?? 'Belum tersedia'}
              readOnly
              aria-readonly="true"
            />
          </Field>

          <div className="space-y-4 tablet:col-span-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <ButtonApp
                type="button"
                variant="ghost"
                onClick={onToggleEditing}
                disabled={locked}
                className="-ml-2.5 justify-start"
              >
                {editing ? 'Lihat email tersimpan' : 'Edit email'}
              </ButtonApp>
              {dirty ? (
                <span className="text-caption leading-4 font-medium text-warning">
                  Perubahan belum disimpan
                </span>
              ) : null}
            </div>

            {editing ? (
              <div className="space-y-4">
                <Field id="proposal-subject" label="Subjek email" error={errors.emailSubject}>
                  <InputApp
                    id="proposal-subject"
                    name="emailSubject"
                    type="text"
                    maxLength={200}
                    value={draft.emailSubject}
                    onChange={(event) => onChange('emailSubject', event.target.value)}
                    disabled={locked}
                    aria-invalid={Boolean(errors.emailSubject)}
                    aria-describedby={errors.emailSubject ? 'proposal-subject-error' : undefined}
                  />
                </Field>
                <Field
                  id="proposal-body"
                  label="Isi email"
                  error={errors.emailBody}
                  helper={bodyHelper}
                >
                  <TextareaApp
                    id="proposal-body"
                    name="emailBody"
                    rows={6}
                    maxLength={5000}
                    value={draft.emailBody}
                    onChange={(event) => onChange('emailBody', event.target.value)}
                    disabled={locked}
                    aria-invalid={Boolean(errors.emailBody)}
                    aria-describedby={errors.emailBody ? 'proposal-body-error' : 'proposal-body-helper'}
                    className="min-h-36"
                  />
                </Field>
              </div>
            ) : (
              <SavedEmailPreview email={proposal} issuance={issuance} showRecipient={false} />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 tablet:col-span-2">
            <p className="max-w-[46ch] flex-1 basis-[240px] text-[0.78125rem] leading-[1.45] text-ink-muted">
              Menyimpan revisi membuat versi baru yang harus ditinjau ulang sebelum disetujui.
            </p>
            <ButtonApp
              type="submit"
              variant="soft"
              disabled={!canSave || locked}
              isLoading={busy === 'revise'}
              aria-busy={busy === 'revise' || undefined}
              className="w-full tablet:w-auto"
            >
              {busy === 'revise' ? 'Menyimpan revisi…' : 'Simpan revisi'}
            </ButtonApp>
          </div>
        </form>
      ) : email ? (
        <div className="space-y-3">
          <SavedEmailPreview email={proposal} issuance={issuance} />
          {proposal.status === 'EXECUTED' ? (
            <p className="text-small leading-[1.5] text-ink-muted">
              Penerimaan oleh penyedia tidak memastikan email sudah masuk ke kotak masuk penerima.
            </p>
          ) : proposal.status !== 'PENDING' ? (
            <p className="text-small leading-[1.5] text-ink-muted">
              Keputusan untuk versi ini sudah final. Email tidak dikirim ulang dari halaman ini.
            </p>
          ) : null}
        </div>
      ) : (
        <p className="text-small leading-[1.5] text-ink-muted">
          Proposal pencatatan pembayaran tidak memiliki kolom yang bisa diubah. Setujui versi{' '}
          {proposal.version} atau lewati proposal.
        </p>
      )}
    </CardApp>
  );
}
