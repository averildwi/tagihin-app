'use client';

import { useState } from 'react';
import Form from 'next/form';
import { queueKinds } from '@/lib/api/queue-kinds';
import { statusLabel } from '@/lib/format';
import { ButtonApp } from './tagihin/button-app';
import { SelectApp } from './tagihin/select-app';
import { TextActionLink } from './tagihin/action-link';

const ALL = 'ALL';

const options = [
  { value: ALL, label: 'Semua jenis' },
  ...queueKinds.map((kind) => ({ value: kind, label: statusLabel(kind) })),
];

export function QueueFilter({ kind, limit }: { kind?: string; limit: string }) {
  const [selected, setSelected] = useState(kind ?? ALL);
  const resetHref = limit !== '20' ? `/?limit=${limit}` : '/';

  return (
    <Form action="/" scroll={false} className="flex w-full flex-wrap items-end gap-2 tablet:w-auto">
      <input type="hidden" name="limit" value={limit} />
      <input type="hidden" name="kind" value={selected} disabled={selected === ALL} />
      <div className="flex min-w-[174px] flex-1 basis-[150px] flex-col gap-[5px] max-[739.98px]:min-w-0">
        <label
          htmlFor="queue-kind"
          className="text-caption leading-4 font-medium text-ink-muted"
        >
          Jenis
        </label>
        <SelectApp
          id="queue-kind"
          value={selected}
          onValueChange={setSelected}
          options={options}
        />
      </div>
      <ButtonApp type="submit" variant="soft">
        Terapkan
      </ButtonApp>
      {kind ? (
        <TextActionLink href={resetHref} icon="none" className="-ml-1">
          Hapus filter
        </TextActionLink>
      ) : null}
    </Form>
  );
}
