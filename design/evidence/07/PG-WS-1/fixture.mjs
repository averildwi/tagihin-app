// Synthetic NestJS API fixture for PG-WS-1 07 verification (never shipped with the app).
import http from 'node:http';

const PORT = Number(process.env.FIXTURE_PORT ?? 3998);
const now = () => new Date().toISOString();

let scenario = 'default';
let delayMs = 0;
let readsDelayMs = 0;
let securityDelayMs = 0;
let agentDelayMs = 0;
let authDelayMs = 0;
let proposalDelayMs = 0;
let publicDelayMs = 0;
let publicQrTtlMs = 0;
let publicInvalidated = false;
const PUBLIC_TOKEN = '7Qm2xV9tRk4pLd8sBn6wYc3hJf5aEu1zTg0oMiKqXsA';

const INVOICE_ID = '11111111-1111-4111-8111-111111111111';
const SHARE_URL = 'https://tagihin.averil.tech/invoices/7Qm2xV9tRk4pLd8sBn6wYc3hJf5aEu1zTg0oMiKqXs';
const CLIENTS = [
  { id: 'client-1', displayName: 'Nadya Studio', email: 'nadya@contoh.test', createdAt: '2026-01-05T03:00:00.000Z' },
];
const CLIENTS_FILLED = [
  { id: 'client-101', displayName: 'Studio Averil', email: 'halo@studioaveril.test', createdAt: '2026-12-30T04:10:00.000Z' },
  { id: 'client-102', displayName: 'Kopi Senja', email: 'tagihan@kopisenja.test', createdAt: '2026-12-28T02:30:00.000Z' },
  { id: 'client-103', displayName: 'Bintang Kreasi', email: 'keuangan@bintangkreas.test', createdAt: '2026-12-27T06:15:00.000Z' },
  { id: 'client-104', displayName: 'Rumah Anyam', email: 'admin@rumahanyam.test', createdAt: '2026-12-26T03:45:00.000Z' },
  { id: 'client-105', displayName: 'Loka Print', email: 'invoice@lokaprint.test', createdAt: '2026-12-24T07:20:00.000Z' },
  { id: 'client-106', displayName: 'Sinar Timur', email: 'bayar@sinartimur.test', createdAt: '2026-12-22T01:05:00.000Z' },
  { id: 'client-107', displayName: 'Taman Kata', email: 'finance@tamankata.test', createdAt: '2026-12-20T08:40:00.000Z' },
  { id: 'client-108', displayName: 'Arunika Design', email: 'billing@arunika.test', createdAt: '2026-12-18T05:55:00.000Z' },
  { id: 'client-109', displayName: 'Pijar Labs', email: 'ap@pijarlabs.test', createdAt: '2026-12-16T02:10:00.000Z' },
  { id: 'client-110', displayName: 'Kano Studio', email: 'hello@kanostudio.test', createdAt: '2026-12-14T09:25:00.000Z' },
  { id: 'client-111', displayName: 'Melati Digital', email: 'tagihan@melatidigital.test', createdAt: '2026-12-12T04:35:00.000Z' },
  { id: 'client-112', displayName: 'Aksara Nusantara', email: 'keuangan@aksaranusantara.test', createdAt: '2026-12-10T06:50:00.000Z' },
  { id: 'client-113', displayName: 'Wahana Rasa', email: 'invoice@wahanarasa.test', createdAt: '2026-12-08T03:15:00.000Z' },
  { id: 'client-114', displayName: 'Biru Langit', email: 'admin@birulangit.test', createdAt: '2026-12-06T07:05:00.000Z' },
  { id: 'client-115', displayName: 'Sanggar Tari', email: 'bayar@sanggartari.test', createdAt: '2026-12-04T02:45:00.000Z' },
  { id: 'client-116', displayName: 'Rimbun Media', email: 'finance@rimbunmedia.test', createdAt: '2026-12-02T08:30:00.000Z' },
  { id: 'client-117', displayName: 'Cakrawala Tour', email: 'billing@cakrawala.test', createdAt: '2026-11-30T05:20:00.000Z' },
  { id: 'client-118', displayName: 'Denyut Nadi', email: 'ap@denyutnadi.test', createdAt: '2026-11-28T01:55:00.000Z' },
  { id: 'client-119', displayName: 'Ombak Kreatif', email: 'hello@ombakkreatif.test', createdAt: '2026-11-26T09:10:00.000Z' },
  { id: 'client-120', displayName: 'Pagi Cerah', email: 'tagihan@pagicerah.test', createdAt: '2026-11-24T03:40:00.000Z' },
  { id: 'client-121', displayName: 'Ruang Reka', email: 'keuangan@ruangreka.test', createdAt: '2026-11-22T06:05:00.000Z' },
  { id: 'client-122', displayName: 'Tiga Warna', email: 'invoice@tigawarna.test', createdAt: '2026-11-20T04:25:00.000Z' },
  { id: 'client-1', displayName: 'Nadya Studio', email: 'nadya@contoh.test', createdAt: '2026-01-05T03:00:00.000Z' },
];
let invoiceState = null;
let clientsState = null;
let clientsDelayMs = 0;
let clientsCreatedSeq = 0;
const PC1 = 'a1111111-1111-4111-8111-111111111111';
const PC2 = 'a2222222-2222-4222-8222-222222222222';
const PC3 = 'a3333333-3333-4333-8333-333333333333';
const PC4 = 'a4444444-4444-4444-8444-444444444444';
const PROJECT_CLIENTS = [
  { id: PC1, displayName: 'Studio Averil', email: 'halo@studioaveril.test', createdAt: '2026-12-30T04:10:00.000Z' },
  { id: PC2, displayName: 'Kopi Senja', email: 'tagihan@kopisenja.test', createdAt: '2026-12-28T02:30:00.000Z' },
  { id: PC3, displayName: 'Bintang Kreasi', email: 'keuangan@bintangkreas.test', createdAt: '2026-12-27T06:15:00.000Z' },
  { id: PC4, displayName: 'Rumah Anyam', email: 'admin@rumahanyam.test', createdAt: '2026-12-26T03:45:00.000Z' },
];
const projectClientId = (n) => `b${String(n).padStart(7, '0')}-0000-4000-8000-${String(n).padStart(12, '0')}`;
const PROJECT_CLIENTS_MANY = [
  ...PROJECT_CLIENTS,
  ...Array.from({ length: 101 }, (_, i) => {
    const n = i + 5;
    return {
      id: projectClientId(n),
      displayName: `Client ${String(n).padStart(3, '0')}`,
      email: `client${n}@contoh.test`,
      createdAt: '2026-11-01T02:00:00.000Z',
    };
  }),
];
const projectId = (n) => `c0ffee00-0000-4000-8000-${String(n).padStart(12, '0')}`;
const PROJECTS_FILLED = [
  { id: projectId(101), clientId: PC1, title: 'Website company profile', createdAt: '2026-12-30T04:10:00.000Z' },
  { id: projectId(102), clientId: PC2, title: 'Rebranding Kopi Senja', createdAt: '2026-12-28T02:30:00.000Z' },
  { id: projectId(103), clientId: PC1, title: 'Katalog produk digital', createdAt: '2026-12-27T06:15:00.000Z' },
  { id: projectId(104), clientId: PC3, title: 'Desain kemasan', createdAt: '2026-12-26T03:45:00.000Z' },
  { id: projectId(105), clientId: PC2, title: 'Foto produk musiman', createdAt: '2026-12-24T07:20:00.000Z' },
  { id: projectId(106), clientId: PC1, title: 'Landing page promo', createdAt: '2026-12-22T01:05:00.000Z' },
  { id: projectId(107), clientId: PC3, title: 'Identitas visual', createdAt: '2026-12-20T08:40:00.000Z' },
  { id: projectId(108), clientId: PC2, title: 'Video profil singkat', createdAt: '2026-12-18T05:55:00.000Z' },
  { id: projectId(109), clientId: PC1, title: 'Sistem reservasi', createdAt: '2026-12-16T02:10:00.000Z' },
  { id: projectId(110), clientId: PC3, title: 'Ilustrasi menu', createdAt: '2026-12-14T09:25:00.000Z' },
  { id: projectId(111), clientId: PC2, title: 'Paket foto katalog', createdAt: '2026-12-12T04:35:00.000Z' },
  { id: projectId(112), clientId: PC1, title: 'Audit UX toko online', createdAt: '2026-12-10T06:50:00.000Z' },
  { id: projectId(113), clientId: PC3, title: 'Banner kampanye akhir tahun', createdAt: '2026-12-08T03:15:00.000Z' },
  { id: projectId(114), clientId: PC2, title: 'Konten sosial bulanan', createdAt: '2026-12-06T07:05:00.000Z' },
  { id: projectId(115), clientId: PC1, title: 'Template notifikasi email', createdAt: '2026-12-04T02:45:00.000Z' },
  { id: projectId(116), clientId: PC3, title: 'Redesain label produk', createdAt: '2026-12-02T08:30:00.000Z' },
  { id: projectId(117), clientId: PC2, title: 'Sesi foto tim', createdAt: '2026-11-30T05:20:00.000Z' },
  { id: projectId(118), clientId: PC1, title: 'Halaman karier', createdAt: '2026-11-28T01:55:00.000Z' },
  { id: projectId(119), clientId: PC3, title: 'Panduan merek', createdAt: '2026-11-26T09:10:00.000Z' },
  { id: projectId(120), clientId: PC2, title: 'Kalender konten', createdAt: '2026-11-24T03:40:00.000Z' },
  { id: projectId(121), clientId: PC1, title: 'Microsite event', createdAt: '2026-11-22T06:05:00.000Z' },
  { id: projectId(122), clientId: PC3, title: 'Eksplorasi warna kemasan', createdAt: '2026-11-20T04:25:00.000Z' },
  { id: projectId(123), clientId: PC2, title: 'Optimasi halaman produk', createdAt: '2026-11-18T02:00:00.000Z' },
];
let projectState = null;
let projectsDelayMs = 0;
const DETAIL_PROJECT_ID = 'c0ffee00-0000-4000-8000-000000000201';
const milestoneId = (n) => `d00d0000-0000-4000-8000-${String(n).padStart(12, '0')}`;
function baseDetailProject() {
  return {
    id: DETAIL_PROJECT_ID,
    clientId: PC1,
    title: 'Website company profile',
    createdAt: '2026-12-30T04:10:00.000Z',
    milestones: [
      { id: milestoneId(201), label: 'DP 50%', amountIdr: '1200000', trigger: 'DATE', readyOn: '2027-01-05', progressCondition: null, progressConfirmedAt: null, agreedDueOn: null, status: 'BLOCKED', invoiceId: null },
      { id: milestoneId(202), label: 'Revisi desain', amountIdr: '800000', trigger: 'PROGRESS', readyOn: null, progressCondition: 'Revisi desain disetujui', progressConfirmedAt: null, agreedDueOn: null, status: 'BLOCKED', invoiceId: null },
      { id: milestoneId(203), label: 'Pelunasan', amountIdr: '1800000', trigger: 'DATE', readyOn: '2026-12-20', progressCondition: null, progressConfirmedAt: null, agreedDueOn: '2027-01-15', status: 'READY', invoiceId: null },
      { id: milestoneId(204), label: 'Pemeliharaan', amountIdr: '600000', trigger: 'PROGRESS', readyOn: null, progressCondition: 'Masa pemeliharaan 30 hari selesai', progressConfirmedAt: '2026-12-28T02:00:00.000Z', agreedDueOn: null, status: 'READY', invoiceId: null },
      { id: milestoneId(205), label: 'Setup hosting', amountIdr: '450000', trigger: 'DATE', readyOn: '2026-12-10', progressCondition: null, progressConfirmedAt: null, agreedDueOn: null, status: 'INVOICED', invoiceId: INVOICE_ID },
    ],
  };
}
let projectDetailState = null;
function resetProjectDetailScenario() {
  const project = baseDetailProject();
  if (scenario === 'project_empty') {
    project.title = 'Audit merek';
    project.milestones = [];
  }
  projectDetailState = { project, issued: {}, seq: 0 };
  return projectDetailState;
}
const invoiceId = (n) => `1a2b3c4d-0000-4000-8000-${String(n).padStart(12, '0')}`;
const invoiceItem = (n, clientId, status, dueOn, amountIdr, createdAt) => ({
  id: invoiceId(n), reference: `INV-2026-${n}`, clientId, milestoneId: null, amountIdr, dueOn, status, createdAt,
});
const INVOICES_FILLED = [
  invoiceItem(123, PC1, 'OPEN', '2027-01-05', '1800000', '2026-12-30T04:10:00.000Z'),
  invoiceItem(122, PC2, 'PAID', '2026-12-28', '2400000', '2026-12-28T02:30:00.000Z'),
  invoiceItem(121, PC1, 'OPEN', '2027-01-20', '1200000', '2026-12-27T06:15:00.000Z'),
  invoiceItem(120, PC3, 'PAYMENT_REVIEW', '2027-01-10', '950000', '2026-12-26T03:45:00.000Z'),
  invoiceItem(119, PC2, 'OPEN', '2027-01-15', '1800000', '2026-12-24T07:20:00.000Z'),
  invoiceItem(118, PC1, 'PAID', '2026-12-20', '3000000', '2026-12-22T01:05:00.000Z'),
  invoiceItem(117, PC3, 'OPEN', '2027-01-25', '750000', '2026-12-20T08:40:00.000Z'),
  invoiceItem(116, PC2, 'PAYMENT_REVIEW', '2027-01-08', '600000', '2026-12-18T05:55:00.000Z'),
  invoiceItem(115, PC1, 'OPEN', '2027-02-05', '1500000', '2026-12-16T02:10:00.000Z'),
  invoiceItem(114, PC3, 'PAID', '2026-12-15', '450000', '2026-12-14T09:25:00.000Z'),
  invoiceItem(113, PC2, 'OPEN', '2027-01-05', '2100000', '2026-12-12T04:35:00.000Z'),
  invoiceItem(112, PC1, 'PAYMENT_REVIEW', '2027-01-12', '850000', '2026-12-10T06:50:00.000Z'),
  invoiceItem(111, PC3, 'OPEN', '2027-01-30', '1250000', '2026-12-08T03:15:00.000Z'),
  invoiceItem(110, PC2, 'PAID', '2026-12-10', '900000', '2026-12-06T07:05:00.000Z'),
  invoiceItem(109, PC1, 'OPEN', '2027-02-10', '2400000', '2026-12-04T02:45:00.000Z'),
  invoiceItem(108, PC3, 'OPEN', '2027-02-02', '550000', '2026-12-02T08:30:00.000Z'),
  invoiceItem(107, PC2, 'OPEN', '2027-01-18', '1300000', '2026-11-30T05:20:00.000Z'),
  invoiceItem(106, PC1, 'PAID', '2026-12-05', '1750000', '2026-11-28T01:55:00.000Z'),
  invoiceItem(105, PC3, 'PAYMENT_REVIEW', '2027-01-14', '700000', '2026-11-26T09:10:00.000Z'),
  invoiceItem(104, PC2, 'OPEN', '2027-01-22', '1600000', '2026-11-24T03:40:00.000Z'),
  invoiceItem(103, PC1, 'OPEN', '2027-01-28', '1100000', '2026-11-22T06:05:00.000Z'),
  invoiceItem(102, PC3, 'PAID', '2026-11-30', '800000', '2026-11-20T04:25:00.000Z'),
  invoiceItem(101, PC2, 'PAYMENT_REVIEW', '2027-01-03', '400000', '2026-11-18T02:00:00.000Z'),
];
let invoicesState = null;
let invoicesDelayMs = 0;
function resetInvoicesScenario() {
  const empty = scenario === 'invoices_empty' || scenario === 'invoices_no_clients';
  invoicesState = { invoices: empty ? [] : INVOICES_FILLED.map((item) => ({ ...item })), issued: {}, seq: 0 };
  return invoicesState;
}

