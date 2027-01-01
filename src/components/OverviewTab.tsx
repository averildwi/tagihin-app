import { useState, type ReactNode } from 'react'
import type { ActionQueueItem, Client, IncomeSummary, Invoice, Payment } from '../api'
import { formatDateOnly, formatDateTime, formatIdr, invoiceStatusLabel } from '../format'
import CountUp from './ui/CountUp'
import OverviewCharts from './OverviewCharts'

interface OverviewTabProps {
  summary: IncomeSummary | null
  workspaceName: string
  actionItems: ActionQueueItem[]
  clients: Client[]
  invoices: Invoice[]
  payments: Payment[]
  onNavigate: (tab: 'ringkasan' | 'klien' | 'proyek' | 'invoice' | 'pembayaran') => void
  onOpenAi: (tab?: 'chat' | 'proposals') => void
}

const ACTION_KIND_LABEL: Record<ActionQueueItem['kind'], string> = {
  REVIEW_PROPOSAL: 'Tinjau usulan AI',
  REVIEW_PAYMENT: 'Tinjau pembayaran',
  RECONCILE_PAYMENT: 'Rekonsiliasi pembayaran',
  BILL_MILESTONE: 'Tagih milestone',
}

function SvgIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function IconWallet() {
  return (
    <SvgIcon>
      <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
      <path d="M3 10h18" />
      <path d="M16 14h2" />
    </SvgIcon>
  )
}

function IconClock() {
  return (
    <SvgIcon>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </SvgIcon>
  )
}

function IconSearch() {
  return (
    <SvgIcon>
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-3.5-3.5" />
    </SvgIcon>
  )
}

function IconFile() {
  return (
    <SvgIcon>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </SvgIcon>
  )
}

function IconHourglass() {
  return (
    <SvgIcon>
      <path d="M6 3h12" />
      <path d="M6 21h12" />
      <path d="M8 3v3a4 4 0 0 0 4 4 4 4 0 0 0 4-4V3" />
      <path d="M8 21v-3a4 4 0 0 1 4-4 4 4 0 0 1 4 4v3" />
    </SvgIcon>
  )
}

function IconMail() {
  return (
    <SvgIcon>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </SvgIcon>
  )
}

