import { describe, expect, it } from 'vitest';
import { errorMessage, formatDate, formatDateTime, formatIdr, formatWibDate, statusLabel } from './format';

describe('format helpers', () => {
  it('formats whole-rupiah digit strings', () => {
    expect(formatIdr('2400000')).toBe('Rp 2.400.000');
    expect(formatIdr(null)).toBe('-');
    expect(formatIdr('1.23')).toBe('-');
    expect(formatIdr('0')).toBe('Rp 0');
    expect(formatIdr('9007199254740993')).toBe('Rp 9.007.199.254.740.993');
  });

  it('formats date-only strings without timezone shifts', () => {
    expect(formatDate('2027-01-05')).toContain('2027');
    expect(formatDate(null)).toBe('-');
    expect(formatDate('2027-02-30')).toBe('-');
    expect(formatDateTime('2027-01-04T17:12:00Z')).toBe('5 Jan 2027, 00.12 WIB');
    expect(formatDateTime('2027-01-05')).toBe('-');
    expect(formatWibDate('2026-12-28T17:30:00.000Z')).toContain('2026');
    expect(formatWibDate('2026-12-28T17:30:00.000Z')).toContain('29');
    expect(formatWibDate(null)).toBe('-');
  });

  it('maps envelope errors and status labels', () => {
    expect(errorMessage(['a: invalid', 'b: required'])).toBe(
      'a: invalid; b: required',
    );
    expect(errorMessage({ message: 'Nope' })).toBe('Nope');
    expect(statusLabel('PAYMENT_REVIEW')).toBe('Pembayaran ditinjau');
    expect(statusLabel('EXECUTED', 'SEND_REMINDER')).toBe('Email diterima penyedia untuk dikirim');
    expect(statusLabel('EXECUTED', 'SETTLE_PAYMENT')).toBe('Pembayaran tercatat');
    expect(statusLabel('constructor')).toBe('Status tidak dikenal');
  });
});
