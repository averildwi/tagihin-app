import { useRef, useState, type FormEvent } from 'react'
import {
  createInvoice,
  createPaymentPromise,
  getErrorMessage,
  getInvoice,
  recordTransfer,
  type Client,
  type Invoice,
} from '../api'
import {
  formatDateOnly,
  formatIdr,
  invoiceStatusLabel,
  nowWibInputValue,
  parseRupiahInput,
  wibDatePlusDays,
  wibLocalInputToIso,
} from '../format'
import AnimatedTabs from './ui/AnimatedTabs'
import CountUp from './ui/CountUp'

interface InvoicesTabProps {
  invoices: Invoice[]
  clients: Client[]
  onRefresh: () => Promise<void>
}

type Message = { type: 'success' | 'error'; text: string } | null
type PendingAction = { invoice: Invoice; kind: 'transfer' | 'promise' }

/**
 * Link publik harus mengarah ke halaman frontend (`/invoices/:token`), bukan host API
 * meskipun backend mengisi PUBLIC_APP_URL dengan host API.
 */
function toFrontendShareUrl(raw?: string | null): string {
  if (!raw) return ''
  try {
    const url = new URL(raw)
    if (/^\/invoices\/[^/]+\/?$/.test(url.pathname)) {
      return `${window.location.origin}${url.pathname}`
    }
  } catch {
    // Biarkan nilai asli bila bukan URL yang bisa diparse.
  }
  return raw
}