function IconArrowUpRight() {
  return (
    <SvgIcon>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </SvgIcon>
  )
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

function buildMonthCalendar(year: number, month: number) {
  const now = new Date()
  const todayKey = now.toISOString().slice(0, 10)
  const firstOfMonth = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  // Senin = 0, ..., Minggu = 6
  const startDay = (firstOfMonth.getDay() + 6) % 7

  const cells: Array<{ key: string; day: number; isToday: boolean } | null> = []
  for (let i = 0; i < startDay; i += 1) cells.push(null)
  for (let day = 1; day <= daysInMonth; day += 1) {
    const m = String(month + 1).padStart(2, '0')
    const d = String(day).padStart(2, '0')
    const key = `${year}-${m}-${d}`
    cells.push({ key, day, isToday: key === todayKey })
  }
  return { cells, todayKey }
}

export default function OverviewTab({
  summary,
  workspaceName,
  actionItems,
  clients,
  invoices,
  payments,
  onNavigate,
  onOpenAi,
}: OverviewTabProps) {
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null)
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null)
  const todayDate = new Date()
  const [calYear, setCalYear] = useState(todayDate.getFullYear())
  const [calMonth, setCalMonth] = useState(todayDate.getMonth())

  function handleJumpDate(value: string) {
    if (!value) return
    const [y, m] = value.split('-').map(Number)
    if (Number.isFinite(y) && Number.isFinite(m)) {
      setCalYear(y)
      setCalMonth(m - 1)
      setSelectedDayKey(value)
    }
  }

  if (!summary) {
    return <p className="empty">Ringkasan belum tersedia.</p>
  }

  const tiles = [
    {
      label: 'Dana tercatat',
      value: formatIdr(summary.recordedIdr),
      icon: <IconWallet />,
      tone: 'blue',
      onClick: () => onNavigate('pembayaran'),
    },
    {
      label: 'Belum dibayar',
      value: formatIdr(summary.outstandingIdr),
      icon: <IconClock />,
      tone: 'orange',
      onClick: () => onNavigate('invoice'),
    },
    {
      label: 'Tinjauan AI',
      value: formatIdr(summary.detectedIdr),
      icon: <IconSearch />,
      tone: 'pink',
      onClick: () => onOpenAi('chat'),
    },
    {
      label: 'Siap ditagih',
      value: formatIdr(summary.readyUnbilledIdr),
      icon: <IconFile />,
      tone: 'teal',
      onClick: () => onNavigate('proyek'),
    },
    {
      label: 'Belum siap',
      value: formatIdr(summary.notReadyIdr),
      icon: <IconHourglass />,
      tone: 'purple',
      onClick: () => onNavigate('proyek'),
    },
  ]

  const clientName = (clientId: string) =>
    clients.find((c) => c.id === clientId)?.displayName ?? 'Klien'

  const invoiceRef = (invoiceId: string) =>
    invoices.find((i) => i.id === invoiceId)?.reference ?? invoiceId

  const openInvoiceCount = invoices.filter((i) => i.status === 'OPEN').length
  const recentInvoices = [...invoices]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6)

  const activeRowId = selectedInvoiceId ?? recentInvoices[1]?.id ?? recentInvoices[0]?.id ?? null

  const recentPayments = [...payments]
    .sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime())
    .slice(0, 5)

  const topClients = clients.slice(0, 3)
  const { cells: calendarCells, todayKey } = buildMonthCalendar(calYear, calMonth)
  const yearOptions = Array.from({ length: 7 }, (_, i) => todayDate.getFullYear() - 2 + i)
  const activeDayKey = selectedDayKey ?? todayKey
  const dueDateSet = new Set(invoices.map((inv) => inv.dueOn))
  const invoicesOnSelectedDay = invoices.filter((inv) => inv.dueOn === activeDayKey)

  const avatarColors = ['av-blue', 'av-pink', 'av-teal', 'av-orange', 'av-purple']

  function handleActionItem(item: ActionQueueItem) {
    if (item.kind === 'BILL_MILESTONE') onNavigate('proyek')
    else onOpenAi('proposals')
  }

  return (
    <div className="ref-layout">
      {/* Kolom Utama Kiri */}
      <div className="ref-main">
        {/* Hero Banner */}
        <section className="ref-banner">
          <div className="ref-banner-copy">
            <h2>Selamat Datang, {workspaceName}</h2>
            <p>
              {openInvoiceCount > 0
                ? `Ada ${openInvoiceCount} invoice terbuka yang perlu dipantau hari ini. Ayo mulai rapikan tagihan.`
                : 'Semua tagihan terpantau rapi hari ini. Siap membuat invoice baru atau cek analisis AI.'}
            </p>
            <button
              type="button"
              className="ref-banner-btn"
              onClick={
                openInvoiceCount > 0 ? () => onNavigate('invoice') : () => onOpenAi('chat')
              }
            >
              {openInvoiceCount > 0 ? 'Tinjau Sekarang' : 'Buka Asisten AI'}
            </button>
          </div>
          <div className="ref-banner-art" aria-hidden="true">
            <div className="ref-art-circle ref-art-c1" />
            <div className="ref-art-circle ref-art-c2" />
            <div className="ref-art-card">
              <span className="ref-art-label">Total Klien</span>
              <strong><CountUp to={clients.length} /></strong>
              <span className="ref-art-pill">
                <CountUp to={invoices.length} /> invoice
              </span>
            </div>
          </div>
        </section>

        {/* 5 Tile Ringkasan */}
        <section>
          <div className="ref-section-head">
            <h3>Ringkasan Tagihan</h3>
          </div>
          <div className="ref-tiles">
            {tiles.map((tile) => (
              <button
                type="button"
                className="ref-tile"
                key={tile.label}
                onClick={tile.onClick}
              >
                <span className={`ref-tile-icon ref-tone-${tile.tone}`}>{tile.icon}</span>
                <strong>{tile.label}</strong>
                <span>{tile.value}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Grafik ringkasan dari data invoice dan pembayaran */}
        <section>
          <div className="ref-section-head">
            <h3>Grafik Ringkasan</h3>
          </div>
          <OverviewCharts invoices={invoices} payments={payments} onNavigate={onNavigate} />
        </section>

        {/* Antrean tindakan dari backend */}
        {actionItems.length > 0 && (
          <section className="ref-action-section">
            <div className="ref-section-head">
              <h3>Perlu Ditindaklanjuti ({actionItems.length})</h3>
              <button
                type="button"
                className="ref-pill-btn"
                onClick={() => onOpenAi('proposals')}
              >
                Buka Usulan AI
              </button>
            </div>
            <div className="ref-action-list">
              {actionItems.map((item, index) => {
                const subtitle = [
                  item.amountIdr ? formatIdr(item.amountIdr) : null,
                  item.dueOn ? `Jatuh tempo ${formatDateOnly(item.dueOn)}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')
                return (
                  <div
                    key={`${item.kind}:${item.proposalId ?? item.invoiceId ?? item.eventId ?? item.milestoneId ?? index}`}
                    className="ref-action-item"
                  >
                    <span className={`ref-action-kind kind-${item.kind.toLowerCase()}`}>
                      {ACTION_KIND_LABEL[item.kind] ?? item.kind}
                    </span>
                    <div className="ref-action-meta">
                      <strong>{item.title}</strong>
                      <span>{subtitle || 'Tanpa nominal'}</span>
                    </div>
                    <button
                      type="button"
                      className="ref-pill-btn"
                      onClick={() => handleActionItem(item)}
                    >
                      {item.kind === 'BILL_MILESTONE' ? 'Buka Proyek' : 'Tinjau'}
                    </button>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Tabel Progres Invoice */}
        <section className="ref-table-section">
          <div className="ref-section-head">
            <h3>Progres Invoice</h3>
            <button type="button" className="ref-pill-btn" onClick={() => onNavigate('invoice')}>
              Lihat Semua
            </button>
          </div>
          <div className="ref-table-card">
            {recentInvoices.length === 0 ? (
              <p className="empty">Belum ada invoice. Buat invoice pertama di menu Invoice.</p>
            ) : (
              <div className="ref-table-scroll">
                <table className="ref-table">
                  <thead>
                    <tr>
                      <th>Referensi</th>
                      <th>Klien</th>
                      <th>Jatuh Tempo</th>
                      <th className="num">Nominal</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentInvoices.map((invoice) => {
                      const isActive = activeRowId === invoice.id
                      return (
                        <tr
                          key={invoice.id}
                          className={isActive ? 'is-selected' : undefined}
                          onClick={() => setSelectedInvoiceId(invoice.id)}
                        >
                          <td className="ref-fw">{invoice.reference}</td>
                          <td>{clientName(invoice.clientId)}</td>
                          <td>{formatDateOnly(invoice.dueOn)}</td>
                          <td className="num ref-fw">{formatIdr(invoice.amountIdr)}</td>
                          <td>
                            <span className={`ref-status status-${invoice.status.toLowerCase()}`}>
                              <i aria-hidden="true" />
                              {invoiceStatusLabel[invoice.status] ?? invoice.status}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Panel Samping Kanan */}
      <aside className="ref-aside">
        {/* Kalender Bulanan */}
        <div className="ref-aside-block">
          <div className="ref-aside-head">
            <h3>Jadwal Penagihan</h3>
            <button
              type="button"
              className="ref-mini-link"
              onClick={() => handleJumpDate(todayKey)}
            >
              Hari ini
            </button>
          </div>

          <div className="cal-controls">
            <select
              className="cal-select"
              aria-label="Pilih bulan"
              value={calMonth}
              onChange={(e) => setCalMonth(Number(e.target.value))}
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx}>
                  {name}
                </option>
              ))}
            </select>
            <select
              className="cal-select"
              aria-label="Pilih tahun"
              value={calYear}
              onChange={(e) => setCalYear(Number(e.target.value))}
            >
              {yearOptions.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <input
            className="cal-date-input"
            type="date"
            aria-label="Pilih tanggal langsung"
            value={activeDayKey}
            onChange={(e) => handleJumpDate(e.target.value)}
          />

          <div className="cal-grid-wrap">
            <div className="cal-weekdays" aria-hidden="true">
              {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((wd) => (
                <span key={wd}>{wd}</span>
              ))}
            </div>
            <div className="cal-grid">
              {calendarCells.map((cell, i) => {
                if (!cell) return <span key={`empty-${i}`} className="cal-empty" />
                const isSelected = activeDayKey === cell.key
                const hasDue = dueDateSet.has(cell.key)
                const cls = [
                  'cal-day',
                  cell.isToday ? 'is-today' : '',
                  hasDue ? 'is-due' : '',
                  isSelected ? 'is-selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ')
                return (
                  <button
                    type="button"
                    key={cell.key}
                    className={cls}
                    title={hasDue ? `Ada jatuh tempo pada ${formatDateOnly(cell.key)}` : undefined}
                    onClick={() => setSelectedDayKey(cell.key)}
                  >
                    {cell.day}
                  </button>
                )
              })}
            </div>
            <div className="cal-legend">
              <span className="cal-legend-item">
                <i className="cal-swatch-due" /> Jatuh tempo
              </span>
              <span className="cal-legend-item">
                <i className="cal-swatch-today" /> Hari ini
              </span>
            </div>
          </div>

          <div className="ref-list-card">
            {invoicesOnSelectedDay.length === 0 ? (
              <p className="ref-list-empty">
                Tidak ada jatuh tempo pada {formatDateOnly(activeDayKey)}.
              </p>
            ) : (
              invoicesOnSelectedDay.map((inv) => (
                <button
                  type="button"
                  key={inv.id}
                  className="ref-list-row"
                  onClick={() => onNavigate('invoice')}
                >
                  <div className="ref-list-meta">
                    <strong>{inv.reference}</strong>
                    <span>
                      {clientName(inv.clientId)} · {formatIdr(inv.amountIdr)}
                    </span>
                  </div>
                  <span className={`ref-status status-${inv.status.toLowerCase()}`}>
                    <i aria-hidden="true" />
                    {invoiceStatusLabel[inv.status]}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Pembayaran Terbaru */}
        <div className="ref-aside-block">
          <div className="ref-aside-head">
            <h3>Pembayaran Terbaru</h3>
            <button
              type="button"
              className="ref-mini-link"
              onClick={() => onNavigate('pembayaran')}
            >
              Lihat Semua
            </button>
          </div>
          <div className="ref-list-card">
            {recentPayments.length === 0 ? (
              <p className="ref-list-empty">Belum ada pembayaran tercatat.</p>
            ) : (
              recentPayments.map((payment, idx) => (
                <div className="ref-list-row" key={payment.id}>
                  <span className={`ref-avatar ${avatarColors[idx % avatarColors.length]}`}>
                    {invoiceRef(payment.invoiceId).slice(-2)}
                  </span>
                  <div className="ref-list-meta">
                    <strong>{invoiceRef(payment.invoiceId)}</strong>
                    <span>
                      {formatIdr(payment.amountIdr)} · {formatDateTime(payment.paidAt)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="ref-icon-circle"
                    aria-label="Lihat pembayaran"
                    onClick={() => onNavigate('pembayaran')}
                  >
                    <IconArrowUpRight />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Klien Aktif */}
        <div className="ref-aside-block">
          <div className="ref-aside-head">
            <h3>Klien Aktif</h3>
            <button type="button" className="ref-mini-link" onClick={() => onNavigate('klien')}>
              Lihat Semua
            </button>
          </div>
          <div className="ref-client-grid">
            {topClients.length === 0 ? (
              <p className="ref-list-empty">Belum ada klien terdaftar.</p>
            ) : (
              topClients.map((client, idx) => (
                <div className="ref-client-card" key={client.id}>
                  <span className={`ref-avatar ref-avatar-lg ${avatarColors[idx % avatarColors.length]}`}>
                    {client.displayName.charAt(0).toUpperCase()}
                  </span>
                  <strong title={client.displayName}>{client.displayName}</strong>
                  <span title={client.email}>{client.email}</span>
                  <button
                    type="button"
                    className="ref-client-btn"
                    onClick={() => onNavigate('klien')}
                  >
                    <IconMail />
                    <span>Kelola</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}
