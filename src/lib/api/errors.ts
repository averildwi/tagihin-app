import type { ErrorIssue } from './types';

export class ApiError {
  readonly name = 'ApiError';

  constructor(
    readonly status: number,
    readonly message: string | string[],
    readonly issues: ErrorIssue[],
    readonly code?: string,
    readonly source: 'nest' | 'bff' = 'nest',
  ) {}
}

export function unavailableMessage(method: string): string {
  return method === 'GET'
    ? 'Data belum bisa dimuat. Coba lagi.'
    : 'Hasil tindakan belum bisa dipastikan. Periksa status terbaru.';
}

export class NetworkError extends Error {
  readonly name = 'NetworkError';

  constructor(method: string) {
    super(unavailableMessage(method));
  }
}

export class ProtocolError extends Error {
  readonly name = 'ProtocolError';

  constructor(readonly status: number, method: string) {
    super(unavailableMessage(method));
  }
}

export function validationIssues(status: number, message: string | string[]): ErrorIssue[] {
  if (status !== 400 || !Array.isArray(message)) return [];
  return message.map((entry) => {
    const separator = entry.indexOf(': ');
    const field = entry.slice(0, separator);
    return separator > 0 && /^[a-zA-Z]\w*(?:\.\w+)*$/.test(field)
      ? { field, message: entry.slice(separator + 2) }
      : { message: entry };
  });
}

export function safeApiMessage(error: ApiError, method: string, path: string): string {
  if (error.source === 'bff' && typeof error.message === 'string') return error.message;
  const pathname = path.split('?')[0];
  const isPublic = pathname.startsWith('/public-invoices/');

  if (error.code === 'P2003' || error.code === 'P2014') {
    return 'Data terkait tidak dapat digunakan. Perbarui data lalu coba lagi.';
  }
  switch (error.status) {
    case 400:
      if (error.issues.length) return 'Periksa isian yang ditandai.';
      if (error.message === 'Proposal is no longer current') return 'Proposal berubah. Tinjau versi terbaru.';
      if (error.message === 'Invalid state') {
        if (isPublic) return 'Status invoice berubah. Perbarui status.';
        if (pathname.startsWith('/proposals/')) return 'Tindakan ini tidak tersedia untuk proposal saat ini.';
        if (pathname.endsWith('/confirm-progress')) return 'Progres tidak bisa dikonfirmasi untuk termin ini.';
        if (pathname.endsWith('/issue-invoice')) return 'Termin belum bisa ditagih. Periksa kesiapan dan jatuh tempo.';
        if (pathname.endsWith('/record-transfer')) return 'Transfer belum bisa dicatat. Periksa status invoice dan nominal penuh.';
      }
      return method === 'GET'
        ? 'Filter tidak valid. Hapus filter untuk melanjutkan.'
        : 'Periksa isian sebelum melanjutkan.';
    case 401:
      return 'Sesi berakhir. Masuk lagi untuk melanjutkan.';
    case 403:
      return 'Anda tidak memiliki akses ke data ini.';
    case 404:
      if (pathname === '/workspaces/current') return 'Workspace belum tersedia.';
      if (error.message === 'Client not found' && method === 'POST') return 'Klien tidak ditemukan. Pilih ulang klien.';
      return isPublic ? 'Tautan invoice tidak ditemukan.' : 'Data tidak ditemukan.';
    case 409:
      if (pathname.endsWith('/issue-invoice')) return 'Termin sudah ditagih. Buka invoice yang ada.';
      return 'Data sudah ada atau baru saja berubah. Perbarui sebelum melanjutkan.';
    case 429:
      return 'Terlalu banyak percobaan. Coba lagi nanti.';
    case 503:
      if (pathname === '/agent-checks' && error.message === 'Agent check unavailable') {
        return 'Cek agent belum bisa dijalankan.';
      }
      if (isPublic && error.message === 'Payment instructions unavailable') {
        return 'Petunjuk pembayaran belum tersedia.';
      }
  }
  return unavailableMessage(method);
}
