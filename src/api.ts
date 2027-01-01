const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api'
const TOKEN_KEY = 'tagihin_token'

export interface Profile {
  id: string
  email: string
  role: string
  emailVerifiedAt?: string | null
  createdAt: string
}

export interface Workspace {
  id: string
  displayName: string
}

export interface IncomeSummary {
  currency: 'IDR'
  recordedIdr: string
  detectedIdr: string
  outstandingIdr: string
  readyUnbilledIdr: string
  notReadyIdr: string
}

export interface Client {
  id: string
  displayName: string
  email: string
  createdAt: string
}

export type InvoiceStatus = 'OPEN' | 'PAYMENT_REVIEW' | 'PAID'

export interface Invoice {
  id: string
  reference: string
  clientId: string
  milestoneId?: string | null
  amountIdr: string
  dueOn: string
  status: InvoiceStatus
  createdAt: string
  shareUrl?: string
}

export type MilestoneTrigger = 'DATE' | 'PROGRESS'
export type MilestoneStatus = 'BLOCKED' | 'READY' | 'INVOICED'

export interface Milestone {
  id: string
  label: string
  amountIdr: string
  trigger: MilestoneTrigger
  readyOn: string | null
  progressCondition: string | null
  progressConfirmedAt: string | null
  agreedDueOn: string | null
  status: MilestoneStatus
  invoiceId: string | null
}

export interface Project {
  id: string
  clientId: string
  title: string
  createdAt: string
}

export interface ProjectDetail extends Project {
  milestones: Milestone[]
}

export interface MilestoneInput {
  label: string
  amountIdr: string
  trigger: MilestoneTrigger
  readyOn?: string
  progressCondition?: string
  agreedDueOn?: string
}

export interface Payment {
  id: string
  invoiceId: string
  source: 'MANUAL_TRANSFER' | 'XENDIT_TEST'
  status: 'RECORDED' | 'DETECTED'
  amountIdr: string
  paidAt: string
  recordedAt?: string | null
  recordedById?: string | null
  bankReference?: string | null
}

export interface PublicInvoicePaymentOption {
  channel: 'QRIS'
  testMode: true
  available: boolean
}

export interface PublicInvoice {
  reference: string
  issuerName: string
  clientName: string
  amountIdr: string
  currency: 'IDR'
  dueOn: string
  status: InvoiceStatus
  statusLabel: string | null
  paymentOptions: PublicInvoicePaymentOption[]
}

export interface QrInstructions {
  channel: 'QRIS'
  testMode: true
  qrString: string
  expiresAt: string
}

export interface AuditEvent {
  id: string
  proposalId: string | null
  actorKind: 'AGENT' | 'OWNER' | 'SYSTEM'
  actorUserId: string | null
  action: string
  version: number | null
  outcome: string | null
  createdAt: string
}

export type ActionQueueKind =
  | 'REVIEW_PROPOSAL'
  | 'REVIEW_PAYMENT'
  | 'RECONCILE_PAYMENT'
  | 'BILL_MILESTONE'

export interface ActionQueueItem {
  kind: ActionQueueKind
  proposalId: string | null
  invoiceId: string | null
  eventId: string | null
  reconciliationStatus: 'NEEDS_REVIEW' | null
  projectId: string | null
  milestoneId: string | null
  title: string
  amountIdr: string | null
  dueOn: string | null
}

export interface PaymentPromise {
  id: string
  invoiceId: string
  promisedOn: string
  note?: string | null
  createdAt: string
}

export type ProposalType =
  | 'ISSUE_INVOICE'
  | 'SEND_REMINDER'
  | 'SETTLE_PAYMENT'
  | 'WAIT'
  | 'NEEDS_CONTEXT'

export type ProposalStatus =
  | 'ADVISORY'
  | 'PENDING'
  | 'APPROVED'
  | 'SKIPPED'
  | 'CANCELLED'
  | 'EXECUTED'
  | 'FAILED'
  | 'UNCONFIRMED'

export type ProposalFactKind =
  | 'MILESTONE'
  | 'INVOICE'
  | 'PAYMENT'
  | 'PAYMENT_PROMISE'
  | 'PROJECT_COST'

export interface ProposalFact {
  kind: ProposalFactKind
  recordId: string
  summary: string
}

export interface Proposal {
  id: string
  type: ProposalType
  status: ProposalStatus
  version: number
  milestoneId?: string | null
  invoiceId?: string | null
  reason: string
  facts: ProposalFact[]
  dueOn?: string | null
  dueOnSource?: 'AGREED' | 'OWNER' | 'MISSING' | null
  dueOnEditable: boolean
  recipientEmail?: string | null
  emailSubject?: string | null
  emailBody?: string | null
  canApprove: boolean
  approvedById?: string | null
  approvedAt?: string | null
  createdAt: string
}

