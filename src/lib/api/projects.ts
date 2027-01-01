import { apiFetch } from '../client';
import type { Project } from '../types';
import { ProtocolError } from './errors';
import type { ErrorIssue, PageMeta } from './types';

export const PROJECT_DEFAULT_LIMIT = 20;
export const PROJECT_LIMIT_MAX = 100;
export const PROJECT_MILESTONE_MIN = 1;
export const PROJECT_MILESTONE_MAX = 50;

export interface ProjectsQuery {
  clientId?: string;
  page: string;
  limit: string;
}

export type ProjectsListResult =
  | { kind: 'ok'; items: Project[]; meta: PageMeta }
  | { kind: 'invalid' }
  | { kind: 'error'; status: number };

export type MilestoneTrigger = 'DATE' | 'PROGRESS';

export interface MilestoneDraft {
  key: string;
  label: string;
  amountIdr: string;
  trigger: MilestoneTrigger;
  readyOn: string;
  progressCondition: string;
  agreedDueOn: string;
}

export interface ProjectMilestoneInput {
  label: string;
  amountIdr: string;
  trigger: MilestoneTrigger;
  readyOn?: string;
  progressCondition?: string;
  agreedDueOn?: string;
}

export interface ProjectCreateInput {
  title: string;
  milestones: ProjectMilestoneInput[];
}

export interface MilestoneFieldErrors {
  label?: string;
  amountIdr?: string;
  readyOn?: string;
  progressCondition?: string;
  agreedDueOn?: string;
}

export interface ProjectFieldErrors {
  clientId?: string;
  title?: string;
  milestones: Record<number, MilestoneFieldErrors>;
}

type Search = Record<string, string | string[] | undefined>;

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

function positiveInteger(value: Search[string], fallback: number) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}

export function projectsQuery(search: Search): ProjectsQuery | null {
  const page = positiveInteger(search.page, 1);
  const limit = positiveInteger(search.limit, PROJECT_DEFAULT_LIMIT);
  const rawClient = search.clientId;
  if (!page || !limit || limit > PROJECT_LIMIT_MAX) return null;
  if (rawClient !== undefined && typeof rawClient !== 'string') return null;
  const clientId = (rawClient ?? '').trim().toLowerCase();
  if (clientId && !UUID.test(clientId)) return null;
  return { page: String(page), limit: String(limit), ...(clientId ? { clientId } : {}) };
}

export function projectsApiPath(query: ProjectsQuery): string {
  const params = new URLSearchParams();
  if (query.clientId) params.set('clientId', query.clientId);
  params.set('page', query.page);
  params.set('limit', query.limit);
  return `/projects?${params}`;
}

export function projectsHref({ clientId, limit }: { clientId?: string; limit?: string }): string {
  const params = new URLSearchParams();
  if (clientId) params.set('clientId', clientId);
  if (limit && limit !== String(PROJECT_DEFAULT_LIMIT)) params.set('limit', limit);
  const query = params.toString();
  return query ? `/projects?${query}` : '/projects';
}

export function isProjectSummary(value: Project | null | undefined): value is Project {
  return Boolean(
    value &&
      typeof value.id === 'string' &&
      value.id.length > 0 &&
      typeof value.clientId === 'string' &&
      typeof value.title === 'string' &&
      typeof value.createdAt === 'string',
  );
}

export function clientProjectsPath(clientId: string) {
  return `/clients/${encodeURIComponent(clientId)}/projects`;
}

export function isProjectDetail(
  value: Project | null | undefined,
  clientId: string,
): value is Project {
  return Boolean(
    isProjectSummary(value) &&
      value.clientId.toLowerCase() === clientId.toLowerCase() &&
      Array.isArray(value.milestones),
  );
}

export async function createProject(clientId: string, input: ProjectCreateInput) {
  const project = await apiFetch<Project>(clientProjectsPath(clientId), {
    method: 'POST',
    body: input,
  });
  if (!isProjectDetail(project, clientId)) throw new ProtocolError(200, 'POST');
  return project;
}

function requiredMessage(message: string) {
  return /wajib diisi|empty|defined|required/i.test(message);
}

const MILESTONE_ISSUE =
  /^milestones\.(\d+)\.(label|amountIdr|readyOn|progressCondition|agreedDueOn)$/;

export function projectFieldErrors(issues: ErrorIssue[]): ProjectFieldErrors {
  const errors: ProjectFieldErrors = { milestones: {} };
  for (const issue of issues) {
    if (issue.field === 'title' && !errors.title) {
      errors.title = requiredMessage(issue.message)
        ? 'Judul wajib diisi.'
        : 'Judul maksimal 120 karakter.';
      continue;
    }
    const match = MILESTONE_ISSUE.exec(issue.field ?? '');
    if (!match) continue;
    const index = Number(match[1]);
    const key = match[2] as keyof MilestoneFieldErrors;
    const bucket = (errors.milestones[index] ??= {});
    if (bucket[key]) continue;
    if (key === 'label') {
      bucket.label = requiredMessage(issue.message)
        ? 'Termin wajib diisi.'
        : 'Termin maksimal 120 karakter.';
    } else if (key === 'amountIdr') {
      bucket.amountIdr = 'Nominal harus berupa angka rupiah bulat lebih dari 0.';
    } else if (key === 'readyOn') {
      bucket.readyOn = requiredMessage(issue.message)
        ? 'Tanggal siap wajib diisi.'
        : 'Tanggal siap tidak valid.';
    } else if (key === 'progressCondition') {
      bucket.progressCondition = requiredMessage(issue.message)
        ? 'Syarat progres wajib diisi.'
        : 'Syarat progres maksimal 500 karakter.';
    } else if (key === 'agreedDueOn') {
      bucket.agreedDueOn = 'Jatuh tempo invoice tidak valid.';
    }
  }
  return errors;
}

export function hasProjectFieldErrors(errors: ProjectFieldErrors): boolean {
  return Boolean(
    errors.clientId || errors.title || Object.keys(errors.milestones).length > 0,
  );
}

export function firstInvalidProjectField(errors: ProjectFieldErrors): string | null {
  if (errors.clientId) return 'project-client';
  if (errors.title) return 'project-title';
  const indexes = Object.keys(errors.milestones)
    .map(Number)
    .sort((a, b) => a - b);
  for (const index of indexes) {
    const milestone = errors.milestones[index];
    if (milestone.label) return `milestone-${index}-label`;
    if (milestone.amountIdr) return `milestone-${index}-amount`;
    if (milestone.readyOn) return `milestone-${index}-ready`;
    if (milestone.progressCondition) return `milestone-${index}-condition`;
    if (milestone.agreedDueOn) return `milestone-${index}-due`;
  }
  return null;
}
