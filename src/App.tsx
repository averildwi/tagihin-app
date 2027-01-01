import { useCallback, useEffect, useState } from 'react'
import { clearToken, getErrorMessage, getMe, getToken, logoutAll, type Profile } from './api'
import Dashboard from './components/Dashboard'
import LandingPage from './components/LandingPage'
import LoginPage from './components/LoginPage'
import PublicInvoicePage from './components/PublicInvoicePage'

function getPublicInvoiceToken(): string | null {
  const match = /^\/invoices\/([^/]+)\/?$/.exec(window.location.pathname)
  if (!match) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return match[1]
  }
}

type AuthState =
  | { status: 'loading' }
  | { status: 'guest' }
  | { status: 'authed'; profile: Profile }

type GuestView = 'landing' | 'login'

export default function App() {
  const publicInvoiceToken = getPublicInvoiceToken()
  const [auth, setAuth] = useState<AuthState>(() =>
    getToken() && !publicInvoiceToken ? { status: 'loading' } : { status: 'guest' },
  )
  const [authMessage, setAuthMessage] = useState('')
  const [guestView, setGuestView] = useState<GuestView>('landing')

  const loadProfile = useCallback(async () => {
    try {
      const profile = await getMe()
      setAuthMessage('')
      setAuth({ status: 'authed', profile })
    } catch (err) {
      clearToken()
      setAuthMessage(getErrorMessage(err))
      setGuestView('login')
      setAuth({ status: 'guest' })
    }
  }, [])

  useEffect(() => {
    if (!publicInvoiceToken && getToken()) void loadProfile()
  }, [loadProfile, publicInvoiceToken])

  useEffect(() => {
    function handleUnauthorized() {
      setAuthMessage('Sesi Anda berakhir. Silakan masuk kembali.')
      setGuestView('login')
      setAuth({ status: 'guest' })
    }
    window.addEventListener('tagihin:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('tagihin:unauthorized', handleUnauthorized)
  }, [])

  function handleLoggedIn(profile: Profile) {
    setAuthMessage('')
    setGuestView('landing')
    setAuth({ status: 'authed', profile })
  }

  async function handleLogout() {
    try {
      await logoutAll()
    } catch {
      // Tetap keluarkan pengguna dari sisi frontend meskipun request gagal.
    }
    clearToken()
    setAuthMessage('')
    setGuestView('landing')
    setAuth({ status: 'guest' })
  }

  function handleBackToLanding() {
    setAuthMessage('')
    setGuestView('landing')
  }

  if (publicInvoiceToken) {
    return <PublicInvoicePage token={publicInvoiceToken} />
  }

  if (auth.status === 'loading') {
    return (
      <div className="auth-page">
        <p className="loading-text">Memuat sesi...</p>
      </div>
    )
  }

  if (auth.status === 'guest') {
    if (guestView === 'login' || authMessage) {
      return (
        <LoginPage
          onLoggedIn={handleLoggedIn}
          initialMessage={authMessage}
          onBack={handleBackToLanding}
        />
      )
    }
    return <LandingPage onLoggedIn={handleLoggedIn} onLoginClick={() => setGuestView('login')} />
  }

  return <Dashboard profile={auth.profile} onLogout={handleLogout} />
}
