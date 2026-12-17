import { NextResponse, type NextRequest } from 'next/server';
import { nestApiBase, getSessionToken } from '@/lib/server/nest';
import { rejectCrossOrigin } from '@/lib/server/origin';

const ALLOWED_PREFIXES = new Set([
  'workspaces',
  'clients',
  'projects',
  'milestones',
  'invoices',
  'payments',
  'public-invoices',
  'agent-checks',
  'proposals',
  'audit-events',
  'income-summaries',
  'action-queues',
]);

const PUBLIC_PREFIXES = new Set(['public-invoices']);
const MUTATION_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

async function forward(request: NextRequest, path: string[]) {
  const method = request.method.toUpperCase();
  const first = path[0];
  if (!first || !ALLOWED_PREFIXES.has(first)) {
    return NextResponse.json(
      { statusCode: 404, message: 'Not found', data: null },
      { status: 404 },
    );
  }
  if (path.some((segment) => segment.length === 0 || segment === '.' || segment === '..')) {
    return NextResponse.json(
      { statusCode: 400, message: 'Invalid path', data: null },
      { status: 400 },
    );
  }
  if (MUTATION_METHODS.has(method)) {
    const rejected = rejectCrossOrigin(request);
    if (rejected) return rejected;
  }

  const isPublic = PUBLIC_PREFIXES.has(first);
  const token = isPublic ? null : await getSessionToken();
  if (!isPublic && !token) {
    return NextResponse.json(
      { statusCode: 401, message: 'Unauthorized', data: null },
      { status: 401 },
    );
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  // Never forward the browser's arbitrary X-Forwarded-For. Resolve one client
  // IP from the trusted ingress path and pass that single value to NestJS.
  const trustedRealIp = request.headers.get('x-real-ip')?.trim();
  const trustedForwarded = request.headers
    .get('x-forwarded-for')
    ?.split(',')[0]
    ?.trim();
  const clientIp = trustedRealIp || trustedForwarded;
  if (clientIp) headers['X-Forwarded-For'] = clientIp;
  let body: string | undefined;
  if (!['GET', 'HEAD'].includes(method)) {
    body = await request.text();
    if (body.length > 0) headers['Content-Type'] = 'application/json';
    else body = undefined;
  }

  const encodedPath = path.map((segment) => encodeURIComponent(segment)).join('/');
  const targetUrl = `${nestApiBase()}/${encodedPath}${request.nextUrl.search}`;
  const response = await fetch(targetUrl, {
    method,
    headers,
    ...(body !== undefined ? { body } : {}),
    cache: 'no-store',
  }).catch(() => null);

  if (!response) {
    return NextResponse.json(
      { statusCode: 503, message: 'Backend unavailable', data: null },
      { status: 503 },
    );
  }
  const text = await response.text();
  const result = new NextResponse(text.length > 0 ? text : null, {
    status: response.status,
    headers: {
      'Content-Type':
        response.headers.get('content-type') ?? 'application/json',
    },
  });
  if (response.status === 401) {
    result.cookies.set('tagihin_session', '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 0,
    });
  }
  return result;
}

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return forward(request, path);
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return forward(request, path);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return forward(request, path);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return forward(request, path);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return forward(request, path);
}
