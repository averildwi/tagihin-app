import { useEffect, useState, type FormEvent } from 'react'
import { clearToken, getErrorMessage, getMe, login, type Profile } from '../api'

interface LoginPageProps {
  onLoggedIn: (profile: Profile) => void
  initialMessage?: string
  onBack?: () => void
}

export default function LoginPage({ onLoggedIn, initialMessage, onBack }: LoginPageProps) {
  const [email, setEmail] = useState('demo@example.test')
  const [password, setPassword] = useState('sample-password')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(initialMessage ?? '')

  useEffect(() => {
    if (initialMessage) setError(initialMessage)
  }, [initialMessage])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const cleanEmail = email.trim()
    if (!cleanEmail || !password) {
      setError('Email dan kata sandi wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      await login(cleanEmail, password)
      const profile = await getMe()
      onLoggedIn(profile)
    } catch (err) {
      clearToken()
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  function fillDemo() {
    setEmail('demo@example.test')
    setPassword('sample-password')
    setError('')
  }

  return (
    <div className="auth-page">
      <div className="card auth-shell">
        <aside className="auth-showcase" aria-hidden="true">
          <div className="auth-showcase-brand">
            <div className="auth-brand-lockup">
              <img src="/Gemini_Generated_Image_bdbcefe9b376fd1d.png" alt="Tagihin." width={1024} height={1024} />
            </div>
          </div>
          <h2>Kelola invoice &amp; arus kas tanpa ribet.</h2>
          <p>
            Pantau tagihan terbuka, catat pembayaran manual, dan setujui usulan Cek AI dalam satu
            workspace yang rapi.
          </p>
          <ul className="auth-highlights">
            <li>
              <span className="auth-dot" />
              Ringkasan dana tercatat &amp; belum dibayar real-time
            </li>
            <li>
              <span className="auth-dot" />
              Janji bayar klien tercatat rapi dengan jatuh tempo
            </li>
            <li>
              <span className="auth-dot" />
              100% aksi AI menunggu persetujuan Anda
            </li>
          </ul>
        </aside>

        <form className="auth-form" onSubmit={handleSubmit}>
          {onBack && (
            <button type="button" className="auth-back" onClick={onBack}>
              ← Kembali ke beranda
            </button>
          )}

          <div className="auth-brand">
            <div>
              <h1>Masuk ke Tagihin</h1>
              <p>Gunakan akun workspace yang sudah terdaftar untuk melanjutkan.</p>
            </div>
          </div>

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              placeholder="nama@domain.com"
              required
            />
          </label>

          <label className="field">
            <span>Kata sandi</span>
            <div className="auth-password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                required
              />
              <button
                type="button"
                className="auth-toggle-pw"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
              >
                {showPassword ? 'Sembunyi' : 'Lihat'}
              </button>
            </div>
          </label>

          {error && (
            <p className="alert alert-error" role="alert">
              {error}
            </p>
          )}

          <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>

          <p className="hint auth-register-note">
            Akun dibuat oleh pengelola workspace. Belum punya akun? Hubungi admin Tagihin.
          </p>

          <div className="auth-demo-box">
            <span>Ingin langsung mencoba?</span>
            <button type="button" className="btn-link" onClick={fillDemo}>
              Isi akun demo
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
