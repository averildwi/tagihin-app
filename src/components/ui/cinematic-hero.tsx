import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
// Styles live in cinematic-hero.css so the hero stays independent of Tailwind.
import './cinematic-hero.css'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

const WAVE_PATH =
  'M-200 -60H1480V250C1380 215 1150 200 1040 250C960 290 940 330 860 350C700 395 560 400 420 360C280 320 120 300 -200 340Z'
const FOAM_PATH =
  'M-200 -60H1480V282C1380 247 1150 232 1040 282C960 322 940 362 860 382C700 427 560 432 420 392C280 352 120 332 -200 372Z'
const SOLID_PATH =
  'M-200 -60H1480V140C1380 105 1150 90 1040 140C960 180 940 220 860 240C700 285 560 290 420 250C280 210 120 190 -200 230Z'

const TAGIHIN_PHONE_LABEL =
  'Pratinjau aplikasi Tagihin di ponsel: invoice terbuka INV-E41E07D48263 milik Olike senilai Rp 150.000, ringkasan siap ditagih Rp 2.900.000, dan satu usulan Cek AI menunggu persetujuan.'

function DitherWave({ className, children }: { className?: string; children?: ReactNode }) {
  const uid = useId().replace(/:/g, '')
  const seaId = `chw-sea-${uid}`
  const dotsId = `chw-dots-${uid}`
  const ditherId = `chw-dither-${uid}`
  const softId = `chw-soft-${uid}`
  const gridId = `chw-grid-${uid}`
  const seaMaskId = `chw-sea-mask-${uid}`
  const foamMaskId = `chw-foam-mask-${uid}`

  return (
    <div className={className ? `ch-wave ${className}` : 'ch-wave'}>
      <svg
        className="ch-wave-art"
        viewBox="0 0 1280 760"
        preserveAspectRatio="xMidYMin slice"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={seaId} x1="0" y1="0" x2="0" y2="660" gradientUnits="userSpaceOnUse">
            <stop className="ch-wave-deep" offset="0" />
            <stop className="ch-wave-mid" offset=".55" />
            <stop className="ch-wave-pale" offset="1" />
          </linearGradient>
          <pattern id={dotsId} width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="3.6" height="3.6" fill="#fff" />
          </pattern>
          <filter id={ditherId} x="-10%" y="-20%" width="120%" height="180%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation="30" result="blur" />
            <feTurbulence type="fractalNoise" baseFrequency="0.21" numOctaves="1" seed="11" result="noise" />
            <feColorMatrix
              in="noise"
              type="matrix"
              values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.7 0 0 0 -0.35"
              result="grain"
            />
            <feComposite in="blur" in2="grain" operator="arithmetic" k1="0" k2="1" k3="1" k4="-1" result="sum" />
            <feComponentTransfer in="sum">
              <feFuncA type="linear" slope="60" intercept="0" />
            </feComponentTransfer>
          </filter>
          <filter id={softId} x="-10%" y="-20%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
          <mask id={gridId} maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="660">
            <rect width="1280" height="660" fill={`url(#${dotsId})`} />
          </mask>
          <mask
            id={seaMaskId}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1280"
            height="660"
            style={{ maskType: 'alpha' }}
          >
            <g mask={`url(#${gridId})`}>
              <path filter={`url(#${ditherId})`} fill="#fff" d={WAVE_PATH} />
            </g>
          </mask>
          <mask
            id={foamMaskId}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1280"
            height="660"
            style={{ maskType: 'alpha' }}
          >
            <g mask={`url(#${gridId})`}>
              <path filter={`url(#${ditherId})`} fill="#fff" d={FOAM_PATH} />
            </g>
          </mask>
        </defs>
        <rect className="ch-wave-top" width="1280" height="200" />
        <g transform="translate(0 100)">
          <rect
            className="ch-wave-foam"
            width="1280"
            height="660"
            mask={`url(#${foamMaskId})`}
          />
          <rect
            width="1280"
            height="660"
            fill={`url(#${seaId})`}
            mask={`url(#${seaMaskId})`}
          />
          <path filter={`url(#${softId})`} fill={`url(#${seaId})`} d={SOLID_PATH} />
        </g>
      </svg>
      <div className="ch-wave-content">{children}</div>
    </div>
  )
}

interface PhoneMockupProps {
  mockupRef?: RefObject<HTMLDivElement | null>
}

