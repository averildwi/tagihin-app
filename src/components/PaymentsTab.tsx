import { useState } from 'react'
import type { Invoice, Payment } from '../api'
import {
  formatDateTime,
  formatIdr,
  paymentSourceLabel,
  paymentStatusLabel,
} from '../format'
import AnimatedTabs from './ui/AnimatedTabs'
import CountUp from './ui/CountUp'

interface PaymentsTabProps {
  payments: Payment[]
  invoices: Invoice[]
}

export default function PaymentsTab({ payments, invoices }: PaymentsTabProps) {
  const [filter, setFilter] = useState<'ALL' | 'RECORDED' | 'DETECTED'>('ALL')
  const [search, setSearch] = useState('')

  const invoiceReference = (invoiceId: string) =>
    invoices.find((invoice) => invoice.id === invoiceId)?.reference ?? invoiceId

  const recordedCount = payments.filter((p) => p.status === 'RECORDED').length
  const detectedCount = payments.filter((p) => p.status === 'DETECTED').length

  const query = search.trim().toLowerCase()
  const filteredPayments = payments.filter((payment) => {
    if (filter !== 'ALL' && payment.status !== filter) return false
    if (!query) return true
    const ref = invoiceReference(payment.invoiceId).toLowerCase()
    const bank = (payment.bankReference ?? '').toLowerCase()
    return ref.includes(query) || bank.includes(query)
  })

  return (
    <div className="stack">
      <section className="clients-hero">
        <div className="clients-hero-copy">
          <h2>Riwayat Pembayaran</h2>
          <p>Pantau seluruh transfer manual dan pembayaran terdeteksi di workspace Anda.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div className="clients-hero-stat">
            <span>Total</span>
            <strong>
              <CountUp to={payments.length} />
            </strong>
          </div>
          <div className="clients-hero-stat">
            <span>Tercatat</span>
            <strong>
              <CountUp to={recordedCount} />
            </strong>
          </div>
        </div>
      </section>

      <div className="card">
        <div className="card-head-row" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <h2>Daftar Pembayaran ({filteredPayments.length})</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <AnimatedTabs
              value={filter}
              onChange={setFilter}
              ariaLabel="Filter status pembayaran"
              options={[
                { value: 'ALL', label: 'Semua', count: payments.length },
                { value: 'RECORDED', label: 'Tercatat', count: recordedCount },
                { value: 'DETECTED', label: 'Terdeteksi', count: detectedCount },
              ]}
            />
            <div className="clients-search">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari invoice atau ref. bank..."
                aria-label="Cari pembayaran"
              />
            </div>
          </div>
        </div>

        {filteredPayments.length === 0 ? (
          <p className="empty">
            {payments.length === 0
              ? 'Belum ada pembayaran. Catat transfer dari invoice berstatus belum dibayar di menu Invoice.'
              : 'Tidak ada pembayaran yang sesuai filter atau pencarian.'}
          </p>
        ) : (
          <div className="ref-table-scroll">
            <table className="ref-table">
              <thead>
                <tr>
                  <th>Waktu bayar</th>
                  <th>Invoice</th>
                  <th className="num">Jumlah</th>
                  <th>Sumber</th>
                  <th>Status</th>
                  <th>Referensi bank</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td>{formatDateTime(payment.paidAt)}</td>
                    <td className="ref-fw mono">{invoiceReference(payment.invoiceId)}</td>
                    <td className="num ref-fw">{formatIdr(payment.amountIdr)}</td>
                    <td>{paymentSourceLabel[payment.source] ?? payment.source}</td>
                    <td>
                      <span
                        className={`ref-status ${
                          payment.status === 'RECORDED' ? 'status-paid' : 'status-payment_review'
                        }`}
                      >
                        <i aria-hidden="true" />
                        {paymentStatusLabel[payment.status] ?? payment.status}
                      </span>
                    </td>
                    <td>{payment.bankReference || '-'}</td>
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
