import { useState } from 'react'

const faqs = [
  {
    q: 'Apakah AI akan mengirim email atau invoice secara otomatis?',
    a: 'Tidak. Setiap usulan dari Cek AI berstatus menunggu persetujuan. Anda memilih untuk menyetujui, melewati, atau merevisi, dan tidak ada invoice atau email yang dijalankan sebelum itu.',
  },
  {
    q: 'Bisnis seperti apa yang cocok menggunakan Tagihin?',
    a: 'Tagihin dirancang untuk freelancer, agensi kreatif, konsultan, dan bisnis jasa yang menagih klien berbasis proyek atau milestone.',
  },
  {
    q: 'Bagaimana cara mencoba Tagihin sekarang?',
    a: 'Klik Coba Demo di halaman ini. Anda langsung masuk ke akun demo yang sudah berisi data contoh, tanpa mengisi formulir pendaftaran dan tanpa kartu kredit.',
  },
  {
    q: 'Apakah transfer manual bisa dicatat di Tagihin?',
    a: 'Bisa. Buka invoice berstatus belum dibayar, pilih Catat Transfer, lalu isi tanggal bayar dan referensi bank bila ada. Jumlah invoice dicatat penuh dan statusnya berubah menjadi Lunas.',
  },
  {
    q: 'Apakah pembayaran QRIS di halaman invoice publik sudah aktif untuk transaksi nyata?',
    a: 'Belum. QRIS di halaman invoice publik berjalan dalam mode tes Xendit dan selalu diberi label Mode Tes. Jangan gunakan kode QRIS tersebut untuk pembayaran nyata.',
  },
]

function FaqVisual({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="fv fv-flow">
        <ol className="fv-steps">
          <li>
            <span className="fv-st-n" aria-hidden="true">
              1
            </span>
            <div>
              <strong>Cek AI menyusun usulan</strong>
              <small>Alasan dan data terkait ikut dijelaskan.</small>
            </div>
          </li>
          <li>
            <span className="fv-st-n" aria-hidden="true">
              2
            </span>
            <div>
              <strong>Anda meninjau</strong>
              <small>Setujui, lewati, atau revisi.</small>
            </div>
          </li>
          <li>
            <span className="fv-st-n" aria-hidden="true">
              3
            </span>
            <div>
              <strong>Baru dijalankan</strong>
              <small>Tanpa persetujuan, tidak ada aksi.</small>
            </div>
          </li>
        </ol>
      </div>
    )
  }

  if (index === 1) {
    return (
      <div className="fv fv-fit">
        <p className="fv-cap">Cocok untuk penagihan berbasis proyek atau milestone.</p>
        <ul className="fv-fitlist">
          <li>
            <span aria-hidden="true">01</span>Freelancer
          </li>
          <li>
            <span aria-hidden="true">02</span>Agensi kreatif
          </li>
          <li>
            <span aria-hidden="true">03</span>Konsultan
          </li>
          <li>
            <span aria-hidden="true">04</span>Bisnis jasa
          </li>
        </ul>
      </div>
    )
  }

  if (index === 2) {
    return (
      <div className="fv fv-try">
        <dl className="fv-kv">
          <div>
            <dt>Tombol Coba Demo</dt>
            <dd>Langsung masuk tanpa mengisi formulir</dd>
          </div>
          <div>
            <dt>Akun demo</dt>
            <dd>Sudah berisi data contoh workspace</dd>
          </div>
          <div>
            <dt>Pendaftaran mandiri</dt>
            <dd>Tidak tersedia, akun dikelola workspace</dd>
          </div>
        </dl>
      </div>
    )
  }

  if (index === 3) {
    return (
      <div className="fv fv-transfer">
        <div className="fv-head">
          <span>Catat Transfer</span>
          <em className="rv-tag rv-tag--green">Tercatat</em>
        </div>
        <dl className="fv-kv">
          <div>
            <dt>Invoice</dt>
            <dd className="fv-num">INV-8FB36DFE9DC3</dd>
          </div>
          <div>
            <dt>Jumlah</dt>
            <dd className="fv-num">Rp 150.000</dd>
          </div>
          <div>
            <dt>Tanggal bayar</dt>
            <dd>Terisi otomatis, bisa diubah</dd>
          </div>
          <div>
            <dt>Referensi bank</dt>
            <dd>Opsional, maksimal 120 karakter</dd>
          </div>
        </dl>
        <p className="fv-foot">Status invoice berubah menjadi Lunas setelah disimpan.</p>
      </div>
    )
  }

  return (
    <div className="fv fv-qris">
      <div className="fv-head">
        <span>Pembayaran QRIS</span>
        <em className="rv-tag rv-tag--amber">Mode tes</em>
      </div>
      <p>
        Kode QR dibuat di browser setelah tombol ditekan, lalu dipindai lewat aplikasi pembayaran mode
        uji Xendit.
      </p>
      <p className="fv-warn">Jangan gunakan kode QRIS ini untuk pembayaran nyata.</p>
    </div>
  )
}

export default function FaqSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <section id="faq" className="lp-section rv-section rv-faq" aria-labelledby="rv-faq-title">
      <div className="lp-container">
        <header className="lp-section-head lp-split-head lp-reveal">
          <div>
            <span className="lp-kicker">06 / FAQ</span>
            <h2 id="rv-faq-title">Pertanyaan yang sering diajukan.</h2>
          </div>
          <p>
            Beberapa hal penting sebelum mencoba Tagihin dengan akun demo. Jawaban di bawah mengikuti
            perilaku aplikasi yang sebenarnya.
          </p>
        </header>

        <div className="faq-tray rv-tray lp-reveal">
          <div className="rv-face faq-face">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={item.q} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                  <h3 className="faq-h">
                    <button
                      type="button"
                      className="faq-q"
                      id={`faq-q-${idx}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${idx}`}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                    >
                      <span className="faq-num" aria-hidden="true">
                        0{idx + 1}
                      </span>
                      <span className="faq-q-text">{item.q}</span>
                      <span className="faq-disc" aria-hidden="true">
                        <svg viewBox="0 0 16 16" focusable="false">
                          <path d="M8 3v10M3 8h10" />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  <div
                    className="faq-panel"
                    id={`faq-panel-${idx}`}
                    role="region"
                    aria-labelledby={`faq-q-${idx}`}
                  >
                    <div className="faq-panel-inner">
                      <div className="faq-body">
                        <p className="faq-answer">{item.a}</p>
                        <div className="faq-vis">
                          <FaqVisual index={idx} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
