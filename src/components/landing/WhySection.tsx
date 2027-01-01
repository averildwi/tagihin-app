const comparisons = [
  {
    topic: 'Catatan tagihan',
    manual: 'Invoice, jatuh tempo, dan status pembayaran tersebar di spreadsheet terpisah.',
    tagihin: 'Invoice, klien, dan status pembayaran tersusun dalam satu dashboard.',
  },
  {
    topic: 'Janji bayar',
    manual: 'Tanggal bayar yang dijanjikan klien mudah terlewat.',
    tagihin: 'Janji bayar tersimpan per invoice dan ikut tampil di antrean tindakan.',
  },
  {
    topic: 'Tindak lanjut',
    manual: 'Harus membuka invoice satu per satu untuk tahu mana yang perlu ditindaklanjuti.',
    tagihin: 'Cek AI membaca data workspace dan menyusun usulan beserta alasan yang jelas.',
  },
  {
    topic: 'Kendali',
    manual: 'Otomatisasi terasa berisiko kalau AI bertindak tanpa persetujuan.',
    tagihin: 'Setiap usulan menunggu persetujuan. Anda bisa setujui, lewati, atau revisi.',
  },
]

export default function WhySection() {
  return (
    <section id="kenapa" className="lp-section rv-section rv-why" aria-labelledby="rv-kenapa-title">
      <div className="lp-container">
        <header className="lp-section-head lp-split-head lp-reveal">
          <div>
            <span className="lp-kicker">05 / Kenapa Tagihin</span>
            <h2 id="rv-kenapa-title">
              Dibangun untuk penagihan jasa, dengan <em>kendali</em> di tangan Anda.
            </h2>
          </div>
          <p>
            Empat hal yang membedakan Tagihin dari cara manual. Tidak ada tindakan yang berjalan
            diam-diam, dan setiap angka berasal dari data workspace yang sama.
          </p>
        </header>

        <div className="why-tray rv-tray lp-reveal">
          <div className="rv-face why-face">
            <div className="why-head" aria-hidden="true">
              <span>Situasi</span>
              <span>Cara manual</span>
              <span>Dengan Tagihin</span>
            </div>

            <div className="why-rows">
              {comparisons.map((item, index) => (
                <div className="why-row" key={item.topic}>
                  <div className="why-topic">
                    <span className="why-num" aria-hidden="true">
                      0{index + 1}
                    </span>
                    <h3>{item.topic}</h3>
                  </div>
                  <div className="why-cell why-cell--manual">
                    <span className="why-label">Cara manual</span>
                    <p>{item.manual}</p>
                  </div>
                  <div className="why-cell why-cell--tagihin">
                    <span className="why-label">Dengan Tagihin</span>
                    <p>{item.tagihin}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
