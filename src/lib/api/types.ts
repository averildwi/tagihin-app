export interface Success<T> {
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
  meta?: PageMeta;
}

export interface PageMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ErrorIssue {
  field?: string;
  message: string;
}

export interface BffFailure {
  source: 'bff';
  kind: 'http' | 'network' | 'protocol';
  statusCode: number;
  message: string;
  data: null;
  issues: ErrorIssue[];
  code?: string;
}
