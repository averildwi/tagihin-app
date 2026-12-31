import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CreditCard } from 'lucide-react';
import { InvoiceActivity } from '@/components/invoice/invoice-activity';
import { SettlementRecheckButton } from '@/components/invoice/settlement-recheck-button';
import { ShareLinkButton } from '@/components/invoice/share-link-button';
import { RetryWorkspaceRead } from '@/components/workspace-navigation';
import { AlertApp } from '@/components/tagihin/alert-app';
import { ButtonApp } from '@/components/tagihin/button-app';
import { CardApp } from '@/components/tagihin/card-app';
import { FitAmount } from '@/components/tagihin/fit-amount';
import { ListPagination } from '@/components/tagihin/list-pagination';
import { EmptyState, ErrorState, ForbiddenState, Skeleton } from '@/components/tagihin/states';
import { StatusBadge } from '@/components/tagihin/status-badge';
import { TextActionLink } from '@/components/tagihin/action-link';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { formatDate, formatDateTime, formatIdr, formatWibDate } from '@/lib/format';
import { nestRequest, type NestResult } from '@/lib/server/nest';
import type { Client, Invoice, Payment, Proposal } from '@/lib/types';

export const metadata = { title: 'Invoice privat | Tagihin' };

type Search = Record<string, string | string[] | undefined>;

type SettlementResult =
  | { ok: true; proposalId: string | null }
  | { ok: false; status: number };

async function readBlock<T>(request: Promise<NestResult<T>>): Promise<NestResult<T>> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof NetworkError || error instanceof ProtocolError) {
      return { ok: false, status: 502, body: null };
    }
    throw error;
  }
}

function paymentQuery(search: Search): { page: number; limit: number } {
  const rawPage = Array.isArray(search.page) ? search.page[0] : search.page;
  const rawLimit = Array.isArray(search.limit) ? search.limit[0] : search.limit;
  const page = rawPage && /^[1-9]\d*$/.test(rawPage) && Number.isSafeInteger(Number(rawPage)) ? Number(rawPage) : 1;
  const parsedLimit = rawLimit && /^[1-9]\d*$/.test(rawLimit) && Number.isSafeInteger(Number(rawLimit)) ? Number(rawLimit) : 20;
  const limit = parsedLimit >= 1 && parsedLimit <= 100 ? parsedLimit : 20;
  return { page, limit };
}

async function readClientName(clientId: string): Promise<string | null> {
  try {
    for (let page = 1; page <= 20; page += 1) {
      const result = await nestRequest<Client[]>(`/clients?page=${page}&limit=100`);
      if (!result.ok || !result.body) return null;
      const found = result.body.data.find((client) => client.id === clientId);
      if (found) return found.displayName;
      const totalPages = result.body.meta?.totalPages ?? 0;
      if (page >= totalPages) return null;
    }
  } catch {
    return null;
  }
  return null;
}

async function readSettlement(invoiceId: string): Promise<SettlementResult> {
  try {
    const result = await nestRequest<Proposal[]>(
      `/proposals?invoiceId=${encodeURIComponent(invoiceId)}&status=PENDING&type=SETTLE_PAYMENT&page=1&limit=5`,
    );
    if (!result.ok || !result.body) return { ok: false, status: result.status };
    const proposal = result.body.data.find(
      (item) => item.type === 'SETTLE_PAYMENT' && item.status === 'PENDING',
    );
    return { ok: true, proposalId: proposal?.id ?? null };
  } catch (error) {
    if (error instanceof NetworkError || error instanceof ProtocolError) {
      return { ok: false, status: 502 };
    }
    throw error;
  }
}

function ForbiddenView() {
  return (
    <div className="grid place-items-center py-8">
      <ForbiddenState
        title="Anda tidak memiliki akses ke invoice ini"
        action={
          <ButtonApp asChild>
            <Link href="/" prefetch={false}>
              Kembali ke dashboard
            </Link>
          </ButtonApp>
        }
      />
    </div>
  );
}

function LoadError({ status }: { status: number }) {
  return (
    <div className="grid min-h-[40svh] place-items-center py-8">
      <ErrorState title="Invoice belum bisa dimuat" action={<RetryWorkspaceRead />}>
        {status === 429
          ? 'Terlalu banyak percobaan. Coba lagi nanti.'
          : 'Muat ulang data invoice.'}
      </ErrorState>
    </div>
  );
}

