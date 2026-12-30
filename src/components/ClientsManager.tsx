'use client';

import { useState } from 'react';
import {
  buttonClass,
  Card,
  EmptyState,
  ErrorText,
  inputClass,
  SuccessText,
} from '@/components/ui';
import { apiFetch } from '@/lib/client';
import { errorMessage, formatDateTime } from '@/lib/format';
import type { Client, Paginated } from '@/lib/types';

const rowGrid = 'grid gap-unit p-gutter tablet:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] tablet:items-center tablet:gap-gutter';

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
    <div className="grid items-start gap-section laptop:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)]">
      <Card>
        <h2 className="mb-gutter border-b border-divider pb-row text-h3">
          Tambah client
        </h2>
        <form onSubmit={create} className="space-y-gutter">
          <div>
            <label htmlFor="client-name" className="mb-unit block text-small font-control text-ink">
              Nama / studio
            </label>
            <input
              id="client-name"
              required
              maxLength={120}
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className={inputClass}
              placeholder="Studio Demo"
            />
          </div>
          <div>
            <label htmlFor="client-email" className="mb-unit block text-small font-control text-ink">
              Email
            </label>
            <input
              id="client-email"
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass}
              placeholder="studio@example.test"
            />
          </div>
          <ErrorText message={error} />
          <SuccessText message={message} />
          <button type="submit" disabled={busy} aria-busy={busy} className={`${buttonClass} w-full`}>
            {busy ? 'Menyimpan…' : 'Tambah client'}
          </button>
        </form>
      </Card>

      <section className="min-w-0 space-y-gutter" aria-label="Daftar client">
        <div className="space-y-unit">
          <label htmlFor="client-search" className="block text-small font-control text-ink">
            Cari client
          </label>
          <input
            id="client-search"
            type="search"
            value={search}
            onChange={(event) => void runSearch(event.target.value)}
            className={inputClass}
            placeholder="Cari nama atau email…"
          />
          <p role="status" aria-live="polite" className="min-h-5 text-caption text-ink-muted">
            {searching ? 'Mencari…' : ''}
          </p>
        </div>

        {clients.length === 0 ? (
          <EmptyState appearance="quiet" title="Belum ada client">
            Tambahkan client pertama lewat formulir.
          </EmptyState>
        ) : (
          <div className="overflow-hidden rounded-panel border border-divider bg-surface">
            <div aria-hidden="true" className="hidden gap-unit border-b border-divider bg-surface-muted p-gutter text-caption font-control text-ink-muted tablet:grid tablet:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] tablet:items-center tablet:gap-gutter">
              <span>Nama</span>
              <span>Email</span>
              <span className="text-end">Dibuat</span>
            </div>
            <ul role="list" className="divide-y divide-divider">
              {clients.map((client) => (
                <li key={client.id} className={rowGrid}>
                  <p className="wrap-anywhere text-small font-control text-ink">
                    {client.displayName}
                  </p>
                  <p className="wrap-anywhere text-small text-ink-muted">{client.email}</p>
                  <p className="text-caption text-ink-muted tabular-nums tablet:text-end">
                    {formatDateTime(client.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
        <ErrorText message={error} />
      </section>
    </div>
  );
}
