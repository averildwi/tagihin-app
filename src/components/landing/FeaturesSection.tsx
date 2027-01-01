import { useEffect, useRef, type CSSProperties } from 'react'
import '../../landing-features.css'

interface Feature {
  id: string
  no: string
  menu: string
  isi: string
  sumber: string
  title: string
  desc: string
  image: string
  alt: string
}

const FEATURES: Feature[] = [
  {
    id: 'ringkasan',
    no: 'No. 01',
    menu: 'Ringkasan',
    isi: 'Posisi uang',
    sumber: 'Invoice, pembayaran',
    title: 'Semua posisi uang di satu layar.',
    desc: 'Dana tercatat, belum dibayar, dan status invoice mengikuti data workspace yang sama.',
    image: '/features/ringkasan.svg',
    alt: 'Contoh layar Ringkasan: dana tercatat Rp 4.410.000, belum dibayar Rp 150.000, siap ditagih Rp 0, dan nilai lunas 97 persen dari 6 invoice.',
  },
  {
    id: 'klien',
    no: 'No. 02',
    menu: 'Klien',
    isi: 'Daftar klien',
    sumber: 'Invoice klien',
    title: 'Daftar klien tersimpan rapi.',
    desc: 'Simpan klien sekali, lalu pakai ulang saat membuat proyek dan invoice.',
    image: '/features/klien.svg',
    alt: 'Contoh layar Klien: Olike dengan tiga invoice senilai Rp 1.000.000 dan Moklet dengan tiga invoice lunas senilai Rp 3.560.000.',
  },
  {
    id: 'proyek',
    no: 'No. 03',
    menu: 'Proyek',
    isi: 'Milestone',
    sumber: 'Invoice',
    title: 'Milestone jadi sumber tagihan.',
    desc: 'Tandai progres milestone, lalu terbitkan invoice langsung dari milestone yang siap ditagih.',
    image: '/features/proyek.svg',
    alt: 'Contoh layar proyek Website Sekolah milik Moklet: milestone DP 50% senilai Rp 2.900.000 dan invoice INV-4CD9DA89C874 yang sudah lunas.',
  },
  {
    id: 'invoice',
    no: 'No. 04',
    menu: 'Invoice',
    isi: 'Tautan publik',
    sumber: 'Pembayaran',
    title: 'Terbitkan, lalu bagikan tautannya.',
    desc: 'Setiap invoice punya halaman publik berisi nominal, jatuh tempo, dan opsi bayar.',
    image: '/features/invoice.svg',
    alt: 'Contoh invoice INV-E41E07D48263 untuk Olike senilai Rp 150.000 beserta pratinjau halaman publik.',
  },
  {
    id: 'pembayaran',
    no: 'No. 05',
    menu: 'Pembayaran',
    isi: 'Catat & tinjau',
    sumber: 'Transfer, Xendit',
    title: 'Catat manual, tinjau yang terdeteksi.',
    desc: 'Transfer manual dan pembayaran Xendit (tes) tercatat di riwayat yang sama. Pembayaran berstatus terdeteksi menunggu tinjauan Anda.',
    image: '/features/pembayaran.svg',
    alt: 'Contoh layar Pembayaran dengan lima pembayaran tercatat senilai Rp 4.410.000: empat transfer manual dan satu Xendit (tes).',
  },
  {
    id: 'asisten-ai',
    no: 'No. 06',
    menu: 'Asisten AI',
    isi: 'Tanya data',
    sumber: 'Baca saja',
    title: 'Tanya data, bukan tebak angka.',
    desc: 'Asisten AI membaca invoice, pembayaran, janji bayar, dan milestone sebelum menjawab. Chat hanya membaca, tidak mengubah data.',
    image: '/features/asisten-ai.svg',
    alt: 'Contoh percakapan Asisten AI yang menjawab status invoice INV-E41E07D48263 milik Olike.',
  },
]

export default function FeaturesSection() {
  const stackRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const stack = stackRef.current
    if (!stack) return
    const items = Array.from(stack.querySelectorAll<HTMLElement>('.fs-item'))
    if (items.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    let active = false

    const update = () => {
      frame = 0
      if (!active) return
      const stickyTop = Number.parseFloat(getComputedStyle(items[0]).top) || 92
      const range = Math.max(1, window.innerHeight - stickyTop)

      items.forEach((item, index) => {
        const card = item.querySelector<HTMLElement>('.fs-card')
        if (!card) return
        const next = items[index + 1]
        if (!next) {
          card.style.setProperty('--cover', '0')
          return
        }
        const progress = 1 - (next.getBoundingClientRect().top - stickyTop) / range
        const cover = Math.max(0, Math.min(1, progress))
        card.style.setProperty('--cover', cover.toFixed(3))
      })
    }

    const request = () => {
      if (active && !frame) frame = window.requestAnimationFrame(update)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        active = entries[0]?.isIntersecting ?? false
        if (active) request()
      },
      { rootMargin: '20% 0px' },
    )
    observer.observe(stack)
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section id="fitur" className="lp-section rv-section rv-features" aria-labelledby="rv-fitur-title">
      <div className="lp-container">
        <header className="lp-section-head lp-split-head lp-reveal">
          <div>
            <span className="lp-kicker">02 / Fitur</span>
            <h2 id="rv-fitur-title">Alat kerja yang saling terhubung.</h2>
          </div>
          <p>
            Enam menu di workspace memakai data yang sama, jadi angka di Ringkasan, Invoice, dan
            halaman pembayaran tidak perlu disamakan manual. Tampilan di bawah memakai data contoh
            workspace demo.
          </p>
        </header>
      </div>

      <ol className="fs-stack" ref={stackRef} role="list">
        {FEATURES.map((feature, index) => (
          <li
            key={feature.id}
            className="fs-item"
            style={{ '--i': index } as CSSProperties}
          >
            <article className="fs-card" aria-labelledby={`fs-title-${feature.id}`}>
              <div className="fs-media">
                <img
                  className="fs-img"
                  src={feature.image}
                  alt={feature.alt}
                  width={1600}
                  height={1000}
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="fs-top">
                <span className="fs-no">{feature.no}</span>
                <span>
                  <small>Menu</small>
                  {feature.menu}
                </span>
                <span>
                  <small>Isi</small>
                  {feature.isi}
                </span>
                <span>
                  <small>Sumber</small>
                  {feature.sumber}
                </span>
              </div>

              <div className="fs-foot">
                <h3 id={`fs-title-${feature.id}`}>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  )
}
