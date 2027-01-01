'use client';

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { AlertApp } from './tagihin/alert-app';
import { ButtonApp } from './tagihin/button-app';
import { CardApp } from './tagihin/card-app';
import { Field, fieldDescribedBy } from './tagihin/field';
import { InputApp } from './tagihin/input-app';
import { SelectApp } from './tagihin/select-app';
import { TextareaApp } from './tagihin/textarea-app';
import { AUTH_COPY, loginHref } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/errors';
import {
  PROJECT_MILESTONE_MAX,
  createProject,
  firstInvalidProjectField,
  hasProjectFieldErrors,
  projectFieldErrors,
  type MilestoneDraft,
  type MilestoneFieldErrors,
  type MilestoneTrigger,
  type ProjectFieldErrors,
  type ProjectMilestoneInput,
} from '@/lib/api/projects';
import type { Client } from '@/lib/types';

type Notice = { tone: 'danger'; message: string };
type Phase = 'idle' | 'saving' | 'leaving';

const AMBIGUOUS_CREATE =
  'Project belum bisa dipastikan tersimpan. Periksa daftar sebelum mencoba lagi.';
const TRIGGER_OPTIONS = [
  { value: 'DATE', label: 'Tanggal' },
  { value: 'PROGRESS', label: 'Progres' },
];

function emptyDraft(key: string): MilestoneDraft {
  return {
    key,
    label: '',
    amountIdr: '',
    trigger: 'DATE',
    readyOn: '',
    progressCondition: '',
    agreedDueOn: '',
  };
}

const EMPTY_ERRORS: ProjectFieldErrors = { milestones: {} };

