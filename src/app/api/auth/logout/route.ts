import { NextResponse, type NextRequest } from 'next/server';
import { clearSessionCookie } from '@/lib/server/nest';
import { rejectCrossOrigin } from '@/lib/server/origin';

export async function POST(request: NextRequest) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;

  const response = NextResponse.json({
    statusCode: 200,
    message: 'Signed out',
    data: null,
    timestamp: new Date().toISOString(),
  }, { headers: { 'Cache-Control': 'private, no-store' } });
  clearSessionCookie(response);
  return response;
}
