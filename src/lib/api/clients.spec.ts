import { describe, expect, it } from 'vitest';
import {
  clientFieldErrors,
  clientsApiPath,
  clientsHref,
  clientsQuery,
  isClient,
} from './clients';

describe('clientsQuery', () => {
  it('defaults page 1 and limit 20 and trims the search term', () => {
    expect(clientsQuery({})).toEqual({ page: '1', limit: '20' });
    expect(clientsQuery({ search: '  nadya ', page: '2', limit: '10' })).toEqual({
      search: 'nadya',
      page: '2',
      limit: '10',
    });
    expect(clientsQuery({ search: '   ' })).toEqual({ page: '1', limit: '20' });
  });

  it('rejects invalid page, limit and search values', () => {
    expect(clientsQuery({ page: '0' })).toBeNull();
    expect(clientsQuery({ page: 'abc' })).toBeNull();
    expect(clientsQuery({ page: '1.5' })).toBeNull();
    expect(clientsQuery({ limit: '101' })).toBeNull();
    expect(clientsQuery({ limit: '0' })).toBeNull();
    expect(clientsQuery({ search: 'x'.repeat(101) })).toBeNull();
    expect(clientsQuery({ search: ['a', 'b'] })).toBeNull();
    expect(clientsQuery({ search: 'x'.repeat(100) })).toEqual({
      search: 'x'.repeat(100),
      page: '1',
      limit: '20',
    });
    expect(clientsQuery({ limit: '100' })).toEqual({ page: '1', limit: '100' });
  });
});

describe('clients paths', () => {
  it('builds the API read path with search, page and limit', () => {
    expect(clientsApiPath({ page: '1', limit: '20' })).toBe('/clients?page=1&limit=20');
    expect(clientsApiPath({ search: 'nadya studio', page: '2', limit: '10' })).toBe(
      '/clients?search=nadya+studio&page=2&limit=10',
    );
  });

  it('builds list URLs that reset the page and omit defaults', () => {
    expect(clientsHref({})).toBe('/clients');
    expect(clientsHref({ search: '' })).toBe('/clients');
    expect(clientsHref({ search: ' nadya ', limit: '20' })).toBe('/clients?search=nadya');
    expect(clientsHref({ search: 'studio', limit: '10' })).toBe('/clients?search=studio&limit=10');
    expect(clientsHref({ limit: '50' })).toBe('/clients?limit=50');
  });
});

describe('clientFieldErrors', () => {
  it('maps localized validation issues to the field copy', () => {
    expect(
      clientFieldErrors([
        { field: 'displayName', message: 'Isian ini wajib diisi.' },
        { field: 'email', message: 'Gunakan alamat email yang valid.' },
      ]),
    ).toEqual({ displayName: 'Nama wajib diisi.', email: 'Email tidak valid.' });
    expect(
      clientFieldErrors([
        { field: 'displayName', message: 'Periksa panjang isian ini.' },
        { field: 'email', message: 'Periksa panjang isian ini.' },
      ]),
    ).toEqual({ displayName: 'Nama maksimal 120 karakter.', email: 'Email maksimal 254 karakter.' });
  });

  it('keeps the first issue per field and ignores unknown fields', () => {
    expect(
      clientFieldErrors([
        { field: 'displayName', message: 'Isian ini wajib diisi.' },
        { field: 'displayName', message: 'Periksa panjang isian ini.' },
        { field: 'other', message: 'Abaikan' },
      ]),
    ).toEqual({ displayName: 'Nama wajib diisi.' });
    expect(clientFieldErrors([{ message: 'Tanpa field' }])).toEqual({});
  });
});

describe('isClient', () => {
  it('accepts a complete client record and rejects malformed values', () => {
    expect(
      isClient({
        id: 'client-1',
        displayName: 'Nadya Studio',
        email: 'nadya@contoh.test',
        createdAt: '2026-01-05T03:00:00.000Z',
      }),
    ).toBe(true);
    expect(isClient(null)).toBe(false);
    expect(isClient({ id: '', displayName: 'A', email: 'a@b.c', createdAt: 'x' })).toBe(false);
    expect(isClient({ id: 'c', displayName: 1 as unknown as string, email: 'a@b.c', createdAt: 'x' })).toBe(false);
  });
});
