import Link from 'next/link';
import { Brand } from '@/components/tagihin/brand';
import { ButtonApp } from '@/components/tagihin/button-app';
import { NotFoundState } from '@/components/tagihin/states';

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-canvas px-4 py-8 text-ink">
      <div className="flex w-full max-w-[480px] flex-col items-center gap-5">
        <Link href="/" prefetch={false} className="inline-flex min-h-target items-center rounded-control px-2 focus-visible:bg-surface-muted">
          <Brand size="md" />
        </Link>
        <NotFoundState
          title="Halaman tidak ditemukan"
          action={
            <ButtonApp variant="soft" asChild>
              <Link href="/" prefetch={false}>
                Kembali ke Tagihin
              </Link>
            </ButtonApp>
          }
        >
          Periksa kembali alamat halaman atau buka dashboard workspace.
        </NotFoundState>
      </div>
    </main>
  );
}
