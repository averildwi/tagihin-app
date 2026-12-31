const idrFormatter = new Intl.NumberFormat('id-ID');
const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta',
});
const timeFormatter = new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta',
});

export function formatIdr(value: string | null | undefined): string {
  if (!value || !/^-?\d+$/.test(value)) return '-';
  return `Rp ${idrFormatter.format(BigInt(value))}`;
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value || !/T.+(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) return '-';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '-';
  return `${dateFormatter.format(date)}, ${timeFormatter.format(date)} WIB`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '-';
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return '-';
  return dateFormatter.format(date);
}

export function formatWibDate(value: string | null | undefined): string {
  if (!value || !/T/.test(value)) return '-';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '-';
  return dateFormatter.format(date);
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
  BLOCKED: 'Belum siap ditagih',
  READY: 'Siap ditagih',
  INVOICED: 'Sudah ditagih',
  ADVISORY: 'Saran',
  PENDING: 'Menunggu tinjauan',
  APPROVED: 'Disetujui, sedang diproses',
  SKIPPED: 'Dilewati',
  CANCELLED: 'Dibatalkan',
  EXECUTED: 'Tindakan selesai',
  FAILED: 'Email gagal dikirim',
  UNCONFIRMED: 'Hasil pengiriman email belum terkonfirmasi',
  REVIEW_PROPOSAL: 'Tinjau proposal',
  REVIEW_PAYMENT: 'Tinjau pembayaran',
  RECONCILE_PAYMENT: 'Rekonsiliasi pembayaran',
  BILL_MILESTONE: 'Tagih termin',
  DETECTED: 'Terdeteksi',
  RECORDED: 'Tercatat',
  DATE: 'Tanggal',
  PROGRESS: 'Progres',
  ISSUE_INVOICE: 'Terbitkan invoice',
  SEND_REMINDER: 'Kirim pengingat',
  SETTLE_PAYMENT: 'Selesaikan pembayaran',
  WAIT: 'Tunggu',
  NEEDS_CONTEXT: 'Butuh konteks',
  OVERDUE: 'Lewat jatuh tempo',
  NEEDS_REVIEW: 'Perlu rekonsiliasi',
  OK: 'Berhasil',
  ERROR: 'Gagal',
};

export function statusLabel(value: string | null | undefined, proposalType?: string): string {
  if (!value) return '-';
  if (value === 'EXECUTED') {
    if (proposalType === 'SETTLE_PAYMENT') return 'Pembayaran tercatat';
    if (proposalType === 'ISSUE_INVOICE' || proposalType === 'SEND_REMINDER') {
      return 'Email diterima penyedia untuk dikirim';
    }
  }
  return Object.hasOwn(STATUS_LABELS, value) ? STATUS_LABELS[value] : 'Status tidak dikenal';
}