function PhoneMockup({ mockupRef }: PhoneMockupProps) {
  return (
    <div className="ch-phone-scale" aria-hidden="true">
      <div ref={mockupRef} className="ch-phone">
        <span className="ch-hw ch-hw--1" />
        <span className="ch-hw ch-hw--2" />
        <span className="ch-hw ch-hw--3" />
        <span className="ch-hw ch-hw--4" />

        <div className="ch-screen">
          <div className="ch-glare" />
          <div className="ch-island">
            <span />
          </div>
          <DitherWave className="ch-wave--phone" />

          <div className="ch-phone-ui">
            <div>
              <div className="ch-phone-widget ch-phone-head">
                <div className="ch-phone-app">
                  <span className="ch-phone-app-icon">
                    <span />
                  </span>
                  <span className="ch-phone-app-name">Tagihin</span>
                </div>
                <span className="ch-phone-avatar">TG</span>
              </div>

              <div className="ch-phone-widget ch-phone-hero">
                <p className="ch-phone-title">
                  Tagih lebih rapi,
                  <br />
                  dibayar lebih cepat.
                </p>
                <p className="ch-phone-sub">Data contoh workspace demo</p>
              </div>

              <div className="ch-phone-widget ch-phone-preview">
                <div className="ch-phone-preview-bar">
                  <span className="ch-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>Invoice terbaru</span>
                  <span className="ch-live-dot" />
                </div>
                <div className="ch-mini-doc">
                  <span className="ch-mini-label">Belum dibayar</span>
                  <strong>INV-E41E07D48263</strong>
                  <div>
                    <span>Olike</span>
                    <b>Rp 150.000</b>
                  </div>
                </div>
              </div>

              <div className="ch-phone-widget ch-phone-activity">
                <div className="ch-activity-row">
                  <i className="is-blue" />
                  <span>
                    <b>Invoice diterbitkan</b>
                    <em>INV-E41E07D48263</em>
                  </span>
                </div>
                <div className="ch-activity-row">
                  <i className="is-emerald" />
                  <span>
                    <b>Pembayaran tercatat</b>
                    <em>Rp 150.000 · Lunas</em>
                  </span>
                </div>
              </div>
            </div>

            <div className="ch-phone-bottom">
              <div className="ch-phone-widget ch-phone-metric">
                <div className="ch-phone-metric-main">
                  <div className="ch-ring-wrap">
                    <svg viewBox="0 0 48 48" aria-hidden="true">
                      <circle
                        cx="24"
                        cy="24"
                        r="19"
                        fill="none"
                        stroke="rgba(199, 213, 247, 0.16)"
                        strokeWidth="4.5"
                      />
                      <circle className="ch-ring" cx="24" cy="24" r="19" fill="none" stroke="#2f6bff" strokeWidth="4.5" />
                    </svg>
                    <span className="ch-counter">Rp</span>
                  </div>
                  <div className="ch-phone-metric-copy">
                    <p>Siap ditagih</p>
                    <small>Rp 2.900.000</small>
                  </div>
                </div>
                <div className="ch-phone-tags">
                  <span>PUBLIK</span>
                  <span>QRIS</span>
                </div>
              </div>

              <div className="ch-phone-widget ch-phone-link">
                <div className="ch-phone-link-main">
                  <span className="ch-phone-swatch" />
                  <div>
                    <p>Cek AI</p>
                    <small>1 usulan siap ditinjau</small>
                  </div>
                </div>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 8h9.5M8.5 4l4 4-4 4" />
                </svg>
              </div>
            </div>
          </div>

          <span className="ch-home-bar" />
        </div>
      </div>

      <div className="ch-badge ch-badge--top">
        <div className="ch-badge-icon ch-badge-icon--blue">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 3h7l4 4v14H7z" />
            <path d="M14 3v4h4" />
            <path d="M10 12h5M10 16h5" />
          </svg>
        </div>
        <div className="ch-badge-copy">
          <p>Invoice publik</p>
          <span>Tautan siap dibayar</span>
        </div>
      </div>

      <div className="ch-badge ch-badge--bottom">
        <div className="ch-badge-icon ch-badge-icon--soft">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </div>
        <div className="ch-badge-copy">
          <p>Cek AI</p>
          <span>Menunggu persetujuan</span>
        </div>
      </div>
    </div>
  )
}

interface HeroActionsProps {
  onDemo: () => void
  demoLoading: boolean
  onLoginClick: () => void
}

