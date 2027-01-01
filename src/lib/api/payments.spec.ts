import { describe, expect, it } from 'vitest';
import {
  isPaymentSummary,
  paymentSourceLabel,
  paymentsApiPath,
  paymentsHref,
  paymentsParse,
} from './payments';
import type { Payment } from '../types';

const INVOICE_ID = '11111111-1111-4111-8111-111111111111';

function payment(overrides: Partial<Payment> = {}): Payment {
  return {
    id: 'e0e0e0e0-0000-4000-8000-000000000101',
    invoiceId: INVOICE_ID,
    source: 'MANUAL_TRANSFER',
    status: 'RECORDED',
    amountIdr: '1800000',
    paidAt: '2026-12-31T03:05:00.000Z',
    recordedAt: '2026-12-31T03:06:00.000Z',
    recordedById: 'user-001',
    bankReference: 'BANK-DEMO-01',
    ...overrides,
  };
}

describe('paymentsParse', () => {
  it('defaults page 1 and limit 20 and keeps valid filters', () => {
    expect(paymentsParse({})).toEqual({ kind: 'ok', query: { page: '1', limit: '20' } });
    expect(
      paymentsParse({
        invoiceId: ` ${INVOICE_ID.toUpperCase()} `,
        status: ' DETECTED ',
        source: 'XENDIT_TEST',
        page: '2',
        limit: '10',
      }),
    ).toEqual({
      kind: 'ok',
      query: {
        invoiceId: INVOICE_ID,
        status: 'DETECTED',
        source: 'XENDIT_TEST',
        page: '2',
        limit: '10',
      },
    });
    expect(paymentsParse({ invoiceId: '', status: '', source: ' ' })).toEqual({
      kind: 'ok',
      query: { page: '1', limit: '20' },
    });
    expect(paymentsParse({ status: 'RECORDED', limit: '100' })).toEqual({
      kind: 'ok',
      query: { status: 'RECORDED', page: '1', limit: '100' },
    });
  });

  it('rejects invalid page, limit, status, source and invoice ids', () => {
    expect(paymentsParse({ page: '0' })).toEqual({ kind: 'invalid' });
    expect(paymentsParse({ page: '1.5' })).toEqual({ kind: 'invalid' });
    expect(paymentsParse({ limit: '0' })).toEqual({ kind: 'invalid' });
    expect(paymentsParse({ limit: '101' })).toEqual({ kind: 'invalid' });
    expect(paymentsParse({ status: 'PAID' })).toEqual({ kind: 'invalid' });
    expect(paymentsParse({ source: 'BANK_TRANSFER' })).toEqual({ kind: 'invalid' });
    expect(paymentsParse({ invoiceId: 'not-a-uuid' })).toEqual({ kind: 'invalid' });
    expect(paymentsParse({ status: ['DETECTED', 'RECORDED'] })).toEqual({ kind: 'invalid' });
  });
});

describe('payments paths', () => {
  it('builds the API read path with filters, page and limit', () => {
    expect(paymentsApiPath({ page: '1', limit: '20' })).toBe('/payments?page=1&limit=20');
    expect(
      paymentsApiPath({
        invoiceId: INVOICE_ID,
        status: 'RECORDED',
        source: 'MANUAL_TRANSFER',
        page: '2',
        limit: '10',
      }),
    ).toBe(`/payments?invoiceId=${INVOICE_ID}&status=RECORDED&source=MANUAL_TRANSFER&page=2&limit=10`);
  });

  it('builds list URLs that reset the page and omit defaults', () => {
    expect(paymentsHref({})).toBe('/payments');
    expect(paymentsHref({ limit: '20' })).toBe('/payments');
    expect(paymentsHref({ status: 'DETECTED' })).toBe('/payments?status=DETECTED');
    expect(paymentsHref({ source: 'XENDIT_TEST', invoiceId: INVOICE_ID, limit: '10' })).toBe(
      `/payments?invoiceId=${INVOICE_ID}&source=XENDIT_TEST&limit=10`,
    );
  });

  it('labels payment sources', () => {
    expect(paymentSourceLabel('XENDIT_TEST')).toBe('QRIS uji coba');
    expect(paymentSourceLabel('MANUAL_TRANSFER')).toBe('Transfer manual');
  });
});

describe('isPaymentSummary', () => {
  it('accepts a list payment and rejects malformed values', () => {
    expect(isPaymentSummary(payment())).toBe(true);
    expect(isPaymentSummary(payment({ source: 'XENDIT_TEST', status: 'DETECTED', recordedAt: null, recordedById: null, bankReference: null }))).toBe(true);
    expect(isPaymentSummary(payment({ source: 'BANK' as Payment['source'] }))).toBe(false);
    expect(isPaymentSummary(payment({ status: 'PAID' as Payment['status'] }))).toBe(false);
    expect(isPaymentSummary(payment({ amountIdr: '12.5' }))).toBe(false);
    expect(isPaymentSummary(payment({ id: '' }))).toBe(false);
    expect(isPaymentSummary(payment({ invoiceId: '' }))).toBe(false);
    expect(isPaymentSummary(payment({ paidAt: undefined as unknown as string }))).toBe(false);
    expect(isPaymentSummary(payment({ bankReference: 42 as unknown as string }))).toBe(false);
    expect(isPaymentSummary(null)).toBe(false);
  });
});
