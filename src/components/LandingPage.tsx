import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { clearToken, getErrorMessage, getMe, login, type Profile } from '../api'
import '../landing.css'
import '../landing-sections.css'
import CtaBand from './landing/CtaBand'
import FaqSection from './landing/FaqSection'
import FeaturesSection from './landing/FeaturesSection'
import PaymentsSection from './landing/PaymentsSection'
import WhySection from './landing/WhySection'
import AiHowItWorks from './ui/AiHowItWorks'
import CinematicHero from './ui/cinematic-hero'
import SummaryBoard from './ui/SummaryBoard'

interface LandingPageProps {
  onLoggedIn: (profile: Profile) => void
  onLoginClick: () => void
}

const DEMO_EMAIL = 'demo@example.test'
const DEMO_PASSWORD = 'sample-password'

type SectionId = 'beranda' | 'ringkasan' | 'fitur' | 'ai' | 'pembayaran' | 'kenapa' | 'faq'

const navItems: { id: SectionId; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'fitur', label: 'Fitur' },
  { id: 'ai', label: 'Cek AI' },
  { id: 'pembayaran', label: 'Pembayaran' },
  { id: 'kenapa', label: 'Kenapa Tagihin' },
  { id: 'faq', label: 'FAQ' },
]

export default function LandingPage({ onLoggedIn, onLoginClick }: LandingPageProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const [activeSection, setActiveSection] = useState<SectionId>('beranda')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)
  const [demoError, setDemoError] = useState('')

  async function handleDemo() {
    if (demoLoading) return
    setDemoError('')
    setDemoLoading(true)
    try {
      await login(DEMO_EMAIL, DEMO_PASSWORD)
      const profile = await getMe()
      onLoggedIn(profile)
    } catch (err) {
      clearToken()
      setDemoError(getErrorMessage(err))
    } finally {
      setDemoLoading(false)
    }
  }

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const progress = progressRef.current
    const sections = navItems
      .map((item) => ({ id: item.id, el: root.querySelector<HTMLElement>(`#${item.id}`) }))
      .filter((item): item is { id: SectionId; el: HTMLElement } => item.el !== null)
    let frame = 0

    const update = () => {
      frame = 0
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (progress) progress.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`

      let currentSection: SectionId = 'beranda'
      sections.forEach(({ id, el }) => {
        if (el.getBoundingClientRect().top <= 140) currentSection = id
      })
      setActiveSection((prev) => (prev === currentSection ? prev : currentSection))
    }

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const items = Array.from(root.querySelectorAll<HTMLElement>('.lp-reveal'))
    if (items.length === 0) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      items.forEach((el) => el.classList.add('is-visible'))
      return
    }

    const vh = window.innerHeight || document.documentElement.clientHeight
    items.forEach((el) => {
      const rect = el.getBoundingClientRect()
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        el.classList.add('is-visible')
      }
    })

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            obs.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.05, rootMargin: '0px 0px -24px 0px' },
    )
    items.forEach((el) => {
      if (!el.classList.contains('is-visible')) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return

    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-parallax]'))
    if (targets.length === 0) return

    let rafId = 0
    const updateParallax = () => {
      rafId = 0
      const scrollY = window.scrollY
      const vh = window.innerHeight || 1
      for (const el of targets) {
        const speed = Number(el.dataset.parallax ?? '0.12')
        const rect = el.getBoundingClientRect()
        // Hitung posisi relatif terhadap tengah viewport agar elemen di bawah tetap seimbang
        const centerOffset = rect.top + rect.height / 2 - vh / 2
        const mode = el.dataset.parallaxMode
        const y = mode === 'hero' ? scrollY * speed : centerOffset * speed
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`
      }
    }

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateParallax)
    }

    updateParallax()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!mobileOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  const demoButtonLabel = demoLoading ? 'Menyiapkan demo...' : 'Coba Demo'

  // Smooth-scroll in-page links (navbar, logo, footer) instead of jumping,
  // and keep the URL hash in sync without triggering a native jump.
  function handleAnchorClick(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null
    const hash = anchor?.getAttribute('href')
    if (!hash || hash.length < 2) return
    const section = document.getElementById(hash.slice(1))
    if (!section) return
    event.preventDefault()
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    section.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    window.history.pushState(null, '', hash)
  }

  function closeMobile() {
    setMobileOpen(false)
  }

  return (
    <div className="lp" ref={rootRef} onClick={handleAnchorClick}>
      <div className="lp-progress" ref={progressRef} aria-hidden="true" />
      <div className="lp-parallax-bg" aria-hidden="true">
        <span className="lp-px-orb lp-px-orb-1" data-parallax="0.22" data-parallax-mode="hero" />
        <span className="lp-px-orb lp-px-orb-2" data-parallax="-0.18" data-parallax-mode="hero" />
        <span className="lp-px-orb lp-px-orb-3" data-parallax="0.14" data-parallax-mode="hero" />
        <span className="lp-px-grid" data-parallax="0.08" data-parallax-mode="hero" />
      </div>

      <header className="lp-nav">
        <div className="lp-container lp-nav-inner">
          <a href="#beranda" className="lp-brand" aria-label="Tagihin, kembali ke beranda">
            <span className="lp-brand-lockup">
              <img src="/tagihin-logo.png" alt="Tagihin." width={1024} height={1024} fetchPriority="high" />
            </span>
          </a>

          <nav className="lp-nav-links" aria-label="Navigasi utama">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeSection === item.id ? 'is-active' : undefined}
                aria-current={activeSection === item.id ? 'true' : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="lp-nav-actions">
            <button type="button" className="lp-btn lp-btn-quiet" onClick={onLoginClick}>
              Masuk
            </button>
            <button type="button" className="lp-btn lp-btn-primary" onClick={handleDemo} disabled={demoLoading}>
              {demoButtonLabel}
              <span className="lp-btn-suffix" aria-hidden="true">
                →
              </span>
            </button>
          </div>

          <button
            type="button"
            className="lp-menu-toggle"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            aria-controls="lp-mobile-menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span className={`lp-menu-icon${mobileOpen ? ' is-open' : ''}`} aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>

        {mobileOpen && (
          <div className="lp-mobile-menu" id="lp-mobile-menu">
            <nav aria-label="Navigasi seluler">
              {navItems.map((item) => (
                <a key={item.id} href={`#${item.id}`} onClick={closeMobile}>
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="lp-mobile-actions">
              <button
                type="button"
                className="lp-btn lp-btn-quiet"
                onClick={() => {
                  closeMobile()
                  onLoginClick()
                }}
              >
                Masuk
              </button>
              <button
                type="button"
                className="lp-btn lp-btn-primary"
                onClick={() => {
                  closeMobile()
                  void handleDemo()
                }}
                disabled={demoLoading}
              >
                {demoButtonLabel}
              </button>
            </div>
          </div>
        )}
      </header>

      {demoError ? (
        <p className="lp-alert lp-alert-fixed" role="alert">
          {demoError}
        </p>
      ) : null}

      <main>
        <CinematicHero onDemo={handleDemo} demoLoading={demoLoading} onLoginClick={onLoginClick} />

        <section
          id="ringkasan"
          className="lp-section rv-section rv-summary"
          aria-labelledby="lp-summary-title"
        >
          <div className="lp-container">
            <header className="lp-section-head lp-split-head lp-reveal">
              <div>
                <span className="lp-kicker">01 / Ringkasan</span>
                <h2 id="lp-summary-title">
                  Ringkasan yang bisa dibaca dalam <em>sekali lihat</em>.
                </h2>
              </div>
              <p>
                Contoh di bawah memakai data workspace demo. Setelah masuk, menu Ringkasan menampilkan
                angka dari workspace yang sedang aktif.
              </p>
            </header>

            <div className="lp-reveal">
              <SummaryBoard onDemo={handleDemo} demoLoading={demoLoading} />
            </div>
          </div>
        </section>

        <FeaturesSection />

        <section id="ai" className="lp-section rv-section rv-aiw" aria-labelledby="aiw-title">
          <div className="lp-container">
            <AiHowItWorks />
          </div>
        </section>

        <PaymentsSection />
        <WhySection />
        <FaqSection />

        <CtaBand onDemo={handleDemo} demoLoading={demoLoading} onLoginClick={onLoginClick} />
      </main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <div className="lp-footer-brand">
            <div className="lp-footer-lockup">
              <img src="/tagihin-logo.png" alt="Tagihin." width={1024} height={1024} loading="lazy" />
            </div>
            <p>Meja kerja penagihan untuk freelancer, agensi, dan bisnis jasa.</p>
          </div>
          <div className="lp-footer-meta">
            <nav className="lp-footer-links" aria-label="Navigasi footer">
              {navItems.map((item) => (
                <a key={item.id} href={`#${item.id}`}>
                  {item.label}
                </a>
              ))}
              <button type="button" onClick={onLoginClick}>
                Masuk
              </button>
            </nav>
            <p>© {new Date().getFullYear()} Tagihin. Semua hak dilindungi.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