function HeroActions({ onDemo, demoLoading, onLoginClick }: HeroActionsProps) {
  return (
    <>
      <button type="button" className="ch-btn ch-btn--primary" onClick={onDemo} disabled={demoLoading}>
        {demoLoading ? 'Menyiapkan demo...' : 'Coba Demo'}
        <span className="ch-btn__suffix" aria-hidden="true">
          →
        </span>
      </button>
      <button type="button" className="ch-btn ch-btn--light" onClick={onLoginClick}>
        Masuk
      </button>
    </>
  )
}

function StaticHero({ onDemo, demoLoading, onLoginClick }: HeroActionsProps) {
  return (
    <section id="beranda" className="ch-section ch-static" aria-label="Beranda Tagihin">
      <div className="ch-static-grid">
        <div className="ch-static-copy">
          <h1>
            Tagih lebih rapi,
            <span className="ch-static-line2">dibayar lebih cepat.</span>
          </h1>
          <p className="ch-static-lead">
            Tagihin menyatukan invoice, pembayaran, klien, dan proyek dalam satu workspace. Cek AI membaca
            data tagihan dan mengusulkan tindakan, lalu Anda yang memutuskan.
          </p>
          <div className="ch-cta-actions ch-static-actions">
            <HeroActions onDemo={onDemo} demoLoading={demoLoading} onLoginClick={onLoginClick} />
          </div>
        </div>
        <div className="ch-static-visual" role="img" aria-label={TAGIHIN_PHONE_LABEL}>
          <PhoneMockup />
        </div>
      </div>
    </section>
  )
}

export interface CinematicHeroProps {
  onDemo: () => void
  demoLoading: boolean
  onLoginClick: () => void
  scrollDistancePx?: number
}