function PaymentRow({ payment }: { payment: Payment }) {
  const sourceLabel = payment.source === 'XENDIT_TEST' ? 'QRIS uji coba' : 'Transfer manual';
  const verb = payment.source === 'XENDIT_TEST' ? 'Dibayar' : 'Transfer';

  return (
    <li className="flex items-start gap-3 border-t border-divider py-3.5 first:border-t-0 first:pt-0 last:pb-0">
      <span
        aria-hidden="true"
        className="grid size-[38px] shrink-0 place-items-center rounded-control bg-surface-muted text-ink-secondary"
      >
        <CreditCard className="size-[18px]" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <span className="text-[0.875rem] leading-[1.35] font-semibold text-ink">
            {sourceLabel}
          </span>
          <StatusBadge value={payment.status} />
          <span className="ml-auto text-[0.9375rem] leading-[1.35] font-[620] tracking-[-0.015em] whitespace-nowrap text-ink tabular-nums">
            {formatIdr(payment.amountIdr)}
          </span>
        </div>
        <p className="mt-1.5 text-small leading-[1.45] text-ink-muted wrap-anywhere">
          {verb} {formatDateTime(payment.paidAt)}
          {payment.bankReference ? (
            <>
              {' '}· Referensi <span className="font-mono">{payment.bankReference}</span>
            </>
          ) : null}
        </p>
      </div>
    </li>
  );
}

function PaymentsCard({
  invoice,
  result,
  limit,
}: {
  invoice: Invoice;
  result: NestResult<Payment[]>;
  limit: number;
}) {
  const payments = result.body?.data;
  const meta = result.body?.meta;
  const pathname = `/invoices/manage/${encodeURIComponent(invoice.id)}`;
  const query = limit !== 20 ? { limit: String(limit) } : {};
  const outOfRange = Boolean(meta && meta.page > Math.max(1, meta.totalPages));

  return (
    <CardApp id="invoice-payments" title="Pembayaran">
      {!payments || !meta ? (
        <ErrorState title="Riwayat pembayaran belum bisa dimuat" action={<RetryWorkspaceRead />}>
          {result.status === 429
            ? 'Terlalu banyak percobaan. Coba lagi nanti.'
            : 'Muat ulang riwayat pembayaran.'}
        </ErrorState>
      ) : outOfRange ? (
        <>
          <EmptyState
            icon={CreditCard}
            title="Halaman ini di luar jangkauan"
            action={
              <ButtonApp variant="soft" asChild>
                <Link href={pathname} prefetch={false}>
                  Kembali ke halaman 1
                </Link>
              </ButtonApp>
            }
          >
            Riwayat pembayaran tidak punya halaman ini.
          </EmptyState>
          <div className="mt-3">
            <ListPagination
              pathname={pathname}
              query={query}
              meta={meta}
              label="Halaman riwayat pembayaran"
            />
          </div>
        </>
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="Belum ada pembayaran"
          action={
            invoice.status === 'OPEN' ? (
              <TextActionLink href="#invoice-transfer" icon="right">
                Catat transfer manual
              </TextActionLink>
            ) : undefined
          }
        >
          Pembayaran yang terdeteksi atau tercatat akan muncul di sini.
        </EmptyState>
      ) : (
        <>
          <ul role="list">
            {payments.map((payment) => (
              <PaymentRow key={payment.id} payment={payment} />
            ))}
          </ul>
          <div className="mt-3">
            <ListPagination
              pathname={pathname}
              query={query}
              meta={meta}
              label="Halaman riwayat pembayaran"
            />
          </div>
        </>
      )}
    </CardApp>
  );
}

