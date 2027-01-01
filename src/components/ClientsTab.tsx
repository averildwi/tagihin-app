import { useState, type FormEvent } from 'react'
import { createClient, getErrorMessage, type Client } from '../api'
import { formatDateTime } from '../format'
import CountUp from './ui/CountUp'
import SpotlightCard from './ui/SpotlightCard'

interface ClientsTabProps {
  clients: Client[]
  onRefresh: () => Promise<void>
}

type Message = { type: 'success' | 'error'; text: string } | null

const avatarTones = ['av-teal', 'av-blue', 'av-pink', 'av-orange', 'av-purple']
const PHOTO_STORAGE_KEY = 'tagihin_client_photos_v1'

function loadClientPhotos(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PHOTO_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Record<string, string>) : {}
  } catch {
    return {}
  }
}

function saveClientPhotos(map: Record<string, string>) {
  try {
    localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(map))
  } catch {
    // Abaikan jika kapasitas localStorage penuh.
  }
}

export default function ClientsTab({ clients, onRefresh }: ClientsTabProps) {
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [search, setSearch] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<Message>(null)
  const [photos, setPhotos] = useState<Record<string, string>>(() => loadClientPhotos())

  function handlePhotoUpload(clientId: string, file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'File foto harus berupa gambar (PNG/JPG/WebP).' })
      return
    }
    if (file.size > 1_500_000) {
      setMessage({ type: 'error', text: 'Ukuran foto maksimal 1,5 MB.' })
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : ''
      if (!dataUrl) return
      setPhotos((prev) => {
        const next = { ...prev, [clientId]: dataUrl }
        saveClientPhotos(next)
        return next
      })
      setMessage({ type: 'success', text: 'Foto klien berhasil diperbarui (tersimpan di browser ini).' })
    }
    reader.readAsDataURL(file)
  }

  function handleRemovePhoto(clientId: string) {
    setPhotos((prev) => {
      const next = { ...prev }
      delete next[clientId]
      saveClientPhotos(next)
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)

    if (!displayName.trim()) {
      setMessage({ type: 'error', text: 'Nama klien wajib diisi.' })
      return
    }
    if (!email.trim()) {
      setMessage({ type: 'error', text: 'Email klien wajib diisi.' })
      return
    }

    setSubmitting(true)
    try {
      const client = await createClient({ displayName: displayName.trim(), email: email.trim() })
      setDisplayName('')
      setEmail('')
      setMessage({ type: 'success', text: `Klien "${client.displayName}" berhasil ditambahkan.` })
      await onRefresh()
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setSubmitting(false)
    }
  }

  const query = search.trim().toLowerCase()
  const filteredClients = query
    ? clients.filter(
        (c) =>
          c.displayName.toLowerCase().includes(query) ||
          c.email.toLowerCase().includes(query),
      )
    : clients

  return (
    <div className="stack">
      <section className="clients-hero">
        <div className="clients-hero-copy">
          <h2>Daftar Klien</h2>
          <p>Kelola semua kontak penagihan workspace Anda di satu tempat yang rapi.</p>
        </div>
        <div className="clients-hero-stat">
          <span>Total Klien</span>
          <strong>
            <CountUp to={clients.length} />
          </strong>
        </div>
      </section>

      <form className="card form-card" onSubmit={handleSubmit}>
        <div className="card-head-row">
          <h2>Tambah Klien Baru</h2>
          <span className="muted" style={{ fontSize: '0.82rem' }}>
            Dipakai sebagai penerima invoice &amp; pengingat
          </span>
        </div>
        <div className="form-grid">
          <label className="field">
            <span>Nama klien</span>
            <input
              type="text"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Contoh: Studio Demo"
              maxLength={120}
            />
          </label>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="contoh: studio@example.test"
            />
          </label>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Menyimpan...' : '+ Tambah Klien'}
            </button>
          </div>
        </div>
        {message && (
          <p
            className={`alert alert-${message.type}`}
            role={message.type === 'error' ? 'alert' : 'status'}
          >
            {message.text}
          </p>
        )}
      </form>

      <div className="card">
        <div className="card-head-row" style={{ flexWrap: 'wrap' }}>
          <h2>Semua Klien ({filteredClients.length})</h2>
          <div className="clients-search">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau email klien..."
              aria-label="Cari klien"
            />
          </div>
        </div>

        {filteredClients.length === 0 ? (
          <p className="empty">
            {clients.length === 0
              ? 'Belum ada klien. Tambahkan lewat formulir di atas.'
              : 'Tidak ada klien yang cocok dengan pencarian Anda.'}
          </p>
        ) : (
          <div className="clients-grid">
            {filteredClients.map((client, idx) => {
              const photo = photos[client.id]
              return (
                <SpotlightCard key={client.id} className="client-tile">
                  <div className="client-tile-top">
                    {photo ? (
                      <img
                        src={photo}
                        alt={client.displayName}
                        className="client-avatar-img"
                        width={42}
                        height={42}
                      />
                    ) : (
                      <span className={`ref-avatar ref-avatar-lg ${avatarTones[idx % avatarTones.length]}`}>
                        {client.displayName.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div className="client-tile-meta">
                      <strong title={client.displayName}>{client.displayName}</strong>
                      <span title={client.email}>{client.email}</span>
                    </div>
                  </div>
                  <div className="client-photo-actions">
                    <label className="client-photo-btn">
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => {
                          handlePhotoUpload(client.id, e.target.files?.[0])
                          e.target.value = ''
                        }}
                      />
                      {photo ? 'Ganti foto' : 'Tambah foto'}
                    </label>
                    {photo && (
                      <button
                        type="button"
                        className="client-photo-remove"
                        onClick={() => handleRemovePhoto(client.id)}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <div className="client-tile-foot">
                    <span>Ditambahkan</span>
                    <strong>{formatDateTime(client.createdAt)}</strong>
                  </div>
                </SpotlightCard>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
