import { useState } from 'react'
import type { Invoice, InvoiceStatus, Payment } from '../api'
import { formatIdr, invoiceStatusLabel } from '../format'

interface OverviewChartsProps {
  invoices: Invoice[]
  payments: Payment[]
  onNavigate: (tab: 'ringkasan' | 'klien' | 'proyek' | 'invoice' | 'pembayaran') => void
}

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000
const MONTH_WINDOW = 6
const DAY_WINDOW = 14

function toBigInt(value: string): bigint {
  try {
    return BigInt(value)
  } catch {
    return 0n
  }
}

function compactIdr(value: bigint): string {
  const abs = value < 0n ? -value : value
  if (abs >= 1_000_000_000_000n) return `Rp ${Number(value) / 1e12} T`
  if (abs >= 1_000_000_000n) return `Rp ${Number(value) / 1e9} M`
  if (abs >= 1_000_000n) return `Rp ${Number(value) / 1e6} jt`
  if (abs >= 1_000n) return `Rp ${Number(value) / 1e3} rb`
  return `Rp ${value.toString()}`
}

function compactNumber(value: bigint): string {
  const abs = value < 0n ? -value : value
  if (abs >= 1_000_000_000_000n) return `${(Number(value) / 1e12).toLocaleString('id-ID', { maximumFractionDigits: 1 })} T`
  if (abs >= 1_000_000_000n) return `${(Number(value) / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 })} M`
  if (abs >= 1_000_000n) return `${(Number(value) / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`
  if (abs >= 1_000n) return `${(Number(value) / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 1 })} rb`
  return value.toString()
}

interface FlowBucket {
  key: string
  shortLabel: string
  fullLabel: string
  recorded: bigint
  detected: bigint
}

function wibParts(iso: string): { year: number; month: number; day: number } | null {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  const wib = new Date(date.getTime() + WIB_OFFSET_MS)
  return { year: wib.getUTCFullYear(), month: wib.getUTCMonth(), day: wib.getUTCDate() }
}

function applyPayments(buckets: FlowBucket[], payments: Payment[], keyFor: (payment: Payment) => string | null) {
  const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]))
  for (const payment of payments) {
    const key = keyFor(payment)
    if (!key) continue
    const bucket = byKey.get(key)
    if (!bucket) continue
    const amount = toBigInt(payment.amountIdr)
    if (payment.status === 'DETECTED') bucket.detected += amount
    else bucket.recorded += amount
  }
  return buckets
}

