'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  buttonClass,
  Card,
  ErrorText,
  inputClass,
  secondaryButtonClass,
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
        <p className="text-sm text-slate-600">
          Buat client terlebih dahulu sebelum membuat project.{' '}
          <Link href="/clients" className="underline">
            Buka clients
          </Link>
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Project baru
        </h2>
        <form onSubmit={create} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Client
              </label>
              <select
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
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Judul project
              </label>
              <input
                required
                maxLength={120}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className={inputClass}
                placeholder="Website company profile"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700">
                Milestones
              </h3>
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
              <div
                key={index}
                className="grid gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-2 lg:grid-cols-3"
              >
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Label
                  </label>
                  <input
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
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Nominal (IDR)
                  </label>
                  <input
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
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Trigger
                  </label>
                  <select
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
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Siap pada tanggal
                    </label>
                    <input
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
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Kondisi progres
                    </label>
                    <input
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
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Due date invoice (opsional)
                  </label>
                  <input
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
                      Hapus
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <ErrorText message={error} />
          <button type="submit" disabled={busy} className={buttonClass}>
            {busy ? 'Membuat project...' : 'Buat project'}
          </button>
        </form>
      </Card>

      <section>
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Daftar project
        </h2>
        {projects.length === 0 ? (
          <Card>
            <p className="text-sm text-slate-500">Belum ada project.</p>
          </Card>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Dibuat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((project) => {
                  const client = clients.find(
                    (item) => item.id === project.clientId,
                  );
                  return (
                    <tr key={project.id}>
                      <td className="px-4 py-3 font-medium">
                        <Link
                          href={`/projects/${project.id}`}
                          className="text-slate-800 underline-offset-2 hover:underline"
                        >
                          {project.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {client?.displayName ?? project.clientId}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {formatDate(project.createdAt.slice(0, 10))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