export interface AgentTraceEntry {
  tool: string
  durationMs: number
  outcome: 'OK' | 'ERROR'
  recordCount: number
}

export interface AgentCheckResult {
  proposalCount: number
  discardedStaleCount: number
  advisoryCount: number
  trace: AgentTraceEntry[]
}

export interface AgentChatHistoryItem {
  role: 'user' | 'assistant'
  content: string
}

export interface AgentChatResult {
  reply: string
  trace: AgentTraceEntry[]
}

export type ProposalOutcome = 'APPROVED' | 'EXECUTED' | 'FAILED' | 'UNCONFIRMED' | 'CANCELLED'

export interface ApproveProposalResult {
  proposal: Proposal
  invoiceId?: string
  outcome: ProposalOutcome
}

export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const errorTranslations: Record<string, string> = {
  'Invalid credentials': 'Email atau kata sandi salah.',
  'Incorrect current password': 'Kata sandi saat ini salah.',
  'Password changed': 'Kata sandi berhasil diubah.',
  'Account is disabled': 'Akun dinonaktifkan.',
  'Validation failed': 'Data tidak valid. Periksa kembali isian Anda.',
  'Invalid state': 'Aksi tidak dapat dilakukan untuk status data saat ini.',
  'Record already exists': 'Data sudah ada.',
  'Record not found': 'Data tidak ditemukan.',
  'Access denied': 'Anda tidak memiliki akses ke data ini.',
  Unauthorized: 'Sesi tidak valid. Silakan masuk kembali.',
  'Too many requests': 'Terlalu banyak percobaan. Coba lagi sebentar lagi.',
  'Client not found': 'Klien tidak ditemukan.',
  'Invoice not found': 'Invoice tidak ditemukan.',
  'Link not found': 'Link invoice tidak ditemukan atau sudah tidak berlaku.',
  'Payment instructions unavailable':
    'Pembayaran QRIS sedang tidak tersedia. Coba lagi beberapa saat lagi.',
  'Project not found': 'Proyek tidak ditemukan.',
  'Milestone not found': 'Milestone tidak ditemukan.',
  'Milestone already billed': 'Milestone ini sudah ditagihkan.',
  'Invalid due date range': 'Rentang tanggal jatuh tempo tidak valid.',
  'Agent check unavailable':
    'Layanan AI sedang tidak tersedia atau sibuk (misalnya terkena rate limit provider). Tunggu beberapa saat lalu coba lagi. Pastikan juga LLM_API_KEY dan LLM_MODEL di backend valid.',
  'Agent chat unavailable':
    'Asisten AI sedang tidak tersedia atau sibuk (misalnya terkena rate limit provider). Tunggu beberapa saat lalu coba lagi.',
  'Proposal not found': 'Usulan AI tidak ditemukan.',
  'Proposal is no longer current':
    'Usulan AI sudah berubah atau tidak berlaku lagi. Muat ulang daftar usulan.',
  'Internal server error': 'Terjadi kesalahan pada server.',
}

function translate(message: string): string {
  return errorTranslations[message] ?? message
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return translate(error.message)
  return 'Terjadi kesalahan yang tidak diketahui.'
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, headers })
  } catch {
    throw new ApiError(
      0,
      'Tidak dapat terhubung ke backend. Pastikan server backend berjalan di http://localhost:3000.',
    )
  }

  const text = await response.text()
  let body: unknown = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = null
    }
  }

  if (!response.ok) {
    let message = `Permintaan gagal (HTTP ${response.status}).`
    if (isObject(body)) {
      const rawMessage = body.message
      if (Array.isArray(rawMessage)) {
        message = rawMessage.map(String).join('; ')
      } else if (typeof rawMessage === 'string' && rawMessage) {
        message = rawMessage
      } else if (typeof body.error === 'string' && body.error) {
        message = body.error
      }
    }
    if (response.status === 401 && token) {
      clearToken()
      window.dispatchEvent(new Event('tagihin:unauthorized'))
    }
    throw new ApiError(response.status, message)
  }

  if (isObject(body) && 'data' in body) return body.data as T
  return body as T
}

function post<T>(path: string, payload?: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    body: payload === undefined ? undefined : JSON.stringify(payload),
  })
}

export async function login(email: string, password: string): Promise<void> {
  const result = await post<{ accessToken: string }>('/auth/login', { email, password })
  localStorage.setItem(TOKEN_KEY, result.accessToken)
}

export function getMe(): Promise<Profile> {
  return request<Profile>('/auth/me')
}

export function logoutAll(): Promise<null> {
  return post<null>('/auth/logout-all')
}

