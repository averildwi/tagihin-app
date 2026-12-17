'use client';

import { ErrorText, buttonClass } from '@/components/ui';

export default function WorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg space-y-4 py-12">
      <h2 className="text-xl font-semibold text-slate-900">
        Gagal memuat halaman
      </h2>
      <ErrorText message={error.message || 'Terjadi kesalahan'} />
      <button type="button" onClick={reset} className={buttonClass}>
        Coba lagi
      </button>
    </div>
  );
}