export function ProjectCreateForm({
  id,
  clients,
  onClose,
}: {
  id: string;
  clients: Client[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [clientId, setClientId] = useState('');
  const [title, setTitle] = useState('');
  const [milestones, setMilestones] = useState<MilestoneDraft[]>([emptyDraft('m1')]);
  const [errors, setErrors] = useState<ProjectFieldErrors>(EMPTY_ERRORS);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [refreshing, startRefresh] = useTransition();
  const [focusRequest, setFocusRequest] = useState<{ id: string; seq: number } | null>(null);
  const inFlight = useRef(false);
  const nextKey = useRef(2);
  const locked = phase !== 'idle' || refreshing;
  const hasClients = clients.length > 0;
  const selectedClientId = clients.some((client) => client.id === clientId) ? clientId : '';

  useEffect(() => {
    (document.getElementById('project-client') ?? document.getElementById('project-title'))?.focus();
  }, []);

  useEffect(() => {
    if (!focusRequest) return;
    document.getElementById(focusRequest.id)?.focus();
  }, [focusRequest]);

  function requestFocus(fieldId: string) {
    setFocusRequest((current) => ({ id: fieldId, seq: (current?.seq ?? 0) + 1 }));
  }

  function selectClient(value: string) {
    setClientId(value);
    setErrors((current) => ({ ...current, clientId: undefined }));
    setNotice(null);
  }

  function changeTitle(value: string) {
    setTitle(value);
    setErrors((current) => ({ ...current, title: undefined }));
    setNotice(null);
  }

  function updateMilestone(index: number, patch: Partial<MilestoneDraft>) {
    setMilestones((current) =>
      current.map((milestone, position) =>
        position === index ? { ...milestone, ...patch } : milestone,
      ),
    );
    setErrors((current) => {
      const existing = current.milestones[index];
      if (!existing) return current;
      const keys = new Set<string>(Object.keys(patch));
      if (patch.trigger) {
        keys.add('readyOn');
        keys.add('progressCondition');
      }
      const updated: MilestoneFieldErrors = { ...existing };
      let changed = false;
      for (const key of keys) {
        if (key in updated) {
          delete updated[key as keyof MilestoneFieldErrors];
          changed = true;
        }
      }
      if (!changed) return current;
      const next = { ...current.milestones };
      if (Object.keys(updated).length === 0) delete next[index];
      else next[index] = updated;
      return { ...current, milestones: next };
    });
    setNotice(null);
  }

  function addMilestone() {
    if (milestones.length >= PROJECT_MILESTONE_MAX) return;
    const key = `m${nextKey.current}`;
    nextKey.current += 1;
    setMilestones((current) =>
      current.length >= PROJECT_MILESTONE_MAX ? current : [...current, emptyDraft(key)],
    );
    setNotice(null);
  }

  function removeMilestone(index: number) {
    if (milestones.length <= 1) return;
    setMilestones((current) =>
      current.length <= 1 ? current : current.filter((_, position) => position !== index),
    );
    setErrors((current) => {
      const next: Record<number, MilestoneFieldErrors> = {};
      for (const [key, value] of Object.entries(current.milestones)) {
        const position = Number(key);
        if (position === index) continue;
        next[position > index ? position - 1 : position] = value;
      }
      return { ...current, milestones: next };
    });
    setNotice(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || locked) return;
    setNotice(null);

    if (!selectedClientId) {
      const next: ProjectFieldErrors = { clientId: 'Client wajib dipilih.', milestones: {} };
      setErrors(next);
      requestFocus('project-client');
      return;
    }

    const payload = {
      title: title.trim(),
      milestones: milestones.map((milestone): ProjectMilestoneInput => {
        const entry: ProjectMilestoneInput = {
          label: milestone.label.trim(),
          amountIdr: milestone.amountIdr.trim(),
          trigger: milestone.trigger,
        };
        if (milestone.trigger === 'DATE') entry.readyOn = milestone.readyOn;
        else entry.progressCondition = milestone.progressCondition.trim();
        if (milestone.agreedDueOn) entry.agreedDueOn = milestone.agreedDueOn;
        return entry;
      }),
    };

    inFlight.current = true;
    setErrors(EMPTY_ERRORS);
    setPhase('saving');
    try {
      const created = await createProject(selectedClientId, payload);
      setPhase('leaving');
      router.push(`/projects/${encodeURIComponent(created.id)}`);
    } catch (error) {
      setPhase('idle');
      if (error instanceof ApiError) {
        if (error.status === 401) {
          window.location.replace(loginHref(window.location.pathname + window.location.search, true));
          return;
        }
        if (error.status === 429) {
          setNotice({ tone: 'danger', message: AUTH_COPY.tooManyAttempts });
          return;
        }
        if (error.status === 400 && error.issues.length > 0) {
          const mapped = projectFieldErrors(error.issues);
          if (hasProjectFieldErrors(mapped)) {
            setErrors(mapped);
            const target = firstInvalidProjectField(mapped);
            if (target) requestFocus(target);
            return;
          }
        }
        if (error.status === 400) {
          setNotice({
            tone: 'danger',
            message: typeof error.message === 'string' ? error.message : AUTH_COPY.checkFields,
          });
          return;
        }
        if (error.status === 404 || error.status === 403) {
          setNotice({
            tone: 'danger',
            message: error.status === 404 ? 'Client tidak ditemukan.' : 'Anda tidak memiliki akses ke client ini.',
          });
          startRefresh(() => router.refresh());
          return;
        }
      }
      setNotice({ tone: 'danger', message: AMBIGUOUS_CREATE });
      startRefresh(() => router.refresh());
    } finally {
      inFlight.current = false;
    }
  }

  const submitLabel =
    phase === 'saving'
      ? 'Menyimpan project…'
      : phase === 'leaving'
        ? 'Membuka project…'
        : refreshing
          ? 'Memuat daftar…'
          : 'Simpan project';
  const liveStatus =
    phase === 'saving'
      ? 'Menyimpan project.'
      : phase === 'leaving'
        ? 'Membuka halaman project.'
        : refreshing
          ? 'Memuat ulang data project.'
          : '';

  return (
    <CardApp id={id} title="Tambah project" className="min-w-0">
      <form
        onSubmit={submit}
        noValidate
        aria-label="Tambah project"
        className="flex flex-col gap-5"
      >
        <div className="grid grid-cols-1 items-start gap-4 tablet:grid-cols-2">
          {hasClients ? (
            <Field id="project-client" label="Client" error={errors.clientId}>
              <SelectApp
                id="project-client"
                value={selectedClientId || undefined}
                onValueChange={selectClient}
                options={clients.map((client) => ({ value: client.id, label: client.displayName }))}
                placeholder="Pilih client"
                disabled={locked}
                aria-invalid={Boolean(errors.clientId)}
                aria-describedby={fieldDescribedBy('project-client', { error: errors.clientId })}
              />
            </Field>
          ) : (
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="text-[0.8125rem] leading-[1.125rem] font-[550] text-ink-secondary">
                Client
              </span>
              <div className="flex min-h-target flex-wrap items-center gap-x-1 gap-y-1 rounded-control bg-surface-muted px-3.5 py-1 text-small leading-[1.4] text-ink-secondary">
                <span>Belum ada client</span>
                <Link
                  href="/clients"
                  prefetch={false}
                  className="-my-1 inline-flex min-h-target items-center rounded-[8px] px-1.5 font-semibold text-primary underline underline-offset-4 transition-colors duration-140 hover:text-accent-ink focus-visible:bg-accent-soft focus-visible:text-accent-ink"
                >
                  Tambah client
                </Link>
              </div>
            </div>
          )}

          <Field id="project-title" label="Judul project" error={errors.title}>
            <InputApp
              id="project-title"
              name="title"
              type="text"
              autoComplete="off"
              value={title}
              onChange={(event) => changeTitle(event.target.value)}
              disabled={locked}
              required
              aria-invalid={Boolean(errors.title)}
              aria-describedby={fieldDescribedBy('project-title', { error: errors.title })}
              placeholder="Website company profile"
            />
          </Field>
        </div>

        <div className="flex flex-col gap-3 border-t border-divider pt-4">
          <h3 className="text-h2 text-ink">Termin</h3>
          <ol role="list" className="flex flex-col divide-y divide-divider border-t border-divider">
            {milestones.map((milestone, index) => {
              const fieldError = errors.milestones[index] ?? {};
              return (
                <li key={milestone.key} className="py-4">
                  <div
                    role="group"
                    aria-labelledby={`milestone-${index}-legend`}
                    className="flex min-w-0 flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4
                        id={`milestone-${index}-legend`}
                        className="text-[0.8125rem] leading-[1.125rem] font-semibold text-ink-secondary"
                      >
                        Termin {index + 1}
                      </h4>
                      {milestones.length > 1 ? (
                        <ButtonApp
                          type="button"
                          variant="ghost"
                          disabled={locked}
                          aria-label={`Hapus termin ${index + 1}`}
                          leftIcon={<Trash2 className="size-4" aria-hidden="true" />}
                          onClick={() => removeMilestone(index)}
                          className="-mr-2.5 text-ink-muted hover:text-danger"
                        >
                          Hapus termin
                        </ButtonApp>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-1 items-start gap-4 tablet:grid-cols-2">
                      <Field
                        id={`milestone-${index}-label`}
                        label="Termin"
                        error={fieldError.label}
                      >
                        <InputApp
                          id={`milestone-${index}-label`}
                          name={`milestones.${index}.label`}
                          type="text"
                          autoComplete="off"
                          value={milestone.label}
                          onChange={(event) => updateMilestone(index, { label: event.target.value })}
                          disabled={locked}
                          required
                          aria-invalid={Boolean(fieldError.label)}
                          aria-describedby={fieldDescribedBy(`milestone-${index}-label`, {
                            error: fieldError.label,
                          })}
                          placeholder="DP 50%"
                        />
                      </Field>

                      <Field
                        id={`milestone-${index}-amount`}
                        label="Nominal"
                        error={fieldError.amountIdr}
                      >
                        <div className="relative">
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[0.875rem] leading-none font-medium text-ink-muted"
                          >
                            Rp
                          </span>
                          <InputApp
                            id={`milestone-${index}-amount`}
                            name={`milestones.${index}.amountIdr`}
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={milestone.amountIdr}
                            onChange={(event) =>
                              updateMilestone(index, { amountIdr: event.target.value })
                            }
                            disabled={locked}
                            required
                            aria-invalid={Boolean(fieldError.amountIdr)}
                            aria-describedby={fieldDescribedBy(`milestone-${index}-amount`, {
                              error: fieldError.amountIdr,
                            })}
                            placeholder="2400000"
                            className="pl-10 tabular-nums"
                          />
                        </div>
                      </Field>

                      <Field id={`milestone-${index}-trigger`} label="Pemicu">
                        <SelectApp
                          id={`milestone-${index}-trigger`}
                          value={milestone.trigger}
                          onValueChange={(value) =>
                            updateMilestone(index, { trigger: value as MilestoneTrigger })
                          }
                          options={TRIGGER_OPTIONS}
                          disabled={locked}
                        />
                      </Field>

                      {milestone.trigger === 'DATE' ? (
                        <Field
                          id={`milestone-${index}-ready`}
                          label="Tanggal siap"
                          error={fieldError.readyOn}
                        >
                          <InputApp
                            id={`milestone-${index}-ready`}
                            name={`milestones.${index}.readyOn`}
                            type="date"
                            value={milestone.readyOn}
                            onChange={(event) =>
                              updateMilestone(index, { readyOn: event.target.value })
                            }
                            disabled={locked}
                            required
                            aria-invalid={Boolean(fieldError.readyOn)}
                            aria-describedby={fieldDescribedBy(`milestone-${index}-ready`, {
                              error: fieldError.readyOn,
                            })}
                          />
                        </Field>
                      ) : (
                        <Field
                          id={`milestone-${index}-condition`}
                          label="Syarat progres"
                          error={fieldError.progressCondition}
                        >
                          <TextareaApp
                            id={`milestone-${index}-condition`}
                            name={`milestones.${index}.progressCondition`}
                            rows={3}
                            value={milestone.progressCondition}
                            onChange={(event) =>
                              updateMilestone(index, { progressCondition: event.target.value })
                            }
                            disabled={locked}
                            required
                            aria-invalid={Boolean(fieldError.progressCondition)}
                            aria-describedby={fieldDescribedBy(`milestone-${index}-condition`, {
                              error: fieldError.progressCondition,
                            })}
                            placeholder="Revisi desain disetujui"
                            className="min-h-[5.5rem]"
                          />
                        </Field>
                      )}

                      <Field
                        id={`milestone-${index}-due`}
                        label="Jatuh tempo invoice"
                        optional
                        error={fieldError.agreedDueOn}
                      >
                        <InputApp
                          id={`milestone-${index}-due`}
                          name={`milestones.${index}.agreedDueOn`}
                          type="date"
                          value={milestone.agreedDueOn}
                          onChange={(event) =>
                            updateMilestone(index, { agreedDueOn: event.target.value })
                          }
                          disabled={locked}
                          aria-invalid={Boolean(fieldError.agreedDueOn)}
                          aria-describedby={fieldDescribedBy(`milestone-${index}-due`, {
                            error: fieldError.agreedDueOn,
                          })}
                        />
                      </Field>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <ButtonApp
              type="button"
              variant="ghost"
              disabled={locked || milestones.length >= PROJECT_MILESTONE_MAX}
              leftIcon={<Plus className="size-4" aria-hidden="true" />}
              onClick={addMilestone}
              className="-ml-2.5"
            >
              Tambah termin
            </ButtonApp>
            {milestones.length >= PROJECT_MILESTONE_MAX ? (
              <span className="text-caption leading-4 text-ink-muted">
                Maksimal {PROJECT_MILESTONE_MAX} termin.
              </span>
            ) : null}
          </div>
        </div>

        {notice ? <AlertApp tone="danger" title={notice.message} /> : null}

        <div className="flex flex-col gap-3 border-t border-divider pt-4 tablet:flex-row tablet:items-center tablet:justify-between">
          <p className="max-w-[46ch] text-[0.78125rem] leading-[1.45] text-ink-muted">
            Setelah disimpan, halaman project terbuka untuk memeriksa termin.
          </p>
          <div className="flex flex-col-reverse gap-2 tablet:flex-row tablet:items-center">
            <ButtonApp type="button" variant="ghost" onClick={onClose} disabled={locked}>
              Batal
            </ButtonApp>
            <ButtonApp
              type="submit"
              variant="soft"
              disabled={locked || !hasClients}
              isLoading={locked}
              aria-busy={locked || undefined}
              className="w-full tablet:w-auto"
            >
              {submitLabel}
            </ButtonApp>
          </div>
        </div>
        <p role="status" className="sr-only">
          {liveStatus}
        </p>
      </form>
    </CardApp>
  );
}
