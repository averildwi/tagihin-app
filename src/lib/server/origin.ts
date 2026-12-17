import { NextResponse, type NextRequest } from 'next/server';
import { appOrigin } from './nest';

export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  const allowed = new Set<string>([request.nextUrl.origin]);
  const configured = appOrigin();
  if (configured) allowed.add(configured);
  if (origin && allowed.has(origin.replace(/\/+$/, ''))) return true;
  const fetchSite = request.headers.get('sec-fetch-site');
  return fetchSite === 'same-origin';
}

export function rejectCrossOrigin(request: NextRequest): NextResponse | null {
  if (isSameOrigin(request)) return null;
  return NextResponse.json(
    {
      statusCode: 403,
      message: 'Cross-origin request rejected',
      data: null,
      timestamp: new Date().toISOString(),
    },
    { status: 403 },
  );
}
