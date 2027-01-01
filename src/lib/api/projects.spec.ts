import { describe, expect, it } from 'vitest';
import {
  firstInvalidProjectField,
  hasProjectFieldErrors,
  isProjectDetail,
  isProjectSummary,
  projectFieldErrors,
  projectsApiPath,
  projectsHref,
  projectsQuery,
} from './projects';

const CLIENT_ID = 'a1111111-1111-4111-8111-111111111111';

describe('projectsQuery', () => {
  it('defaults page 1 and limit 20 and accepts an owned-style UUID client filter', () => {
    expect(projectsQuery({})).toEqual({ page: '1', limit: '20' });
    expect(projectsQuery({ clientId: ` ${CLIENT_ID.toUpperCase()} `, page: '2', limit: '10' })).toEqual({
      clientId: CLIENT_ID,
      page: '2',
      limit: '10',
    });
    expect(projectsQuery({ clientId: '   ' })).toEqual({ page: '1', limit: '20' });
  });

  it('rejects invalid page, limit and clientId values', () => {
    expect(projectsQuery({ page: '0' })).toBeNull();
    expect(projectsQuery({ page: '1.5' })).toBeNull();
    expect(projectsQuery({ limit: '101' })).toBeNull();
    expect(projectsQuery({ clientId: 'not-a-uuid' })).toBeNull();
    expect(projectsQuery({ clientId: [CLIENT_ID, CLIENT_ID] })).toBeNull();
    expect(projectsQuery({ limit: '100' })).toEqual({ page: '1', limit: '100' });
  });
});

describe('projects paths', () => {
  it('builds the API read path with clientId, page and limit', () => {
    expect(projectsApiPath({ page: '1', limit: '20' })).toBe('/projects?page=1&limit=20');
    expect(projectsApiPath({ clientId: CLIENT_ID, page: '2', limit: '10' })).toBe(
      `/projects?clientId=${CLIENT_ID}&page=2&limit=10`,
    );
  });

  it('builds list URLs that reset the page and omit defaults', () => {
    expect(projectsHref({})).toBe('/projects');
    expect(projectsHref({ clientId: CLIENT_ID, limit: '20' })).toBe(`/projects?clientId=${CLIENT_ID}`);
    expect(projectsHref({ clientId: CLIENT_ID, limit: '10' })).toBe(
      `/projects?clientId=${CLIENT_ID}&limit=10`,
    );
    expect(projectsHref({ limit: '50' })).toBe('/projects?limit=50');
  });
});

describe('project guards', () => {
  it('recognises project summaries', () => {
    expect(
      isProjectSummary({
        id: 'p1',
        clientId: CLIENT_ID,
        title: 'Website',
        createdAt: '2026-12-30T04:10:00.000Z',
      }),
    ).toBe(true);
    expect(isProjectSummary({ id: '', clientId: CLIENT_ID, title: 'A', createdAt: 'x' })).toBe(false);
    expect(isProjectSummary({ id: 'p1', clientId: CLIENT_ID, title: 1 as unknown as string, createdAt: 'x' })).toBe(false);
  });

  it('requires matching client and milestones for created projects', () => {
    const created = {
      id: 'p1',
      clientId: CLIENT_ID,
      title: 'Website',
      createdAt: '2026-12-30T04:10:00.000Z',
      milestones: [],
    };
    expect(isProjectDetail(created, CLIENT_ID)).toBe(true);
    expect(isProjectDetail(created, CLIENT_ID.toUpperCase())).toBe(true);
    expect(isProjectDetail(created, 'a2222222-2222-4222-8222-222222222222')).toBe(false);
    expect(isProjectDetail({ ...created, milestones: undefined }, CLIENT_ID)).toBe(false);
  });
});

describe('projectFieldErrors', () => {
  it('maps title and milestone issues to the UX field copy', () => {
    const errors = projectFieldErrors([
      { field: 'title', message: 'Isian ini wajib diisi.' },
      { field: 'milestones.0.label', message: 'Isian ini wajib diisi.' },
      { field: 'milestones.0.amountIdr', message: 'Periksa format atau nilai isian ini.' },
      { field: 'milestones.0.readyOn', message: 'Isian ini wajib diisi.' },
    ]);
    expect(errors).toEqual({
      title: 'Judul wajib diisi.',
      milestones: {
        0: {
          label: 'Termin wajib diisi.',
          amountIdr: 'Nominal harus berupa angka rupiah bulat lebih dari 0.',
          readyOn: 'Tanggal siap wajib diisi.',
        },
      },
    });
    expect(hasProjectFieldErrors(errors)).toBe(true);
  });

  it('maps length and date issues for later milestones and progress triggers', () => {
    const errors = projectFieldErrors([
      { field: 'title', message: 'Periksa panjang isian ini.' },
      { field: 'milestones.1.label', message: 'Periksa panjang isian ini.' },
      { field: 'milestones.1.readyOn', message: 'Periksa format atau nilai isian ini.' },
      { field: 'milestones.2.progressCondition', message: 'Isian ini wajib diisi.' },
      { field: 'milestones.3.progressCondition', message: 'Periksa panjang isian ini.' },
      { field: 'milestones.3.agreedDueOn', message: 'Periksa format atau nilai isian ini.' },
      { field: 'milestones', message: 'Periksa format atau nilai isian ini.' },
      { message: 'Tanpa field' },
    ]);
    expect(errors).toEqual({
      title: 'Judul maksimal 120 karakter.',
      milestones: {
        1: { label: 'Termin maksimal 120 karakter.', readyOn: 'Tanggal siap tidak valid.' },
        2: { progressCondition: 'Syarat progres wajib diisi.' },
        3: {
          progressCondition: 'Syarat progres maksimal 500 karakter.',
          agreedDueOn: 'Jatuh tempo invoice tidak valid.',
        },
      },
    });
  });

  it('keeps the first issue per field and reports empty results', () => {
    const errors = projectFieldErrors([
      { field: 'milestones.0.amountIdr', message: 'x' },
      { field: 'milestones.0.amountIdr', message: 'y' },
      { field: 'clientId', message: 'ignored' },
    ]);
    expect(errors).toEqual({
      milestones: { 0: { amountIdr: 'Nominal harus berupa angka rupiah bulat lebih dari 0.' } },
    });
    expect(hasProjectFieldErrors({ milestones: {} })).toBe(false);
    expect(hasProjectFieldErrors(projectFieldErrors([]))).toBe(false);
  });
});

describe('firstInvalidProjectField', () => {
  it('follows visual order client, title, then milestone fields by index', () => {
    expect(firstInvalidProjectField({ clientId: 'Client wajib dipilih.', milestones: {} })).toBe(
      'project-client',
    );
    expect(firstInvalidProjectField({ title: 'x', milestones: {} })).toBe('project-title');
    expect(
      firstInvalidProjectField({
        milestones: {
          2: { readyOn: 'Tanggal siap tidak valid.' },
          0: { amountIdr: 'Nominal harus berupa angka rupiah bulat lebih dari 0.' },
          1: { label: 'Termin wajib diisi.' },
        },
      }),
    ).toBe('milestone-0-amount');
    expect(
      firstInvalidProjectField({ milestones: { 1: { progressCondition: 'x' } } }),
    ).toBe('milestone-1-condition');
    expect(
      firstInvalidProjectField({ milestones: { 1: { agreedDueOn: 'x' } } }),
    ).toBe('milestone-1-due');
    expect(firstInvalidProjectField({ milestones: {} })).toBeNull();
  });
});
