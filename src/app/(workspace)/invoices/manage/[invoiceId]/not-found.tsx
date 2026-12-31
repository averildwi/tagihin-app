import Link from 'next/link';
import { ButtonApp } from '@/components/tagihin/button-app';
import { NotFoundState } from '@/components/tagihin/states';

export default function InvoiceNotFound() {
  return (
    <div className="grid min-h-[50svh] place-items-center py-8">
      <NotFoundState
        title="Invoice tidak ditemukan"
        action={
          <ButtonApp variant="soft" asChild>
            <Link href="/invoices" prefetch={false}>
              Semua invoice
            </Link>
          </ButtonApp>
        }
      >
        Invoice yang kamu cari tidak tersedia di workspace ini.
      </NotFoundState>
    </div>
  );
}
