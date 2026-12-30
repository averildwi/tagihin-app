'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  buttonClass,
  Card,
  EmptyState,
  ErrorText,
  inputClass,
  secondaryButtonClass,
  textLinkClass,
} from '@/components/ui';
import { apiFetch } from '@/lib/client';
import { errorMessage, formatDate } from '@/lib/format';
import type { Client, Project } from '@/lib/types';

interface MilestoneDraft {
  label: string;
  amountIdr: string;
  trigger: 'DATE' | 'PROGRESS';
  readyOn: string;
  progressCondition: string;
  agreedDueOn: string;
}

function emptyMilestone(): MilestoneDraft {
  return {
    label: '',
    amountIdr: '',
    trigger: 'DATE',
    readyOn: '',
    progressCondition: '',
    agreedDueOn: '',
  };
}

const fieldLabel = 'mb-unit block text-small font-control text-ink';
const projectRow = 'grid gap-unit p-gutter tablet:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] tablet:items-center tablet:gap-gutter';

export function ProjectsManager({
  clients,
  initialProjects,
}: {
  clients: Client[];
  initialProjects: Project[];
}) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [milestones, setMilestones] = useState<MilestoneDraft[]>([
    emptyMilestone(),
  ]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateMilestone(
    index: number,
    patch: Partial<MilestoneDraft>,
  ) {
    setMilestones((current) =>
      current.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  }

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload = {
        title,
        milestones: milestones.map((item) => ({
          label: item.label,
          amountIdr: item.amountIdr,
          trigger: item.trigger,
          ...(item.trigger === 'DATE'
            ? { readyOn: item.readyOn }
            : { progressCondition: item.progressCondition }),
          ...(item.agreedDueOn ? { agreedDueOn: item.agreedDueOn } : {}),
        })),
      };
      const created = await apiFetch<Project>(
        `/clients/${clientId}/projects`,
        { method: 'POST', body: payload },
      );
      setProjects((current) => [created, ...current]);
      setTitle('');
      setMilestones([emptyMilestone()]);
      router.push(`/projects/${created.id}`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (clients.length === 0) {
    return (
      <Card>
        <p className="text-small text-ink-muted">
          Buat client terlebih dahulu sebelum membuat project.{' '}
          <Link href="/clients" className={`${textLinkClass} inline-flex min-h-target items-center font-control`}>
            Buka clients
          </Link>
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-section">
      <Card>
        <h2 className="mb-gutter border-b border-divider pb-row text-h3">
          Project baru
        </h2>
        <form onSubmit={create} className="space-y-section">
          <div className="grid gap-gutter tablet:grid-cols-2">
            <div>
              <label htmlFor="project-client" className={fieldLabel}>
                Client
              </label>
              <select
                id="project-client"
                value={clientId}
                onChange={(event) => setClientId(event.target.value)}
                className={inputClass}
              >
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.displayName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="project-title" className={fieldLabel}>
                Judul project
              </label>
              <input
                id="project-title"
                required
                maxLength={120}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className={inputClass}
                placeholder="Website company profile"
              />
            </div>
          </div>

          <div className="space-y-row">
            <div className="flex flex-wrap items-center justify-between gap-row">
              <h2 className="text-h2">Milestones</h2>
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() =>
                  setMilestones((current) => [...current, emptyMilestone()])
                }
              >
                + Milestone
              </button>
            </div>
            {milestones.map((item, index) => (
              <fieldset
                key={index}
                className="space-y-row border-t border-divider pt-row"
              >
                <legend className="text-caption font-control text-ink-muted">
                  Milestone {index + 1}
                </legend>
                <div className="grid gap-gutter tablet:grid-cols-2 laptop:grid-cols-3">
                  <div>
                    <label htmlFor={`milestone-${index}-label`} className={fieldLabel}>
                      Label
                    </label>
                    <input
                      id={`milestone-${index}-label`}
                      required
                      maxLength={120}
                      value={item.label}
                      onChange={(event) =>
                        updateMilestone(index, { label: event.target.value })
                      }
                      className={inputClass}
                      placeholder="DP 50%"
                    />
                  </div>
                  <div>
                    <label htmlFor={`milestone-${index}-amount`} className={fieldLabel}>
                      Nominal (IDR)
                    </label>
                    <input
                      id={`milestone-${index}-amount`}
                      required
                      inputMode="numeric"
                      pattern="[1-9][0-9]*"
                      value={item.amountIdr}
                      onChange={(event) =>
                        updateMilestone(index, { amountIdr: event.target.value })
                      }
                      className={inputClass}
                      placeholder="2400000"
                    />
                  </div>
                  <div>
                    <label htmlFor={`milestone-${index}-trigger`} className={fieldLabel}>
                      Trigger
                    </label>
                    <select
                      id={`milestone-${index}-trigger`}
                      value={item.trigger}
                      onChange={(event) =>
                        updateMilestone(index, {
                          trigger: event.target.value as 'DATE' | 'PROGRESS',
                        })
                      }
                      className={inputClass}
                    >
                      <option value="DATE">Tanggal</option>
                      <option value="PROGRESS">Progres</option>
                    </select>
                  </div>
                  {item.trigger === 'DATE' ? (
                    <div>
                      <label htmlFor={`milestone-${index}-ready`} className={fieldLabel}>
                        Siap pada tanggal
                      </label>
                      <input
                        id={`milestone-${index}-ready`}
                        required
                        type="date"
                        value={item.readyOn}
                        onChange={(event) =>
                          updateMilestone(index, { readyOn: event.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  ) : (
                    <div>
                      <label htmlFor={`milestone-${index}-condition`} className={fieldLabel}>
                        Kondisi progres
                      </label>
                      <input
                        id={`milestone-${index}-condition`}
                        required
                        maxLength={500}
                        value={item.progressCondition}
                        onChange={(event) =>
                          updateMilestone(index, {
                            progressCondition: event.target.value,
                          })
                        }
                        className={inputClass}
                        placeholder="Revisi disetujui"
                      />
                    </div>
                  )}
                  <div>
                    <label htmlFor={`milestone-${index}-due`} className={fieldLabel}>
                      Due date invoice (opsional)
                    </label>
                    <input
                      id={`milestone-${index}-due`}
                      type="date"
                      value={item.agreedDueOn}
                      onChange={(event) =>
                        updateMilestone(index, {
                          agreedDueOn: event.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  {milestones.length > 1 ? (
                    <div className="flex items-end">
                      <button
                        type="button"
                        className={secondaryButtonClass}
                        onClick={() =>
                          setMilestones((current) =>
                            current.filter((_, i) => i !== index),
                          )
                        }
                      >
                        Hapus milestone
                      </button>
                    </div>
                  ) : null}
                </div>
              </fieldset>
            ))}
          </div>
          <ErrorText message={error} />
          <button
            type="submit"
            disabled={busy}
            aria-busy={busy}
            className={`${buttonClass} w-full tablet:w-auto`}
          >
            {busy ? 'Membuat project…' : 'Buat project'}
          </button>
        </form>
      </Card>

      <section className="min-w-0 space-y-row">
        <h2 className="text-h2">Daftar project</h2>
        {projects.length === 0 ? (
          <EmptyState appearance="quiet" title="Belum ada project">
            Buat project pertama lewat formulir di atas.
          </EmptyState>
        ) : (
          <div className="overflow-hidden rounded-panel border border-divider bg-surface">
            <div aria-hidden="true" className="hidden gap-unit border-b border-divider bg-surface-muted p-gutter text-caption font-control text-ink-muted tablet:grid tablet:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] tablet:items-center tablet:gap-gutter">
              <span>Project</span>
              <span>Client</span>
              <span className="text-end">Dibuat</span>
            </div>
            <ul role="list" className="divide-y divide-divider">
              {projects.map((project) => {
                const client = clients.find(
                  (item) => item.id === project.clientId,
                );
                return (
                  <li key={project.id} className={projectRow}>
                    <Link
                      href={`/projects/${project.id}`}
                      className={`${textLinkClass} inline-flex min-h-target w-fit max-w-full items-center wrap-anywhere text-small font-control`}
                    >
                      {project.title}
                    </Link>
                    <p className="wrap-anywhere text-small text-ink-muted">
                      {client?.displayName ?? project.clientId}
                    </p>
                    <p className="text-caption text-ink-muted tabular-nums tablet:text-end">
                      {formatDate(project.createdAt.slice(0, 10))}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
