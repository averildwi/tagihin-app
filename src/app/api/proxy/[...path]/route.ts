import { NextResponse, type NextRequest } from 'next/server';
import { ApiError, NetworkError, ProtocolError, safeApiMessage, unavailableMessage } from '@/lib/api/errors';
import { DOCUMENT_TOKEN, getSessionToken, nestEnvelope, SESSION_COOKIE } from '@/lib/server/nest';
import { bffFailure, rejectCrossOrigin } from '@/lib/server/origin';

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const P0_ROUTES: Record<'GET' | 'POST', (string | RegExp)[][]> = {
  GET: [
    ['workspaces', 'current'], ['clients'], ['projects'], ['projects', UUID],
    ['invoices'], ['invoices', UUID], ['payments'], ['proposals'], ['proposals', UUID],
    ['audit-events'], ['income-summaries', 'current'], ['action-queues', 'current', 'items'],
    ['public-invoices', DOCUMENT_TOKEN],
  ],
  POST: [
    ['clients'], ['clients', UUID, 'projects'],
    ['milestones', UUID, 'confirm-progress'], ['milestones', UUID, 'issue-invoice'],
    ['invoices'], ['invoices', UUID, 'payment-promises'], ['invoices', UUID, 'record-transfer'],
    ['public-invoices', DOCUMENT_TOKEN, 'prepare-qr'], ['agent-checks'],
    ['proposals', UUID, 'revise'], ['proposals', UUID, 'approve'], ['proposals', UUID, 'skip'],
  ],
};

function matches(path: string[], patterns: (string | RegExp)[][]): boolean {
  return patterns.some((pattern) => pattern.length === path.length && pattern.every((segment, index) =>
    typeof segment === 'string' ? segment === path[index] : segment.test(path[index]),
  ));
}

function expireSession(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

function safeValidationMessage(message: string): string {
  if (/should not be empty|must be defined/i.test(message)) return 'Isian ini wajib diisi.';
  if (/must be an email/i.test(message)) return 'Gunakan alamat email yang valid.';
  if (/longer than or equal|shorter than or equal|characters/i.test(message)) return 'Periksa panjang isian ini.';
  if (/must not be less than|must not be greater than/i.test(message)) return 'Periksa batas nilai isian ini.';
  return 'Periksa format atau nilai isian ini.';
}

async function forward(request: NextRequest, path: string[], method: 'GET' | 'POST') {
  const isPublic = path[0] === 'public-invoices';
  if (!matches(path, P0_ROUTES[method])) {
    return bffFailure(404, isPublic ? 'Tautan invoice tidak ditemukan.' : 'Data tidak ditemukan.');
  }

  const target = `/${path.map(encodeURIComponent).join('/')}${request.nextUrl.search}`;
  try {
    if (method === 'POST') {
      const rejected = rejectCrossOrigin(request);
      if (rejected) return rejected;
    }

    const token = isPublic ? null : await getSessionToken();
    if (!isPublic && !token) return bffFailure(401, 'Sesi berakhir. Masuk lagi untuk melanjutkan.');

    let body: unknown;
    if (method === 'POST') {
      try {
        const text = await request.text();
        if (text && isPublic) return bffFailure(400, 'Permintaan pembayaran tidak valid.');
        if (text) body = JSON.parse(text);
      } catch {
        return bffFailure(400, 'Isi permintaan tidak valid.');
      }
    }

    const envelope = await nestEnvelope(target, { method, body, token });
    return NextResponse.json(envelope, {
      status: envelope.statusCode,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch (error) {
    if (error instanceof ApiError) {
      const response = bffFailure(error.status, safeApiMessage(error, method, target), {
        code: error.code && /^P\d{4}$/.test(error.code) ? error.code : undefined,
        issues: error.issues.map(({ field, message }) => ({
          field: /should not exist/i.test(message) ? undefined : field,
          message: safeValidationMessage(message),
        })),
      });
      if (!isPublic && error.status === 401) expireSession(response);
      return response;
    }
    if (error instanceof NetworkError || error instanceof ProtocolError) {
      return bffFailure(502, error.message, { kind: error instanceof NetworkError ? 'network' : 'protocol' });
    }
    return bffFailure(500, unavailableMessage(method));
  }
}

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  return forward(request, (await params).path, 'GET');
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  return forward(request, (await params).path, 'POST');
}

function unsupported() {
  const response = bffFailure(405, 'Metode permintaan tidak didukung.');
  response.headers.set('Allow', 'GET, POST');
  return response;
}

export { unsupported as HEAD, unsupported as OPTIONS, unsupported as PUT, unsupported as PATCH, unsupported as DELETE };
