'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { buttonClass, ErrorText, inputClass } from '@/components/ui';
import { apiFetch } from '@/lib/client';
import { errorMessage, todayWib } from '@/lib/format';
import type { Client, Invoice } from '@/lib/types';

export function InvoiceCreateForm({ clients }: { clients: Client[] }) {
  const router = useRouter();
  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [amountIdr, setAmountIdr] = useState('');
  const [dueOn, setDueOn] = useState(todayWib(7));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const invoice = await apiFetch<Invoice>('/invoices', {
        method: 'POST',
        body: { clientId, amountIdr, dueOn },
      });
      setAmountIdr('');
      router.push(`/invoices/manage/${invoice.id}`);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (clients.length === 0) {
    return (
      <p className="text-small text-ink-muted">
        Buat client terlebih dahulu sebelum membuat invoice.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-row tablet:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] tablet:items-end">
      <div>
        <label htmlFor="invoice-client" className="mb-unit block text-small font-control text-ink">
          Client
        </label>
        <select
          id="invoice-client"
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
        <label htmlFor="invoice-amount" className="mb-unit block text-small font-control text-ink">
          Nominal (IDR)
        </label>
        <input
          id="invoice-amount"
          required
          inputMode="numeric"
          pattern="[1-9][0-9]*"
          value={amountIdr}
          onChange={(event) => setAmountIdr(event.target.value)}
          className={inputClass}
          placeholder="1800000"
        />
      </div>
      <div>
        <label htmlFor="invoice-due-on" className="mb-unit block text-small font-control text-ink">
          Jatuh tempo
        </label>
        <input
          id="invoice-due-on"
          required
          type="date"
          value={dueOn}
          onChange={(event) => setDueOn(event.target.value)}
          className={inputClass}
        />
      </div>
      <button type="submit" disabled={busy} aria-busy={busy} className={`${buttonClass} w-full tablet:w-auto`}>
        {busy ? 'Menerbitkan…' : 'Buat invoice'}
      </button>
      <div className="tablet:col-span-4">
        <ErrorText message={error} />
      </div>
    </form>
  );
}
