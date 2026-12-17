import { NextResponse, type NextRequest } from 'next/server';
import { appOrigin } from './nest';

export function isSameOrigin(request: NextRequest): boolean {
  return request.headers.get('origin') === appOrigin();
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
