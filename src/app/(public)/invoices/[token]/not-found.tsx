import { PublicNotFoundCard, PublicShell } from '@/components/public-invoice-parts';

export const metadata = {
  title: 'Invoice tidak ditemukan | Tagihin',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
} as const;

export default function InvoiceNotFound() {
  return (
    <PublicShell>
      <PublicNotFoundCard />
    </PublicShell>
  );
}
