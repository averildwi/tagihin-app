import type {
  InvoiceStatus,
  MilestoneStatus,
  MilestoneTrigger,
  Payment,
  ProposalFact,
  ProposalFactKind,
  ProposalOutcome,
  ProposalStatus,
  ProposalType,
} from './api'

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000

export function formatIdr(value?: string | null): string {
  if (!value) return '-'
  try {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(BigInt(value))
  } catch {
    return `Rp ${value}`
  }
}

export function formatDateOnly(value?: string | null): string {
  if (!value) return '-'
  const date = new Date(`${value}T00:00:00+07:00`)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(date)
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const text = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(date)
  return `${text} WIB`
}

/** Tanggal hari ini (WIB) ditambah sejumlah hari, format YYYY-MM-DD. */
export function wibDatePlusDays(days: number): string {
  return new Date(Date.now() + WIB_OFFSET_MS + days * 86_400_000).toISOString().slice(0, 10)
}

/** Waktu sekarang (WIB) untuk input datetime-local, format YYYY-MM-DDTHH:mm. */
export function nowWibInputValue(): string {
  return new Date(Date.now() + WIB_OFFSET_MS).toISOString().slice(0, 16)
}

/** Ubah nilai datetime-local yang dianggap waktu WIB menjadi ISO 8601 dengan offset. */
export function wibLocalInputToIso(value: string): string {
  return new Date(`${value}:00+07:00`).toISOString()
}

/** Ambil hanya digit dari input rupiah; hasilnya string digit tanpa nol di depan. */
export function parseRupiahInput(value: string): string {
  return value.replace(/\D/g, '').replace(/^0+/, '')
}

export const invoiceStatusLabel: Record<InvoiceStatus, string> = {
  OPEN: 'Belum dibayar',
  PAYMENT_REVIEW: 'Menunggu tinjauan',
  PAID: 'Lunas',
}

export const milestoneStatusLabel: Record<MilestoneStatus, string> = {
  BLOCKED: 'Tertunda',
  READY: 'Siap ditagih',
  INVOICED: 'Sudah ditagih',
}

export const milestoneTriggerLabel: Record<MilestoneTrigger, string> = {
  DATE: 'Tanggal tetap',
  PROGRESS: 'Konfirmasi progres',
}

export const paymentSourceLabel: Record<Payment['source'], string> = {
  MANUAL_TRANSFER: 'Transfer manual',
  XENDIT_TEST: 'Xendit (tes)',
}

export const paymentStatusLabel: Record<Payment['status'], string> = {
  RECORDED: 'Tercatat',
  DETECTED: 'Terdeteksi',
}

export const proposalTypeLabel: Record<ProposalType, string> = {
  ISSUE_INVOICE: 'Terbitkan invoice',
  SEND_REMINDER: 'Kirim pengingat',
  SETTLE_PAYMENT: 'Selesaikan pembayaran',
  WAIT: 'Belum perlu tindakan',
  NEEDS_CONTEXT: 'Perlu data tambahan',
}

export const proposalStatusLabel: Record<ProposalStatus, string> = {
  ADVISORY: 'Info',
  PENDING: 'Menunggu persetujuan',
  APPROVED: 'Disetujui',
  SKIPPED: 'Dilewati',
  CANCELLED: 'Dibatalkan',
  EXECUTED: 'Berhasil dijalankan',
  FAILED: 'Gagal dikirim',
  UNCONFIRMED: 'Belum terkonfirmasi',
}

export const proposalOutcomeLabel: Record<ProposalOutcome, string> = {
  APPROVED: 'disetujui',
  EXECUTED: 'berhasil dijalankan',
  FAILED: 'gagal dikirim',
  UNCONFIRMED: 'status pengiriman belum terkonfirmasi',
  CANCELLED: 'dibatalkan',
}

export const auditActionLabel: Record<string, string> = {
  PROPOSAL_CREATED: 'Usulan dibuat',
  PROPOSAL_REVISED: 'Usulan diubah',
  PROPOSAL_SKIPPED: 'Usulan dilewati',
  PROPOSAL_APPROVED: 'Usulan disetujui',
  PROPOSAL_EXECUTED: 'Usulan dijalankan',
  PROPOSAL_CANCELLED: 'Usulan dibatalkan',
  EMAIL_DISPATCHED: 'Pengiriman email',
  PAYMENT_PROMISE_RECORDED: 'Janji bayar dicatat',
}

export const auditActorLabel: Record<string, string> = {
  AGENT: 'AI',
  OWNER: 'Anda',
  SYSTEM: 'Sistem',
}

export const factKindLabel: Record<ProposalFactKind, string> = {
  MILESTONE: 'Milestone proyek',
  INVOICE: 'Invoice',
  PAYMENT: 'Pembayaran',
  PAYMENT_PROMISE: 'Janji bayar',
  PROJECT_COST: 'Biaya proyek',
}

export const agentToolLabel: Record<string, string> = {
  read_project_milestones: 'Baca milestone proyek',
  read_invoice_context: 'Baca konteks invoice',
}

const factInvoiceStatusLabel: Record<string, string> = {
  OPEN: 'belum dibayar',
  PAYMENT_REVIEW: 'menunggu tinjauan pembayaran',
  PAID: 'lunas',
}

const factMilestoneStatusLabel: Record<string, string> = {
  BLOCKED: 'tertunda',
  READY: 'siap ditagih',
  INVOICED: 'sudah ditagih',
}

const factPaymentStatusLabel: Record<string, string> = {
  RECORDED: 'tercatat',
  DETECTED: 'terdeteksi',
}

/** Renders backend fact summaries as concise Indonesian details (the kind is shown as its own badge). */
export function formatFactSummary(fact: Pick<ProposalFact, 'kind' | 'summary'>): string {
  const summary = fact.summary?.trim() ?? ''
  if (!summary) return '-'

  if (fact.kind === 'INVOICE') {
    const match = /^Invoice (.+?) \((\d+) IDR(?:, due (\d{4}-\d{2}-\d{2}))?, ([A-Z_]+)\)$/.exec(summary)
    if (match) {
      const [, reference, amount, dueOn, status] = match
      const parts = [reference, formatIdr(amount)]
      if (dueOn) parts.push(`jatuh tempo ${formatDateOnly(dueOn)}`)
      parts.push(factInvoiceStatusLabel[status] ?? status)
      return parts.join(' · ')
    }
  }

  if (fact.kind === 'PAYMENT') {
    const match = /^Payment (\S+) ([A-Z_]+) \((\d+) IDR\)$/.exec(summary)
    if (match) {
      const [, source, status, amount] = match
      const sourceLabel = paymentSourceLabel[source as Payment['source']] ?? source
      return [sourceLabel, formatIdr(amount), factPaymentStatusLabel[status] ?? status].join(' · ')
    }
  }

  if (fact.kind === 'MILESTONE') {
    const match = /^(.+?) \((\d+) IDR, ([A-Z_]+)\)$/.exec(summary)
    if (match) {
      const [, label, amount, status] = match
      return [label, formatIdr(amount), factMilestoneStatusLabel[status] ?? status].join(' · ')
    }
  }

  if (fact.kind === 'PAYMENT_PROMISE') {
    const match = /^Payment promise for (\d{4}-\d{2}-\d{2})$/.exec(summary)
    if (match) {
      return `Dijanjikan pada ${formatDateOnly(match[1])}`
    }
  }

  return summary
}