function StatusCard({
  invoice,
  settlement,
}: {
  invoice: Invoice;
  settlement: SettlementResult | null;
}) {
  const amount = formatIdr(invoice.amountIdr);
  const settlementProposalId = settlement?.ok ? settlement.proposalId : null;
  const settlementErrorStatus = settlement && !settlement.ok ? settlement.status : null;

  return (
    <CardApp
      id="invoice-status"
      title="Ringkasan status"
      className="min-w-0 min-[1100px]:sticky min-[1100px]:top-5"
    >
      {invoice.status === 'OPEN' ? (
        <>
          <p className="text-h3 leading-[1.45] text-ink">
            Belum ada pembayaran untuk invoice ini.
          </p>
          <p className="mt-2 text-[0.84375rem] leading-[1.5] text-ink-muted">
            Bagikan link publik ke client, lalu catat transfer yang sudah kamu periksa di formulir.
          </p>
        </>
      ) : invoice.status === 'PAYMENT_REVIEW' ? (
        settlementErrorStatus !== null ? (
          <ErrorState title="Bagian ini belum bisa dimuat" action={<RetryWorkspaceRead />}>
            {settlementErrorStatus === 429
              ? 'Terlalu banyak percobaan. Coba lagi nanti.'
              : 'Muat ulang proposal pembayaran.'}
          </ErrorState>
        ) : settlementProposalId ? (
          <>
            <p className="text-h3 leading-[1.45] text-ink">
              Pembayaran {amount} menunggu persetujuanmu sebelum tercatat.
            </p>
            <p className="mt-2 text-[0.84375rem] leading-[1.5] text-ink-muted">
              Setujui proposal pencatatan untuk memindahkan nominal dari terdeteksi ke tercatat dan
              menandai invoice lunas.
            </p>
          </>
        ) : (
          <>
            <p className="text-h3 leading-[1.45] text-ink">
              Belum ada proposal pencatatan yang menunggu.
            </p>
            <p className="mt-2 text-[0.84375rem] leading-[1.5] text-ink-muted">
              Jalankan cek agent untuk membuat proposal settlement, termasuk untuk invoice one-off.
              Pembayaran tetap berstatus terdeteksi sampai proposal disetujui.
            </p>
          </>
        )
      ) : (
        <>
          <p className="text-h3 leading-[1.45] text-ink">
            Pembayaran {amount} sudah tercatat. Invoice lunas.
          </p>
          <p className="mt-2 text-[0.84375rem] leading-[1.5] text-ink-muted">
            Tidak ada tindakan pembayaran lagi untuk invoice ini.
          </p>
        </>
      )}

      {invoice.reconciliation ? (
        <AlertApp
          tone="warning"
          role="note"
          className="mt-4"
          title={`Perlu rekonsiliasi · ${formatWibDate(invoice.reconciliation.createdAt)}`}
          description={
            <>
              {invoice.reconciliation.reason} Pembayaran yang sudah tercatat tidak berubah. Tidak
              ada tindakan penyelesaian di halaman ini.
            </>
          }
        />
      ) : null}
    </CardApp>
  );
}

