import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PageMeta } from '@/lib/api/types';
import { cn } from './cn';

export function paginationHref(
  pathname: string,
  query: Record<string, string | string[] | undefined>,
  target: number,
): string {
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

const itemClass =
  'inline-flex min-h-target min-w-target items-center justify-center rounded-control px-2.5 font-mono text-[0.8125rem] leading-none font-medium tabular-nums transition-colors duration-140';

const linkClass = `${itemClass} text-ink hover:bg-surface-muted`;

export function ListPagination({
  meta,
  pathname,
  query,
  label = 'Navigasi halaman daftar',
  bordered = true,
}: {
  meta: Pick<PageMeta, 'page' | 'totalPages'>;
  pathname: string;
  query: Record<string, string | string[] | undefined>;
  label?: string;
  bordered?: boolean;
}) {
  const { page, totalPages } = meta;
  const lastPage = Math.max(1, totalPages);

  if (page > lastPage) {
    return (
      <nav aria-label={label}>
        <Link
          href={paginationHref(pathname, query, 1)}
          prefetch={false}
          className="inline-flex min-h-target items-center text-small font-semibold text-primary underline underline-offset-4"
        >
          Kembali ke halaman 1
        </Link>
      </nav>
    );
  }
  if (totalPages <= 1) return null;

  const start = Math.max(1, Math.min(page - 1, totalPages - 3));
  const pages = Array.from({ length: Math.min(3, totalPages) }, (_, index) => start + index);

  return (
    <nav
      aria-label={label}
      className={cn(
        'flex flex-wrap items-center justify-between gap-row',
        bordered && 'border-t border-divider pt-gutter',
      )}
    >
      <p className="font-mono text-caption leading-4 text-ink-muted tabular-nums">
        Halaman {page} dari {totalPages}
      </p>
      <div className="flex max-w-full flex-wrap items-center gap-1">
        {page > 1 ? (
          <Link
            href={paginationHref(pathname, query, page - 1)}
            prefetch={false}
            aria-label="Halaman sebelumnya"
            className={linkClass}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span aria-disabled="true" aria-label="Halaman sebelumnya" className={cn(itemClass, 'text-ink-disabled')}>
            <ChevronLeft className="size-4" aria-hidden="true" />
          </span>
        )}
        <ul className="flex max-w-full flex-wrap items-center gap-1">
          {pages.map((number) => (
            <li key={number}>
              {number === page ? (
                <span
                  aria-current="page"
                  aria-label={`Halaman ${page}, saat ini`}
                  className={cn(
                    itemClass,
                    'bg-accent-soft font-semibold text-accent-ink underline decoration-ink decoration-2 underline-offset-4',
                  )}
                >
                  {page}
                </span>
              ) : (
                <Link
                  href={paginationHref(pathname, query, number)}
                  prefetch={false}
                  aria-label={`Halaman ${number}`}
                  className={linkClass}
                >
                  {number}
                </Link>
              )}
            </li>
          ))}
        </ul>
        {page < totalPages ? (
          <Link
            href={paginationHref(pathname, query, page + 1)}
            prefetch={false}
            aria-label="Halaman berikutnya"
            className={linkClass}
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span aria-disabled="true" aria-label="Halaman berikutnya" className={cn(itemClass, 'text-ink-disabled')}>
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
