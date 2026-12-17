import { NextResponse, type NextRequest } from 'next/server';
import { nestApiBase, SESSION_COOKIE } from '@/lib/server/nest';
import { rejectCrossOrigin } from '@/lib/server/origin';

export async function POST(request: NextRequest) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;

  let payload: { email?: unknown; password?: unknown };
  try {
    payload = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json(
      { statusCode: 400, message: 'Invalid request body', data: null },
      { status: 400 },
    );
  }

  const response = await fetch(`${nestApiBase()}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email: payload.email, password: payload.password }),
    cache: 'no-store',
  });
  const body = (await response.json().catch(() => null)) as {
    message?: unknown;
    data?: { accessToken?: unknown };
  } | null;

  if (!response.ok || !body?.data?.accessToken || typeof body.data.accessToken !== 'string') {
    return NextResponse.json(
      {
        statusCode: response.status,
        message: body?.message ?? 'Invalid credentials',
        data: null,
      },
      { status: response.status },
    );
  }

  const token = body.data.accessToken;
  const meResponse = await fetch(`${nestApiBase()}/auth/me`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    cache: 'no-store',
  });
  const meBody = (await meResponse.json().catch(() => null)) as {
    data?: unknown;
  } | null;

  const nextResponse = NextResponse.json({
    statusCode: 200,
    message: 'Signed in',
    data: { profile: meBody?.data ?? null },
    timestamp: new Date().toISOString(),
  });
  nextResponse.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return nextResponse;
}
