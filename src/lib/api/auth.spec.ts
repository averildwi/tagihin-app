import { describe, expect, it } from 'vitest';
import { AUTH_COPY, AUTH_LIMITS, loginHref, validateLoginInput } from './auth';
import { ApiError, safeApiMessage } from './errors';

describe('auth copy alignment with UX and FE_CONTRACT', () => {
  it('uses the approved sign-in network copy', () => {
    expect(AUTH_COPY.loginUnavailable).toBe('Belum bisa masuk. Periksa koneksi lalu coba lagi.');
  });

  it('uses the approved expired-session notice', () => {
    expect(AUTH_COPY.sessionExpired).toBe('Sesi berakhir. Masuk lagi untuk melanjutkan.');
  });

  it('uses the approved session-expired copy for private 401 reads', () => {
    const error = new ApiError(401, 'Unauthorized', []);
    expect(safeApiMessage(error, 'GET', '/clients')).toBe('Sesi berakhir. Masuk lagi untuk melanjutkan.');
  });

  it('loginHref carries the expired marker and safe return path', () => {
    expect(loginHref('/invoices?status=OPEN', true)).toBe('/login?returnTo=%2Finvoices%3Fstatus%3DOPEN&expired=1');
    expect(loginHref('https://evil.example', true)).toBe('/login?expired=1');
  });
});

describe('validateLoginInput', () => {
  it('requires email and password with the contract copy', () => {
    expect(validateLoginInput({})).toEqual({
      ok: false,
      errors: { email: 'Email wajib diisi.', password: 'Kata sandi wajib diisi.' },
    });
  });

  it('rejects an invalid email with the contract copy', () => {
    expect(validateLoginInput({ email: 'bukan-email', password: 'rahasia' })).toEqual({
      ok: false,
      errors: { email: 'Gunakan alamat email yang valid.' },
    });
  });

  it('caps the password at 128 characters with the contract copy', () => {
    const password = 'a'.repeat(AUTH_LIMITS.passwordMax + 1);
    expect(validateLoginInput({ email: 'a@b.co', password })).toEqual({
      ok: false,
      errors: { password: 'Kata sandi maksimal 128 karakter.' },
    });
  });

  it('normalizes a valid email and keeps the password as entered', () => {
    expect(validateLoginInput({ email: '  Owner@Example.com ', password: ' rahasia ' })).toEqual({
      ok: true,
      value: { email: 'owner@example.com', password: ' rahasia ' },
    });
  });
});