function resetInvoiceScenario() {
  const base = {
    id: INVOICE_ID,
    reference: 'INV-2026-018',
    clientId: 'client-1',
    milestoneId: 'ms-2',
    amountIdr: '1800000',
    dueOn: '2027-01-05',
    status: 'OPEN',
    createdAt: '2026-12-28T03:00:00.000Z',
    shareUrl: SHARE_URL,
    reconciliation: null,
  };
  const detected = {
    id: '33333333-3333-4333-8333-333333333333',
    invoiceId: INVOICE_ID,
    source: 'XENDIT_TEST',
    status: 'DETECTED',
    amountIdr: '1800000',
    paidAt: '2026-12-31T02:14:00.000Z',
    recordedAt: null,
    recordedById: null,
    bankReference: null,
  };
  const recorded = {
    id: '44444444-4444-4444-8444-444444444444',
    invoiceId: INVOICE_ID,
    source: 'MANUAL_TRANSFER',
    status: 'RECORDED',
    amountIdr: '1800000',
    paidAt: '2026-12-31T03:05:00.000Z',
    recordedAt: '2026-12-31T03:06:00.000Z',
    recordedById: 'user-001',
    bankReference: 'BANK-DEMO-01',
  };
  const reconciliation = {
    eventId: '55555555-5555-4555-8555-555555555555',
    createdAt: '2026-12-31T03:30:00.000Z',
    reconciliationStatus: 'NEEDS_REVIEW',
    reason: 'Pembayaran ganda terdeteksi untuk invoice ini.',
  };
  if (scenario === 'invoice_review' || scenario === 'invoice_review_none' || scenario === 'invoice_settlement_error' || scenario.startsWith('invoice_agent_')) {
    invoiceState = {
      invoice: { ...base, status: 'PAYMENT_REVIEW' },
      payments: [detected],
      settlementProposal: scenario === 'invoice_review',
    };
  } else if (scenario === 'invoice_paid' || scenario === 'invoice_paid_recon' || scenario === 'invoice_paid_multi') {
    const payments = scenario === 'invoice_paid_multi'
      ? [
          recorded,
          { ...detected, id: '66666666-6666-4666-8666-666666666666' },
          { ...detected, id: '77777777-7777-4777-8777-777777777777', paidAt: '2026-12-30T02:00:00.000Z' },
        ]
      : [recorded];
    invoiceState = {
      invoice: { ...base, status: 'PAID', reconciliation: scenario === 'invoice_paid_recon' ? reconciliation : null },
      payments,
      settlementProposal: false,
    };
  } else {
    invoiceState = { invoice: { ...base }, payments: [], settlementProposal: false };
  }
  return invoiceState;
}