/**
 * Mengubah kata sandi pengguna yang sedang masuk. Backend mengeluarkan sesi di
 * perangkat lain dan mengembalikan token baru untuk sesi ini.
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<string> {
  const result = await post<{ accessToken: string }>('/auth/change-password', {
    currentPassword,
    newPassword,
  })
  localStorage.setItem(TOKEN_KEY, result.accessToken)
  return result.accessToken
}

export function getCurrentWorkspace(): Promise<Workspace> {
  return request<Workspace>('/workspaces/current')
}

export function getIncomeSummary(): Promise<IncomeSummary> {
  return request<IncomeSummary>('/income-summaries/current')
}

export function listActionQueueItems(limit = 20): Promise<ActionQueueItem[]> {
  return request<ActionQueueItem[]>(`/action-queues/current/items?limit=${limit}`)
}

export function listProposalAuditEvents(proposalId: string, limit = 20): Promise<AuditEvent[]> {
  return request<AuditEvent[]>(
    `/audit-events?proposalId=${encodeURIComponent(proposalId)}&limit=${limit}`,
  )
}

export function listClients(): Promise<Client[]> {
  return request<Client[]>('/clients?limit=100')
}

export function createClient(payload: { displayName: string; email: string }): Promise<Client> {
  return post<Client>('/clients', payload)
}

export function listInvoices(): Promise<Invoice[]> {
  return request<Invoice[]>('/invoices?limit=100')
}

export function createInvoice(payload: {
  clientId: string
  amountIdr: string
  dueOn: string
}): Promise<Invoice> {
  return post<Invoice>('/invoices', payload)
}

export function listProjects(): Promise<Project[]> {
  return request<Project[]>('/projects?limit=100')
}

export function getProject(projectId: string): Promise<ProjectDetail> {
  return request<ProjectDetail>(`/projects/${projectId}`)
}

export function createProject(
  clientId: string,
  payload: { title: string; milestones: MilestoneInput[] },
): Promise<ProjectDetail> {
  return post<ProjectDetail>(`/clients/${clientId}/projects`, payload)
}

export function confirmMilestoneProgress(milestoneId: string): Promise<Milestone> {
  return post<Milestone>(`/milestones/${milestoneId}/confirm-progress`)
}

export function issueMilestoneInvoice(milestoneId: string, dueOn?: string): Promise<Invoice> {
  return post<Invoice>(
    `/milestones/${milestoneId}/issue-invoice`,
    dueOn ? { dueOn } : {},
  )
}

export function getInvoice(invoiceId: string): Promise<Invoice> {
  return request<Invoice>(`/invoices/${invoiceId}`)
}

export function getPublicInvoice(token: string): Promise<PublicInvoice> {
  return request<PublicInvoice>(`/public-invoices/${token}`)
}

export function prepareInvoiceQr(token: string): Promise<QrInstructions> {
  return post<QrInstructions>(`/public-invoices/${token}/prepare-qr`)
}

export function listPayments(): Promise<Payment[]> {
  return request<Payment[]>('/payments?limit=100')
}

export function recordTransfer(
  invoiceId: string,
  payload: { amountIdr: string; paidAt: string; bankReference?: string },
): Promise<Payment> {
  return post<Payment>(`/invoices/${invoiceId}/record-transfer`, payload)
}

export function createPaymentPromise(
  invoiceId: string,
  payload: { promisedOn: string; note?: string },
): Promise<PaymentPromise> {
  return post<PaymentPromise>(`/invoices/${invoiceId}/payment-promises`, payload)
}

export function runAgentCheck(projectIds?: string[]): Promise<AgentCheckResult> {
  return post<AgentCheckResult>(
    '/agent-checks',
    projectIds && projectIds.length > 0 ? { projectIds } : {},
  )
}

export function chatWithAgent(payload: {
  message: string
  history?: AgentChatHistoryItem[]
}): Promise<AgentChatResult> {
  return post<AgentChatResult>('/agent-checks/chat', payload)
}

/** Daftar usulan yang bisa ditindaklanjuti (catatan informasi AI tidak ikut ditampilkan). */
export function listProposals(limit = 50): Promise<Proposal[]> {
  return request<Proposal[]>(`/proposals?limit=${limit}&actionable=true`)
}

export function approveProposal(proposalId: string, version: number): Promise<ApproveProposalResult> {
  return post<ApproveProposalResult>(`/proposals/${proposalId}/approve`, { version })
}

export function skipProposal(proposalId: string, version: number): Promise<Proposal> {
  return post<Proposal>(`/proposals/${proposalId}/skip`, { version })
}

export function reviseProposal(
  proposalId: string,
  payload: { version: number; dueOn?: string; emailSubject?: string; emailBody?: string },
): Promise<Proposal> {
  return post<Proposal>(`/proposals/${proposalId}/revise`, payload)
}
