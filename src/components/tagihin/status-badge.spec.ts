import { describe, expect, it } from 'vitest';
import { proposalTypeLabel, statusBadgeMeta, type StatusTone } from './status-badge';

describe('statusBadgeMeta', () => {
  const cases: Array<[string, string | undefined, string, StatusTone, boolean]> = [
    ['BLOCKED', undefined, 'Belum siap ditagih', 'warning', true],
    ['READY', undefined, 'Siap ditagih', 'success', true],
    ['INVOICED', undefined, 'Sudah ditagih', 'info', true],
    ['OPEN', undefined, 'Belum dibayar', 'neutral', true],
    ['PAYMENT_REVIEW', undefined, 'Pembayaran terdeteksi, sedang ditinjau', 'info', true],
    ['PAID', undefined, 'Lunas', 'success', true],
    ['DETECTED', undefined, 'Terdeteksi', 'info', true],
    ['RECORDED', undefined, 'Tercatat', 'success', true],
    ['ADVISORY', undefined, 'Saran', 'neutral', true],
    ['PENDING', undefined, 'Menunggu tinjauan', 'warning', true],
    ['SKIPPED', undefined, 'Dilewati', 'neutral', true],
    ['CANCELLED', undefined, 'Dibatalkan', 'neutral', true],
    ['APPROVED', undefined, 'Disetujui, sedang diproses', 'info', true],
    ['EXECUTED', 'ISSUE_INVOICE', 'Email diterima penyedia untuk dikirim', 'success', true],
    ['EXECUTED', 'SEND_REMINDER', 'Email diterima penyedia untuk dikirim', 'success', true],
    ['EXECUTED', 'SETTLE_PAYMENT', 'Pembayaran tercatat', 'success', true],
    ['FAILED', undefined, 'Email gagal dikirim', 'danger', true],
    ['UNCONFIRMED', undefined, 'Hasil pengiriman email belum terkonfirmasi', 'warning', true],
  ];

  it.each(cases)('maps %s (%s) to "%s" in tone %s', (value, proposalType, label, tone, hasIcon) => {
    const meta = statusBadgeMeta(value, proposalType);
    expect(meta.label).toBe(label);
    expect(meta.tone).toBe(tone);
    expect(meta.icon !== null).toBe(hasIcon);
  });

  it('covers the 17 entity status mappings of DESIGN section 3', () => {
    const entityKeys = new Set(
      cases.map(([value, type]) => {
        if (value !== 'EXECUTED') return value;
        return type === 'SETTLE_PAYMENT' ? 'EXECUTED:settlement' : 'EXECUTED:email';
      }),
    );
    expect(entityKeys.size).toBe(17);
  });

  it('maps computed indicators', () => {
    expect(statusBadgeMeta('OVERDUE')).toMatchObject({ label: 'Lewat jatuh tempo', tone: 'warning' });
    expect(statusBadgeMeta('NEEDS_REVIEW')).toMatchObject({ label: 'Perlu rekonsiliasi', tone: 'warning' });
  });

  it('falls back to a neutral unknown label and never echoes the raw enum', () => {
    const meta = statusBadgeMeta('SOMETHING_NEW');
    expect(meta).toEqual({ label: 'Status tidak dikenal', tone: 'neutral', icon: null });
    expect(JSON.stringify(meta)).not.toContain('SOMETHING_NEW');
  });

  it('handles empty values', () => {
    expect(statusBadgeMeta(null)).toEqual({ label: '-', tone: 'neutral', icon: null });
    expect(statusBadgeMeta('')).toEqual({ label: '-', tone: 'neutral', icon: null });
  });

  it('labels proposal types as DESIGN section 3 specifies', () => {
    expect(proposalTypeLabel('ISSUE_INVOICE')).toBe('Terbitkan invoice');
    expect(proposalTypeLabel('SEND_REMINDER')).toBe('Kirim pengingat');
    expect(proposalTypeLabel('SETTLE_PAYMENT')).toBe('Pencatatan pembayaran');
    expect(proposalTypeLabel('WAIT')).toBe('Tunggu');
    expect(proposalTypeLabel('NEEDS_CONTEXT')).toBe('Butuh konteks');
    expect(proposalTypeLabel('UNKNOWN')).toBe('Proposal');
    expect(proposalTypeLabel(null)).toBe('-');
  });
});
