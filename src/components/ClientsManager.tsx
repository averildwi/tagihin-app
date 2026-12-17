'use client';

import { useState } from 'react';
import {
  buttonClass,
  Card,
  ErrorText,
  inputClass,
} from '@/components/ui';
import { apiFetch } from '@/lib/client';
import { errorMessage, formatDateTime } from '@/lib/format';
import type { Client, Paginated } from '@/lib/types';

export function ClientsManager({
  initialClients,
}: {
  initialClients: Client[];
}) {
  const [clients, setClients] = useState(initialClients);
  const [search, setSearch] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function runSearch(value: string) {
    setSearch(value);
    setSearching(true);
    setError(null);
    try {
      const query = value.trim()
        ? `?search=${encodeURIComponent(value.trim())}&limit=100`
        : '?limit=100';
      const result = await apiFetch<Paginated<Client>>(`/clients${query}`);
      setClients(result.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSearching(false);
    }
  }

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const created = await apiFetch<Client>('/clients', {
        method: 'POST',
        body: { displayName, email },
      });
      setClients((current) => [created, ...current]);
      setDisplayName('');
      setEmail('');
      setMessage('Client dibuat');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card>
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Tambah client
        </h2>
        <form onSubmit={create} className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Nama / studio
            </label>
            <input
              required
              maxLength={120}
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className={inputClass}
              placeholder="Studio Demo"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
              placeholder="studio@example.test"
            />
          </div>
          <ErrorText message={error} />
          {message ? (
            <p className="text-sm text-emerald-700">{message}</p>
          ) : null}
          <button type="submit" disabled={busy} className={`${buttonClass} w-full`}>
            {busy ? 'Menyimpan...' : 'Tambah client'}
          </button>
        </form>
      </Card>

      <div className="lg:col-span-2">
        <div className="mb-3 flex gap-2">
          <input
            value={search}
            onChange={(event) => void runSearch(event.target.value)}
            className={inputClass}
            placeholder="Cari nama atau email..."
          />
          {searching ? (
            <span className="self-center text-xs text-slate-500">
              Mencari...
            </span>
          ) : null}
        </div>
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {clients.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">
              Belum ada client.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Dibuat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clients.map((client) => (
                  <tr key={client.id}>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {client.displayName}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{client.email}</td>
                    <td className="px-4 py-3 text-slate-500">
                      {formatDateTime(client.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <ErrorText message={error} />
      </div>
    </div>
  );
}
