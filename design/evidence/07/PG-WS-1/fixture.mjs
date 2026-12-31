// Synthetic NestJS API fixture for PG-WS-1 07 verification (never shipped with the app).
import http from 'node:http';

const PORT = Number(process.env.FIXTURE_PORT ?? 3998);
const now = () => new Date().toISOString();

let scenario = 'default';
let delayMs = 0;
let readsDelayMs = 0;
let agentDelayMs = 0;
let authDelayMs = 0;

function envelope(data, meta) {
  return { statusCode: 200, message: 'OK', data, timestamp: now(), ...(meta ? { meta } : {}) };
}
function failure(status, message, code) {
  return { statusCode: status, message, data: null, error: code ?? message, timestamp: now() };
}
function pageMeta(total, page, limit) {
  return { total, page, limit, totalPages: Math.ceil(total / limit) };
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const summaryDefault = {
  currency: 'IDR',
  recordedIdr: '18400000',
  detectedIdr: '1800000',
  outstandingIdr: '5200000',
  readyUnbilledIdr: '2400000',
  notReadyIdr: '4800000',
};
const summaryLong = {
  currency: 'IDR',
  recordedIdr: '999999999999999',
  detectedIdr: '999999999999999',
  outstandingIdr: '999999999999999',
  readyUnbilledIdr: '999999999999999',
  notReadyIdr: '999999999999999',
};
const summaryEmpty = {
  currency: 'IDR',
  recordedIdr: '0',
  detectedIdr: '0',
  outstandingIdr: '0',
  readyUnbilledIdr: '0',
  notReadyIdr: '0',
};

const queue = [
  {
    kind: 'REVIEW_PAYMENT',
    proposalId: 'prop-101',
    invoiceId: 'inv-101',
    eventId: 'evt-1',
    reconciliationStatus: null,
    projectId: null,
    milestoneId: null,
    title: 'Invoice Website Company Profile',
    amountIdr: '1800000',
    dueOn: '2027-01-05',
  },
  {
    kind: 'BILL_MILESTONE',
    proposalId: null,
    invoiceId: null,
    eventId: null,
    reconciliationStatus: null,
    projectId: 'prj-1',
    milestoneId: 'ms-1',
    title: 'DP 50% – Website Company Profile',
    amountIdr: '2400000',
    dueOn: '2027-01-12',
  },
  {
    kind: 'REVIEW_PROPOSAL',
    proposalId: 'prop-102',
    invoiceId: 'inv-102',
    eventId: 'evt-3',
    reconciliationStatus: null,
    projectId: null,
    milestoneId: null,
    title: 'Pengingat invoice – INV-2026-012',
    amountIdr: '5200000',
    dueOn: '2026-12-28',
  },
  {
    kind: 'RECONCILE_PAYMENT',
    proposalId: null,
    invoiceId: 'inv-107',
    eventId: 'evt-4',
    reconciliationStatus: 'NEEDS_REVIEW',
    projectId: null,
    milestoneId: null,
    title: 'INV-2026-007 – pembayaran ganda terdeteksi',
    amountIdr: '900000',
    dueOn: '2026-12-29',
  },
  {
    kind: 'BILL_MILESTONE',
    proposalId: null,
    invoiceId: null,
    eventId: null,
    reconciliationStatus: null,
    projectId: 'prj-2',
    milestoneId: 'ms-2',
    title: 'Revisi – Aplikasi Kasir',
    amountIdr: '2400000',
    dueOn: '2026-12-30',
  },
];

const proposals = [
  {
    id: 'prop-201',
    type: 'ISSUE_INVOICE',
    status: 'PENDING',
    version: 1,
    milestoneId: 'ms-2',
    invoiceId: null,
    reason: 'Revisi sudah dikonfirmasi; termin Rp 2.400.000 siap ditagihkan.',
    facts: [],
    dueOn: '2027-01-12',
    dueOnSource: 'AGREED',
    dueOnEditable: true,
    recipientEmail: 'klien@contoh.test',
    emailSubject: null,
    emailBody: null,
    canApprove: true,
    approvedById: null,
    approvedAt: null,
  },
  {
    id: 'prop-202',
    type: 'SEND_REMINDER',
    status: 'PENDING',
    version: 2,
    milestoneId: null,
    invoiceId: 'inv-102',
    reason: 'Invoice INV-2026-012 lewat jatuh tempo 3 hari dan belum ada janji pembayaran.',
    facts: [],
    dueOn: '2026-12-28',
    dueOnSource: 'AGREED',
    dueOnEditable: true,
    recipientEmail: 'klien@contoh.test',
    emailSubject: null,
    emailBody: null,
    canApprove: true,
    approvedById: null,
    approvedAt: null,
  },
  {
    id: 'prop-203',
    type: 'SETTLE_PAYMENT',
    status: 'PENDING',
    version: 1,
    milestoneId: null,
    invoiceId: 'inv-118',
    reason: 'Pembayaran QRIS uji coba Rp 1.800.000 terdeteksi untuk INV-2026-018.',
    facts: [],
    dueOn: null,
    dueOnSource: null,
    dueOnEditable: false,
    recipientEmail: null,
    emailSubject: null,
    emailBody: null,
    canApprove: true,
    approvedById: null,
    approvedAt: null,
  },
];

const agentResult = {
  proposalCount: 2,
  discardedStaleCount: 1,
  trace: [
    { tool: 'read_invoice_context', durationMs: 412, outcome: 'OK', recordCount: 6 },
    { tool: 'read_project_milestones', durationMs: 388, outcome: 'OK', recordCount: 4 },
  ],
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const p = url.pathname;
  const send = (code, body) => {
    res.writeHead(code, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  };

  if (req.method === 'POST' && p === '/__scenario') {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    const body = raw ? JSON.parse(raw) : {};
    if (typeof body.name === 'string') scenario = body.name;
    if (typeof body.delayMs === 'number') delayMs = body.delayMs;
    if (typeof body.readsDelayMs === 'number') readsDelayMs = body.readsDelayMs;
    if (typeof body.agentDelayMs === 'number') agentDelayMs = body.agentDelayMs;
    if (typeof body.authDelayMs === 'number') authDelayMs = body.authDelayMs;
    return send(200, { scenario, delayMs, readsDelayMs, agentDelayMs, authDelayMs });
  }
  if (req.method === 'GET' && p === '/__health') {
    return send(200, { ok: true, scenario });
  }

  if (delayMs > 0) await sleep(delayMs);

  if (req.method === 'POST' && p === '/api/auth/session-expired') {
    return send(200, envelope({ cleared: false }));
  }
  if (req.method === 'POST' && p === '/api/auth/login') {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    if (authDelayMs > 0) await sleep(authDelayMs);
    if (scenario === 'auth_network') {
      req.socket.destroy();
      return;
    }
    if (scenario === 'auth_invalid') return send(401, failure(401, 'Unauthorized', 'Unauthorized'));
    if (scenario === 'auth_disabled') return send(403, failure(403, 'Forbidden', 'Forbidden'));
    if (scenario === 'auth_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    if (scenario === 'auth_500') return send(500, failure(500, 'Internal error', 'Internal Error'));
    if (scenario === 'auth_400') {
      return send(400, {
        statusCode: 400,
        message: ['email: must be an email', 'password: should not be empty'],
        data: null,
        error: 'Bad Request',
        timestamp: now(),
      });
    }
    let body = {};
    try {
      body = JSON.parse(raw);
    } catch {
      // ignore malformed body
    }
    if (!body.email || !body.password) {
      return send(400, failure(400, 'Bad Request', 'Bad Request'));
    }
    return send(200, envelope({ accessToken: 'fixture-token-abc' }));
  }
  if (req.method === 'GET' && p === '/api/auth/me') {
    return send(
      200,
      envelope({
        id: 'user-001',
        email: 'demo@tagihin.test',
        role: 'FREELANCER',
        emailVerifiedAt: null,
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
    );
  }
  if (req.method === 'GET' && p === '/api/workspaces/current') {
    return send(200, envelope({ id: 'ws-001', displayName: 'Studio Averil' }));
  }
  if (req.method === 'GET' && p === '/api/income-summaries/current') {
    if (readsDelayMs > 0) await sleep(readsDelayMs);
    if (scenario === 'error_summary' || scenario === 'error_all') {
      return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    }
    if (scenario === 'forbidden') return send(403, failure(403, 'Forbidden', 'Forbidden'));
    if (scenario === 'rate_limit') {
      return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    }
    const summary = scenario === 'empty' ? summaryEmpty : scenario === 'long_amounts' ? summaryLong : summaryDefault;
    return send(200, envelope(summary));
  }
  if (req.method === 'GET' && p === '/api/action-queues/current/items') {
    if (readsDelayMs > 0) await sleep(readsDelayMs);
    if (scenario === 'error_all') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    if (scenario === 'rate_limit') {
      return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    }
    const kind = url.searchParams.get('kind');
    const page = Number(url.searchParams.get('page') ?? '1');
    const limit = Number(url.searchParams.get('limit') ?? '20');
    let rows = scenario === 'empty' ? [] : queue.filter((item) => !kind || item.kind === kind);
    if (scenario === 'long_amounts') rows = rows.map((item) => ({ ...item, amountIdr: '999999999999999' }));
    const total = rows.length;
    return send(200, envelope(rows.slice((page - 1) * limit, page * limit), pageMeta(total, page, limit)));
  }
  if (req.method === 'GET' && p === '/api/proposals') {
    if (readsDelayMs > 0) await sleep(readsDelayMs);
    if (scenario === 'error_preview' || scenario === 'error_all') {
      return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    }
    const status = url.searchParams.get('status');
    const page = Number(url.searchParams.get('page') ?? '1');
    const limit = Number(url.searchParams.get('limit') ?? '20');
    const rows = (scenario === 'empty' ? [] : proposals).filter((item) => !status || item.status === status);
    const total = rows.length;
    return send(200, envelope(rows.slice((page - 1) * limit, page * limit), pageMeta(total, page, limit)));
  }
  if (req.method === 'POST' && p === '/api/agent-checks') {
    if (agentDelayMs > 0) await sleep(agentDelayMs);
    if (scenario === 'agent_503') {
      return send(503, failure(503, 'Agent check unavailable', 'Service Unavailable'));
    }
    if (scenario === 'agent_uncertain') {
      return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    }
    if (scenario === 'agent_429') {
      return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    }
    return send(200, envelope(agentResult));
  }
  return send(404, failure(404, `Not found: ${req.method} ${p}`, 'Not Found'));
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`fixture on http://127.0.0.1:${PORT}`);
});