function envelope(data, meta, code = 200) {
  return { statusCode: code, message: code === 201 ? 'Created' : 'OK', data, timestamp: now(), ...(meta ? { meta } : {}) };
}
function resetClientsScenario() {
  clientsState = scenario === 'clients_empty' ? [] : CLIENTS_FILLED.map((client) => ({ ...client }));
  clientsCreatedSeq = 0;
  return clientsState;
}
function resetProjectsScenario() {
  const empty = scenario === 'projects_empty' || scenario === 'projects_no_clients' || scenario === 'projects_many_clients';
  const projects = empty ? [] : PROJECTS_FILLED.map((project) => ({ ...project }));
  if (scenario === 'projects_many_clients') {
    projects.push({ id: projectId(901), clientId: projectClientId(105), title: 'Audit konten', createdAt: '2026-12-29T04:10:00.000Z' });
    projects.push({ id: projectId(902), clientId: PC4, title: 'Peta situs lama', createdAt: '2026-12-21T04:10:00.000Z' });
  }
  projectState = { projects, details: {}, seq: 0 };
  return projectState;
}
function activeProjects() {
  if (scenario.startsWith('projects_') || scenario.startsWith('project_')) {
    if (!projectState) resetProjectsScenario();
    return projectState.projects;
  }
  return [];
}
function activeClients() {
  if (scenario === 'projects_no_clients') return [];
  if (scenario === 'projects_many_clients') return PROJECT_CLIENTS_MANY;
  if (scenario === 'invoices_no_clients') return [];
  if (scenario.startsWith('projects_') || scenario.startsWith('project_') || scenario.startsWith('invoices_')) return PROJECT_CLIENTS;
  if (scenario.startsWith('clients_')) {
    if (!clientsState) resetClientsScenario();
    return clientsState;
  }
  return CLIENTS;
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

const PROPOSAL_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
let proposalState = null;

function makeProposal(overrides = {}) {
  return {
    id: PROPOSAL_ID,
    type: 'ISSUE_INVOICE',
    status: 'PENDING',
    version: 1,
    milestoneId: 'ms-2',
    invoiceId: null,
    reason:
      'Revisi sudah dikonfirmasi; termin Rp 2.400.000 siap ditagihkan. Tentukan jatuh tempo invoice sebelum menyetujui penerbitan.',
    facts: [
      { kind: 'MILESTONE', recordId: 'ms-2', summary: 'Revisi · Rp 2.400.000 · progres dikonfirmasi 28 Des 2026' },
      { kind: 'INVOICE', recordId: 'inv-none', summary: 'Belum ada invoice untuk termin ini' },
      { kind: 'MILESTONE', recordId: 'ms-2', summary: 'Jatuh tempo invoice belum ditetapkan' },
    ],
    dueOn: null,
    dueOnSource: 'MISSING',
    dueOnEditable: true,
    recipientEmail: 'nadya@nadyastudio.id',
    emailSubject: 'Invoice INV-2026-019 · Website Company Profile',
    emailBody:
      'Halo Nadya,\n\nBerikut invoice untuk termin Revisi proyek Website Company Profile sebesar Rp 2.400.000. Silakan lihat dan bayar melalui tautan berikut:\n\n{{shareUrl}}\n\nTerima kasih,\nStudio Averil',
    canApprove: false,
    approvedById: null,
    approvedAt: null,
    createdAt: '2026-12-30T09:42:00.000Z',
    ...overrides,
  };
}

function makeProposalEvent(id, action, actorKind, actorUserId, version, createdAt, extra = {}) {
  return { id, proposalId: PROPOSAL_ID, actorKind, actorUserId, action, version, outcome: null, createdAt, ...extra };
}

function filledProposal(overrides = {}) {
  return makeProposal({
    version: 2,
    dueOn: '2027-01-12',
    dueOnSource: 'OWNER',
    dueOnEditable: true,
    canApprove: true,
    ...overrides,
  });
}

function baseProposalAudit() {
  return [
    makeProposalEvent('evt-p-1', 'PROPOSAL_CREATED', 'AGENT', null, 1, '2026-12-30T09:42:00.000Z'),
  ];
}

function filledProposalAudit() {
  const proposal = filledProposal();
  return [
    makeProposalEvent('evt-p-2', 'PROPOSAL_REVISED', 'OWNER', 'user-001', 2, '2026-12-31T02:10:00.000Z', {
      revision: {
        version: 2,
        reason: 'Jatuh tempo invoice diisi 12 Jan 2027.',
        facts: proposal.facts,
        dueOn: '2027-01-12',
        recipientEmail: proposal.recipientEmail,
        emailSubject: proposal.emailSubject,
        emailBody: proposal.emailBody,
      },
    }),
    makeProposalEvent('evt-p-1', 'PROPOSAL_CREATED', 'AGENT', null, 1, '2026-12-30T09:42:00.000Z'),
  ];
}

function settlementInvoiceState() {
  return {
    invoice: {
      id: INVOICE_ID,
      reference: 'INV-2026-018',
      clientId: 'client-1',
      milestoneId: 'ms-2',
      amountIdr: '1800000',
      dueOn: '2027-01-05',
      status: 'PAID',
      createdAt: '2026-12-28T03:00:00.000Z',
      shareUrl: SHARE_URL,
      reconciliation: null,
    },
    payments: [
      {
        id: '44444444-4444-4444-8444-444444444444',
        invoiceId: INVOICE_ID,
        source: 'MANUAL_TRANSFER',
        status: 'RECORDED',
        amountIdr: '1800000',
        paidAt: '2026-12-31T03:05:00.000Z',
        recordedAt: '2026-12-31T03:06:00.000Z',
        recordedById: 'user-001',
        bankReference: 'BANK-DEMO-01',
      },
    ],
    settlementProposal: false,
  };
}

function resetProposalScenario() {
  invoiceState = null;
  if (scenario === 'proposal_history_empty') {
    proposalState = { proposal: makeProposal(), audit: [] };
    return proposalState;
  }
  if (scenario === 'proposal_filled' || scenario === 'proposal_approve_exec' || scenario === 'proposal_approve_delay' || scenario === 'proposal_skip' || scenario === 'proposal_stale_approve') {
    proposalState = { proposal: filledProposal(), audit: filledProposalAudit() };
  } else if (scenario === 'proposal_history_many') {
    const audit = filledProposalAudit();
    audit.push(
      makeProposalEvent('evt-p-3', 'PROPOSAL_CREATED', 'AGENT', null, 1, '2026-12-29T08:00:00.000Z'),
      makeProposalEvent('evt-p-4', 'PROPOSAL_CREATED', 'AGENT', null, 1, '2026-12-28T08:00:00.000Z'),
      makeProposalEvent('evt-p-5', 'PROPOSAL_CREATED', 'AGENT', null, 1, '2026-12-27T08:00:00.000Z'),
    );
    proposalState = { proposal: filledProposal(), audit };
  } else if (scenario === 'proposal_settlement') {
    proposalState = {
      proposal: makeProposal({
        type: 'SETTLE_PAYMENT',
        version: 1,
        dueOn: null,
        dueOnSource: null,
        dueOnEditable: false,
        recipientEmail: null,
        emailSubject: null,
        emailBody: null,
        canApprove: true,
        reason: 'Pembayaran QRIS uji coba Rp 1.800.000 terdeteksi untuk INV-2026-018.',
        facts: [
          { kind: 'PAYMENT', recordId: 'pay-1', summary: 'Pembayaran QRIS uji coba · Rp 1.800.000 · Terdeteksi' },
          { kind: 'INVOICE', recordId: INVOICE_ID, summary: 'Invoice INV-2026-018 · menunggu tinjauan pembayaran' },
          { kind: 'PAYMENT', recordId: 'pay-none', summary: 'Belum ada pembayaran tercatat' },
        ],
      }),
      audit: [makeProposalEvent('evt-p-s1', 'PROPOSAL_CREATED', 'SYSTEM', null, 1, '2026-12-31T02:20:00.000Z')],
    };
  } else if (scenario === 'proposal_advisory') {
    proposalState = {
      proposal: makeProposal({
        type: 'SEND_REMINDER',
        status: 'ADVISORY',
        version: 1,
        dueOn: '2026-12-28',
        dueOnSource: 'AGREED',
        dueOnEditable: false,
        canApprove: false,
        reason: 'Invoice INV-2026-012 sudah lewat jatuh tempo 3 hari dan belum ada janji pembayaran.',
        facts: [
          { kind: 'INVOICE', recordId: 'inv-102', summary: 'Invoice INV-2026-012 · Rp 5.200.000 · jatuh tempo 28 Des 2026' },
          { kind: 'PAYMENT_PROMISE', recordId: 'promise-none', summary: 'Tidak ada janji pembayaran aktif' },
        ],
      }),
      audit: [makeProposalEvent('evt-p-a1', 'PROPOSAL_CREATED', 'AGENT', null, 1, '2026-12-30T09:42:00.000Z')],
    };
  } else if (scenario === 'proposal_outcome') {
    const proposal = filledProposal({
      status: 'EXECUTED',
      invoiceId: INVOICE_ID,
      approvedById: 'user-001',
      approvedAt: '2026-12-31T02:22:00.000Z',
    });
    proposalState = {
      proposal,
      audit: [
        makeProposalEvent('evt-p-o1', 'EMAIL_DISPATCHED', 'SYSTEM', null, 2, '2026-12-31T02:22:30.000Z', { outcome: 'EXECUTED' }),
        makeProposalEvent('evt-p-o2', 'PROPOSAL_APPROVED', 'OWNER', 'user-001', 2, '2026-12-31T02:22:00.000Z'),
        ...filledProposalAudit(),
      ],
    };
  } else if (scenario === 'proposal_stale_revise') {
    proposalState = { proposal: makeProposal(), audit: baseProposalAudit(), staleSwap: filledProposal() };
  } else {
    proposalState = { proposal: makeProposal(), audit: baseProposalAudit() };
  }
  return proposalState;
}

/* ---------- PG-WS-7 proposals list ---------- */
const PROPOSAL_LIST_MS = 'd00d0000-0000-4000-8000-000000000202';
let proposalsListState = null;

const PROPOSALS_FILLED_SPECS = [
  { type: 'ISSUE_INVOICE', status: 'PENDING', version: 1, reason: 'Revisi sudah dikonfirmasi; termin Rp 2.400.000 siap ditagihkan. Tentukan jatuh tempo invoice sebelum menyetujui penerbitan.' },
  { type: 'SEND_REMINDER', status: 'PENDING', version: 2, dueOn: '2026-12-28', invoiceId: INVOICE_ID, reason: 'Invoice INV-2026-018 lewat jatuh tempo 3 hari dan belum ada janji pembayaran.' },
  { type: 'SETTLE_PAYMENT', status: 'PENDING', version: 1, reason: 'Pembayaran QRIS uji coba Rp 1.800.000 terdeteksi untuk INV-2026-019.' },
  { type: 'ISSUE_INVOICE', status: 'PENDING', version: 2, dueOn: '2027-01-12', milestoneId: PROPOSAL_LIST_MS, reason: 'Revisi siap ditagihkan; jatuh tempo disepakati 12 Jan 2027.' },
  { type: 'WAIT', status: 'ADVISORY', version: 1, reason: 'Tunggu konfirmasi klien sebelum mengingatkan kembali.' },
  { type: 'SEND_REMINDER', status: 'EXECUTED', version: 2, dueOn: '2026-12-27', reason: 'Pengingat dikirim untuk INV-2026-014 yang lewat jatuh tempo.' },
  { type: 'ISSUE_INVOICE', status: 'EXECUTED', version: 2, dueOn: '2027-01-10', reason: 'Termin Pelunasan siap ditagihkan; invoice terbit dengan link publik.' },
  { type: 'SETTLE_PAYMENT', status: 'EXECUTED', version: 1, invoiceId: INVOICE_ID, reason: 'Pembayaran transfer manual Rp 1.800.000 tercatat untuk INV-2026-018.' },
  { type: 'SEND_REMINDER', status: 'SKIPPED', version: 1, dueOn: '2026-12-15', reason: 'Pengingat dilewati karena klien sudah berjanji membayar.' },
  { type: 'ISSUE_INVOICE', status: 'PENDING', version: 1, dueOn: '2027-01-18', milestoneId: PROPOSAL_LIST_MS, reason: 'Milestone Pemeliharaan selesai; siap ditagihkan.' },
  { type: 'SEND_REMINDER', status: 'PENDING', version: 3, dueOn: '2027-01-05', reason: 'Invoice INV-2026-009 lewat jatuh tempo 5 hari; belum ada pembayaran atau janji pembayaran, dan klien belum membalas pengingat sebelumnya yang dikirim ke alamat email utama.' },
  { type: 'ISSUE_INVOICE', status: 'APPROVED', version: 2, dueOn: '2027-01-08', reason: 'Termin Revisi disetujui; menunggu penerbitan invoice.' },
  { type: 'SETTLE_PAYMENT', status: 'APPROVED', version: 1, reason: 'Pembayaran QRIS uji coba Rp 900.000 disetujui; menunggu pencatatan.' },
  { type: 'ISSUE_INVOICE', status: 'SKIPPED', version: 1, dueOn: '2027-01-15', reason: 'Termin Desain dilewati untuk saat ini.' },
  { type: 'ISSUE_INVOICE', status: 'CANCELLED', version: 1, dueOn: '2027-01-03', reason: 'Termin Desain dibatalkan karena milestone berubah.' },
  { type: 'WAIT', status: 'ADVISORY', version: 2, reason: 'Tunggu penyelesaian rekonsiliasi sebelum tindakan berikutnya.' },
  { type: 'SEND_REMINDER', status: 'ADVISORY', version: 1, dueOn: '2026-12-18', reason: 'Invoice INV-2026-006 lewat jatuh tempo 3 hari dan belum ada janji pembayaran.' },
  { type: 'SEND_REMINDER', status: 'UNCONFIRMED', version: 2, dueOn: '2026-12-22', reason: 'Hasil pengiriman pengingat sebelumnya belum terkonfirmasi.' },
  { type: 'SETTLE_PAYMENT', status: 'PENDING', version: 1, reason: 'Pembayaran transfer manual Rp 600.000 menunggu tinjauan.' },
  { type: 'ISSUE_INVOICE', status: 'FAILED', version: 1, dueOn: '2027-01-22', reason: 'Penerbitan invoice gagal dikirim; periksa email klien.' },
  { type: 'NEEDS_CONTEXT', status: 'ADVISORY', version: 1, reason: 'Butuh konteks biaya proyek untuk menilai margin sebelum menagih.' },
  { type: 'SETTLE_PAYMENT', status: 'CANCELLED', version: 1, reason: 'Pembayaran ganda dibatalkan setelah dicek manual.' },
  { type: 'NEEDS_CONTEXT', status: 'ADVISORY', version: 1, reason: 'Butuh konteks status kontrak sebelum memberi saran pengingat.' },
];

function buildProposalList() {
  return PROPOSALS_FILLED_SPECS.map((spec, index) => {
    const n = index + 1;
    return {
      id: n === 1 ? PROPOSAL_ID : `b0b0b0b0-0000-4000-8000-${String(99 + n).padStart(12, '0')}`,
      type: spec.type,
      status: spec.status,
      version: spec.version,
      milestoneId: spec.milestoneId ?? null,
      invoiceId: spec.invoiceId ?? null,
      reason: spec.reason,
      facts: [],
      dueOn: spec.dueOn ?? null,
      dueOnSource: spec.dueOn ? 'AGREED' : null,
      dueOnEditable: false,
      recipientEmail: null,
      emailSubject: null,
      emailBody: null,
      canApprove: false,
      approvedById: null,
      approvedAt: null,
      createdAt: new Date(Date.UTC(2026, 11, 30 - (n - 1), 9, 42)).toISOString(),
    };
  });
}

function resetProposalsScenario() {
  proposalState = null;
  proposalsListState = { rows: scenario === 'proposals_empty' ? [] : buildProposalList() };
  return proposalsListState;
}

/* ---------- PG-WS-9 payments list ---------- */
const PAYMENT_INV_B = invoiceId(122);
const PAYMENT_INV_C = invoiceId(120);
const PAYMENT_INV_D = invoiceId(118);
const PAYMENT_INV_E = invoiceId(117);
const PAYMENT_INV_F = invoiceId(114);
let paymentsListState = null;

const PAYMENTS_FILLED_SPECS = [
  { source: 'MANUAL_TRANSFER', status: 'RECORDED', invoiceId: INVOICE_ID, amountIdr: '1800000', paidAt: '2026-12-31T03:05:00.000Z', recordedAt: '2026-12-31T03:06:00.000Z', bankReference: 'BANK-DEMO-01' },
  { source: 'XENDIT_TEST', status: 'DETECTED', invoiceId: INVOICE_ID, amountIdr: '1800000', paidAt: '2026-12-31T02:14:00.000Z' },
  { source: 'MANUAL_TRANSFER', status: 'RECORDED', invoiceId: PAYMENT_INV_B, amountIdr: '2400000', paidAt: '2026-12-30T06:20:00.000Z', recordedAt: '2026-12-30T06:25:00.000Z', bankReference: 'TRF-2026-12-30-0007' },
  { source: 'XENDIT_TEST', status: 'RECORDED', invoiceId: PAYMENT_INV_C, amountIdr: '950000', paidAt: '2026-12-29T08:10:00.000Z', recordedAt: '2026-12-29T08:15:00.000Z' },
  { source: 'XENDIT_TEST', status: 'DETECTED', invoiceId: INVOICE_ID, amountIdr: '450000', paidAt: '2026-12-29T04:40:00.000Z' },
  { source: 'MANUAL_TRANSFER', status: 'RECORDED', invoiceId: PAYMENT_INV_D, amountIdr: '1200000', paidAt: '2026-12-28T07:30:00.000Z', recordedAt: '2026-12-28T07:32:00.000Z' },
  { source: 'XENDIT_TEST', status: 'DETECTED', invoiceId: PAYMENT_INV_E, amountIdr: '600000', paidAt: '2026-12-27T03:10:00.000Z' },
  { source: 'MANUAL_TRANSFER', status: 'RECORDED', invoiceId: INVOICE_ID, amountIdr: '300000', paidAt: '2026-12-26T09:00:00.000Z', recordedAt: '2026-12-26T09:03:00.000Z', bankReference: 'BANK-DEMO-02' },
  { source: 'XENDIT_TEST', status: 'RECORDED', invoiceId: PAYMENT_INV_B, amountIdr: '750000', paidAt: '2026-12-25T05:20:00.000Z', recordedAt: '2026-12-25T05:22:00.000Z' },
  { source: 'MANUAL_TRANSFER', status: 'RECORDED', invoiceId: PAYMENT_INV_C, amountIdr: '5000000', paidAt: '2026-12-24T02:45:00.000Z', recordedAt: '2026-12-24T02:50:00.000Z', bankReference: 'TRF-2026-12-24-0011' },
  { source: 'XENDIT_TEST', status: 'DETECTED', invoiceId: PAYMENT_INV_D, amountIdr: '400000', paidAt: '2026-12-23T06:00:00.000Z' },
  { source: 'MANUAL_TRANSFER', status: 'RECORDED', invoiceId: PAYMENT_INV_E, amountIdr: '125000000', paidAt: '2026-12-22T08:05:00.000Z', recordedAt: '2026-12-22T08:08:00.000Z', bankReference: 'TRF-2026-12-22-0002' },
  { source: 'XENDIT_TEST', status: 'DETECTED', invoiceId: PAYMENT_INV_F, amountIdr: '850000', paidAt: '2026-12-21T04:15:00.000Z' },
  { source: 'MANUAL_TRANSFER', status: 'RECORDED', invoiceId: PAYMENT_INV_B, amountIdr: '2100000', paidAt: '2026-12-20T07:00:00.000Z', recordedAt: '2026-12-20T07:04:00.000Z', bankReference: 'BANK-DEMO-03' },
  { source: 'XENDIT_TEST', status: 'RECORDED', invoiceId: INVOICE_ID, amountIdr: '1800000', paidAt: '2026-12-19T03:30:00.000Z', recordedAt: '2026-12-19T03:35:00.000Z' },
  { source: 'MANUAL_TRANSFER', status: 'RECORDED', invoiceId: PAYMENT_INV_C, amountIdr: '900000', paidAt: '2026-12-18T09:10:00.000Z', recordedAt: '2026-12-18T09:11:00.000Z' },
  { source: 'XENDIT_TEST', status: 'DETECTED', invoiceId: PAYMENT_INV_F, amountIdr: '700000', paidAt: '2026-12-17T06:50:00.000Z' },
  { source: 'MANUAL_TRANSFER', status: 'RECORDED', invoiceId: PAYMENT_INV_D, amountIdr: '1600000', paidAt: '2026-12-16T02:25:00.000Z', recordedAt: '2026-12-16T02:30:00.000Z', bankReference: 'TRF-2026-12-16-0005' },
  { source: 'XENDIT_TEST', status: 'RECORDED', invoiceId: PAYMENT_INV_E, amountIdr: '1250000', paidAt: '2026-12-15T08:40:00.000Z', recordedAt: '2026-12-15T08:42:00.000Z' },
  { source: 'MANUAL_TRANSFER', status: 'RECORDED', invoiceId: PAYMENT_INV_F, amountIdr: '450000', paidAt: '2026-12-14T05:05:00.000Z', recordedAt: '2026-12-14T05:06:00.000Z', bankReference: 'BANK-DEMO-04' },
  { source: 'XENDIT_TEST', status: 'DETECTED', invoiceId: PAYMENT_INV_B, amountIdr: '550000', paidAt: '2026-12-13T03:55:00.000Z' },
  { source: 'MANUAL_TRANSFER', status: 'RECORDED', invoiceId: PAYMENT_INV_C, amountIdr: '1100000', paidAt: '2026-12-12T07:20:00.000Z', recordedAt: '2026-12-12T07:22:00.000Z', bankReference: 'TRF-2026-12-12-0009' },
  { source: 'MANUAL_TRANSFER', status: 'RECORDED', invoiceId: INVOICE_ID, amountIdr: '200000', paidAt: '2026-12-11T04:00:00.000Z', recordedAt: '2026-12-11T04:01:00.000Z' },
];

function buildPaymentList() {
  return PAYMENTS_FILLED_SPECS.map((spec, index) => ({
    id: `e0e0e0e0-0000-4000-8000-${String(101 + index).padStart(12, '0')}`,
    invoiceId: spec.invoiceId,
    source: spec.source,
    status: spec.status,
    amountIdr: spec.amountIdr,
    paidAt: spec.paidAt,
    recordedAt: spec.recordedAt ?? null,
    recordedById: spec.recordedAt ? 'user-001' : null,
    bankReference: spec.bankReference ?? null,
  }));
}

function resetPaymentsScenario() {
  paymentsListState = { rows: scenario === 'payments_empty' ? [] : buildPaymentList() };
  return paymentsListState;
}

/* ---------- PG-WS-10 audit list ---------- */
const AUDIT_OTHER_A = 'f0f0f0f0-0000-4000-8000-000000000301';
const AUDIT_OTHER_B = 'f0f0f0f0-0000-4000-8000-000000000302';
const AUDIT_OTHER_C = 'f0f0f0f0-0000-4000-8000-000000000303';
let auditListState = null;

const AUDIT_FILLED_SPECS = [
  { action: 'EMAIL_DISPATCHED', actorKind: 'SYSTEM', actorUserId: null, version: 2, outcome: 'EXECUTED', proposalId: PROPOSAL_ID, createdAt: '2026-12-31T03:30:00.000Z' },
  { action: 'PROPOSAL_APPROVED', actorKind: 'OWNER', actorUserId: 'user-001', version: 2, outcome: null, proposalId: PROPOSAL_ID, createdAt: '2026-12-31T03:20:00.000Z' },
  { action: 'PROPOSAL_REVISED', actorKind: 'OWNER', actorUserId: 'user-001', version: 2, outcome: null, proposalId: PROPOSAL_ID, createdAt: '2026-12-31T02:10:00.000Z' },
  { action: 'PAYMENT_PROMISE_RECORDED', actorKind: 'OWNER', actorUserId: 'user-001', version: null, outcome: null, proposalId: null, createdAt: '2026-12-30T08:15:00.000Z' },
  { action: 'EMAIL_DISPATCHED', actorKind: 'SYSTEM', actorUserId: null, version: 2, outcome: 'UNCONFIRMED', proposalId: AUDIT_OTHER_A, createdAt: '2026-12-30T06:40:00.000Z' },
  { action: 'PROPOSAL_CREATED', actorKind: 'AGENT', actorUserId: null, version: 1, outcome: null, proposalId: PROPOSAL_ID, createdAt: '2026-12-30T01:42:00.000Z' },
  { action: 'EMAIL_DISPATCHED', actorKind: 'SYSTEM', actorUserId: null, version: 1, outcome: 'FAILED', proposalId: AUDIT_OTHER_A, createdAt: '2026-12-29T09:05:00.000Z' },
  { action: 'PROPOSAL_SKIPPED', actorKind: 'OWNER', actorUserId: 'user-001', version: 1, outcome: null, proposalId: AUDIT_OTHER_B, createdAt: '2026-12-29T04:30:00.000Z' },
  { action: 'PROPOSAL_APPROVED', actorKind: 'OWNER', actorUserId: 'user-999', version: 1, outcome: null, proposalId: AUDIT_OTHER_B, createdAt: '2026-12-28T07:20:00.000Z' },
  { action: 'PROPOSAL_EXECUTED', actorKind: 'OWNER', actorUserId: 'user-001', version: 1, outcome: 'EXECUTED', proposalId: AUDIT_OTHER_B, createdAt: '2026-12-28T03:15:00.000Z' },
  { action: 'PROPOSAL_CANCELLED', actorKind: 'OWNER', actorUserId: 'user-001', version: 1, outcome: null, proposalId: AUDIT_OTHER_C, createdAt: '2026-12-27T08:50:00.000Z' },
  { action: 'PAYMENT_PROMISE_RECORDED', actorKind: 'OWNER', actorUserId: 'user-001', version: null, outcome: null, proposalId: null, createdAt: '2026-12-27T02:05:00.000Z' },
  { action: 'PROPOSAL_REVISED', actorKind: 'OWNER', actorUserId: 'user-001', version: 1, outcome: null, proposalId: PROPOSAL_ID, createdAt: '2026-12-26T06:35:00.000Z' },
  { action: 'PROPOSAL_CREATED', actorKind: 'AGENT', actorUserId: null, version: 1, outcome: null, proposalId: AUDIT_OTHER_A, createdAt: '2026-12-26T01:10:00.000Z' },
  { action: 'PROPOSAL_APPROVED', actorKind: 'OWNER', actorUserId: 'user-001', version: 1, outcome: null, proposalId: AUDIT_OTHER_B, createdAt: '2026-12-25T07:45:00.000Z' },
  { action: 'PROPOSAL_SKIPPED', actorKind: 'OWNER', actorUserId: 'user-001', version: 1, outcome: null, proposalId: AUDIT_OTHER_C, createdAt: '2026-12-25T02:30:00.000Z' },
  { action: 'PAYMENT_PROMISE_RECORDED', actorKind: 'OWNER', actorUserId: 'user-001', version: null, outcome: null, proposalId: null, createdAt: '2026-12-24T08:00:00.000Z' },
  { action: 'PAYMENT_PROMISE_RECORDED', actorKind: 'OWNER', actorUserId: 'user-001', version: null, outcome: null, proposalId: null, createdAt: '2026-12-24T03:25:00.000Z' },
  { action: 'EMAIL_DISPATCHED', actorKind: 'SYSTEM', actorUserId: null, version: 2, outcome: 'EXECUTED', proposalId: AUDIT_OTHER_A, createdAt: '2026-12-23T06:40:00.000Z' },
  { action: 'PROPOSAL_CANCELLED', actorKind: 'OWNER', actorUserId: 'user-001', version: 1, outcome: null, proposalId: AUDIT_OTHER_C, createdAt: '2026-12-23T01:55:00.000Z' },
  { action: 'PROPOSAL_CREATED', actorKind: 'AGENT', actorUserId: null, version: 1, outcome: null, proposalId: PROPOSAL_ID, createdAt: '2026-12-22T07:15:00.000Z' },
  { action: 'PROPOSAL_EXECUTED', actorKind: 'OWNER', actorUserId: 'user-001', version: 1, outcome: 'EXECUTED', proposalId: AUDIT_OTHER_B, createdAt: '2026-12-22T02:20:00.000Z' },
  { action: 'PROPOSAL_APPROVED', actorKind: 'OWNER', actorUserId: 'user-001', version: 1, outcome: null, proposalId: AUDIT_OTHER_C, createdAt: '2026-12-21T05:00:00.000Z' },
];

function buildAuditList() {
  return AUDIT_FILLED_SPECS.map((spec, index) => ({
    id: `a1a1a1a1-0000-4000-8000-${String(101 + index).padStart(12, '0')}`,
    proposalId: spec.proposalId,
    actorKind: spec.actorKind,
    actorUserId: spec.actorUserId,
    action: spec.action,
    version: spec.version,
    outcome: spec.outcome,
    createdAt: spec.createdAt,
  }));
}

function resetAuditScenario() {
  auditListState = { rows: scenario === 'audit_empty' ? [] : buildAuditList() };
  return auditListState;
}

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
    const scenarioChanged = typeof body.name === 'string';
    if (scenarioChanged) scenario = body.name;
    if (typeof body.delayMs === 'number') delayMs = body.delayMs;
    if (typeof body.readsDelayMs === 'number') readsDelayMs = body.readsDelayMs;
    if (typeof body.securityDelayMs === 'number') securityDelayMs = body.securityDelayMs;
    if (typeof body.agentDelayMs === 'number') agentDelayMs = body.agentDelayMs;
    if (typeof body.authDelayMs === 'number') authDelayMs = body.authDelayMs;
    if (typeof body.proposalDelayMs === 'number') proposalDelayMs = body.proposalDelayMs;
    if (typeof body.publicDelayMs === 'number') publicDelayMs = body.publicDelayMs;
    if (typeof body.publicQrTtlMs === 'number') publicQrTtlMs = body.publicQrTtlMs;
    if (typeof body.clientsDelayMs === 'number') clientsDelayMs = body.clientsDelayMs;
    if (typeof body.projectsDelayMs === 'number') projectsDelayMs = body.projectsDelayMs;
    if (typeof body.invoicesDelayMs === 'number') invoicesDelayMs = body.invoicesDelayMs;
    if (scenarioChanged && scenario.startsWith('invoice_')) resetInvoiceScenario();
    if (scenarioChanged && scenario.startsWith('proposal_')) resetProposalScenario();
    if (scenarioChanged && scenario.startsWith('proposals_')) resetProposalsScenario();
    if (scenarioChanged && scenario.startsWith('payments_')) resetPaymentsScenario();
    if (scenarioChanged && scenario.startsWith('audit_')) resetAuditScenario();
    if (scenarioChanged && scenario.startsWith('public_')) publicInvalidated = false;
    if (scenarioChanged && scenario.startsWith('clients_')) resetClientsScenario();
    if (scenarioChanged && scenario.startsWith('projects_')) resetProjectsScenario();
    if (scenarioChanged && scenario.startsWith('project_')) resetProjectDetailScenario();
    if (scenarioChanged && scenario.startsWith('invoices_')) resetInvoicesScenario();
    return send(200, { scenario, delayMs, readsDelayMs, securityDelayMs, agentDelayMs, authDelayMs, proposalDelayMs, publicDelayMs, clientsDelayMs, projectsDelayMs });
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
  if (req.method === 'POST' && p === '/api/auth/change-password') {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    if (securityDelayMs > 0 && scenario.startsWith('security_')) await sleep(securityDelayMs);
    let body = {};
    try { body = JSON.parse(raw); } catch { /* ignore malformed body */ }
    if (scenario === 'security_change_401') return send(401, failure(401, 'Unauthorized', 'Unauthorized'));
    if (scenario === 'security_change_403') return send(403, failure(403, 'Forbidden', 'Forbidden'));
    if (scenario === 'security_change_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    if (scenario === 'security_change_500') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    if (scenario === 'security_change_network') { req.socket.destroy(); return; }
    if (scenario === 'security_change_protocol') return send(200, envelope({ token: 'not-an-access-token' }));
    if (scenario === 'security_change_400_fields') return send(400, failure(400, ['currentPassword: must be shorter than or equal to 128 characters', 'newPassword: must be longer than or equal to 8 characters'], 'Bad Request'));
    if (scenario === 'security_change_400_generic') return send(400, failure(400, 'Invalid state', 'Bad Request'));
    if (body.currentPassword !== 'rahasia123') return send(400, failure(400, 'Incorrect current password', 'Bad Request'));
    if (typeof body.newPassword !== 'string' || body.newPassword.length < 8) {
      return send(400, failure(400, ['newPassword: must be longer than or equal to 8 characters'], 'Bad Request'));
    }
    return send(200, envelope({ accessToken: 'fixture-token-def' }));
  }
  if (req.method === 'POST' && p === '/api/auth/logout-all') {
    if (securityDelayMs > 0 && scenario.startsWith('security_')) await sleep(securityDelayMs);
    if (scenario === 'security_logout_all_401') return send(401, failure(401, 'Unauthorized', 'Unauthorized'));
    if (scenario === 'security_logout_all_403') return send(403, failure(403, 'Forbidden', 'Forbidden'));
    if (scenario === 'security_logout_all_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    if (scenario === 'security_logout_all_500') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    if (scenario === 'security_logout_all_network') { req.socket.destroy(); return; }
    if (scenario === 'security_logout_all_protocol') return send(200, envelope({ revoked: true }));
    return send(200, envelope(null));
  }
  if (req.method === 'GET' && p === '/api/auth/me') {
    if (securityDelayMs > 0 && scenario.startsWith('security_')) await sleep(securityDelayMs);
    if (scenario === 'security_read_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    if (scenario === 'security_read_network') { req.socket.destroy(); return; }
    if (scenario === 'security_read_401' || scenario === 'security_change_401' || scenario === 'security_logout_all_401') return send(401, failure(401, 'Unauthorized', 'Unauthorized'));
    if (scenario === 'clients_read_401' || scenario === 'project_read_401' || scenario === 'invoices_read_401' || scenario === 'proposals_read_401' || scenario === 'payments_read_401' || scenario === 'audit_read_401') return send(401, failure(401, 'Unauthorized', 'Unauthorized'));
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
    if (scenario.startsWith('proposals_')) {
      if (scenario === 'proposals_read_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
      if (scenario === 'proposals_read_network') { req.socket.destroy(); return; }
      if (scenario === 'proposals_read_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
      if (scenario === 'proposals_forbidden') return send(403, failure(403, 'Forbidden', 'Forbidden'));
      if (scenario === 'proposals_filter_400') return send(400, failure(400, ['status: status must be one of the allowed values'], 'Bad Request'));
      if (!proposalsListState) resetProposalsScenario();
      const pStatus = (url.searchParams.get('status') ?? '').trim();
      const pType = (url.searchParams.get('type') ?? '').trim();
      const pInvoice = (url.searchParams.get('invoiceId') ?? '').trim().toLowerCase();
      const pMilestone = (url.searchParams.get('milestoneId') ?? '').trim().toLowerCase();
      const pPage = Number(url.searchParams.get('page') ?? '1');
      const pLimit = Number(url.searchParams.get('limit') ?? '20');
      const rows = proposalsListState.rows.filter((item) =>
        (!pStatus || item.status === pStatus)
        && (!pType || item.type === pType)
        && (!pInvoice || (item.invoiceId ?? '').toLowerCase() === pInvoice)
        && (!pMilestone || (item.milestoneId ?? '').toLowerCase() === pMilestone),
      );
      return send(200, envelope(rows.slice((pPage - 1) * pLimit, pPage * pLimit), pageMeta(rows.length, pPage, pLimit)));
    }
    if (scenario === 'error_preview' || scenario === 'error_all') {
      return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    }
    const status = url.searchParams.get('status');
    const type = url.searchParams.get('type');
    const page = Number(url.searchParams.get('page') ?? '1');
    const limit = Number(url.searchParams.get('limit') ?? '20');
    const invoiceId = url.searchParams.get('invoiceId');
    if (invoiceId === INVOICE_ID) {
      if (scenario === 'invoice_settlement_error') {
        return send(500, failure(500, 'Internal error', 'Internal Server Error'));
      }
      const settlement = invoiceState?.settlementProposal
        ? [{
            id: '22222222-2222-4222-8222-222222222222',
            type: 'SETTLE_PAYMENT',
            status: 'PENDING',
            version: 1,
            milestoneId: null,
            invoiceId: INVOICE_ID,
            reason: 'Pembayaran QRIS uji coba terdeteksi untuk invoice ini.',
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
            createdAt: '2026-12-31T02:20:00.000Z',
          }]
        : [];
      const rows = settlement.filter((item) => (!status || item.status === status) && (!type || item.type === type));
      return send(200, envelope(rows, pageMeta(rows.length, page, limit)));
    }
    const rows = (scenario === 'empty' ? [] : proposals).filter((item) => !status || item.status === status);
    const total = rows.length;
    return send(200, envelope(rows.slice((page - 1) * limit, page * limit), pageMeta(total, page, limit)));
  }
  if (p === '/api/projects') {
    if (req.method === 'GET') {
      if (readsDelayMs > 0) await sleep(readsDelayMs);
      if (scenario === 'projects_read_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
      if (scenario === 'projects_read_network') { req.socket.destroy(); return; }
      if (scenario === 'projects_read_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
      if (scenario === 'projects_forbidden') return send(403, failure(403, 'Forbidden', 'Forbidden'));
      const clientId = (url.searchParams.get('clientId') ?? '').trim();
      const page = Number(url.searchParams.get('page') ?? '1');
      const limit = Number(url.searchParams.get('limit') ?? '20');
      const all = activeProjects();
      const rows = clientId ? all.filter((project) => project.clientId === clientId) : all;
      return send(200, envelope(rows.slice((page - 1) * limit, page * limit), pageMeta(rows.length, page, limit)));
    }
    return send(405, failure(405, 'Method not allowed', 'Method Not Allowed'));
  }
  const confirmProgressMatch = /^\/api\/milestones\/([^/]+)\/confirm-progress$/.exec(p);
  if (confirmProgressMatch && req.method === 'POST') {
    const mid = decodeURIComponent(confirmProgressMatch[1]);
    if (projectsDelayMs > 0) await sleep(projectsDelayMs);
    if (scenario === 'project_confirm_401') return send(401, failure(401, 'Unauthorized', 'Unauthorized'));
    if (scenario === 'project_confirm_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    if (scenario === 'project_confirm_500') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    if (scenario === 'project_confirm_network') { req.socket.destroy(); return; }
    if (scenario === 'project_confirm_400') return send(400, failure(400, 'Invalid state', 'Bad Request'));
    if (scenario === 'project_confirm_403') return send(403, failure(403, 'Forbidden', 'Forbidden'));
    if (scenario === 'project_confirm_404') return send(404, failure(404, 'Milestone not found', 'Not Found'));
    if (!projectDetailState) resetProjectDetailScenario();
    const milestone = projectDetailState.project.milestones.find((item) => item.id === mid);
    if (!milestone) return send(404, failure(404, 'Milestone not found', 'Not Found'));
    if (milestone.trigger !== 'PROGRESS') return send(400, failure(400, 'Invalid state', 'Bad Request'));
    if (!milestone.progressConfirmedAt) {
      milestone.progressConfirmedAt = new Date().toISOString();
      if (milestone.status === 'BLOCKED') milestone.status = 'READY';
    }
    return send(200, envelope(milestone));
  }
  const issueInvoiceMatch = /^\/api\/milestones\/([^/]+)\/issue-invoice$/.exec(p);
  if (issueInvoiceMatch && req.method === 'POST') {
    const mid = decodeURIComponent(issueInvoiceMatch[1]);
    let raw = '';
    for await (const chunk of req) raw += chunk;
    let body = {};
    try { body = raw ? JSON.parse(raw) : {}; } catch { return send(400, failure(400, 'Bad Request', 'Bad Request')); }
    if (projectsDelayMs > 0) await sleep(projectsDelayMs);
    if (scenario === 'project_issue_401') return send(401, failure(401, 'Unauthorized', 'Unauthorized'));
    if (scenario === 'project_issue_403') return send(403, failure(403, 'Forbidden', 'Forbidden'));
    if (scenario === 'project_issue_404') return send(404, failure(404, 'Milestone not found', 'Not Found'));
    if (scenario === 'project_issue_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    if (scenario === 'project_issue_500') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    if (scenario === 'project_issue_network') { req.socket.destroy(); return; }
    if (scenario === 'project_issue_notready') return send(400, failure(400, 'Invalid state', 'Bad Request'));
    if (scenario === 'project_issue_conflict') return send(400, failure(400, ['dueOn: dueOn must match the agreed due date'], 'Bad Request'));
    if (!projectDetailState) resetProjectDetailScenario();
    const milestone = projectDetailState.project.milestones.find((item) => item.id === mid);
    if (!milestone) return send(404, failure(404, 'Milestone not found', 'Not Found'));
    if (scenario === 'project_issue_409') {
      milestone.status = 'INVOICED';
      milestone.invoiceId = INVOICE_ID;
      return send(409, failure(409, 'Milestone already invoiced', 'Conflict'));
    }
    if (milestone.status === 'INVOICED') return send(409, failure(409, 'Milestone already invoiced', 'Conflict'));
    if (milestone.status !== 'READY') return send(400, failure(400, 'Invalid state', 'Bad Request'));
    const dueOn = typeof body.dueOn === 'string' ? body.dueOn.trim() : '';
    const isDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
      && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
      && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
    if (milestone.agreedDueOn) {
      if (dueOn && dueOn !== milestone.agreedDueOn) return send(400, failure(400, ['dueOn: dueOn must match the agreed due date'], 'Bad Request'));
    } else {
      if (!dueOn) return send(400, failure(400, ['dueOn: should not be empty'], 'Bad Request'));
      if (!isDate(dueOn)) return send(400, failure(400, ['dueOn: dueOn must be a valid date'], 'Bad Request'));
    }
    projectDetailState.seq += 1;
    const effectiveDueOn = milestone.agreedDueOn ?? dueOn;
    const invoiceId = `f00d0000-0000-4000-8000-${String(900 + projectDetailState.seq).padStart(12, '0')}`;
    const invoice = {
      id: invoiceId,
      reference: `INV-2027-${String(projectDetailState.seq).padStart(3, '0')}`,
      clientId: projectDetailState.project.clientId,
      milestoneId: milestone.id,
      amountIdr: milestone.amountIdr,
      dueOn: effectiveDueOn,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      shareUrl: SHARE_URL,
      reconciliation: null,
    };
    projectDetailState.issued[invoiceId] = invoice;
    milestone.status = 'INVOICED';
    milestone.invoiceId = invoiceId;
    return send(201, envelope(invoice, undefined, 201));
  }
  const projectDetailMatch = /^\/api\/projects\/([^/]+)$/.exec(p);
  if (projectDetailMatch && req.method === 'GET') {
    const id = decodeURIComponent(projectDetailMatch[1]);
    if (scenario.startsWith('project_')) {
      if (readsDelayMs > 0) await sleep(readsDelayMs);
      if (scenario === 'project_forbidden') return send(403, failure(403, 'Forbidden', 'Forbidden'));
      if (scenario === 'project_notfound') return send(404, failure(404, 'Project not found', 'Not Found'));
      if (scenario === 'project_read_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
      if (scenario === 'project_read_network') { req.socket.destroy(); return; }
      if (scenario === 'project_read_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
      if (scenario === 'project_read_401') return send(401, failure(401, 'Unauthorized', 'Unauthorized'));
      if (!projectDetailState) resetProjectDetailScenario();
      if (id === projectDetailState.project.id) return send(200, envelope(projectDetailState.project));
      return send(404, failure(404, 'Project not found', 'Not Found'));
    }
    if (scenario.startsWith('projects_')) {
      if (!projectState) resetProjectsScenario();
      const detail = projectState.details[id];
      if (detail) return send(200, envelope(detail));
    }
    return send(404, failure(404, 'Project not found', 'Not Found'));
  }
  const clientProjectsMatch = /^\/api\/clients\/([^/]+)\/projects$/.exec(p);
  if (clientProjectsMatch && req.method === 'POST') {
    const targetClientId = decodeURIComponent(clientProjectsMatch[1]);
    let raw = '';
    for await (const chunk of req) raw += chunk;
    let body = {};
    try { body = raw ? JSON.parse(raw) : {}; } catch { return send(400, failure(400, 'Bad Request', 'Bad Request')); }
    if (projectsDelayMs > 0) await sleep(projectsDelayMs);
    if (scenario === 'projects_create_401') return send(401, failure(401, 'Unauthorized', 'Unauthorized'));
    if (scenario === 'projects_create_403') return send(403, failure(403, 'Forbidden', 'Forbidden'));
    if (scenario === 'projects_create_404') return send(404, failure(404, 'Client not found', 'Not Found'));
    if (scenario === 'projects_create_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    if (scenario === 'projects_create_500') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    if (scenario === 'projects_create_network') { req.socket.destroy(); return; }
    if (!activeClients().some((client) => client.id === targetClientId)) {
      return send(404, failure(404, 'Client not found', 'Not Found'));
    }
    const title = typeof body.title === 'string' ? body.title : '';
    const items = Array.isArray(body.milestones) ? body.milestones : [];
    const isDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
      && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
      && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
    const errors = [];
    if (!title.trim()) errors.push('title: should not be empty');
    else if (title.length > 120) errors.push('title: must be shorter than or equal to 120 characters');
    if (items.length < 1) errors.push('milestones: must contain at least 1 elements');
    if (items.length > 50) errors.push('milestones: must contain no more than 50 elements');
    items.slice(0, 50).forEach((item, index) => {
      const label = typeof item?.label === 'string' ? item.label : '';
      if (!label.trim()) errors.push(`milestones.${index}.label: should not be empty`);
      else if (label.length > 120) errors.push(`milestones.${index}.label: must be shorter than or equal to 120 characters`);
      const amount = typeof item?.amountIdr === 'string' ? item.amountIdr : '';
      if (!/^[1-9]\d*$/.test(amount)) errors.push(`milestones.${index}.amountIdr: amountIdr must be a positive whole-rupiah digit string`);
      if (item?.trigger === 'DATE') {
        if (typeof item.readyOn !== 'string' || !item.readyOn) errors.push(`milestones.${index}.readyOn: should not be empty`);
        else if (!isDate(item.readyOn)) errors.push(`milestones.${index}.readyOn: readyOn must be a valid date`);
      } else if (item?.trigger === 'PROGRESS') {
        const condition = typeof item.progressCondition === 'string' ? item.progressCondition : '';
        if (!condition.trim()) errors.push(`milestones.${index}.progressCondition: should not be empty`);
        else if (condition.length > 500) errors.push(`milestones.${index}.progressCondition: must be shorter than or equal to 500 characters`);
      } else {
        errors.push(`milestones.${index}.trigger: trigger must be one of DATE or PROGRESS`);
      }
      if (item?.agreedDueOn !== undefined && item?.agreedDueOn !== null && item?.agreedDueOn !== '' && !isDate(item.agreedDueOn)) {
        errors.push(`milestones.${index}.agreedDueOn: agreedDueOn must be a valid date`);
      }
    });
    if (errors.length) return send(400, failure(400, errors, 'Bad Request'));
    if (scenario === 'projects_create_date_invalid') {
      return send(400, failure(400, [
        'milestones.0.readyOn: readyOn must be a valid date',
        'milestones.0.agreedDueOn: agreedDueOn must be a valid date',
      ], 'Bad Request'));
    }
    if (scenario.startsWith('projects_')) {
      if (!projectState) resetProjectsScenario();
    } else {
      projectState = { projects: [], details: {}, seq: 0 };
    }
    projectState.seq += 1;
    const id = projectId(900 + projectState.seq);
    const createdAt = new Date().toISOString();
    const milestones = items.map((item, index) => ({
      id: `ms-new-${projectState.seq}-${index + 1}`,
      label: item.label,
      amountIdr: item.amountIdr,
      trigger: item.trigger,
      readyOn: item.trigger === 'DATE' ? item.readyOn : null,
      progressCondition: item.trigger === 'PROGRESS' ? item.progressCondition : null,
      progressConfirmedAt: null,
      agreedDueOn: item.agreedDueOn ?? null,
      status: 'BLOCKED',
      invoiceId: null,
    }));
    const project = { id, clientId: targetClientId, title, createdAt, milestones };
    projectState.projects.unshift({ id, clientId: targetClientId, title, createdAt });
    projectState.details[id] = project;
    return send(201, envelope(project, undefined, 201));
  }
  if (p === '/api/clients') {
    if (req.method === 'GET') {
      if (readsDelayMs > 0) await sleep(readsDelayMs);
      if (scenario === 'clients_read_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
      if (scenario === 'clients_read_network') { req.socket.destroy(); return; }
      if (scenario === 'clients_read_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
      if (scenario === 'clients_forbidden') return send(403, failure(403, 'Forbidden', 'Forbidden'));
      if (scenario === 'clients_read_401') return send(401, failure(401, 'Unauthorized', 'Unauthorized'));
      if (scenario === 'projects_clients_error' || scenario === 'invoices_clients_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
      const page = Number(url.searchParams.get('page') ?? '1');
      const limit = Number(url.searchParams.get('limit') ?? '20');
      const term = (url.searchParams.get('search') ?? '').trim().toLowerCase();
      const all = activeClients();
      const rows = term
        ? all.filter((client) => client.displayName.toLowerCase().includes(term) || client.email.toLowerCase().includes(term))
        : all;
      return send(200, envelope(rows.slice((page - 1) * limit, page * limit), pageMeta(rows.length, page, limit)));
    }
    if (req.method === 'POST') {
      let raw = '';
      for await (const chunk of req) raw += chunk;
      let body = {};
      try { body = raw ? JSON.parse(raw) : {}; } catch { return send(400, failure(400, 'Bad Request', 'Bad Request')); }
      if (clientsDelayMs > 0) await sleep(clientsDelayMs);
      if (scenario === 'clients_create_401') return send(401, failure(401, 'Unauthorized', 'Unauthorized'));
      if (scenario === 'clients_create_403') return send(403, failure(403, 'Forbidden', 'Forbidden'));
      if (scenario === 'clients_create_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
      if (scenario === 'clients_create_500') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
      if (scenario === 'clients_create_network') { req.socket.destroy(); return; }
      const displayName = typeof body.displayName === 'string' ? body.displayName : '';
      const email = typeof body.email === 'string' ? body.email : '';
      const errors = [];
      if (!displayName.trim()) errors.push('displayName: should not be empty');
      else if (displayName.length > 120) errors.push('displayName: must be shorter than or equal to 120 characters');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('email: must be an email');
      else if (email.length > 254) errors.push('email: must be shorter than or equal to 254 characters');
      if (errors.length) return send(400, failure(400, errors, 'Bad Request'));
      clientsCreatedSeq += 1;
      const created = {
        id: `client-new-${clientsCreatedSeq}`,
        displayName,
        email: email.toLowerCase(),
        createdAt: new Date().toISOString(),
      };
      if (scenario.startsWith('clients_')) {
        if (!clientsState) resetClientsScenario();
        clientsState.unshift(created);
      } else {
        CLIENTS.unshift(created);
      }
      return send(201, envelope(created, undefined, 201));
    }
    return send(405, failure(405, 'Method not allowed', 'Method Not Allowed'));
  }
  if (req.method === 'GET' && p === '/api/payments') {
    if (readsDelayMs > 0) await sleep(readsDelayMs);
    if (scenario.startsWith('payments_')) {
      if (scenario === 'payments_read_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
      if (scenario === 'payments_read_network') { req.socket.destroy(); return; }
      if (scenario === 'payments_read_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
      if (scenario === 'payments_forbidden') return send(403, failure(403, 'Forbidden', 'Forbidden'));
      if (scenario === 'payments_filter_400') return send(400, failure(400, ['status: status must be one of the allowed values'], 'Bad Request'));
      if (!paymentsListState) resetPaymentsScenario();
      const pInvoice = (url.searchParams.get('invoiceId') ?? '').trim().toLowerCase();
      const pStatus = (url.searchParams.get('status') ?? '').trim();
      const pSource = (url.searchParams.get('source') ?? '').trim();
      const pPage = Number(url.searchParams.get('page') ?? '1');
      const pLimit = Number(url.searchParams.get('limit') ?? '20');
      const rows = paymentsListState.rows.filter((item) =>
        (!pInvoice || item.invoiceId.toLowerCase() === pInvoice)
        && (!pStatus || item.status === pStatus)
        && (!pSource || item.source === pSource),
      );
      return send(200, envelope(rows.slice((pPage - 1) * pLimit, pPage * pLimit), pageMeta(rows.length, pPage, pLimit)));
    }
    const invoiceId = url.searchParams.get('invoiceId');
    const page = Number(url.searchParams.get('page') ?? '1');
    const limit = Number(url.searchParams.get('limit') ?? '20');
    if (scenario === 'invoice_payments_error') {
      return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    }
    const rows = invoiceId === INVOICE_ID && invoiceState ? invoiceState.payments : [];
    const total = rows.length;
    return send(200, envelope(rows.slice((page - 1) * limit, page * limit), pageMeta(total, page, limit)));
  }
  if (p === '/api/invoices' && req.method === 'GET') {
    if (readsDelayMs > 0) await sleep(readsDelayMs);
    if (scenario === 'invoices_read_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    if (scenario === 'invoices_read_network') { req.socket.destroy(); return; }
    if (scenario === 'invoices_read_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    if (scenario === 'invoices_forbidden') return send(403, failure(403, 'Forbidden', 'Forbidden'));
    if (!invoicesState) resetInvoicesScenario();
    const clientId = (url.searchParams.get('clientId') ?? '').trim();
    const status = (url.searchParams.get('status') ?? '').trim();
    const dueFrom = (url.searchParams.get('dueFrom') ?? '').trim();
    const dueTo = (url.searchParams.get('dueTo') ?? '').trim();
    const page = Number(url.searchParams.get('page') ?? '1');
    const limit = Number(url.searchParams.get('limit') ?? '20');
    if (dueFrom && dueTo && dueFrom > dueTo) {
      return send(400, failure(400, ['dueTo: Rentang jatuh tempo tidak valid'], 'Bad Request'));
    }
    let rows = invoicesState.invoices;
    if (clientId) rows = rows.filter((item) => item.clientId === clientId);
    if (status) rows = rows.filter((item) => item.status === status);
    if (dueFrom) rows = rows.filter((item) => item.dueOn >= dueFrom);
    if (dueTo) rows = rows.filter((item) => item.dueOn <= dueTo);
    return send(200, envelope(rows.slice((page - 1) * limit, page * limit), pageMeta(rows.length, page, limit)));
  }
  if (p === '/api/invoices' && req.method === 'POST') {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    let body = {};
    try { body = raw ? JSON.parse(raw) : {}; } catch { return send(400, failure(400, 'Bad Request', 'Bad Request')); }
    if (invoicesDelayMs > 0) await sleep(invoicesDelayMs);
    if (scenario === 'invoices_create_401') return send(401, failure(401, 'Unauthorized', 'Unauthorized'));
    if (scenario === 'invoices_create_403') return send(403, failure(403, 'Forbidden', 'Forbidden'));
    if (scenario === 'invoices_create_404') return send(404, failure(404, 'Client not found', 'Not Found'));
    if (scenario === 'invoices_create_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    if (scenario === 'invoices_create_500') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    if (scenario === 'invoices_create_network') { req.socket.destroy(); return; }
    if (scenario === 'invoices_create_client_missing') {
      return send(400, failure(400, ['clientId: clientId must refer to an existing client'], 'Bad Request'));
    }
    if (!invoicesState) resetInvoicesScenario();
    const clientId = typeof body.clientId === 'string' ? body.clientId.trim() : '';
    const amountIdr = typeof body.amountIdr === 'string' ? body.amountIdr.trim() : '';
    const dueOn = typeof body.dueOn === 'string' ? body.dueOn.trim() : '';
    const errors = [];
    if (!clientId) errors.push('clientId: should not be empty');
    if (!/^[1-9]\d*$/.test(amountIdr)) errors.push('amountIdr: amountIdr must be a positive whole-rupiah digit string');
    if (!dueOn) errors.push('dueOn: should not be empty');
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(dueOn) || Number.isNaN(Date.parse(`${dueOn}T00:00:00Z`)) || new Date(`${dueOn}T00:00:00Z`).toISOString().slice(0, 10) !== dueOn) {
      errors.push('dueOn: dueOn must be a valid date');
    }
    if (errors.length) return send(400, failure(400, errors, 'Bad Request'));
    if (scenario === 'invoices_create_due_invalid') {
      return send(400, failure(400, ['dueOn: dueOn must be a valid date'], 'Bad Request'));
    }
    if (!activeClients().some((client) => client.id === clientId)) {
      return send(404, failure(404, 'Client not found', 'Not Found'));
    }
    invoicesState.seq += 1;
    const id = invoiceId(900 + invoicesState.seq);
    const invoice = {
      id,
      reference: `INV-2027-${100 + invoicesState.seq}`,
      clientId,
      milestoneId: null,
      amountIdr,
      dueOn,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      shareUrl: SHARE_URL,
      reconciliation: null,
    };
    invoicesState.invoices.unshift({ id, reference: invoice.reference, clientId, milestoneId: null, amountIdr, dueOn, status: 'OPEN', createdAt: invoice.createdAt });
    invoicesState.issued[id] = invoice;
    return send(201, envelope(invoice, undefined, 201));
  }
  const issuedInvoiceMatch = /^\/api\/invoices\/([^/]+)$/.exec(p);
  if (issuedInvoiceMatch && req.method === 'GET') {
    const invoiceKey = decodeURIComponent(issuedInvoiceMatch[1]);
    const issued = projectDetailState?.issued?.[invoiceKey] ?? invoicesState?.issued?.[invoiceKey];
    if (issued) return send(200, envelope(issued));
    const listed = invoicesState?.invoices?.find((item) => item.id === invoiceKey);
    if (listed) return send(200, envelope({ ...listed, shareUrl: SHARE_URL, reconciliation: null }));
  }
  if (req.method === 'GET' && p === `/api/invoices/${INVOICE_ID}`) {
    if (readsDelayMs > 0) await sleep(readsDelayMs);
    if (scenario === 'invoice_forbidden') return send(403, failure(403, 'Forbidden', 'Forbidden'));
    if (scenario === 'invoice_notfound') return send(404, failure(404, 'Invoice not found', 'Not Found'));
    if (scenario === 'invoice_read_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    if (!invoiceState) resetInvoiceScenario();
    return send(200, envelope(invoiceState.invoice));
  }
  if (req.method === 'POST' && p === `/api/invoices/${INVOICE_ID}/payment-promises`) {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    let body = {};
    try { body = JSON.parse(raw); } catch { /* ignore */ }
    if (scenario === 'invoice_promise_400') {
      return send(400, { statusCode: 400, message: ['note: must be shorter than or equal to 1000 characters'], data: null, error: 'Bad Request', timestamp: now() });
    }
    if (scenario === 'invoice_promise_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    if (scenario === 'invoice_promise_500') return send(500, failure(500, 'Internal error', 'Internal Error'));
    if (!body.promisedOn) {
      return send(400, { statusCode: 400, message: ['promisedOn: must be a valid ISO date string'], data: null, error: 'Bad Request', timestamp: now() });
    }
    return send(200, envelope({
      id: '88888888-8888-4888-8888-888888888888',
      invoiceId: INVOICE_ID,
      promisedOn: body.promisedOn,
      ...(body.note ? { note: body.note } : {}),
      createdAt: now(),
    }));
  }
  if (req.method === 'POST' && p === `/api/invoices/${INVOICE_ID}/record-transfer`) {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    let body = {};
    try { body = JSON.parse(raw); } catch { /* ignore */ }
    if (scenario === 'invoice_transfer_network') {
      req.socket.destroy();
      return;
    }
    if (scenario === 'invoice_transfer_500') return send(500, failure(500, 'Internal error', 'Internal Error'));
    if (scenario === 'invoice_transfer_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    if (scenario === 'invoice_transfer_conflict') return send(400, failure(400, 'Invalid state', 'Bad Request'));
    if (!invoiceState) resetInvoiceScenario();
    if (invoiceState.invoice.status !== 'OPEN') return send(400, failure(400, 'Invalid state', 'Bad Request'));
    if (body.amountIdr !== invoiceState.invoice.amountIdr) {
      return send(400, { statusCode: 400, message: ['amountIdr: must be equal to the invoice amount'], data: null, error: 'Bad Request', timestamp: now() });
    }
    const payment = {
      id: '99999999-9999-4999-8999-999999999999',
      invoiceId: INVOICE_ID,
      source: 'MANUAL_TRANSFER',
      status: 'RECORDED',
      amountIdr: body.amountIdr,
      paidAt: body.paidAt,
      recordedAt: now(),
      recordedById: 'user-001',
      bankReference: body.bankReference ?? null,
    };
    invoiceState.payments = [payment];
    invoiceState.invoice.status = 'PAID';
    invoiceState.invoice.reconciliation = null;
    invoiceState.settlementProposal = false;
    return send(200, envelope(payment));
  }
  if (req.method === 'GET' && p === `/api/proposals/${PROPOSAL_ID}`) {
    if (readsDelayMs > 0) await sleep(readsDelayMs);
    if (scenario === 'proposal_notfound') return send(404, failure(404, 'Proposal not found', 'Not Found'));
    if (scenario === 'proposal_forbidden') return send(403, failure(403, 'Forbidden', 'Forbidden'));
    if (scenario === 'proposal_read_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    if (!proposalState) resetProposalScenario();
    return send(200, envelope(proposalState.proposal));
  }
  if (req.method === 'GET' && p === '/api/audit-events') {
    if (readsDelayMs > 0) await sleep(readsDelayMs);
    if (scenario.startsWith('audit_')) {
      if (scenario === 'audit_read_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
      if (scenario === 'audit_read_network') { req.socket.destroy(); return; }
      if (scenario === 'audit_read_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
      if (scenario === 'audit_forbidden') return send(403, failure(403, 'Forbidden', 'Forbidden'));
      if (scenario === 'audit_filter_400') return send(400, failure(400, ['proposalId: proposalId must be a UUID'], 'Bad Request'));
      if (!auditListState) resetAuditScenario();
      const aProposal = (url.searchParams.get('proposalId') ?? '').trim().toLowerCase();
      const aPage = Number(url.searchParams.get('page') ?? '1');
      const aLimit = Number(url.searchParams.get('limit') ?? '20');
      const aRows = auditListState.rows.filter((item) => !aProposal || (item.proposalId ?? '').toLowerCase() === aProposal);
      return send(200, envelope(aRows.slice((aPage - 1) * aLimit, aPage * aLimit), pageMeta(aRows.length, aPage, aLimit)));
    }
    const proposalId = url.searchParams.get('proposalId');
    const page = Number(url.searchParams.get('page') ?? '1');
    const limit = Number(url.searchParams.get('limit') ?? '20');
    if (proposalId === PROPOSAL_ID) {
      if (scenario === 'proposal_history_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
      if (!proposalState) resetProposalScenario();
      const rows = proposalState.audit;
      return send(200, envelope(rows.slice((page - 1) * limit, page * limit), pageMeta(rows.length, page, limit)));
    }
    return send(200, envelope([], pageMeta(0, page, limit)));
  }
  if (req.method === 'POST' && p === `/api/proposals/${PROPOSAL_ID}/revise`) {
    if (proposalDelayMs > 0) await sleep(proposalDelayMs);
    let raw = '';
    for await (const chunk of req) raw += chunk;
    let body = {};
    try { body = JSON.parse(raw); } catch { /* ignore */ }
    if (!proposalState) resetProposalScenario();
    if (scenario === 'proposal_stale_revise' || scenario === 'proposal_stale_approve') {
      if (proposalState.staleSwap) proposalState.proposal = proposalState.staleSwap;
      proposalState.audit = filledProposalAudit();
      return send(400, failure(400, 'Proposal is no longer current', 'Bad Request'));
    }
    const current = proposalState.proposal;
    if (body.version !== current.version) return send(400, failure(400, 'Proposal is no longer current', 'Bad Request'));
    const next = {
      ...current,
      version: current.version + 1,
      dueOn: body.dueOn !== undefined ? body.dueOn : current.dueOn,
      dueOnSource: body.dueOn !== undefined ? 'OWNER' : current.dueOnSource,
      emailSubject: body.emailSubject !== undefined ? body.emailSubject : current.emailSubject,
      emailBody: body.emailBody !== undefined ? body.emailBody : current.emailBody,
    };
    next.canApprove = Boolean(next.dueOn) && next.type !== 'SETTLE_PAYMENT' ? true : next.canApprove;
    proposalState.proposal = next;
    proposalState.audit.unshift(
      makeProposalEvent(`evt-p-r-${next.version}`, 'PROPOSAL_REVISED', 'OWNER', 'user-001', next.version, now(), {
        revision: {
          version: next.version,
          reason: body.dueOn ? `Jatuh tempo invoice diisi ${body.dueOn}.` : 'Isi email diperbarui.',
          facts: next.facts,
          dueOn: next.dueOn,
          recipientEmail: next.recipientEmail,
          emailSubject: next.emailSubject,
          emailBody: next.emailBody,
        },
      }),
    );
    return send(200, envelope(next));
  }
  if (req.method === 'POST' && (p === `/api/proposals/${PROPOSAL_ID}/approve` || p === `/api/proposals/${PROPOSAL_ID}/skip`)) {
    if (proposalDelayMs > 0) await sleep(proposalDelayMs);
    let raw = '';
    for await (const chunk of req) raw += chunk;
    let body = {};
    try { body = JSON.parse(raw); } catch { /* ignore */ }
    if (!proposalState) resetProposalScenario();
    if (scenario === 'proposal_stale_approve' || scenario === 'proposal_stale_revise') {
      proposalState.proposal = filledProposal();
      proposalState.audit = filledProposalAudit();
      return send(400, failure(400, 'Proposal is no longer current', 'Bad Request'));
    }
    const current = proposalState.proposal;
    if (body.version !== current.version) return send(400, failure(400, 'Proposal is no longer current', 'Bad Request'));
    if (p.endsWith('/skip')) {
      const skipped = { ...current, status: 'SKIPPED' };
      proposalState.proposal = skipped;
      proposalState.audit.unshift(
        makeProposalEvent(`evt-p-skip-${now()}`, 'PROPOSAL_SKIPPED', 'OWNER', 'user-001', current.version, now()),
      );
      return send(200, envelope(skipped));
    }
    if (!current.canApprove || (current.type !== 'SETTLE_PAYMENT' && !current.dueOn)) {
      return send(400, failure(400, 'Invalid state', 'Bad Request'));
    }
    const approved = {
      ...current,
      status: 'EXECUTED',
      invoiceId: INVOICE_ID,
      approvedById: 'user-001',
      approvedAt: now(),
    };
    proposalState.proposal = approved;
    proposalState.audit.unshift(
      makeProposalEvent(`evt-p-exec-${now()}`, 'EMAIL_DISPATCHED', 'SYSTEM', null, current.version, now(), { outcome: 'EXECUTED' }),
      makeProposalEvent(`evt-p-ok-${now()}`, 'PROPOSAL_APPROVED', 'OWNER', 'user-001', current.version, now()),
    );
    if (current.type === 'SETTLE_PAYMENT') {
      invoiceState = settlementInvoiceState();
      return send(200, envelope({ proposal: approved, invoiceId: INVOICE_ID, outcome: 'EXECUTED' }));
    }
    invoiceState = {
      invoice: {
        id: INVOICE_ID,
        reference: 'INV-2026-018',
        clientId: 'client-1',
        milestoneId: 'ms-2',
        amountIdr: '1800000',
        dueOn: '2027-01-05',
        status: 'OPEN',
        createdAt: '2026-12-28T03:00:00.000Z',
        shareUrl: SHARE_URL,
        reconciliation: null,
      },
      payments: [],
      settlementProposal: false,
    };
    return send(200, envelope({ proposal: approved, invoiceId: INVOICE_ID, outcome: 'EXECUTED' }));
  }
  if (p.startsWith('/api/public-invoices/')) {
    if (publicDelayMs > 0) await sleep(publicDelayMs);
    const rest = p.slice('/api/public-invoices/'.length);
    const isPrepare = rest.endsWith('/prepare-qr');
    const token = isPrepare ? rest.slice(0, -'/prepare-qr'.length) : rest;
    const isGet = req.method === 'GET' && !isPrepare;
    const isPost = req.method === 'POST' && isPrepare;
    if (isGet) {
      if (scenario === 'public_read_error') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
      if (scenario === 'public_read_network') { req.socket.destroy(); return; }
      if (scenario === 'public_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
      if (scenario === 'public_notfound' || token !== PUBLIC_TOKEN) return send(404, failure(404, 'Link not found', 'Not Found'));
      let status = 'OPEN';
      let paymentOptions = [{ channel: 'QRIS', testMode: true, available: true }];
      if (scenario === 'public_review' || publicInvalidated) {
        status = 'PAYMENT_REVIEW';
        paymentOptions = [];
      } else if (scenario === 'public_paid') {
        status = 'PAID';
        paymentOptions = [];
      } else if (scenario === 'public_unavailable') {
        paymentOptions = [{ channel: 'QRIS', testMode: true, available: false }];
      } else if (scenario === 'public_no_options') {
        paymentOptions = [];
      }
      return send(200, envelope({
        reference: 'INV-2026-018',
        issuerName: 'Studio Averil',
        clientName: 'Nadya Studio',
        amountIdr: '1800000',
        currency: 'IDR',
        dueOn: '2027-01-05',
        status,
        statusLabel: null,
        paymentOptions,
      }));
    }
    if (isPost) {
      if (token !== PUBLIC_TOKEN) return send(404, failure(404, 'Link not found', 'Not Found'));
      if (scenario === 'public_prepare_503') return send(503, failure(503, 'Payment instructions unavailable', 'Service Unavailable'));
      if (scenario === 'public_prepare_500') return send(500, failure(500, 'Internal error', 'Internal Error'));
      if (scenario === 'public_prepare_network') { req.socket.destroy(); return; }
      if (scenario === 'public_prepare_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
      if (scenario === 'public_prepare_400' || publicInvalidated) {
        publicInvalidated = true;
        return send(400, failure(400, 'Invalid state', 'Bad Request'));
      }
      const expiresAt = scenario === 'public_qr_expired'
        ? new Date(Date.now() - 60_000).toISOString()
        : new Date(Date.now() + (publicQrTtlMs > 0 ? publicQrTtlMs : 900_000)).toISOString();
      return send(200, envelope({
        channel: 'QRIS',
        testMode: true,
        qrString: '00020101021226670014ID.CO.QRIS.WWW0215ID10200203030303UMI51440014ID.CO.QRIS.WWW0215ID1020020303030305204899360000000000000005802ID5911STUDIO AVE6007JAKARTA61051034062070703A0163041A2B',
        expiresAt,
      }));
    }
    return send(405, failure(405, 'Method not allowed', 'Method Not Allowed'));
  }
  if (req.method === 'POST' && p === '/api/agent-checks') {
    if (agentDelayMs > 0) await sleep(agentDelayMs);
    if (scenario === 'invoice_agent_503') return send(503, failure(503, 'Agent check unavailable', 'Service Unavailable'));
    if (scenario === 'invoice_agent_uncertain') return send(500, failure(500, 'Internal error', 'Internal Server Error'));
    if (scenario === 'invoice_agent_429') return send(429, failure(429, 'ThrottlerException: Too Many Requests', 'Too Many Requests'));
    if (scenario === 'invoice_agent_success' || scenario === 'invoice_review_none') {
      if (invoiceState) invoiceState.settlementProposal = true;
      return send(200, envelope({
        proposalCount: 1,
        discardedStaleCount: 0,
        trace: [{ tool: 'read_invoice_context', durationMs: 312, outcome: 'OK', recordCount: 4 }],
      }));
    }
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
