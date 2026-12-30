import Link from 'next/link';
import { textLinkClass } from '@/components/ui';

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-canvas px-gutter py-section text-ink">
      <div className="grid w-full max-w-sign-in gap-section rounded-panel border border-divider bg-surface p-gutter tablet:p-section">
        <header className="grid gap-row tablet:gap-gutter">
          <div className="flex items-center gap-compact tablet:gap-row">
            <span aria-hidden="true" className="grid size-7 place-items-center rounded-control bg-primary text-caption font-bold text-primary-fg tablet:size-8">
              T
            </span>
            <span className="text-small font-control">Tagihin</span>
          </div>
          <div className="grid gap-unit border-t border-divider pt-row">
            <h1 className="text-h2 tablet:text-h1">Halaman tidak ditemukan</h1>
            <p className="text-small text-ink-muted">
              Periksa kembali alamat halaman atau buka dashboard workspace.
            </p>
          </div>
        </header>
        <Link href="/" className={`${textLinkClass} inline-flex min-h-target w-fit items-center text-small font-control`}>
          Kembali ke Tagihin
        </Link>
      </div>
    </main>
  );
}
