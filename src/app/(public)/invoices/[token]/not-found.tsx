import { InvoiceLinkMissing } from '@/components/PrepareQrButton';
import { Brand } from '@/components/tagihin/brand';

export default function InvoiceNotFound() {
  return (
    <div className="px-gutter py-block tablet:px-section tablet:py-region">
      <header className="mx-auto mb-section flex max-w-paper items-center gap-compact">
        <Brand size="md" />
      </header>
      <main className="mx-auto max-w-paper"><InvoiceLinkMissing /></main>
    </div>
  );
}
