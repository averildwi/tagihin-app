import Link from 'next/link';
import { ButtonApp } from '@/components/tagihin/button-app';
import { NotFoundState } from '@/components/tagihin/states';

export default function ProposalNotFound() {
  return (
    <div className="grid min-h-[50svh] place-items-center py-8">
      <NotFoundState
        title="Proposal tidak ditemukan"
        action={
          <ButtonApp variant="soft" asChild>
            <Link href="/proposals" prefetch={false}>
              Semua proposal
            </Link>
          </ButtonApp>
        }
      >
        Proposal yang kamu cari tidak tersedia di workspace ini.
      </NotFoundState>
    </div>
  );
}
