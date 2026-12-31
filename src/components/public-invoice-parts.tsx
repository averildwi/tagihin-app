import type { ReactNode } from 'react';
import { Info, TriangleAlert } from 'lucide-react';
import { Brand } from '@/components/tagihin/brand';
import { Skeleton } from '@/components/tagihin/states';

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh bg-canvas px-4 pt-5 pb-12 text-ink tablet:px-6">
      <a
        href="#public-invoice-main"
        className="sr-only z-50 min-h-target items-center rounded-control bg-surface px-4 text-small font-semibold text-primary shadow-card focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:inline-flex"
      >
        Lewati ke konten
      </a>
      <div className="mx-auto mb-[18px] flex max-w-[42rem] items-center justify-between gap-2.5 px-1">
        <Brand size="sm" />
        <span className="text-[0.78125rem] leading-[1.45] text-ink-muted">Invoice publik</span>
      </div>
      <main id="public-invoice-main" tabIndex={-1} className="mx-auto w-full max-w-[42rem]">
        {children}
      </main>
    </div>
  );
}

export function SandboxNote() {
  return (
    <p className="mb-4 flex items-start gap-2 rounded-control bg-accent-soft px-3 py-2.5 text-[0.8125rem] leading-[1.45] text-accent-ink">
      <Info className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
      <span>Mode uji coba. Tidak ada pembayaran sungguhan.</span>
    </p>
  );
}

export function PublicNotFoundCard() {
  return (
    <section className="mx-auto mt-[8vh] flex max-w-[32rem] flex-col items-center gap-2 rounded-panel bg-surface px-7 py-9 text-center shadow-panel">
      <span className="grid size-10 place-items-center rounded-[13px] bg-accent-soft text-accent-ink">
        <TriangleAlert className="size-5" strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h1 className="mt-1.5 text-[1.5rem] leading-[1.2] font-[650] tracking-[-0.025em] text-ink">
        Tautan invoice tidak ditemukan
      </h1>
      <p className="max-w-[38ch] text-[0.875rem] leading-[1.5] text-ink-muted">
        Minta tautan terbaru kepada penerbit invoice.
      </p>
    </section>
  );
}

export function PublicInvoiceSkeleton() {
  return (
    <div aria-busy="true" className="w-full">
      <p role="status" className="sr-only">
        Sedang memuat invoice.
      </p>
      <div
        aria-hidden="true"
        className="w-full rounded-panel bg-surface px-[18px] py-[22px] shadow-panel tablet:p-8"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <Skeleton className="h-8 w-32" />
            <Skeleton className="mt-2 h-3.5 w-28" />
          </div>
          <Skeleton className="h-6 w-28" />
        </div>
        <Skeleton className="mt-5 h-11 w-64 max-w-full" />
        <Skeleton className="mt-3 h-4 w-44 max-w-full" />
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-divider pt-5">
          <div>
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="mt-2 h-4 w-32 max-w-full" />
          </div>
          <div>
            <Skeleton className="h-3.5 w-12" />
            <Skeleton className="mt-2 h-4 w-32 max-w-full" />
          </div>
        </div>
        <div className="mt-5 space-y-4 border-t border-divider pt-5">
          <Skeleton className="h-10 w-full rounded-control" />
          <Skeleton className="h-11 w-56 max-w-full" />
        </div>
      </div>
    </div>
  );
}
