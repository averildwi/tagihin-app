interface CtaBandProps {
  onDemo: () => void
  demoLoading: boolean
  onLoginClick: () => void
}

const facts = [
  'Langsung masuk dengan akun demo',
  'Tanpa daftar mandiri',
  'AI selalu menunggu persetujuan',
]

export default function CtaBand({ onDemo, demoLoading, onLoginClick }: CtaBandProps) {
  return (
    <section className="rv-cta-section" aria-labelledby="rv-cta-title">
      <div className="lp-container">
        <div className="rv-cta lp-reveal">
          <span className="rv-cta-kicker">Mulai dari akun demo</span>
          <h2 id="rv-cta-title">
            Siap membuat tagihan <em>lebih rapi</em>?
          </h2>
          <p>
            Masuk ke akun demo dan lihat Ringkasan, Invoice, Pembayaran, serta Cek AI memakai data
            contoh yang sama dengan halaman ini.
          </p>

          <div className="rv-cta-actions">
            <button
              type="button"
              className="lp-btn lp-btn-lg lp-btn-light"
              onClick={onDemo}
              disabled={demoLoading}
            >
              {demoLoading ? 'Menyiapkan demo...' : 'Coba Demo'}
              <span className="lp-btn-suffix" aria-hidden="true">
                →
              </span>
            </button>
            <button type="button" className="lp-btn lp-btn-lg lp-btn-outline-light" onClick={onLoginClick}>
              Masuk
            </button>
          </div>

          <ul className="rv-cta-facts">
            {facts.map((fact) => (
              <li key={fact}>
                <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M3.2 8.4l3 3 6.6-6.8" />
                </svg>
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
