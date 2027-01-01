const banks = [
  { code: 'BCA', name: 'Bank BCA', logo: '/banks/bca-logo.svg' },
  { code: 'Mandiri', name: 'Bank Mandiri', logo: '/banks/mandiri.svg' },
  { code: 'BNI', name: 'Bank BNI', logo: '/banks/bni-logo.svg' },
  { code: 'BRI', name: 'Bank BRI', logo: '/banks/bri-logo.svg' },
]

export default function PaymentsSection() {
  return (
    <section
      id="pembayaran"
      className="lp-section rv-section rv-payments"
      aria-labelledby="rv-pembayaran-title"
    >
      <div className="lp-container">
        <header className="lp-section-head lp-split-head lp-reveal">
          <div>
            <span className="lp-kicker">04 / Pembayaran</span>
            <h2 id="rv-pembayaran-title">
              Uang masuk <em>tercatat</em>, sisa tagihan tetap terlihat.
            </h2>
          </div>
          <p>
            Halaman invoice publik memberi klien dua jalur bayar. Setelah itu Anda mencatat transfer,
            meninjau pembayaran yang terdeteksi, dan menyimpan janji bayar dari workspace yang sama.
          </p>
        </header>

        <div className="pay-grid">
          <div className="pay-public rv-tray lp-reveal">
            <div className="rv-face pay-doc">
              <div className="pay-doc-head">
                <div>
                  <span className="rv-eyebrow">Halaman invoice publik · data contoh</span>
                  <h3>INV-E41E07D48263</h3>
                </div>
                <span className="rv-tag rv-tag--blue">Belum dibayar</span>
              </div>

              <div className="pay-doc-amount">
                <span>Olike · Proyek Website</span>
                <strong>Rp 150.000</strong>
                <p>Jatuh tempo 5 Jan 2027</p>
              </div>

              <div className="pay-option">
                <div className="pay-option-head">
                  <h4>QRIS</h4>
                  <span className="rv-tag rv-tag--amber">Mode tes</span>
                </div>
                <p>
                  Kode QR dibuat di browser setelah klien menekan tombol QRIS. Pembayaran berjalan di
                  mode uji Xendit dan tidak boleh dipakai untuk transaksi nyata.
                </p>
              </div>

              <div className="pay-option">
                <div className="pay-option-head">
                  <h4>Transfer bank manual</h4>
                  <span className="pay-option-meta">4 rekening</span>
                </div>
                <ul className="pay-banks">
                  {banks.map((bank) => (
                    <li key={bank.code}>
                      <span className="pay-bank-logo">
                        <img src={bank.logo} alt={`Logo ${bank.name}`} loading="lazy" />
                      </span>
                      <span>{bank.name}</span>
                    </li>
                  ))}
                </ul>
                <p>
                  Klien mentransfer tepat sebesar nominal invoice ke salah satu rekening yang tampil
                  di halaman publik.
                </p>
              </div>
            </div>
          </div>

          <div className="pay-steps lp-reveal" style={{ transitionDelay: '80ms' }}>
            <div className="pay-steps-head">
              <span className="rv-eyebrow">Setelah klien membayar</span>
              <h3>Tiga pencatatan dari workspace.</h3>
            </div>

            <ol className="pay-list">
              <li className="pay-step">
                <span className="pay-step-n" aria-hidden="true">
                  1
                </span>
                <div className="pay-step-body">
                  <h4>Catat transfer manual</h4>
                  <p>
                    Buka invoice yang belum dibayar, isi tanggal bayar dan referensi bank (opsional).
                    Jumlah invoice tercatat penuh dan statusnya berubah menjadi Lunas.
                  </p>
                  <div className="pay-slip" aria-hidden="true">
                    <span>INV-8FB36DFE9DC3</span>
                    <strong>Rp 150.000</strong>
                    <em className="rv-tag rv-tag--green">Lunas</em>
                  </div>
                </div>
              </li>

              <li className="pay-step">
                <span className="pay-step-n" aria-hidden="true">
                  2
                </span>
                <div className="pay-step-body">
                  <h4>Tinjau pembayaran terdeteksi</h4>
                  <p>
                    Pembayaran QRIS mode tes tercatat dengan status Terdeteksi. Invoice terkait
                    berstatus Menunggu tinjauan sampai Anda memeriksanya di menu Pembayaran atau
                    antrean tindak lanjut.
                  </p>
                </div>
              </li>

              <li className="pay-step">
                <span className="pay-step-n" aria-hidden="true">
                  3
                </span>
                <div className="pay-step-body">
                  <h4>Simpan janji bayar</h4>
                  <p>
                    Kalau klien belum bisa membayar hari ini, catat tanggal janji bayar beserta
                    catatannya. Janji bayar tersimpan per invoice dan ikut dibaca Cek AI saat menyusun
                    usulan.
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
