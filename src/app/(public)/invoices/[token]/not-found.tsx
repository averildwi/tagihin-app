import { InvoiceLinkMissing } from '@/components/PrepareQrButton';

export default function InvoiceNotFound() {
  return (
    <div className="px-gutter py-block tablet:px-section tablet:py-region">
      <header className="mx-auto mb-section max-w-paper text-h2">Tagihin</header>
      <main className="mx-auto max-w-paper"><InvoiceLinkMissing /></main>
    </div>
  );
}
