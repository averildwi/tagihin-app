'use client';

import { useState } from 'react';
import Form from 'next/form';
import { TextActionLink } from './tagihin/action-link';
import { ButtonApp } from './tagihin/button-app';
import { SelectApp } from './tagihin/select-app';
import { projectsHref } from '@/lib/api/projects';
import type { Client } from '@/lib/types';

const ALL = 'ALL';

export function ProjectFilter({
  clientId,
  limit,
  clients,
  showReset,
}: {
  clientId?: string;
  limit: string;
  clients: Client[];
  showReset: boolean;
}) {
  const active = clientId
    ? (clients.find((client) => client.id.toLowerCase() === clientId.toLowerCase())?.id ?? '')
    : '';
  const [selected, setSelected] = useState(active || ALL);
  const customLimit = limit === '20' ? undefined : limit;
  const options = [
    { value: ALL, label: 'Semua client' },
    ...clients.map((client) => ({ value: client.id, label: client.displayName })),
  ];
  const clearHref = projectsHref({ limit: customLimit });

  return (
    <section aria-label="Filter daftar project" className="min-w-0">
      <Form action="/projects" scroll={false} className="flex w-full flex-wrap items-end gap-2.5">
        {customLimit ? <input type="hidden" name="limit" value={customLimit} /> : null}
        <input
          type="hidden"
          name="clientId"
          value={selected === ALL ? '' : selected}
          disabled={selected === ALL}
        />
        <div className="flex w-full min-w-0 flex-col gap-1.5 tablet:w-[272px]">
          <label
            htmlFor="project-filter-client"
            className="text-[0.8125rem] leading-[1.125rem] font-[550] text-ink-secondary"
          >
            Client
          </label>
          <SelectApp
            id="project-filter-client"
            value={selected}
            onValueChange={setSelected}
            options={options}
            placeholder="Semua client"
          />
        </div>
        <ButtonApp type="submit" variant="soft">
          Terapkan
        </ButtonApp>
        {showReset ? (
          <TextActionLink href={clearHref} icon="none" className="-ml-1">
            Hapus filter
          </TextActionLink>
        ) : null}
      </Form>
    </section>
  );
}
