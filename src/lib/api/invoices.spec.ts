import { describe, expect, it } from 'vitest';
import {
  firstInvalidInvoiceField,
  hasInvoiceFieldErrors,
  invoiceFieldErrors,
  invoicesApiPath,
  invoicesHref,
  invoicesParse,
  isInvoiceSummary,
} from './invoices';
import type { Invoice } from '../types';

const CLIENT_ID = 'a1111111-1111-4111-8111-111111111111';

describe('invoicesParse', () => {
  it('defaults page 1 and limit 20 and keeps valid filters', () => {
    expect(invoicesParse({})).toEqual({ kind: 'ok', query: { page: '1', limit: '20' } });
    expect(
      invoicesParse({
        clientId: ` ${CLIENT_ID.toUpperCase()} `,
        status: 'PAID',
        dueFrom: '2027-01-01',
        dueTo: '2027-01-31',
        page: '2',
        limit: '10',
      }),
    ).toEqual({
      kind: 'ok',
      query: {
        clientId: CLIENT_ID,
        status: 'PAID',
        dueFrom: '2027-01-01',
        dueTo: '2027-01-31',
        page: '2',
        limit: '10',
      },
    });
    expect(invoicesParse({ dueFrom: '2027-01-05', dueTo: '2027-01-05' })).toEqual({
      kind: 'ok',
      query: { dueFrom: '2027-01-05', dueTo: '2027-01-05', page: '1', limit: '20' },
    });
  });

  it('flags inverted or malformed ranges while keeping the filter inputs', () => {
    expect(invoicesParse({ clientId: CLIENT_ID, status: 'OPEN', dueFrom: '2027-02-01', dueTo: '2027-01-01' })).toEqual({
      kind: 'invalid-range',
      filter: { clientId: CLIENT_ID, status: 'OPEN', dueFrom: '2027-02-01', dueTo: '2027-01-01' },
      limit: '20',
    });
    expect(invoicesParse({ dueFrom: '2027-02-30', limit: '10' })).toEqual({
      kind: 'invalid-range',
      filter: { dueFrom: '2027-02-30' },
      limit: '10',
    });
    expect(invoicesParse({ dueTo: 'besok' })).toEqual({
      kind: 'invalid-range',
      filter: { dueTo: 'besok' },
      limit: '20',
    });
  });

  it('rejects invalid page, limit, clientId and status values', () => {
    expect(invoicesParse({ page: '0' })).toEqual({ kind: 'invalid' });
    expect(invoicesParse({ limit: '101' })).toEqual({ kind: 'invalid' });
    expect(invoicesParse({ clientId: 'not-a-uuid' })).toEqual({ kind: 'invalid' });
    expect(invoicesParse({ status: 'BOGUS' })).toEqual({ kind: 'invalid' });
    expect(invoicesParse({ dueFrom: ['2027-01-01', '2027-01-02'] })).toEqual({ kind: 'invalid' });
    expect(invoicesParse({ status: 'OPEN', limit: '100' })).toEqual({
      kind: 'ok',
      query: { status: 'OPEN', page: '1', limit: '100' },
    });
  });
});

describe('invoices paths', () => {
  it('builds the API read path with filters, page and limit', () => {
    expect(invoicesApiPath({ page: '1', limit: '20' })).toBe('/invoices?page=1&limit=20');
    expect(
      invoicesApiPath({
        clientId: CLIENT_ID,
        status: 'OPEN',
        dueFrom: '2027-01-01',
        dueTo: '2027-01-31',
        page: '2',
        limit: '10',
      }),
    ).toBe(
      `/invoices?clientId=${CLIENT_ID}&status=OPEN&dueFrom=2027-01-01&dueTo=2027-01-31&page=2&limit=10`,
    );
  });

  it('builds list URLs that reset the page and omit defaults', () => {
    expect(invoicesHref({})).toBe('/invoices');
    expect(invoicesHref({ status: 'PAID', limit: '20' })).toBe('/invoices?status=PAID');
    expect(invoicesHref({ clientId: CLIENT_ID, dueFrom: '2027-01-01', limit: '10' })).toBe(
      `/invoices?clientId=${CLIENT_ID}&dueFrom=2027-01-01&limit=10`,
    );
  });
});

describe('isInvoiceSummary', () => {
  it('accepts a list invoice and rejects malformed values', () => {
    const base: Invoice = {
      id: 'inv-1',
      reference: 'INV-2026-101',
      clientId: CLIENT_ID,
      milestoneId: null,
      amountIdr: '1800000',
      dueOn: '2027-01-05',
      status: 'OPEN',
      createdAt: '2026-12-30T04:10:00.000Z',
    };
    expect(isInvoiceSummary(base)).toBe(true);
    expect(isInvoiceSummary({ ...base, status: 'PAID' })).toBe(true);
    expect(isInvoiceSummary({ ...base, amountIdr: '18.000' } as unknown as Invoice)).toBe(false);
    expect(isInvoiceSummary({ ...base, status: 'DRAFT' } as unknown as Invoice)).toBe(false);
    expect(isInvoiceSummary({ ...base, reference: 1 } as unknown as Invoice)).toBe(false);
    expect(isInvoiceSummary(null)).toBe(false);
  });
});

describe('invoiceFieldErrors', () => {
  it('maps create validation issues to the field copy', () => {
    expect(
      invoiceFieldErrors([
        { field: 'clientId', message: 'Isian ini wajib diisi.' },
        { field: 'amountIdr', message: 'Periksa format atau nilai isian ini.' },
        { field: 'dueOn', message: 'Isian ini wajib diisi.' },
      ]),
    ).toEqual({
      clientId: 'Client wajib dipilih.',
      amountIdr: 'Nominal harus berupa angka rupiah bulat lebih dari 0.',
      dueOn: 'Jatuh tempo wajib diisi.',
    });
    expect(
      invoiceFieldErrors([
        { field: 'clientId', message: 'Periksa format atau nilai isian ini.' },
        { field: 'dueOn', message: 'Periksa format atau nilai isian ini.' },
      ]),
    ).toEqual({ clientId: 'Client tidak ditemukan.', dueOn: 'Tanggal jatuh tempo tidak valid.' });
  });

  it('keeps the first issue per field and resolves the first invalid field', () => {
    const errors = invoiceFieldErrors([
      { field: 'amountIdr', message: 'x' },
      { field: 'amountIdr', message: 'y' },
      { field: 'other', message: 'z' },
    ]);
    expect(errors).toEqual({
      amountIdr: 'Nominal harus berupa angka rupiah bulat lebih dari 0.',
    });
    expect(hasInvoiceFieldErrors(errors)).toBe(true);
    expect(hasInvoiceFieldErrors({})).toBe(false);
    expect(firstInvalidInvoiceField({ clientId: 'x', amountIdr: 'y', dueOn: 'z' })).toBe('invoice-client');
    expect(firstInvalidInvoiceField({ amountIdr: 'y', dueOn: 'z' })).toBe('invoice-amount');
    expect(firstInvalidInvoiceField({ dueOn: 'z' })).toBe('invoice-due');
    expect(firstInvalidInvoiceField({})).toBeNull();
  });
});
