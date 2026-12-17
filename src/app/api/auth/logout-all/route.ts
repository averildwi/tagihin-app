import { NextResponse, type NextRequest } from 'next/server';
import { AUTH_COPY } from '@/lib/api/auth';
import { requestEnvelope } from '@/lib/api/client';
import { ApiError, NetworkError, ProtocolError } from '@/lib/api/errors';
import {
  clearSessionCookie,
  getSessionToken,
  nestApiBase,
} from '@/lib/server/nest';
import { bffFailure, rejectCrossOrigin } from '@/lib/server/origin';

export async function POST(request: NextRequest) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;

  const token = await getSessionToken();
  if (!token) return bffFailure(401, AUTH_COPY.sessionExpired);

  try {
    const result = await requestEnvelope<unknown>(() => fetch(`${nestApiBase()}/auth/logout-all`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
      redirect: 'manual',
    }), { method: 'POST' });
    if (result.data !== null) {
      return bffFailure(502, AUTH_COPY.logoutAllUncertain, { kind: 'protocol' });
    }
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) return bffFailure(401, AUTH_COPY.sessionExpired);
      if (error.status === 403) return bffFailure(403, AUTH_COPY.forbidden);
      if (error.status === 429) return bffFailure(429, AUTH_COPY.tooManyAttempts);
      return bffFailure(502, AUTH_COPY.logoutAllUncertain, { kind: 'http' });
    }
    if (error instanceof NetworkError || error instanceof ProtocolError) {
      return bffFailure(502, AUTH_COPY.logoutAllUncertain, {
        kind: error instanceof NetworkError ? 'network' : 'protocol',
      });
    }
    return bffFailure(502, AUTH_COPY.logoutAllUncertain);
  }

  const response = NextResponse.json({
    statusCode: 200,
    message: AUTH_COPY.allSessionsEnded,
    data: null,
    timestamp: new Date().toISOString(),
  }, { headers: { 'Cache-Control': 'private, no-store' } });
  clearSessionCookie(response);
  return response;
}
