import { NextResponse, type NextRequest } from 'next/server';
import type { BffFailure } from '../api/types';
import { appOrigin } from './nest';

export function bffFailure(
  status: number,
  message: string,
  { kind = 'http', issues = [], code }: Partial<Pick<BffFailure, 'kind' | 'issues' | 'code'>> = {},
): NextResponse {
  const body: BffFailure = { source: 'bff', kind, statusCode: status, message, data: null, issues, code };
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export function isSameOrigin(request: NextRequest): boolean {
  return request.headers.get('origin') === appOrigin();
}

export function rejectCrossOrigin(request: NextRequest): NextResponse | null {
  if (isSameOrigin(request)) return null;
  return bffFailure(
    403,
    'Permintaan tidak dapat diproses dari halaman ini. Buka ulang Tagihin.',
    { code: 'ORIGIN_REJECTED' },
  );
}
