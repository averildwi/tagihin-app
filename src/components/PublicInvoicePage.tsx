import { useCallback, useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import {
  getErrorMessage,
  getPublicInvoice,
  prepareInvoiceQr,
  type PublicInvoice,
  type QrInstructions,
} from '../api'
import { bankTransferOptions, type BankTransferOption } from '../banks'
import { formatDateOnly, formatDateTime, formatIdr, invoiceStatusLabel } from '../format'

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Clipboard API can be blocked (permissions or insecure context); fall through.
  }
  try {
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.appendChild(field)
    field.select()
    const ok = document.execCommand('copy')
    field.remove()
    return ok
  } catch {
    return false
  }
}

interface PublicInvoicePageProps {
  token: string
}

export default function PublicInvoicePage({ token }: PublicInvoicePageProps) {
  const [invoice, setInvoice] = useState<PublicInvoice | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [qr, setQr] = useState<QrInstructions | null>(null)
  const [qrImage, setQrImage] = useState('')
  const [qrLoading, setQrLoading] = useState(false)
  const [qrError, setQrError] = useState('')
  const [reloading, setReloading] = useState(false)
  const [copiedBank, setCopiedBank] = useState<string | null>(null)
  const [copyError, setCopyError] = useState('')
  const copyTimer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current)
    },
    [],
  )

  async function handleCopyAccount(bank: BankTransferOption) {
    setCopyError('')
    const copied = await copyToClipboard(bank.accountNumber)
    if (!copied) {
      setCopyError(
        `Nomor rekening ${bank.name} tidak dapat disalin otomatis. Salin manual: ${bank.accountNumber}`,
      )
      return
    }
    setCopiedBank(bank.code)
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopiedBank(null), 2000)
  }

  const loadInvoice = useCallback(
    async (mode: 'initial' | 'reload' = 'initial') => {
      if (mode === 'initial') setLoading(true)
      else setReloading(true)
      try {
        const next = await getPublicInvoice(token)
        setInvoice(next)
        setLoadError('')
        if (next.status !== 'OPEN') setQr(null)
      } catch (err) {
        if (mode === 'initial') {
          setInvoice(null)
          setLoadError(getErrorMessage(err))
        } else {
          setQrError(getErrorMessage(err))
        }
      } finally {
        setLoading(false)
        setReloading(false)
      }
    },
    [token],
  )

  useEffect(() => {
    void loadInvoice('initial')
  }, [loadInvoice])

  useEffect(() => {
    if (!qr) {
      setQrImage('')
      return
    }
    let active = true
    QRCode.toDataURL(qr.qrString, {
      width: 300,
      margin: 1,
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrImage(url)
      })
      .catch(() => {
        if (active) setQrImage('')
      })
    return () => {
      active = false
    }
  }, [qr])

  async function handlePrepareQr() {
    setQrLoading(true)
    setQrError('')
    try {
      const instructions = await prepareInvoiceQr(token)
      setQr(instructions)
    } catch (err) {
      setQrError(getErrorMessage(err))
      void loadInvoice('reload')
    } finally {
      setQrLoading(false)
    }
  }

  const statusText = invoice
    ? (invoice.status === 'PAYMENT_REVIEW' && invoice.statusLabel) ||
      invoiceStatusLabel[invoice.status]
    : ''
  const qrOption = invoice?.paymentOptions.find((option) => option.channel === 'QRIS') ?? null

  return (
    <div className="public-invoice-page">
      <header className="public-invoice-topbar">
        <span className="public-invoice-brand">Tagihin.</span>
        <span className="public-invoice-tag">Invoice Publik</span>
      </header>

      {loading ? (
        <div className="card state-card public-invoice-card" role="status">
          <span className="spinner" aria-hidden="true" />
          <p className="muted">Memuat invoice...</p>
        </div>
      ) : !invoice ? (
        <main className="card public-invoice-card public-invoice-error">
          <h1>Link tidak dapat dibuka</h1>
          <p className="alert alert-error" role="alert">
            {loadError || 'Link invoice tidak ditemukan atau sudah tidak berlaku.'}
          </p>
          <p className="hint">
            Periksa kembali tautan dari penerbit invoice, atau minta link terbaru kepada mereka.
          </p>
        </main>
      ) : (
        <main className="card public-invoice-card">
          <div className="public-invoice-header">
            <div>
              <span className="public-invoice-label">Ditagihkan oleh</span>
              <strong className="public-invoice-issuer">{invoice.issuerName}</strong>
            </div>
            <span
              className={`ref-status public-invoice-status status-${invoice.status.toLowerCase()}`}
            >
              <i aria-hidden="true" />
              {statusText}
            </span>
          </div>

          <div className="public-invoice-amount-block">
            <span className="public-invoice-label">Jumlah tagihan</span>
            <strong className="public-invoice-amount">{formatIdr(invoice.amountIdr)}</strong>
            <span className="public-invoice-ref mono">{invoice.reference}</span>
          </div>

          <dl className="public-invoice-details">
            <div>
              <dt>Ditagihkan kepada</dt>
              <dd>{invoice.clientName}</dd>
            </div>
            <div>
              <dt>Jatuh tempo</dt>
              <dd>{formatDateOnly(invoice.dueOn)}</dd>
            </div>
            <div>
              <dt>Status pembayaran</dt>
              <dd>{statusText}</dd>
            </div>
          </dl>

          {invoice.status === 'PAID' && (
            <p className="alert alert-success">Invoice ini sudah lunas. Terima kasih.</p>
          )}

          {invoice.status === 'PAYMENT_REVIEW' && (
            <section className="public-invoice-payment public-invoice-review">
              <h2>{invoice.statusLabel ?? 'Pembayaran terdeteksi, sedang ditinjau'}</h2>
              <p>
                Pembayaran Anda sedang diperiksa oleh penerbit invoice. Tidak perlu melakukan
                pembayaran lagi saat ini.
              </p>
            </section>
          )}

          {invoice.status === 'OPEN' && (
            <>
              <section className="public-invoice-payment" aria-labelledby="qris-payment-heading">
                <div className="public-invoice-payment-head">
                  <h2 id="qris-payment-heading">Pembayaran QRIS</h2>
                  <span className="public-invoice-test-badge">Mode Tes</span>
                </div>

                {!qrOption || !qrOption.available ? (
                  <p className="alert alert-info">
                    Pembayaran QRIS sedang tidak tersedia untuk invoice ini. Coba muat ulang status
                    beberapa saat lagi atau hubungi penerbit invoice.
                  </p>
                ) : (
                  <>
                    <p className="hint">
                      Pindai kode QRIS berikut memakai aplikasi pembayaran mode uji Xendit. Halaman
                      ini menggunakan mode tes, jangan dipakai untuk pembayaran nyata.
                    </p>

                    {!qr ? (
                      <button
                        className="btn btn-primary"
                        type="button"
                        onClick={() => void handlePrepareQr()}
                        disabled={qrLoading}
                      >
                        {qrLoading ? 'Menyiapkan kode QRIS...' : 'Tampilkan Kode QRIS'}
                      </button>
                    ) : (
                      <div className="public-invoice-qr">
                        {qrImage ? (
                          <img src={qrImage} alt="Kode QRIS pembayaran" width={260} height={260} />
                        ) : (
                          <div className="public-invoice-qr-placeholder">
                            Menyiapkan gambar QR...
                          </div>
                        )}
                        <p className="public-invoice-qr-expiry">
                          Kode QRIS berlaku sampai <strong>{formatDateTime(qr.expiresAt)}</strong>
                        </p>
                        <button
                          className="btn btn-small"
                          type="button"
                          onClick={() => void handlePrepareQr()}
                          disabled={qrLoading}
                        >
                          {qrLoading ? 'Memuat...' : 'Perbarui Kode QRIS'}
                        </button>
                      </div>
                    )}
                  </>
                )}

                {qrError && (
                  <p className="alert alert-error" role="alert">
                    {qrError}
                  </p>
                )}
              </section>

              <section
                className="public-invoice-payment public-invoice-banks"
                aria-labelledby="bank-transfer-heading"
              >
                <div className="public-invoice-payment-head">
                  <h2 id="bank-transfer-heading">Transfer Bank</h2>
                  <span className="public-invoice-manual-badge">Manual</span>
                </div>
                <p className="hint">
                  Transfer tepat sebesar {formatIdr(invoice.amountIdr)} ke salah satu rekening
                  berikut, lalu konfirmasi ke penerbit invoice.
                </p>
                <ul className="bank-list">
                  {bankTransferOptions.map((bank) => {
                    const copied = copiedBank === bank.code
                    return (
                      <li key={bank.code} className="bank-option">
                        <span className="bank-logo">
                          <img
                            src={bank.logo}
                            alt={`Logo ${bank.name}`}
                            width={96}
                            height={32}
                            loading="lazy"
                          />
                        </span>
                        <span className="bank-info">
                          <strong className="bank-name">{bank.name}</strong>
                          <span className="bank-account mono">{bank.accountNumber}</span>
                          <span className="bank-holder">a.n. {invoice.issuerName}</span>
                        </span>
                        <button
                          type="button"
                          className={`btn btn-small bank-copy${copied ? ' is-copied' : ''}`}
                          onClick={() => void handleCopyAccount(bank)}
                          aria-label={
                            copied
                              ? `Nomor rekening ${bank.name} tersalin`
                              : `Salin nomor rekening ${bank.name}`
                          }
                        >
                          {copied ? 'Tersalin' : 'Salin'}
                        </button>
                      </li>
                    )
                  })}
                </ul>
                {copyError && (
                  <p className="alert alert-error" role="alert">
                    {copyError}
                  </p>
                )}
              </section>
            </>
          )}

          <div className="public-invoice-actions">
            <button
              className="btn btn-small"
              type="button"
              onClick={() => void loadInvoice('reload')}
              disabled={reloading || loading}
            >
              {reloading ? 'Memuat...' : 'Muat Ulang Status'}
            </button>
          </div>

          <p className="public-invoice-footnote">
            Halaman ini hanya menampilkan data invoice tersebut. Simpan dan bagikan link ini secara
            bijak.
          </p>
        </main>
      )}
    </div>
  )
}