function buildMonthlyBuckets(payments: Payment[]): FlowBucket[] {
  const nowWib = new Date(Date.now() + WIB_OFFSET_MS)
  const buckets: FlowBucket[] = []

  for (let offset = MONTH_WINDOW - 1; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(nowWib.getUTCFullYear(), nowWib.getUTCMonth() - offset, 1))
    buckets.push({
      key: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`,
      shortLabel: new Intl.DateTimeFormat('id-ID', { month: 'short', timeZone: 'UTC' })
        .format(date)
        .replace('.', ''),
      fullLabel: new Intl.DateTimeFormat('id-ID', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(date),
      recorded: 0n,
      detected: 0n,
    })
  }

  return applyPayments(buckets, payments, (payment) => {
    const parts = wibParts(payment.paidAt)
    if (!parts) return null
    return `${parts.year}-${String(parts.month + 1).padStart(2, '0')}`
  })
}

function buildDailyBuckets(payments: Payment[]): FlowBucket[] {
  const nowWib = new Date(Date.now() + WIB_OFFSET_MS)
  const todayUtc = Date.UTC(nowWib.getUTCFullYear(), nowWib.getUTCMonth(), nowWib.getUTCDate())
  const buckets: FlowBucket[] = []

  for (let offset = DAY_WINDOW - 1; offset >= 0; offset -= 1) {
    const date = new Date(todayUtc - offset * 86_400_000)
    buckets.push({
      key: date.toISOString().slice(0, 10),
      shortLabel: String(date.getUTCDate()),
      fullLabel: new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(date),
      recorded: 0n,
      detected: 0n,
    })
  }

  return applyPayments(buckets, payments, (payment) => {
    const parts = wibParts(payment.paidAt)
    if (!parts) return null
    return `${parts.year}-${String(parts.month + 1).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`
  })
}

const STATUS_META: Array<{ status: InvoiceStatus; color: string }> = [
  { status: 'PAID', color: '#047857' },
  { status: 'OPEN', color: '#d97706' },
  { status: 'PAYMENT_REVIEW', color: '#1237d8' },
]

function PaymentFlowChart({ payments, onOpenPayments }: { payments: Payment[]; onOpenPayments: () => void }) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null)

  // Data workspace muda biasanya hanya punya pembayaran dalam satu bulan,
  // jadi grafik beralih ke hitungan harian 14 hari agar batangnya tetap terbaca.
  const monthlyBuckets = buildMonthlyBuckets(payments)
  const dailyBuckets = buildDailyBuckets(payments)
  const activeMonths = monthlyBuckets.filter((bucket) => bucket.recorded + bucket.detected > 0n).length
  const activeDays = dailyBuckets.filter((bucket) => bucket.recorded + bucket.detected > 0n).length
  const useDaily = activeMonths < 2 && activeDays >= 2
  const buckets = useDaily ? dailyBuckets : monthlyBuckets
  const periodLabel = useDaily ? 'Total masuk 14 hari terakhir' : 'Total masuk 6 bulan terakhir'

  const totals = buckets.map((bucket) => bucket.recorded + bucket.detected)
  const windowTotal = totals.reduce((sum, value) => sum + value, 0n)
  const maxTotal = totals.reduce((max, value) => (value > max ? value : max), 0n)
  const lastActiveIndex = totals.reduce((last, value, index) => (value > 0n ? index : last), -1)
  const selectedBucket =
    buckets.find((bucket) => bucket.key === selectedKey) ?? buckets[lastActiveIndex >= 0 ? lastActiveIndex : buckets.length - 1]

  return (
    <article className="ref-chart-card" aria-label="Grafik arus pembayaran">
      <div className="ref-chart-head">
        <div>
          <h4>Arus Pembayaran</h4>
          <p>{periodLabel}</p>
        </div>
        <div className="ref-chart-head-right">
          <strong>{formatIdr(windowTotal.toString())}</strong>
          <button type="button" className="ref-chart-link" onClick={onOpenPayments}>
            Lihat pembayaran
          </button>
        </div>
      </div>

      {windowTotal === 0n ? (
        <p className="ref-list-empty">
          Belum ada pembayaran tercatat pada periode ini.
        </p>
      ) : (
        <>
          <div className="ref-chart-area">
            <div className="ref-chart-yaxis" aria-hidden="true">
              <span>{compactNumber(maxTotal)}</span>
              <span>{compactNumber(maxTotal / 2n)}</span>
              <span>0</span>
            </div>
            <div className="ref-chart-plot" role="group" aria-label="Pembayaran per bulan">
              <div className="ref-chart-grid" aria-hidden="true">
                <span style={{ top: 0 }} />
                <span style={{ top: '50%' }} />
                <span style={{ bottom: 0 }} />
              </div>
              <div className="ref-chart-bars">
                {buckets.map((bucket, index) => {
                  const total = totals[index]
                  const heightPct = maxTotal > 0n ? Math.max(3, Number((total * 1000n) / maxTotal) / 10) : 0
                  const recordedPct = total > 0n ? (Number(bucket.recorded) / Number(total)) * 100 : 0
                  const active = selectedBucket.key === bucket.key
                  const ariaLabel = `${bucket.fullLabel}: tercatat ${formatIdr(bucket.recorded.toString())}, terdeteksi ${formatIdr(bucket.detected.toString())}`
                  return (
                    <button
                      type="button"
                      key={bucket.key}
                      className={`ref-chart-bar-col${active ? ' is-active' : ''}`}
                      aria-label={ariaLabel}
                      aria-pressed={active}
                      onClick={() => setSelectedKey(bucket.key)}
                    >
                      <span className="ref-chart-bar-track">
                        <span
                          className="ref-chart-bar-stack"
                          style={{ height: `${heightPct}%` }}
                        >
                          {bucket.detected > 0n && (
                            <span
                              className="ref-chart-bar-seg is-detected"
                              style={{ height: `${100 - recordedPct}%` }}
                            />
                          )}
                          <span className="ref-chart-bar-seg is-recorded" />
                        </span>
                      </span>
                      <span className="ref-chart-bar-label">{bucket.shortLabel}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="ref-chart-detail" aria-live="polite">
            <span className="ref-chart-detail-month">{selectedBucket.fullLabel}</span>
            <span className="ref-chart-legend-item">
              <i style={{ background: '#1237d8' }} />
              Tercatat <strong>{formatIdr(selectedBucket.recorded.toString())}</strong>
            </span>
            <span className="ref-chart-legend-item">
              <i style={{ background: '#93b4ff' }} />
              Terdeteksi <strong>{formatIdr(selectedBucket.detected.toString())}</strong>
            </span>
          </div>
        </>
      )}
    </article>
  )
}

function InvoiceStatusChart({ invoices, onOpenInvoices }: { invoices: Invoice[]; onOpenInvoices: () => void }) {
  const rows = STATUS_META.map((meta) => {
    const matching = invoices.filter((invoice) => invoice.status === meta.status)
    const amount = matching.reduce((sum, invoice) => sum + toBigInt(invoice.amountIdr), 0n)
    return { ...meta, label: invoiceStatusLabel[meta.status], count: matching.length, amount }
  })

  const totalCount = invoices.length
  const totalAmount = rows.reduce((sum, row) => sum + row.amount, 0n)
  const useAmount = totalAmount > 0n
  const shares = rows.map((row) => {
    if (useAmount) return totalAmount > 0n ? Number(row.amount) / Number(totalAmount) : 0
    return totalCount > 0 ? row.count / totalCount : 0
  })
  const paidShare = shares[0] ?? 0
  const paidPercent = totalCount > 0 ? Math.round(paidShare * 100) : 0

  const radius = 54
  const circumference = 2 * Math.PI * radius
  const visibleSegments = shares.filter((share) => share > 0).length
  let cumulativeLength = 0

  return (
    <article className="ref-chart-card" aria-label="Grafik status invoice">
      <div className="ref-chart-head">
        <div>
          <h4>Status Invoice</h4>
          <p>Komposisi {useAmount ? 'nilai' : 'jumlah'} invoice</p>
        </div>
        <button type="button" className="ref-chart-link" onClick={onOpenInvoices}>
          Lihat invoice
        </button>
      </div>

      {totalCount === 0 ? (
        <p className="ref-list-empty">Belum ada invoice untuk ditampilkan.</p>
      ) : (
        <div className="ref-status-viz">
          <div
            className="ref-donut"
            role="img"
            aria-label={`${paidPercent}% invoice lunas dari ${useAmount ? 'nilai' : 'jumlah'} invoice. Lunas ${rows[0].count} invoice, belum dibayar ${rows[1].count} invoice, menunggu tinjauan ${rows[2].count} invoice.`}
          >
            <svg viewBox="0 0 140 140" aria-hidden="true">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#e8eef8" strokeWidth="18" />
              {rows.map((row, index) => {
                const share = shares[index]
                if (share <= 0) return null
                const length = share * circumference
                const drawn = visibleSegments > 1 ? Math.max(length - 1.5, 0) : length
                const dashOffset = -cumulativeLength
                cumulativeLength += length
                return (
                  <circle
                    key={row.status}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={row.color}
                    strokeWidth="18"
                    strokeDasharray={`${drawn} ${circumference - drawn}`}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 70 70)"
                  />
                )
              })}
            </svg>
            <div className="ref-donut-center">
              <strong>{paidPercent}%</strong>
              <span>lunas</span>
            </div>
          </div>

          <ul className="ref-chart-legend">
            {rows.map((row) => (
              <li key={row.status}>
                <i style={{ background: row.color }} aria-hidden="true" />
                <div>
                  <span>{row.label}</span>
                  <strong>
                    {row.count} invoice · {compactIdr(row.amount)}
                  </strong>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}

export default function OverviewCharts({ invoices, payments, onNavigate }: OverviewChartsProps) {
  return (
    <section className="ref-charts">
      <PaymentFlowChart payments={payments} onOpenPayments={() => onNavigate('pembayaran')} />
      <InvoiceStatusChart invoices={invoices} onOpenInvoices={() => onNavigate('invoice')} />
    </section>
  )
}
