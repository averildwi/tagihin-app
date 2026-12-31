import type { Profile } from '../types';

export type { Profile };

export const AUTH_COPY = {
  invalidLogin: 'Tidak bisa masuk. Periksa email dan kata sandi.',
  loginUnavailable: 'Belum bisa masuk. Periksa koneksi lalu coba lagi.',
  sessionExpired: 'Sesi berakhir. Masuk lagi untuk melanjutkan.',
  workspaceMissing: 'Workspace belum tersedia.',
  checkFields: 'Periksa isian yang ditandai.',
  tooManyAttempts: 'Terlalu banyak percobaan. Coba lagi nanti.',
  actionUncertain: 'Hasil tindakan belum bisa dipastikan. Periksa status terbaru.',
  dataUnavailable: 'Data belum bisa dimuat. Coba lagi.',
  forbidden: 'Anda tidak memiliki akses ke data ini.',
  currentPasswordIncorrect: 'Kata sandi saat ini tidak sesuai.',
  passwordConsequence: 'Mengganti kata sandi mengakhiri sesi lama di perangkat lain.',
  passwordUpdated: 'Kata sandi diperbarui. Sesi lama tidak berlaku lagi.',
  logoutAllConsequence: 'Semua sesi, termasuk perangkat ini, akan berakhir.',
  logoutAllDialogTitle: 'Keluar dari semua perangkat?',
  logoutAllDialogConsequence:
    'Semua sesi, termasuk perangkat ini, akan berakhir. Kamu perlu masuk lagi.',
  allSessionsEnded: 'Semua sesi telah berakhir',
  logoutAllUncertain: 'Belum bisa memastikan semua sesi berakhir.',
  localLogoutConsequence: 'Hanya mengakhiri sesi di perangkat ini.',
  localLogoutFailed: 'Gagal keluar dari perangkat ini. Coba lagi.',
} as const;

export const AUTH_LIMITS = {
  emailMax: 254,
  passwordMax: 128,
  newPasswordMin: 8,
} as const;

export interface AccessTokenResult {
  accessToken: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export type AuthField = 'email' | 'password' | 'currentPassword' | 'newPassword';
export type AuthFieldErrors = Partial<Record<AuthField, string>>;

type ValidationResult<T> =
  | { ok: true; value: T; errors?: undefined }
  | { ok: false; errors: AuthFieldErrors; value?: undefined };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginInput(payload: unknown): ValidationResult<LoginInput> {
  const record = isRecord(payload) ? payload : {};
  const errors: AuthFieldErrors = {};
  const rawEmail = typeof record.email === 'string' ? record.email.trim().toLowerCase() : '';
  const email = rawEmail;

  if (!rawEmail) errors.email = 'Email wajib diisi.';
  else if (rawEmail.length > AUTH_LIMITS.emailMax || !EMAIL_SHAPE.test(rawEmail)) {
    errors.email = 'Gunakan alamat email yang valid.';
  }

  const passwordValue = record.password;
  const password = typeof passwordValue === 'string' ? passwordValue : '';
  if (!password) errors.password = 'Kata sandi wajib diisi.';
  else if (password.length > AUTH_LIMITS.passwordMax) {
    errors.password = 'Kata sandi maksimal 128 karakter.';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { email, password } };
}

export function validateChangePasswordInput(payload: unknown): ValidationResult<ChangePasswordInput> {
  const record = isRecord(payload) ? payload : {};
  const errors: AuthFieldErrors = {};
  const currentPassword =
    typeof record.currentPassword === 'string' ? record.currentPassword : '';
  const newPassword = typeof record.newPassword === 'string' ? record.newPassword : '';

  if (!currentPassword) {
    errors.currentPassword = 'Kata sandi saat ini wajib diisi.';
  } else if (currentPassword.length > AUTH_LIMITS.passwordMax) {
    errors.currentPassword = 'Kata sandi saat ini maksimal 128 karakter.';
  }

  if (!newPassword) {
    errors.newPassword = 'Kata sandi baru wajib diisi.';
  } else if (newPassword.length < AUTH_LIMITS.newPasswordMin) {
    errors.newPassword = 'Kata sandi baru minimal 8 karakter.';
  } else if (newPassword.length > AUTH_LIMITS.passwordMax) {
    errors.newPassword = 'Kata sandi baru maksimal 128 karakter.';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { currentPassword, newPassword } };
}

export function localizeAuthIssue(field: string | undefined, message: string): string {
  const name = field?.toLowerCase() ?? '';
  const isEmail = name === 'email' || name.endsWith('.email');
  const isCurrentPassword = name === 'currentpassword' || name.endsWith('.currentpassword');
  const isNewPassword = name === 'newpassword' || name.endsWith('.newpassword');
  const isPassword =
    !isCurrentPassword && !isNewPassword && (name === 'password' || name.endsWith('.password'));

  if (/should not be empty|must be defined|must be a string/i.test(message)) {
    if (isEmail) return 'Email wajib diisi.';
    if (isCurrentPassword) return 'Kata sandi saat ini wajib diisi.';
    if (isNewPassword) return 'Kata sandi baru wajib diisi.';
    if (isPassword) return 'Kata sandi wajib diisi.';
    return 'Isian ini wajib diisi.';
  }
  if (isEmail || /must be an email/i.test(message)) {
    return 'Gunakan alamat email yang valid.';
  }
  if (isNewPassword) {
    if (/longer than or equal/i.test(message)) return 'Kata sandi baru minimal 8 karakter.';
    if (/shorter than or equal|characters/i.test(message)) return 'Kata sandi baru maksimal 128 karakter.';
    return 'Periksa kata sandi baru.';
  }
  if (isCurrentPassword) {
    if (/longer than or equal|shorter than or equal|characters/i.test(message)) {
      return 'Kata sandi saat ini maksimal 128 karakter.';
    }
    return 'Periksa kata sandi saat ini.';
  }
  if (isPassword || /longer than or equal|shorter than or equal|characters/i.test(message)) {
    return isPassword ? 'Kata sandi maksimal 128 karakter.' : 'Periksa panjang isian ini.';
  }
  return 'Periksa format atau nilai isian ini.';
}

export function isAccessTokenResult(value: unknown): value is AccessTokenResult {
  if (!isRecord(value)) return false;
  const token = value.accessToken;
  return typeof token === 'string' && token.length > 0 && token.length <= 8192 && !/\s/.test(token);
}

export function isProfile(value: unknown): value is Profile {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.email === 'string' &&
    value.email.length > 0 &&
    value.role === 'FREELANCER' &&
    (typeof value.emailVerifiedAt === 'string' || value.emailVerifiedAt === null) &&
    typeof value.createdAt === 'string'
  );
}

