'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { ButtonApp } from './tagihin/button-app';
import { InputApp } from './tagihin/input-app';
import { CLIENT_SEARCH_MAX, clientsHref } from '@/lib/api/clients';

export function ClientSearch({
  initialSearch,
  limit,
  showClear,
}: {
  initialSearch: string;
  limit: string;
  showClear: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialSearch);
  const [seen, setSeen] = useState(initialSearch);
  const [own, setOwn] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (seen !== initialSearch) {
    setSeen(initialSearch);
    if (own !== initialSearch) setValue(initialSearch);
  }

  const term = value.trim();
  const searching = term !== initialSearch || pending;
  const customLimit = limit === '20' ? undefined : limit;

  useEffect(() => {
    const next = value.trim();
    if (next === initialSearch) return;
    const timer = window.setTimeout(() => {
      setOwn(next);
      startTransition(() => {
        router.replace(clientsHref({ search: next, limit: customLimit }), { scroll: false });
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [value, initialSearch, customLimit, router]);

  function clear() {
    setOwn('');
    setValue('');
    startTransition(() => {
      router.replace(clientsHref({ limit: customLimit }), { scroll: false });
    });
  }

  return (
    <div className="flex flex-wrap items-end gap-2.5">
      <div className="min-w-[220px] max-w-[28rem] flex-1 basis-[260px]">
        <label
          htmlFor="client-search"
          className="mb-1.5 block text-[0.8125rem] leading-[1.125rem] font-[550] text-ink-secondary"
        >
          Cari nama atau email
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted"
            strokeWidth={1.8}
          />
          <InputApp
            id="client-search"
            name="search"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            maxLength={CLIENT_SEARCH_MAX}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="pl-10"
          />
        </div>
      </div>
      {showClear ? (
        <ButtonApp type="button" variant="ghost" onClick={clear}>
          Hapus pencarian
        </ButtonApp>
      ) : null}
      <span role="status" className="sr-only">
        {searching ? 'Mencari client.' : ''}
      </span>
    </div>
  );
}
