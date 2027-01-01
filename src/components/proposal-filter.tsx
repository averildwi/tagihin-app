'use client';

import { useState } from 'react';
import Link from 'next/link';
import Form from 'next/form';
import { AlertApp } from './tagihin/alert-app';
import { ButtonApp } from './tagihin/button-app';
import { SelectApp } from './tagihin/select-app';
import { proposalTypeLabel, statusBadgeMeta } from './tagihin/status-badge';
import {
  PROPOSAL_DEFAULT_LIMIT,
  PROPOSAL_STATUSES,
  PROPOSAL_TYPES,
  type ProposalsFilter,
} from '@/lib/api/proposals';

const ALL = 'ALL';
const LABEL_CLASS = 'text-[0.8125rem] leading-[1.125rem] font-[550] text-ink-secondary';
const STATUS_OPTIONS = [
  { value: ALL, label: 'Semua status' },
  ...PROPOSAL_STATUSES.map((status) => ({ value: status, label: statusBadgeMeta(status).label })),
];
const TYPE_OPTIONS = [
  { value: ALL, label: 'Semua jenis' },
  ...PROPOSAL_TYPES.map((type) => ({ value: type, label: proposalTypeLabel(type) })),
];

export function ProposalFilter({
  filter,
  limit,
  clearStatusTypeHref,
  clearContextHref,
  showReset,
  contextTitle,
}: {
  filter: ProposalsFilter;
  limit: string;
  clearStatusTypeHref: string;
  clearContextHref: string;
  showReset: boolean;
  contextTitle: string | null;
}) {
  const [status, setStatus] = useState(filter.status ?? ALL);
  const [type, setType] = useState(filter.type ?? ALL);
  const customLimit = limit === String(PROPOSAL_DEFAULT_LIMIT) ? undefined : limit;

  return (
    <section aria-label="Filter daftar proposal" className="min-w-0">
      <Form action="/proposals" scroll={false} className="flex w-full flex-col gap-3">
        {customLimit ? <input type="hidden" name="limit" value={customLimit} /> : null}
        <input
          type="hidden"
          name="status"
          value={status === ALL ? '' : status}
          disabled={status === ALL}
        />
        <input
          type="hidden"
          name="type"
          value={type === ALL ? '' : type}
          disabled={type === ALL}
        />
        <input
          type="hidden"
          name="invoiceId"
          value={filter.invoiceId ?? ''}
          disabled={!filter.invoiceId}
        />
        <input
          type="hidden"
          name="milestoneId"
          value={filter.milestoneId ?? ''}
          disabled={!filter.milestoneId}
        />

        <div className="grid grid-cols-1 items-end gap-3 min-[768px]:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="proposal-filter-status" className={LABEL_CLASS}>
              Status
            </label>
            <SelectApp
              id="proposal-filter-status"
              value={status}
              onValueChange={setStatus}
              options={STATUS_OPTIONS}
              placeholder="Semua status"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="proposal-filter-type" className={LABEL_CLASS}>
              Jenis
            </label>
            <SelectApp
              id="proposal-filter-type"
              value={type}
              onValueChange={setType}
              options={TYPE_OPTIONS}
              placeholder="Semua jenis"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ButtonApp type="submit" variant="soft">
            Terapkan
          </ButtonApp>
          {showReset ? (
            <ButtonApp type="button" variant="ghost" asChild>
              <Link href={clearStatusTypeHref} prefetch={false} scroll={false}>
                Hapus filter
              </Link>
            </ButtonApp>
          ) : null}
        </div>
      </Form>
      {contextTitle ? (
        <AlertApp
          tone="info"
          className="mt-3"
          title={contextTitle}
          action={
            <ButtonApp variant="soft" asChild>
              <Link href={clearContextHref} prefetch={false} scroll={false}>
                Hapus filter
              </Link>
            </ButtonApp>
          }
        />
      ) : null}
    </section>
  );
}
