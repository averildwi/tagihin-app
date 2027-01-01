import { useEffect, useState, type FormEvent } from 'react'
import { changePassword, getErrorMessage } from '../api'

interface ChangePasswordPanelProps {
  onClose: () => void
}

export default function ChangePasswordPanel({ onClose }: ChangePasswordPanelProps) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, submitting])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!currentPassword) {
      setError('Kata sandi saat ini wajib diisi.')
      return
    }
    if (newPassword.length < 8) {
      setError('Kata sandi baru minimal 8 karakter.')
      return
    }
    if (newPassword.length > 128) {
      setError('Kata sandi baru maksimal 128 karakter.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi baru tidak cocok.')
      return
    }
    if (newPassword === currentPassword) {
      setError('Kata sandi baru harus berbeda dari kata sandi saat ini.')
      return
    }

    setSubmitting(true)
    try {
      await changePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setDone(true)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="cp-layer">
      <div
        className="cp-backdrop"
        aria-hidden="true"
        onClick={() => {
          if (!submitting) onClose()
        }}
      />
      <div
        className="card cp-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cp-title"
      >
        <div className="action-head">
          <h2 id="cp-title">Ubah Kata Sandi</h2>
          <button className="btn btn-small" type="button" onClick={onClose} disabled={submitting}>
            Tutup
          </button>
        </div>

        {done ? (
          <>
            <p className="alert alert-success" role="status">
              Kata sandi berhasil diubah. Sesi di perangkat lain sudah dikeluarkan; perangkat ini
              tetap masuk.
            </p>
            <div className="cp-actions">
              <button className="btn btn-primary" type="button" onClick={onClose}>
                Selesai
              </button>
            </div>
          </>
        ) : (
          <form className="cp-form" onSubmit={handleSubmit}>
            <p className="muted">
              Masukkan kata sandi saat ini, lalu kata sandi baru minimal 8 karakter. Setelah
              berhasil, perangkat lain yang masih masuk akan dikeluarkan.
            </p>

            <label className="field">
              <span>Kata sandi saat ini</span>
              <input
                type={showPasswords ? 'text' : 'password'}
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="Kata sandi saat ini"
                required
              />
            </label>

            <label className="field">
              <span>Kata sandi baru</span>
              <input
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
                minLength={8}
                maxLength={128}
                required
              />
            </label>

            <label className="field">
              <span>Konfirmasi kata sandi baru</span>
              <input
                type={showPasswords ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                placeholder="Ulangi kata sandi baru"
                required
              />
            </label>

            <label className="cp-check">
              <input
                type="checkbox"
                checked={showPasswords}
                onChange={(event) => setShowPasswords(event.target.checked)}
              />
              <span>Tampilkan kata sandi</span>
            </label>

            {error && (
              <p className="alert alert-error" role="alert">
                {error}
              </p>
            )}

            <div className="cp-actions">
              <button className="btn btn-primary" type="submit" disabled={submitting}>
                {submitting ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
