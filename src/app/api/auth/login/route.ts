import { NextResponse, type NextRequest } from 'next/server';
import {
  AUTH_COPY,
  isAccessTokenResult,
  isProfile,
  localizeAuthIssue,
  validateLoginInput,
} from '@/lib/api/auth';
import { requestEnvelope } from '@/lib/api/client';
import { ApiError, NetworkError, ProtocolError, unavailableMessage } from '@/lib/api/errors';
import { nestApiBase, setSessionCookie } from '@/lib/server/nest';
import { bffFailure, rejectCrossOrigin } from '@/lib/server/origin';

export async function POST(request: NextRequest) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return bffFailure(400, 'Isi permintaan tidak valid.');
  }

  const validation = validateLoginInput(payload);
  if (!validation.ok) {
    return bffFailure(
      400,
      AUTH_COPY.checkFields,
      { issues: Object.entries(validation.errors).map(([field, message]) => ({ field, message })) },
    );
  }

  let token: string;
  try {
    const login = await requestEnvelope<unknown>(() => fetch(`${nestApiBase()}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(validation.value),
      cache: 'no-store',
      redirect: 'manual',
    }), { method: 'POST' });
    if (!isAccessTokenResult(login.data)) {
      return bffFailure(502, unavailableMessage('POST'), { kind: 'protocol' });
    }
    token = login.data.accessToken;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 400) {
        return bffFailure(400, AUTH_COPY.checkFields, {
          issues: error.issues.map(({ field, message }) => ({
            ...(field ? { field } : {}),
            message: localizeAuthIssue(field, message),
          })),
        });
      }
      if (error.status === 401 || error.status === 403) {
        return bffFailure(error.status, AUTH_COPY.invalidLogin);
      }
      if (error.status === 429) return bffFailure(429, AUTH_COPY.tooManyAttempts);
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

  let profile;
  try {
    const me = await requestEnvelope<unknown>(() => fetch(`${nestApiBase()}/auth/me`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      cache: 'no-store',
      redirect: 'manual',
    }));
    if (!isProfile(me.data)) {
      return bffFailure(502, unavailableMessage('GET'), { kind: 'protocol' });
    }
    profile = me.data;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401 || error.status === 403) {
        return bffFailure(error.status, AUTH_COPY.invalidLogin);
      }
      return bffFailure(
        error.status >= 400 && error.status < 600 ? error.status : 502,
        unavailableMessage('GET'),
      );
    }
    if (error instanceof NetworkError || error instanceof ProtocolError) {
      return bffFailure(502, error.message, {
        kind: error instanceof NetworkError ? 'network' : 'protocol',
      });
    }
    return bffFailure(500, unavailableMessage('GET'));
  }

  const response = NextResponse.json({
    statusCode: 200,
    message: 'Signed in',
    data: { profile },
    timestamp: new Date().toISOString(),
  }, { headers: { 'Cache-Control': 'private, no-store' } });
  setSessionCookie(response, token);
  return response;
}
