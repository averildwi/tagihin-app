import { NextResponse, type NextRequest } from 'next/server';
import { requestEnvelope } from '@/lib/api/client';
import { ApiError, NetworkError, ProtocolError, unavailableMessage } from '@/lib/api/errors';
import {
  clearSessionCookie,
  getSessionToken,
  nestApiBase,
} from '@/lib/server/nest';
import { bffFailure, rejectCrossOrigin } from '@/lib/server/origin';

function success(cleared: boolean) {
  return NextResponse.json({
    statusCode: 200,
    message: cleared ? 'Session expired' : 'Session still active',
    data: { cleared },
    timestamp: new Date().toISOString(),
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(request: NextRequest) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;

  const token = await getSessionToken();
  if (!token) return success(false);

  try {
    await requestEnvelope(() => fetch(`${nestApiBase()}/auth/me`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
    }));
    // The current cookie is still valid (or was replaced by a new session): keep it.
    return success(false);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        const response = success(true);
        clearSessionCookie(response);
        return response;
      }
      // Forbidden, rate limits and upstream errors do not prove this token is invalid.
      return bffFailure(
        error.status >= 400 && error.status < 600 ? error.status : 502,
        unavailableMessage('POST'),
      );
    }
    if (error instanceof NetworkError || error instanceof ProtocolError) {
      return bffFailure(502, error.message, {
        kind: error instanceof NetworkError ? 'network' : 'protocol',
      });
    }
    return bffFailure(500, unavailableMessage('POST'));
  }
}
