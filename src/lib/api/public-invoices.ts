import { apiFetch } from '../client';
import type { PublicInvoice, QrInstructions } from '../types';
import { ProtocolError } from './errors';

export const invoiceDocumentPath = (token: string) => `/public-invoices/${encodeURIComponent(token)}`;

export function offersSandboxQr(invoice: PublicInvoice) {
  return invoice.status === 'OPEN' && invoice.paymentOptions.some((option) =>
    option.channel === 'QRIS' && option.testMode === true && option.available === true,
  );
}

export function projectPublicInvoice(value: PublicInvoice | null | undefined): PublicInvoice | null {
  if (!value || value.currency !== 'IDR' || typeof value.amountIdr !== 'string' ||
    !/^\d+$/.test(value.amountIdr) || !['OPEN', 'PAID', 'PAYMENT_REVIEW'].includes(value.status) ||
    typeof value.reference !== 'string' || typeof value.issuerName !== 'string' ||
    typeof value.clientName !== 'string' || typeof value.dueOn !== 'string' ||
    !Array.isArray(value.paymentOptions)) return null;

  const { reference, issuerName, clientName, amountIdr, currency, dueOn, status } = value;
  return {
    reference, issuerName, clientName, amountIdr, currency, dueOn, status,
    statusLabel: typeof value.statusLabel === 'string' ? value.statusLabel : null,
    paymentOptions: status === 'OPEN' ? value.paymentOptions.flatMap((option) =>
      option?.channel === 'QRIS' && option.testMode === true
        ? [{ channel: 'QRIS', testMode: true, available: option.available === true }] : [],
    ) : [],
  };
}

export async function refreshPublicInvoice(token: string) {
  const data = await apiFetch<PublicInvoice>(invoiceDocumentPath(token));
  const invoice = projectPublicInvoice(data);
  if (!invoice) throw new ProtocolError(200, 'GET');
  return invoice;
}

export async function prepareSandboxQr(token: string) {
  const instructions = await apiFetch<QrInstructions>(`${invoiceDocumentPath(token)}/prepare-qr`, { method: 'POST' });
  if (instructions?.channel !== 'QRIS' || instructions.testMode !== true ||
    typeof instructions.qrString !== 'string' || !instructions.qrString ||
    typeof instructions.expiresAt !== 'string' || !Number.isFinite(Date.parse(instructions.expiresAt))) {
    throw new ProtocolError(200, 'POST');
  }
  return instructions;
}
