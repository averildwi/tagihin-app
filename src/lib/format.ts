export function formatIdr(value: string | null | undefined): string {
  if (!value) return '-';
  const digits = value.replace(/[^\d-]/g, '');
  const formatted = new Intl.NumberFormat('id-ID').format(BigInt(digits || '0'));
  return `Rp ${formatted}`;
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(value));
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '-';
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function todayWib(offsetDays = 0): string {
  const date = new Date(Date.now() + offsetDays * 86_400_000);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function nowWibInstant(): string {
  const now = new Date();
  const wib = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const iso = wib.toISOString().replace('Z', '+07:00');
  return iso;
}

export function errorMessage(value: unknown): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.join('; ');
  if (
    value !== null &&
    typeof value === 'object' &&
    'message' in value &&
    (value as { message?: unknown }).message
  ) {
    return errorMessage((value as { message: unknown }).message);
  }
  return 'Terjadi kesalahan';
}

const STATUS_LABELS: Record<string, string> = {
  OPEN: 'Belum dibayar',
  PAYMENT_REVIEW: 'Pembayaran ditinjau',
  PAID: 'Lunas',
  BLOCKED: 'Belum siap',
  READY: 'Siap ditagih',
  INVOICED: 'Sudah ditagih',
  ADVISORY: 'Advisory',
  PENDING: 'Menunggu review',
  APPROVED: 'Disetujui',
  SKIPPED: 'Dilewati',
  CANCELLED: 'Dibatalkan',
  EXECUTED: 'Berhasil',
  FAILED: 'Gagal',
  UNCONFIRMED: 'Belum pasti',
  REVIEW_PROPOSAL: 'Review proposal',
  REVIEW_PAYMENT: 'Review pembayaran',
  RECONCILE_PAYMENT: 'Rekonsiliasi pembayaran',
  BILL_MILESTONE: 'Tagih milestone',
  DETECTED: 'Terdeteksi',
  RECORDED: 'Tercatat',
  DATE: 'Tanggal',
  PROGRESS: 'Progres',
  ISSUE_INVOICE: 'Terbitkan invoice',
  SEND_REMINDER: 'Kirim pengingat',
  SETTLE_PAYMENT: 'Selesaikan pembayaran',
  WAIT: 'Tunggu',
  NEEDS_CONTEXT: 'Butuh konteks',
};

export function statusLabel(value: string | null | undefined): string {
  if (!value) return '-';
  return STATUS_LABELS[value] ?? value;
}
