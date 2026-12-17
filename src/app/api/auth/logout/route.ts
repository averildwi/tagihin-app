import { NextResponse, type NextRequest } from 'next/server';
import {
  getSessionToken,
  nestApiBase,
  SESSION_COOKIE,
} from '@/lib/server/nest';
import { rejectCrossOrigin } from '@/lib/server/origin';

export async function POST(request: NextRequest) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;

  const token = await getSessionToken();
  if (token) {
    await fetch(`${nestApiBase()}/auth/logout-all`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      cache: 'no-store',
    }).catch(() => null);
  }
  const response = NextResponse.json({
    statusCode: 200,
    message: 'Signed out',
    data: null,
    timestamp: new Date().toISOString(),
  });
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