async function InvoiceContent({ invoiceId, search }: { invoiceId: string; search: Search }) {
  let invoiceResult: NestResult<Invoice>;
  try {
    invoiceResult = await nestRequest<Invoice>(`/invoices/${encodeURIComponent(invoiceId)}`);
  } catch (error) {
    if (error instanceof NetworkError || error instanceof ProtocolError) {
      invoiceResult = { ok: false, status: 502, body: null };
    } else {
      throw error;
    }
  }
  if (invoiceResult.status === 404) notFound();
  if (invoiceResult.status === 403) return <ForbiddenView />;
  if (!invoiceResult.ok || !invoiceResult.body) return <LoadError status={invoiceResult.status} />;

  const invoice = invoiceResult.body.data;
  const { page, limit } = paymentQuery(search);
  const [paymentsResult, clientName, settlement] = await Promise.all([
    readBlock(
      nestRequest<Payment[]>(
        `/payments?invoiceId=${encodeURIComponent(invoice.id)}&page=${page}&limit=${limit}`,
      ),
    ),
    readClientName(invoice.clientId),
    invoice.status === 'PAYMENT_REVIEW'
      ? readSettlement(invoice.id)
      : Promise.resolve<SettlementResult | null>(null),
  ]);
  if (paymentsResult.status === 403 || (settlement !== null && !settlement.ok && settlement.status === 403)) return <ForbiddenView />;

  const settlementProposalId = settlement?.ok ? settlement.proposalId : null;
  const settlementFailed = settlement !== null && !settlement.ok;

  return (
    <div className="page-enter">
      <div className="-ml-3 mb-3.5">
        <ButtonApp variant="ghost" asChild>
          <Link href="/invoices" prefetch={false}>
            <ArrowLeft className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
            Semua invoice
          </Link>
        </ButtonApp>
      </div>

      <header className="mb-5 flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between max-[739.98px]:mb-[18px]">
        <div className="min-w-0">
          <p className="mb-2 font-mono text-caption leading-4 font-medium tracking-[0.07em] text-ink-muted uppercase">
            Invoice privat
          </p>
          <h1 className="text-[1.625rem] leading-[1.12] font-[650] tracking-[-0.03em] text-ink wrap-anywhere tablet:text-h1">
            {invoice.reference}
          </h1>
          {clientName ? (
            <p className="mt-2 max-w-[58ch] text-[0.90625rem] leading-[1.5] text-ink-muted wrap-anywhere">
              Untuk {clientName}
            </p>
          ) : null}
        </div>
        {invoice.status === 'PAYMENT_REVIEW' && !settlementFailed ? (
          <div className="flex w-full flex-wrap items-center gap-2 tablet:w-auto tablet:shrink-0 tablet:justify-end">
            {settlementProposalId ? (
              <ButtonApp asChild className="w-full tablet:w-auto">
                <Link
                  href={`/proposals/${encodeURIComponent(settlementProposalId)}`}
                  prefetch={false}
                >
                  Tinjau pembayaran
                  <ArrowRight className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                </Link>
              </ButtonApp>
            ) : (
              <SettlementRecheckButton />
            )}
          </div>
        ) : null}
      </header>

      <section
        aria-label="Ringkasan invoice"
        className="mb-5 grid grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] gap-x-8 gap-y-6 rounded-panel bg-surface px-7 py-6 shadow-panel max-[899.98px]:grid-cols-1 max-[899.98px]:gap-y-5 max-[739.98px]:rounded-[18px] max-[739.98px]:p-5"
      >
        <div className="min-w-0">
          <div className="mb-2.5">
            <StatusBadge value={invoice.status} />
          </div>
          <div className="min-w-0">
            <FitAmount
              value={formatIdr(invoice.amountIdr)}
              className="text-stat-xl leading-[1.02] max-[739.98px]:text-[2.25rem] max-[739.98px]:leading-[1.02]"
            />
          </div>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.84375rem] leading-[1.5] text-ink-muted">
            <span>
              Jatuh tempo{' '}
              <b className="font-semibold text-ink-secondary tabular-nums">
                {formatDate(invoice.dueOn)}
              </b>
            </span>
            <span>
              Client{' '}
              <b className="font-semibold text-ink-secondary wrap-anywhere">
                {clientName ?? '—'}
              </b>
            </span>
            <span>
              Dibuat{' '}
              <b className="font-semibold text-ink-secondary tabular-nums">
                {formatWibDate(invoice.createdAt)}
              </b>
            </span>
          </p>
        </div>

        <div className="min-w-0 border-l border-divider pl-7 max-[899.98px]:border-l-0 max-[899.98px]:border-t max-[899.98px]:pt-5 max-[899.98px]:pl-0">
          <p className="mb-1.5 text-[0.8125rem] leading-[1.35] font-[550] text-ink-muted">
            Link publik
          </p>
          {invoice.shareUrl ? (
            <>
              <p
                id="invoice-share-url"
                className="mb-3 font-mono text-[0.78125rem] leading-[1.5] text-ink-secondary wrap-anywhere select-all"
              >
                {invoice.shareUrl}
              </p>
              <ShareLinkButton
                shareUrl={invoice.shareUrl}
                variant={invoice.status === 'OPEN' ? 'primary' : 'soft'}
              />
            </>
          ) : (
            <p className="text-small text-ink-muted">Link publik belum tersedia.</p>
          )}
        </div>
      </section>

      <div className="grid items-start gap-5 min-[1100px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <InvoiceActivity
          invoice={invoice}
          paymentsCard={<PaymentsCard invoice={invoice} result={paymentsResult} limit={limit} />}
        />
        <aside className="min-w-0">
          <StatusCard invoice={invoice} settlement={settlement} />
        </aside>
      </div>
    </div>
  );
}

function InvoiceLoading() {
  return (
    <div className="page-enter" aria-busy="true">
      <p role="status" className="sr-only">
        Memuat invoice.
      </p>
      <div aria-hidden="true">
        <Skeleton className="mb-3.5 h-11 w-32" />
        <div className="mb-5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-2 h-8 w-56 max-w-full" />
          <Skeleton className="mt-2 h-4 w-44 max-w-full" />
        </div>
        <Skeleton className="mb-5 h-[196px] rounded-panel" />
        <div className="grid items-start gap-5 min-[1100px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-5">
            <Skeleton className="h-[180px] rounded-card" />
            <Skeleton className="h-[142px] rounded-card" />
            <Skeleton className="h-[172px] rounded-card" />
          </div>
          <Skeleton className="h-[190px] rounded-card" />
        </div>
      </div>
    </div>
  );
}

export default async function InvoiceDetailPage({
  params,
  searchParams,
}: PageProps<'/invoices/manage/[invoiceId]'>) {
  const [{ invoiceId }, search] = await Promise.all([params, searchParams]);
  return (
    <Suspense fallback={<InvoiceLoading />}>
      <InvoiceContent invoiceId={invoiceId} search={search as Search} />
    </Suspense>
  );
}