export default function CinematicHero({
  onDemo,
  demoLoading,
  onLoginClick,
  scrollDistancePx,
}: CinematicHeroProps) {
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const trackRef = useRef<HTMLDivElement>(null)
  const mainCardRef = useRef<HTMLDivElement>(null)
  const mockupRef = useRef<HTMLDivElement>(null)
  const requestRef = useRef(0)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  // Pointer light on the card and a gentle phone tilt while the card is still near the hero.
  useEffect(() => {
    if (reducedMotion) return

    const handleMouseMove = (event: MouseEvent) => {
      cancelAnimationFrame(requestRef.current)
      requestRef.current = requestAnimationFrame(() => {
        const card = mainCardRef.current
        if (!card) return

        const rect = card.getBoundingClientRect()
        card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`)
        card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`)

        if (mockupRef.current && window.scrollY <= window.innerHeight * 2) {
          const xVal = (event.clientX / window.innerWidth - 0.5) * 2
          const yVal = (event.clientY / window.innerHeight - 0.5) * 2
          gsap.to(mockupRef.current, {
            rotationY: xVal * 10,
            rotationX: -yVal * 10,
            ease: 'power3.out',
            duration: 1.2,
          })
        }
      })
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      cancelAnimationFrame(requestRef.current)
    }
  }, [reducedMotion])

  useEffect(() => {
    if (reducedMotion) return
    const track = trackRef.current
    if (!track) return

    const getCollapsedCardMetrics = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const mobile = vw < 768
      return {
        width: mobile ? Math.round(vw * 0.92) : Math.round(vw * 0.84),
        height: mobile ? Math.round(vh * 0.88) : Math.round(vh * 0.84),
        borderRadius: mobile ? 16 : 18,
      }
    }

    const initialCard = getCollapsedCardMetrics()

    const ctx = gsap.context(() => {
      gsap.set('.ch-line--a', {
        autoAlpha: 0,
        y: 60,
        scale: 0.94,
      })
      gsap.set('.ch-line--b', { autoAlpha: 1, clipPath: 'inset(-30% 100% -30% -10%)' })
      gsap.set('.ch-card', {
        y: window.innerHeight + 200,
        width: initialCard.width,
        height: initialCard.height,
        borderRadius: `${initialCard.borderRadius}px`,
        autoAlpha: 1,
      })
      gsap.set(['.ch-brand', '.ch-card-left', '.ch-mockup-wrap', '.ch-badge', '.ch-phone-widget'], {
        autoAlpha: 0,
      })
      gsap.set('.ch-cta-wrap', { autoAlpha: 0, scale: 0.94 })
      gsap.set('.ch-ring', { strokeDashoffset: 120 })
      gsap.set('.ch-hero-text', { autoAlpha: 1 })

      const introTl = gsap.timeline({ delay: 0.3 })
      introTl
        .to('.ch-line--a', {
          duration: 1.8,
          autoAlpha: 1,
          y: 0,
          scale: 1,
          ease: 'expo.out',
        })
        .to(
          '.ch-line--b',
          { duration: 1.4, clipPath: 'inset(-30% -10% -30% -10%)', ease: 'power4.inOut' },
          '-=1.0',
        )
        .set('.ch-line--b', { clearProps: 'clipPath' })

      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      })

      scrollTl
        .to(
          ['.ch-hero-text', '.ch-grid'],
          { scale: 1.1, opacity: 0.2, ease: 'power2.inOut', duration: 2 },
          0,
        )
        .to('.ch-card', { y: 0, ease: 'power3.inOut', duration: 2 }, 0)
        .to({}, { duration: 0.5 })
        .to(
          '.ch-card',
          { width: '100%', height: '100%', borderRadius: '0px', ease: 'power3.inOut', duration: 1.5 },
          'expand',
        )
        .fromTo(
          '.ch-mockup-wrap',
          { y: 300, z: -500, rotationX: 50, rotationY: -30, autoAlpha: 0, scale: 0.6 },
          {
            y: 0,
            z: 0,
            rotationX: 0,
            rotationY: 0,
            autoAlpha: 1,
            scale: 1,
            ease: 'expo.out',
            duration: 2.5,
          },
          '-=0.8',
        )
        .fromTo(
          '.ch-phone-widget',
          { y: 40, autoAlpha: 0, scale: 0.95 },
          { y: 0, autoAlpha: 1, scale: 1, stagger: 0.1, ease: 'back.out(1.2)', duration: 1.5 },
          '-=1.5',
        )
        .to('.ch-ring', { strokeDashoffset: 30, duration: 2, ease: 'power3.inOut' }, '-=1.2')
        .fromTo(
          '.ch-badge',
          { y: 100, autoAlpha: 0, scale: 0.7, rotationZ: -10 },
          { y: 0, autoAlpha: 1, scale: 1, rotationZ: 0, ease: 'back.out(1.5)', duration: 1.5, stagger: 0.2 },
          '-=2.0',
        )
        .fromTo(
          '.ch-card-left',
          { x: -50, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, ease: 'power4.out', duration: 1.5 },
          '-=1.5',
        )
        .fromTo(
          '.ch-brand',
          { x: 50, autoAlpha: 0, scale: 0.8 },
          { x: 0, autoAlpha: 1, scale: 1, ease: 'expo.out', duration: 1.5 },
          '<',
        )
        .to({}, { duration: 2.5 })
        .set('.ch-hero-text', { autoAlpha: 0 })
        .to({}, { duration: 1.5 })
        // Reveal the CTA right as the card starts pulling back, so the hidden film
        // stays paused while the card still covers it.
        .set('.ch-cta-wrap', { autoAlpha: 1 })
        .to(
          ['.ch-mockup-wrap', '.ch-card-left', '.ch-brand'],
          { scale: 0.9, y: -40, z: -200, autoAlpha: 0, ease: 'power3.in', duration: 1.2, stagger: 0.05 },
          'outro',
        )
        .to(
          '.ch-badge',
          { scale: 0.9, y: -40, autoAlpha: 0, ease: 'power3.in', duration: 1.2, stagger: 0.05 },
          'outro',
        )
        .to(
          '.ch-card',
          {
            width: () => getCollapsedCardMetrics().width,
            height: () => getCollapsedCardMetrics().height,
            y: 0,
            borderRadius: () => `${getCollapsedCardMetrics().borderRadius}px`,
            ease: 'expo.inOut',
            duration: 1.8,
          },
          'pullback',
        )
        .to(
          '.ch-cta-wrap',
          { scale: 1, ease: 'expo.inOut', duration: 1.8 },
          'pullback',
        )
        .to({}, { duration: 0.4 })
        .to('.ch-card', {
          y: () => -(window.innerHeight + 300),
          ease: 'power3.in',
          duration: 1.5,
        })

      // The product film only plays while the closing CTA is on screen, so the
      // hidden video does not decode frames during the rest of the scroll.
      const videoEl = track.querySelector<HTMLVideoElement>('.ch-demo-video')
      const ctaEl = track.querySelector<HTMLElement>('.ch-cta-wrap')
      let heroInView = true
      const syncDemoVideo = () => {
        if (!videoEl || !ctaEl) return
        // Read computed style, not the inline style: before GSAP has applied its
        // first state the inline value is empty while the CSS keeps the CTA hidden.
        const ctaStyle = window.getComputedStyle(ctaEl)
        const ctaActive =
          ctaStyle.visibility === 'visible' && Number.parseFloat(ctaStyle.opacity || '0') > 0.05
        if (ctaActive && heroInView) {
          if (videoEl.paused) void videoEl.play().catch(() => {})
        } else if (!videoEl.paused) {
          videoEl.pause()
        }
      }
      const videoObserver = new IntersectionObserver(
        (entries) => {
          heroInView = entries[0]?.isIntersecting ?? false
          syncDemoVideo()
        },
        { threshold: 0 },
      )
      videoObserver.observe(track)
      scrollTl.eventCallback('onUpdate', syncDemoVideo)
      syncDemoVideo()
      return () => videoObserver.disconnect()
    }, track)

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh())

    return () => {
      cancelAnimationFrame(rafId)
      ctx.revert()
    }
  }, [reducedMotion])

  if (reducedMotion) {
    return <StaticHero onDemo={onDemo} demoLoading={demoLoading} onLoginClick={onLoginClick} />
  }

  const trackStyle = scrollDistancePx
    ? ({ '--ch-distance': `${scrollDistancePx}px` } as CSSProperties)
    : undefined

  return (
    <section id="beranda" className="ch-section" aria-label="Beranda Tagihin">
      <div ref={trackRef} className="ch-track" style={trackStyle}>
        <div className="ch-stage">
          <div className="ch-film-grain" aria-hidden="true" />
          <div className="ch-grid" aria-hidden="true" />
          <span className="ch-frame-mark ch-frame-mark--tl" aria-hidden="true" />
          <span className="ch-frame-mark ch-frame-mark--tr" aria-hidden="true" />
          <span className="ch-frame-mark ch-frame-mark--bl" aria-hidden="true" />
          <span className="ch-frame-mark ch-frame-mark--br" aria-hidden="true" />

          <div className="ch-hero-text">
            <h1 className="ch-hero-title">
              <span className="ch-line ch-line--a">Tagih lebih rapi,</span>
              <span className="ch-line ch-line--b">dibayar lebih cepat.</span>
            </h1>
          </div>

          <div
            className="ch-cta-wrap"
            onPointerDown={(event) => {
              const video = event.currentTarget.querySelector<HTMLVideoElement>('.ch-demo-video')
              if (!video) return
              video.muted = false
              if (video.paused) void video.play().catch(() => {})
            }}
          >
            <DitherWave>
              <div className="ch-cta-content">
                <video
                  className="ch-demo-video"
                  src="/tagihin-product-film.mp4"
                  controls
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  width={1280}
                  height={720}
                  aria-label="Video demo produk Tagihin"
                />
                <div className="ch-cta-copy">
                  <h2 className="ch-cta-title">Siap rapikan tagihan?</h2>
                  <p className="ch-cta-desc">
                    Masuk dengan akun demo yang sudah berisi data contoh. Jelajahi invoice, pembayaran,
                    klien, proyek, dan Cek AI dalam satu workspace yang saling terhubung.
                  </p>
                  <div className="ch-cta-actions">
                    <HeroActions onDemo={onDemo} demoLoading={demoLoading} onLoginClick={onLoginClick} />
                  </div>
                  <p className="ch-cta-note">Akun demo: demo@example.test · kata sandi: sample-password</p>
                </div>
              </div>
            </DitherWave>
          </div>

          <div className="ch-card-layer">
            <div ref={mainCardRef} className="ch-card">
              <div className="ch-sheen" aria-hidden="true" />
              <div className="ch-card-grid">
                <div className="ch-card-left">
                  <h2>Aplikasi penagihan untuk bisnis jasa.</h2>
                  <p>
                    Tagihin membantu freelancer, agensi, dan bisnis jasa mengelola klien, proyek, invoice,
                    dan pembayaran di satu tempat. Cek AI membaca data tagihan lalu mengusulkan tindakan
                    yang tinggal Anda setujui.
                  </p>
                </div>

                <div className="ch-mockup-wrap" role="img" aria-label={TAGIHIN_PHONE_LABEL}>
                  <PhoneMockup mockupRef={mockupRef} />
                </div>

                <div className="ch-brand">
                  <img src="/tagihin-logo.png" alt="Tagihin" width={1024} height={1024} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
