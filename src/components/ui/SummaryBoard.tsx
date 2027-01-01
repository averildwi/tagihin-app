import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import './summary-board.css'

type SummaryView = 'posisi' | 'klien'

interface SummaryBoardProps {
  onDemo: () => void
  demoLoading: boolean
}

const VIEWS: { id: SummaryView; label: string }[] = [
  { id: 'posisi', label: 'Posisi tagihan' },
  { id: 'klien', label: 'Per klien' },
]

// Data contoh workspace demo yang sama dengan pratinjau di bagian lain halaman ini.
// Warna grafik: emerald untuk dana yang sudah lunas, biru primer untuk tagihan terbuka,
// navy untuk milestone yang siap ditagihkan. Legenda dan nilainya selalu tampil sebagai teks.
const POSITIONS = [
  {
    key: 'recorded',
    label: 'Dana tercatat',
    amount: 1_510_000,
    tone: 'paid',
    hint: 'Akumulasi pembayaran di workspace demo.',
  },
  {
    key: 'outstanding',
    label: 'Belum dibayar',
    amount: 150_000,
    tone: 'open',
    hint: 'Invoice terbuka yang menunggu pelunasan.',
  },
  {
    key: 'ready',
    label: 'Siap ditagih',
    amount: 2_900_000,
    tone: 'ready',
    hint: 'Milestone siap tetapi belum dibuat invoice.',
  },
] as const

// Tiga invoice contoh: Olike (satu lunas, satu belum dibayar) dan Moklet (satu lunas).
const CLIENT_BILLS = [
  { name: 'Olike', paid: 150_000, open: 150_000, invoices: 2 },
  { name: 'Moklet', paid: 540_000, open: 0, invoices: 1 },
] as const

const PAID_INVOICE_COUNT = 2
const OPEN_INVOICE_COUNT = 1
const INVOICE_COUNT = PAID_INVOICE_COUNT + OPEN_INVOICE_COUNT
const PAID_TOTAL = CLIENT_BILLS.reduce((sum, client) => sum + client.paid, 0)
const OPEN_TOTAL = CLIENT_BILLS.reduce((sum, client) => sum + client.open, 0)
const INVOICE_TOTAL = PAID_TOTAL + OPEN_TOTAL
const PAID_SHARE = PAID_TOTAL / INVOICE_TOTAL
const PAID_PERCENT = Math.round(PAID_SHARE * 100)
const POSITION_TOTAL = POSITIONS.reduce((sum, item) => sum + item.amount, 0)
const POSITION_MAX = Math.max(...POSITIONS.map((item) => item.amount))
const CLIENT_MAX = Math.max(...CLIENT_BILLS.map((client) => client.paid + client.open))

// Cincin status invoice: dua busur dengan celah kecil agar batas lunas dan terbuka terbaca jelas.
const RING_RADIUS = 52
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const RING_GAP = 4
const RING_PAID_LENGTH = RING_CIRCUMFERENCE * PAID_SHARE - RING_GAP / 2
const RING_OPEN_LENGTH = RING_CIRCUMFERENCE * (1 - PAID_SHARE) - RING_GAP / 2
const RING_OPEN_OFFSET = -(RING_CIRCUMFERENCE * PAID_SHARE + RING_GAP / 2)

function rupiah(value: number): string {
  return `Rp ${value.toLocaleString('id-ID')}`
}

