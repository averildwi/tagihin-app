'use client';

import { useTransition } from 'react';
import { RotateCcw } from 'lucide-react';
import { ButtonApp } from '@/components/tagihin/button-app';
import { StateCard } from '@/components/tagihin/states';

export default function WorkspaceError({ retry }: { retry: () => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="grid min-h-[60svh] place-items-center py-8">
      <StateCard
        icon={RotateCcw}
        title="Halaman belum bisa dimuat"
        description="Muat ulang data untuk membuka halaman ini."
        action={
          <>
            <ButtonApp
              type="button"
              variant="soft"
              disabled={pending}
              isLoading={pending}
              onClick={() => startTransition(retry)}
            >
              {pending ? 'Memuat ulang.' : 'Coba lagi'}
            </ButtonApp>
            <span role="status" className="sr-only">
              {pending ? 'Sedang memuat halaman.' : ''}
            </span>
          </>
        }
      />
    </div>
  );
}
