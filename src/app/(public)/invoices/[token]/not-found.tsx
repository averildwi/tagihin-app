import { InvoiceLinkMissing } from '@/components/PrepareQrButton';

export default function InvoiceNotFound() {
  return (
    <div className="px-gutter py-block tablet:px-section tablet:py-region">
      <header className="mx-auto mb-section flex max-w-paper items-center gap-compact">
        <span aria-hidden="true" className="grid size-8 place-items-center rounded-control bg-primary text-small font-bold text-primary-fg">
          T
        </span>
        <span className="text-h3">Tagihin</span>
      </header>
      <main className="mx-auto max-w-paper"><InvoiceLinkMissing /></main>
    </div>
  );
}
