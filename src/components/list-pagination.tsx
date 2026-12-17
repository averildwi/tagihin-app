import Link from 'next/link';
import type { PageMeta } from '@/lib/api/types';
import { secondaryButtonClass, textLinkClass } from './ui';

export function ListPagination({
  meta,
  pathname,
  query,
  label = 'Navigasi halaman daftar',
}: {
  meta: Pick<PageMeta, 'page' | 'totalPages'>;
  pathname: string;
  query: Record<string, string | string[] | undefined>;
  label?: string;
}) {
  const { page, totalPages } = meta;
  function href(target: number) {
    const params = new URLSearchParams();
    for (const [name, value] of Object.entries(query)) {
      if (name === 'page') continue;
      for (const entry of Array.isArray(value) ? value : [value]) {
        if (entry) params.append(name, entry);
      }
    }
    params.set('page', String(target));
    return `${pathname}?${params}`;
  }

  if (page > Math.max(1, totalPages)) {
    return (
      <nav aria-label={label}>
        <Link href={href(1)} prefetch={false} className={`${textLinkClass} inline-flex min-h-target items-center`}>
          Kembali ke halaman 1
        </Link>
      </nav>
    );
  }
  if (totalPages <= 1) return null;

  const start = Math.max(1, Math.min(page - 1, totalPages - 2));
  const pages = Array.from({ length: Math.min(3, totalPages) }, (_, index) => start + index);
  const numberClass = 'inline-flex min-h-target min-w-target items-center justify-center rounded-control border px-compact text-small font-control tabular-nums';

  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-row border-t border-(--list-divider,var(--color-border)) pt-gutter">
      <p className="w-full text-small text-ink-muted tabular-nums tablet:w-auto">Halaman {page} dari {totalPages}</p>
      <div className="flex max-w-full flex-wrap items-center gap-compact">
        {page > 1 ? <Link href={href(page - 1)} prefetch={false} className={secondaryButtonClass}>Sebelumnya</Link> : null}
        <ul className="flex max-w-full flex-wrap gap-unit">
          {pages.map((number) => (
            <li key={number}>
              {number === page ? (
                <span aria-current="page" aria-label={`Halaman ${page}, saat ini`} className={`${numberClass} border-primary bg-primary text-primary-fg`}>{page}</span>
              ) : (
                <Link href={href(number)} prefetch={false} aria-label={`Halaman ${number}`} className={`${numberClass} control-press border-(--control-border,var(--color-border)) bg-surface underline-offset-4 hover:bg-surface-muted hover:underline active:border-primary active:underline active:decoration-2`}>{number}</Link>
              )}
            </li>
          ))}
        </ul>
        {page < totalPages ? <Link href={href(page + 1)} prefetch={false} className={secondaryButtonClass}>Berikutnya</Link> : null}
      </div>
    </nav>
  );
}