export default function SummaryBoard({ onDemo, demoLoading }: SummaryBoardProps) {
  const [view, setView] = useState<SummaryView>('posisi')
  const tabRefs = useRef<Record<SummaryView, HTMLButtonElement | null>>({
    posisi: null,
    klien: null,
  })

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const isArrow =
      event.key === 'ArrowRight' ||
      event.key === 'ArrowLeft' ||
      event.key === 'Home' ||
      event.key === 'End'
    if (!isArrow) return
    event.preventDefault()
    const index = view === 'posisi' ? 0 : 1
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    const next =
      event.key === 'Home' ? 0 : event.key === 'End' ? 1 : (index + step + VIEWS.length) % VIEWS.length
    const nextView = VIEWS[next].id
    setView(nextView)
    tabRefs.current[nextView]?.focus()
  }

  return (
    <div className="sb-tray">
      <div className="sb-face">
        <div className="sb-head">
          <div className="sb-title">
            <span className="sb-eyebrow">Workspace demo · data contoh</span>
            <h3>Ringkasan tagihan</h3>
          </div>

          <div
            className="sb-seg"
            role="tablist"
            aria-label="Pilih tampilan grafik"
            style={{ '--i': view === 'posisi' ? 0 : 1 } as CSSProperties}
          >
            <span className="sb-seg-ind" aria-hidden="true" />
            {VIEWS.map((item) => {
              const selected = view === item.id
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabRefs.current[item.id] = el
                  }}
                  id={`sb-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="sb-chart-panel"
                  tabIndex={selected ? 0 : -1}
                  className={`sb-seg-tab${selected ? ' is-active' : ''}`}
                  onClick={() => setView(item.id)}
                  onKeyDown={onTabKeyDown}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="sb-figures">
          {POSITIONS.map((item) => (
            <div className="sb-figure" key={item.key}>
              <span className="sb-figure-label">
                <i className={`sb-dot is-${item.tone}`} aria-hidden="true" />
                {item.label}
              </span>
              <strong>{rupiah(item.amount)}</strong>
              <small>{item.hint}</small>
            </div>
          ))}
        </div>

        <div
          className="sb-panel"
          id="sb-chart-panel"
          role="tabpanel"
          aria-labelledby={`sb-tab-${view}`}
        >
          <div className="sb-charts">
            <figure className="sb-chart sb-chart-bars">
              <figcaption>
                <strong>{view === 'posisi' ? 'Komposisi posisi tagihan' : 'Tagihan per klien'}</strong>
                <span>
                  {view === 'posisi'
                    ? `Total ${rupiah(POSITION_TOTAL)} dari tiga pos di atas.`
                    : 'Tiga invoice contoh, dipecah menjadi porsi lunas dan belum dibayar.'}
                </span>
              </figcaption>

              {view === 'posisi' ? (
                <div className="sb-barlist">
                  {POSITIONS.map((item, index) => (
                    <div className="sb-bar-row" key={item.key}>
                      <div className="sb-bar-head">
                        <span className="sb-bar-label">{item.label}</span>
                        <strong className="sb-bar-value">{rupiah(item.amount)}</strong>
                      </div>
                      <div className="sb-track" aria-hidden="true">
                        <span
                          className={`sb-bar-fill is-${item.tone}`}
                          style={{
                            width: `${(item.amount / POSITION_MAX) * 100}%`,
                            transitionDelay: `${index * 90}ms`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="sb-barlist">
                  {CLIENT_BILLS.map((client, index) => {
                    const total = client.paid + client.open
                    return (
                      <div className="sb-bar-row" key={client.name}>
                        <div className="sb-bar-head">
                          <span className="sb-bar-label">
                            {client.name}
                            <em>{client.invoices} invoice</em>
                          </span>
                          <strong className="sb-bar-value">{rupiah(total)}</strong>
                        </div>
                        <div className="sb-track" aria-hidden="true">
                          <span
                            className="sb-stack"
                            style={{
                              width: `${(total / CLIENT_MAX) * 100}%`,
                              transitionDelay: `${index * 90}ms`,
                            }}
                          >
                            {client.paid > 0 ? (
                              <i
                                className="sb-seg is-paid"
                                style={{ width: `${(client.paid / total) * 100}%` }}
                              />
                            ) : null}
                            {client.open > 0 ? (
                              <i
                                className="sb-seg is-open"
                                style={{ width: `${(client.open / total) * 100}%` }}
                              />
                            ) : null}
                          </span>
                        </div>
                        <span className="sb-bar-hint">
                          {client.open > 0
                            ? `Lunas ${rupiah(client.paid)} · Belum dibayar ${rupiah(client.open)}`
                            : `Lunas ${rupiah(client.paid)}`}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </figure>

            <figure className="sb-chart sb-chart-ring">
              <figcaption>
                <strong>Status invoice contoh</strong>
                <span>{INVOICE_COUNT} invoice dari data demo.</span>
              </figcaption>

              <div className="sb-ring-layout">
                <div
                  className="sb-ring"
                  role="img"
                  aria-label={`Status invoice contoh: ${PAID_PERCENT}% nilai invoice sudah lunas, ${rupiah(PAID_TOTAL)} dari ${rupiah(INVOICE_TOTAL)}.`}
                >
                  <svg viewBox="0 0 140 140" aria-hidden="true">
                    <circle cx="70" cy="70" r={RING_RADIUS} fill="none" stroke="#e3ebf8" strokeWidth="16" />
                    <circle
                      className="sb-ring-open"
                      cx="70"
                      cy="70"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="#1237d8"
                      strokeWidth="16"
                      strokeDasharray={`${RING_OPEN_LENGTH} ${RING_CIRCUMFERENCE - RING_OPEN_LENGTH}`}
                      strokeDashoffset={RING_OPEN_OFFSET}
                      transform="rotate(-90 70 70)"
                    />
                    <circle
                      className="sb-ring-paid"
                      cx="70"
                      cy="70"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="16"
                      strokeDasharray={`${RING_PAID_LENGTH} ${RING_CIRCUMFERENCE - RING_PAID_LENGTH}`}
                      transform="rotate(-90 70 70)"
                    />
                  </svg>
                  <div className="sb-ring-center" aria-hidden="true">
                    <strong>{PAID_PERCENT}%</strong>
                    <span>Nilai lunas</span>
                  </div>
                </div>

                <ul className="sb-legend">
                  <li>
                    <span className="sb-legend-label">
                      <i className="sb-dot is-paid" aria-hidden="true" />
                      Lunas
                      <em>{PAID_INVOICE_COUNT} invoice</em>
                    </span>
                    <strong>{rupiah(PAID_TOTAL)}</strong>
                  </li>
                  <li>
                    <span className="sb-legend-label">
                      <i className="sb-dot is-open" aria-hidden="true" />
                      Belum dibayar
                      <em>{OPEN_INVOICE_COUNT} invoice</em>
                    </span>
                    <strong>{rupiah(OPEN_TOTAL)}</strong>
                  </li>
                </ul>
              </div>
            </figure>
          </div>
        </div>

        <div className="sb-foot">
          <p>
            <span className="sb-foot-mark" aria-hidden="true" />
            Data contoh ini sama dengan angka di bagian lain halaman.
          </p>
          <button
            type="button"
            className="lp-btn lp-btn-primary sb-cta"
            onClick={onDemo}
            disabled={demoLoading}
          >
            {demoLoading ? 'Menyiapkan demo...' : 'Buka akun demo'}
          </button>
        </div>
      </div>
    </div>
  )
}
