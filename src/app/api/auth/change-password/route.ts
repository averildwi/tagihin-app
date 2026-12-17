import { NextResponse, type NextRequest } from 'next/server';
import {
  AUTH_COPY,
  isAccessTokenResult,
  localizeAuthIssue,
  validateChangePasswordInput,
} from '@/lib/api/auth';
import { requestEnvelope } from '@/lib/api/client';
import { ApiError, NetworkError, ProtocolError } from '@/lib/api/errors';
import {
  getSessionToken,
  nestApiBase,
  setSessionCookie,
} from '@/lib/server/nest';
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

  const validation = validateChangePasswordInput(payload);
  if (!validation.ok) {
    return bffFailure(
      400,
      AUTH_COPY.checkFields,
      { issues: Object.entries(validation.errors).map(([field, message]) => ({ field, message })) },
    );
  }

  const token = await getSessionToken();
  if (!token) return bffFailure(401, AUTH_COPY.sessionExpired);

  let nextToken: string;
  try {
    const changed = await requestEnvelope<unknown>(() => fetch(`${nestApiBase()}/auth/change-password`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(validation.value),
      cache: 'no-store',
      redirect: 'manual',
    }), { method: 'POST' });
    if (!isAccessTokenResult(changed.data)) {
      return bffFailure(502, AUTH_COPY.actionUncertain, { kind: 'protocol' });
    }
    nextToken = changed.data.accessToken;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 400) {
        if (error.issues.length > 0) {
          return bffFailure(400, AUTH_COPY.checkFields, {
            issues: error.issues.map(({ field, message }) => ({
              ...(field ? { field } : {}),
              message: localizeAuthIssue(field, message),
            })),
          });
        }
        if (typeof error.message === 'string' && error.message === 'Incorrect current password') {
          return bffFailure(400, AUTH_COPY.checkFields, {
            issues: [{ field: 'currentPassword', message: AUTH_COPY.currentPasswordIncorrect }],
          });
        }
        return bffFailure(400, AUTH_COPY.checkFields);
      }
      if (error.status === 401) return bffFailure(401, AUTH_COPY.sessionExpired);
      if (error.status === 403) return bffFailure(403, AUTH_COPY.forbidden);
      if (error.status === 429) return bffFailure(429, AUTH_COPY.tooManyAttempts);
      return bffFailure(502, AUTH_COPY.actionUncertain, { kind: 'http' });
    }
    if (error instanceof NetworkError || error instanceof ProtocolError) {
      return bffFailure(502, AUTH_COPY.actionUncertain, {
        kind: error instanceof NetworkError ? 'network' : 'protocol',
      });
    }
    return bffFailure(502, AUTH_COPY.actionUncertain);
  }

  const response = NextResponse.json({
    statusCode: 200,
    message: AUTH_COPY.passwordUpdated,
    data: null,
    timestamp: new Date().toISOString(),
  }, { headers: { 'Cache-Control': 'private, no-store' } });
  setSessionCookie(response, nextToken);
  return response;
}