const WORKSPACE_STATIC_PATHS = new Set([
  '/',
  '/clients',
  '/projects',
  '/invoices',
  '/proposals',
  '/payments',
  '/audit',
  '/settings/security',
]);

const SAFE_SEGMENT = /^[A-Za-z0-9_-]{1,100}$/;

function isWorkspacePath(pathname: string): boolean {
  if (WORKSPACE_STATIC_PATHS.has(pathname)) return true;
  const parts = pathname.slice(1).split('/');
  if (parts.length === 2 && (parts[0] === 'projects' || parts[0] === 'proposals')) {
    return SAFE_SEGMENT.test(parts[1]);
  }
  return (
    parts.length === 3 &&
    parts[0] === 'invoices' &&
    parts[1] === 'manage' &&
    SAFE_SEGMENT.test(parts[2])
  );
}

/**
 * Accepts only local workspace paths with optional query data.
 * Anything external, encoded, unrecognized or otherwise ambiguous falls back to `/`.
 */
export function safeReturnTo(value: unknown): string {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) return '/';
  if (!value.startsWith('/') || value.startsWith('//')) return '/';
  if (/[\u0000-\u001f\u007f\\#]/.test(value)) return '/';

  const question = value.indexOf('?');
  const rawPath = question === -1 ? value : value.slice(0, question);
  if (/%2f|%5c|%2e/i.test(rawPath)) return '/';

  let parsed: URL;
  try {
    parsed = new URL(value, 'http://tagihin.invalid');
  } catch {
    return '/';
  }
  if (parsed.origin !== 'http://tagihin.invalid' || parsed.username || parsed.password || parsed.hash) {
    return '/';
  }

  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(parsed.pathname);
  } catch {
    return '/';
  }
  if (decodedPath.includes('\\') || decodedPath.includes('//')) return '/';
  if (decodedPath.length > 1 && decodedPath.endsWith('/')) {
    decodedPath = decodedPath.slice(0, -1);
  }

  const search = parsed.search;
  if (search.length > 1024) return '/';
  const keys = Array.from(new URLSearchParams(search).keys());
  if (keys.some((key) => !/^[A-Za-z][A-Za-z0-9_-]{0,40}$/.test(key))) return '/';

  if (decodedPath === '/') return `/${search}`;

  const parts = decodedPath.startsWith('/') ? decodedPath.slice(1).split('/') : [];
  if (
    parts.length === 0 ||
    parts.some((part) => part.length === 0 || part === '.' || part === '..') ||
    !isWorkspacePath(decodedPath)
  ) {
    return '/';
  }

  return `${decodedPath}${search}`;
}

export const SESSION_EXPIRED_PARAM = 'expired';

export function loginHref(returnTo: unknown, expired = false): string {
  const safe = safeReturnTo(returnTo);
  const params = new URLSearchParams();
  if (safe !== '/') params.set('returnTo', safe);
  if (expired) params.set(SESSION_EXPIRED_PARAM, '1');
  const query = params.toString();
  return query ? `/login?${query}` : '/login';
}
