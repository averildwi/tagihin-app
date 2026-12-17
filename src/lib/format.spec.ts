import { describe, expect, it } from 'vitest';
import { errorMessage, formatDate, formatIdr, statusLabel } from './format';

describe('format helpers', () => {
  it('formats whole-rupiah digit strings', () => {
    expect(formatIdr('2400000')).toBe('Rp 2.400.000');
    expect(formatIdr(null)).toBe('-');
  });

  it('formats date-only strings without timezone shifts', () => {
    expect(formatDate('2027-01-05')).toContain('2027');
    expect(formatDate(null)).toBe('-');
  });

  it('maps envelope errors and status labels', () => {
    expect(errorMessage(['a: invalid', 'b: required'])).toBe(
      'a: invalid; b: required',
    );
    expect(errorMessage({ message: 'Nope' })).toBe('Nope');
    expect(statusLabel('PAYMENT_REVIEW')).toBe('Pembayaran ditinjau');
  });
});