export default function InvoicesTab({ invoices, clients, onRefresh }: InvoicesTabProps) {
  const [clientId, setClientId] = useState('')
  const [amount, setAmount] = useState('')
  const [dueOn, setDueOn] = useState(wibDatePlusDays(7))
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<Message>(null)
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'PAYMENT_REVIEW' | 'PAID'>('ALL')
  const [search, setSearch] = useState('')

  const [action, setAction] = useState<PendingAction | null>(null)
  const [actionSubmitting, setActionSubmitting] = useState(false)
  const [actionMessage, setActionMessage] = useState<Message>(null)
  const [paidAtLocal, setPaidAtLocal] = useState(nowWibInputValue())
  const [bankReference, setBankReference] = useState('')
  const [promisedOn, setPromisedOn] = useState(wibDatePlusDays(3))
  const [promiseNote, setPromiseNote] = useState('')

  const [shareInvoice, setShareInvoice] = useState<Invoice | null>(null)
  const [shareUrl, setShareUrl] = useState('')
  const [shareLoading, setShareLoading] = useState(false)
  const [shareError, setShareError] = useState('')
  const [shareCopied, setShareCopied] = useState(false)
  const [shareMessage, setShareMessage] = useState<Message>(null)
  const shareRequestId = useRef(0)

  const clientName = (id: string) =>
    clients.find((client) => client.id === id)?.displayName ?? '(klien tidak ditemukan)'

  async function handleCreateInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)

    const digits = parseRupiahInput(amount)
    if (!clientId) {
      setMessage({ type: 'error', text: 'Pilih klien terlebih dahulu.' })
      return
    }
    if (!digits) {
      setMessage({ type: 'error', text: 'Jumlah tagihan harus lebih dari 0.' })
      return
    }
    if (!dueOn) {
      setMessage({ type: 'error', text: 'Tanggal jatuh tempo wajib diisi.' })
      return
    }

    setSubmitting(true)
    try {
      const invoice = await createInvoice({ clientId, amountIdr: digits, dueOn })
      setAmount('')
      setMessage({ type: 'success', text: `Invoice ${invoice.reference} berhasil dibuat.` })
      await onRefresh()
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setSubmitting(false)
    }
  }

  function openAction(invoice: Invoice, kind: 'transfer' | 'promise') {
    setShareInvoice(null)
    setAction({ invoice, kind })
    setActionMessage(null)
    setBankReference('')
    setPromiseNote('')
    setPaidAtLocal(nowWibInputValue())
    setPromisedOn(wibDatePlusDays(3))
  }

  function closeShare() {
    shareRequestId.current += 1
    setShareInvoice(null)
    setShareUrl('')
    setShareError('')
    setShareCopied(false)
    setShareMessage(null)
    setShareLoading(false)
  }

  async function openShare(invoice: Invoice) {
    const requestId = (shareRequestId.current += 1)
    setAction(null)
    setShareInvoice(invoice)
    const knownShareUrl = toFrontendShareUrl(invoice.shareUrl)
    setShareUrl(knownShareUrl)
    setShareError('')
    setShareCopied(false)
    setShareMessage(null)
    if (knownShareUrl) {
      setShareLoading(false)
      return
    }

    setShareLoading(true)
    try {
      const detail = await getInvoice(invoice.id)
      if (shareRequestId.current !== requestId) return
      setShareUrl(toFrontendShareUrl(detail.shareUrl))
    } catch (err) {
      if (shareRequestId.current !== requestId) return
      setShareError(getErrorMessage(err))
    } finally {
      if (shareRequestId.current === requestId) setShareLoading(false)
    }
  }

  async function handleCopyShare() {
    if (!shareUrl) return
    setShareMessage(null)
    try {
      await navigator.clipboard.writeText(shareUrl)
      setShareCopied(true)
      return
    } catch {
      // Coba cara cadangan bila Clipboard API diblokir browser.
    }
    try {
      const field = document.createElement('textarea')
      field.value = shareUrl
      field.setAttribute('readonly', '')
      field.style.position = 'fixed'
      field.style.opacity = '0'
      document.body.appendChild(field)
      field.select()
      const copied = document.execCommand('copy')
      document.body.removeChild(field)
      if (!copied) throw new Error('copy failed')
      setShareCopied(true)
    } catch {
      setShareMessage({
        type: 'error',
        text: 'Gagal menyalin otomatis. Salin link secara manual dari kolom di atas.',
      })
    }
  }

  async function handleRecordTransfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!action) return
    setActionMessage(null)

    if (!paidAtLocal) {
      setActionMessage({ type: 'error', text: 'Waktu pembayaran wajib diisi.' })
      return
    }
    if (bankReference.trim().length > 120) {
      setActionMessage({ type: 'error', text: 'Referensi bank maksimal 120 karakter.' })
      return
    }

    const paidAt = wibLocalInputToIso(paidAtLocal)
    if (Number.isNaN(new Date(paidAt).getTime())) {
      setActionMessage({ type: 'error', text: 'Waktu pembayaran tidak valid.' })
      return
    }

    setActionSubmitting(true)
    try {
      const reference = bankReference.trim()
      await recordTransfer(action.invoice.id, {
        amountIdr: action.invoice.amountIdr,
        paidAt,
        ...(reference ? { bankReference: reference } : {}),
      })
      setMessage({
        type: 'success',
        text: `Pembayaran untuk invoice ${action.invoice.reference} berhasil dicatat.`,
      })
      setAction(null)
      await onRefresh()
    } catch (err) {
      setActionMessage({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setActionSubmitting(false)
    }
  }

  async function handleCreatePromise(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!action) return
    setActionMessage(null)

    if (!promisedOn) {
      setActionMessage({ type: 'error', text: 'Tanggal janji bayar wajib diisi.' })
      return
    }
    if (promiseNote.trim().length > 1000) {
      setActionMessage({ type: 'error', text: 'Catatan maksimal 1000 karakter.' })
      return
    }

    setActionSubmitting(true)
    try {
      const note = promiseNote.trim()
      await createPaymentPromise(action.invoice.id, {
        promisedOn,
        ...(note ? { note } : {}),
      })
      setMessage({
        type: 'success',
        text: `Janji bayar untuk invoice ${action.invoice.reference} berhasil dicatat.`,
      })
      setAction(null)
      await onRefresh()
    } catch (err) {
      setActionMessage({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setActionSubmitting(false)
    }
  }

  const openCount = invoices.filter((i) => i.status === 'OPEN').length
  const reviewCount = invoices.filter((i) => i.status === 'PAYMENT_REVIEW').length
  const paidCount = invoices.filter((i) => i.status === 'PAID').length

  const query = search.trim().toLowerCase()
  const filteredInvoices = invoices.filter((invoice) => {
    if (filter !== 'ALL' && invoice.status !== filter) return false
    if (!query) return true
    const name = clientName(invoice.clientId).toLowerCase()
    return invoice.reference.toLowerCase().includes(query) || name.includes(query)
  })

  return (
    <div className="stack">
      <section className="clients-hero">
        <div className="clients-hero-copy">
          <h2>Kelola Invoice</h2>
          <p>Terbitkan tagihan baru, catat transfer manual, dan simpan janji bayar klien.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div className="clients-hero-stat">
            <span>Total</span>
            <strong>
              <CountUp to={invoices.length} />
            </strong>
          </div>
          <div className="clients-hero-stat">
            <span>Terbuka</span>
            <strong>
              <CountUp to={openCount} />
            </strong>
          </div>
        </div>
      </section>

      <form className="card form-card" onSubmit={handleCreateInvoice}>
        <div className="card-head-row">
          <h2>Buat Invoice Baru</h2>
          <span className="muted" style={{ fontSize: '0.82rem' }}>
            Jatuh tempo default 7 hari dari hari ini
          </span>
        </div>
        {clients.length === 0 && (
          <p className="alert alert-info">
            Belum ada klien. Tambahkan klien terlebih dahulu di menu <strong>Klien</strong>.
          </p>
        )}
        <div className="form-grid">
          <label className="field">
            <span>Klien</span>
            <select value={clientId} onChange={(event) => setClientId(event.target.value)}>
              <option value="">-- Pilih klien --</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.displayName} ({client.email})
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Jumlah (Rp)</span>
            <input
              type="text"
              inputMode="numeric"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Contoh: 1800000"
            />
          </label>
          <label className="field">
            <span>Jatuh tempo</span>
            <input type="date" value={dueOn} onChange={(event) => setDueOn(event.target.value)} />
          </label>
          <div className="form-actions">
            <button
              className="btn btn-primary"
              type="submit"
              disabled={submitting || clients.length === 0}
            >
              {submitting ? 'Membuat...' : 'Buat Invoice'}
            </button>
          </div>
        </div>
        {message && (
          <p className={`alert alert-${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
            {message.text}
          </p>
        )}
      </form>

      {action && (
        <div className="card action-panel">
          <div className="action-head">
            <h2>
              {action.kind === 'transfer' ? 'Catat Transfer' : 'Catat Janji Bayar'} ·{' '}
              {action.invoice.reference}
            </h2>
            <button className="btn btn-small" type="button" onClick={() => setAction(null)}>
              Tutup
            </button>
          </div>
          <p className="muted">
            Klien: <strong>{clientName(action.invoice.clientId)}</strong> · Jumlah:{' '}
            <strong>{formatIdr(action.invoice.amountIdr)}</strong>
          </p>

          {action.kind === 'transfer' ? (
            <form onSubmit={handleRecordTransfer}>
              <div className="form-grid">
                <label className="field">
                  <span>Waktu pembayaran (WIB)</span>
                  <input
                    type="datetime-local"
                    value={paidAtLocal}
                    onChange={(event) => setPaidAtLocal(event.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Referensi bank (opsional)</span>
                  <input
                    type="text"
                    value={bankReference}
                    onChange={(event) => setBankReference(event.target.value)}
                    placeholder="Contoh: BANK-DEMO-01"
                    maxLength={120}
                  />
                </label>
                <div className="form-actions">
                  <button className="btn btn-primary" type="submit" disabled={actionSubmitting}>
                    {actionSubmitting ? 'Menyimpan...' : 'Simpan Pembayaran'}
                  </button>
                </div>
              </div>
              <p className="hint">
                Pembayaran dicatat sebesar jumlah invoice dan status invoice berubah menjadi Lunas.
              </p>
            </form>
          ) : (
            <form onSubmit={handleCreatePromise}>
              <div className="form-grid">
                <label className="field">
                  <span>Tanggal janji bayar</span>
                  <input
                    type="date"
                    value={promisedOn}
                    onChange={(event) => setPromisedOn(event.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Catatan (opsional)</span>
                  <input
                    type="text"
                    value={promiseNote}
                    onChange={(event) => setPromiseNote(event.target.value)}
                    placeholder="Contoh: Klien bayar hari Jumat"
                    maxLength={1000}
                  />
                </label>
                <div className="form-actions">
                  <button className="btn btn-primary" type="submit" disabled={actionSubmitting}>
                    {actionSubmitting ? 'Menyimpan...' : 'Simpan Janji Bayar'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {actionMessage && (
            <p
              className={`alert alert-${actionMessage.type}`}
              role={actionMessage.type === 'error' ? 'alert' : 'status'}
            >
              {actionMessage.text}
            </p>
          )}
        </div>
      )}

      {shareInvoice && (
        <div className="card action-panel">
          <div className="action-head">
            <h2>Bagikan Link Invoice: {shareInvoice.reference}</h2>
            <button className="btn btn-small" type="button" onClick={closeShare}>
              Tutup
            </button>
          </div>
          <p className="muted">
            Siapa pun yang membuka link ini dapat melihat detail invoice tanpa login. Bagikan hanya
            kepada klien terkait.
          </p>

          {shareLoading ? (
            <p className="muted">Mengambil link invoice...</p>
          ) : shareUrl ? (
            <>
              <div className="share-link-row">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Link invoice publik"
                  onFocus={(event) => event.currentTarget.select()}
                />
                <button
                  className="btn btn-small btn-primary"
                  type="button"
                  onClick={() => void handleCopyShare()}
                >
                  {shareCopied ? 'Tersalin!' : 'Salin Link'}
                </button>
                <a
                  className="btn btn-small"
                  href={shareUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Buka Halaman Publik
                </a>
              </div>
              <p className="hint">
                Halaman publik menampilkan data invoice ini saja; pembayaran QRIS memakai mode tes
                Xendit.
              </p>
            </>
          ) : null}

          {shareError && (
            <p className="alert alert-error" role="alert">
              {shareError}
            </p>
          )}
          {shareMessage && (
            <p
              className={`alert alert-${shareMessage.type}`}
              role={shareMessage.type === 'error' ? 'alert' : 'status'}
            >
              {shareMessage.text}
            </p>
          )}
        </div>
      )}

      <div className="card">
        <div className="card-head-row" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <h2>Daftar Invoice ({filteredInvoices.length})</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <AnimatedTabs
              value={filter}
              onChange={setFilter}
              ariaLabel="Filter status invoice"
              options={[
                { value: 'ALL', label: 'Semua', count: invoices.length },
                { value: 'OPEN', label: 'Terbuka', count: openCount },
                { value: 'PAYMENT_REVIEW', label: 'Tinjauan', count: reviewCount },
                { value: 'PAID', label: 'Lunas', count: paidCount },
              ]}
            />
            <div className="clients-search">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari referensi atau klien..."
                aria-label="Cari invoice"
              />
            </div>
          </div>
        </div>
        {filteredInvoices.length === 0 ? (
          <p className="empty">
            {invoices.length === 0
              ? 'Belum ada invoice. Buat lewat formulir di atas.'
              : 'Tidak ada invoice yang sesuai filter atau pencarian.'}
          </p>
        ) : (
          <div className="ref-table-scroll">
            <table className="ref-table">
              <thead>
                <tr>
                  <th>Referensi</th>
                  <th>Klien</th>
                  <th className="num">Jumlah</th>
                  <th>Jatuh tempo</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td className="ref-fw mono">{invoice.reference}</td>
                    <td>{clientName(invoice.clientId)}</td>
                    <td className="num ref-fw">{formatIdr(invoice.amountIdr)}</td>
                    <td>{formatDateOnly(invoice.dueOn)}</td>
                    <td>
                      <span className={`ref-status status-${invoice.status.toLowerCase()}`}>
                        <i aria-hidden="true" />
                        {invoiceStatusLabel[invoice.status]}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        {invoice.status === 'OPEN' && (
                          <>
                            <button
                              className="btn btn-small btn-primary"
                              type="button"
                              onClick={() => openAction(invoice, 'transfer')}
                            >
                              Catat Transfer
                            </button>
                            <button
                              className="btn btn-small"
                              type="button"
                              onClick={() => openAction(invoice, 'promise')}
                            >
                              Janji Bayar
                            </button>
                          </>
                        )}
                        <button
                          className="btn btn-small"
                          type="button"
                          onClick={() => void openShare(invoice)}
                        >
                          Link Invoice
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
