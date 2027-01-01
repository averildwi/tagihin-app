import { useEffect, useState, type FormEvent } from 'react'
import {
  confirmMilestoneProgress,
  createProject,
  getErrorMessage,
  getProject,
  issueMilestoneInvoice,
  type Client,
  type Invoice,
  type Milestone,
  type MilestoneInput,
  type MilestoneTrigger,
  type Project,
  type ProjectDetail,
} from '../api'
import {
  formatDateOnly,
  formatDateTime,
  formatIdr,
  milestoneStatusLabel,
  milestoneTriggerLabel,
  parseRupiahInput,
  wibDatePlusDays,
} from '../format'
import CountUp from './ui/CountUp'

interface ProjectsTabProps {
  projects: Project[]
  clients: Client[]
  invoices: Invoice[]
  onRefresh: () => Promise<void>
  onNavigate: (tab: 'invoice') => void
}

type Message = { type: 'success' | 'error'; text: string } | null

interface MilestoneDraft {
  key: number
  label: string
  amount: string
  trigger: MilestoneTrigger
  readyOn: string
  progressCondition: string
  agreedDueOn: string
}

let nextDraftKey = 1

function emptyDraft(): MilestoneDraft {
  return {
    key: nextDraftKey++,
    label: '',
    amount: '',
    trigger: 'DATE',
    readyOn: wibDatePlusDays(7),
    progressCondition: '',
    agreedDueOn: '',
  }
}

export default function ProjectsTab({
  projects,
  clients,
  invoices,
  onRefresh,
  onNavigate,
}: ProjectsTabProps) {
  const [clientId, setClientId] = useState('')
  const [title, setTitle] = useState('')
  const [drafts, setDrafts] = useState<MilestoneDraft[]>(() => [emptyDraft()])
  const [submitting, setSubmitting] = useState(false)
  const [formMessage, setFormMessage] = useState<Message>(null)

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [detail, setDetail] = useState<ProjectDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')
  const [detailMessage, setDetailMessage] = useState<Message>(null)
  const [reloadToken, setReloadToken] = useState(0)
  const [busyMilestoneId, setBusyMilestoneId] = useState<string | null>(null)

  const [issueMilestoneId, setIssueMilestoneId] = useState<string | null>(null)
  const [issueDueOn, setIssueDueOn] = useState('')
  const [issueError, setIssueError] = useState('')

  const clientName = (id: string) =>
    clients.find((client) => client.id === id)?.displayName ?? '(klien tidak ditemukan)'

  const invoiceReference = (invoiceId: string | null) =>
    invoiceId
      ? invoices.find((invoice) => invoice.id === invoiceId)?.reference ?? 'Tersedia di tab Invoice'
      : '-'

  useEffect(() => {
    if (projects.length === 0) {
      if (selectedProjectId) setSelectedProjectId(null)
      return
    }
    if (!selectedProjectId || !projects.some((project) => project.id === selectedProjectId)) {
      setSelectedProjectId(projects[0].id)
    }
  }, [projects, selectedProjectId])

  useEffect(() => {
    if (!selectedProjectId) {
      setDetail(null)
      setDetailLoading(false)
      setDetailError('')
      return
    }
    let active = true
    setDetailLoading(true)
    setDetailError('')
    getProject(selectedProjectId)
      .then((project) => {
        if (active) setDetail(project)
      })
      .catch((err: unknown) => {
        if (active) {
          setDetail(null)
          setDetailError(getErrorMessage(err))
        }
      })
      .finally(() => {
        if (active) setDetailLoading(false)
      })
    return () => {
      active = false
    }
  }, [selectedProjectId, reloadToken])

  function updateDraft(key: number, patch: Partial<MilestoneDraft>) {
    setDrafts((prev) =>
      prev.map((draft) => (draft.key === key ? { ...draft, ...patch } : draft)),
    )
  }

  function addDraft() {
    setDrafts((prev) => (prev.length >= 50 ? prev : [...prev, emptyDraft()]))
  }

  function removeDraft(key: number) {
    setDrafts((prev) => (prev.length <= 1 ? prev : prev.filter((draft) => draft.key !== key)))
  }

  async function handleCreateProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormMessage(null)

    if (!clientId) {
      setFormMessage({ type: 'error', text: 'Pilih klien terlebih dahulu.' })
      return
    }
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setFormMessage({ type: 'error', text: 'Nama proyek wajib diisi.' })
      return
    }
    if (cleanTitle.length > 120) {
      setFormMessage({ type: 'error', text: 'Nama proyek maksimal 120 karakter.' })
      return
    }

    for (let index = 0; index < drafts.length; index += 1) {
      const draft = drafts[index]
      const prefix = `Milestone #${index + 1}: `
      const label = draft.label.trim()
      if (!label) {
        setFormMessage({ type: 'error', text: `${prefix}nama milestone wajib diisi.` })
        return
      }
      if (label.length > 120) {
        setFormMessage({ type: 'error', text: `${prefix}nama milestone maksimal 120 karakter.` })
        return
      }
      if (!parseRupiahInput(draft.amount)) {
        setFormMessage({ type: 'error', text: `${prefix}jumlah harus lebih dari 0.` })
        return
      }
      if (draft.trigger === 'DATE' && !draft.readyOn) {
        setFormMessage({ type: 'error', text: `${prefix}tanggal siap ditagih wajib diisi.` })
        return
      }
      if (draft.trigger === 'PROGRESS') {
        const condition = draft.progressCondition.trim()
        if (!condition) {
          setFormMessage({ type: 'error', text: `${prefix}syarat progres wajib diisi.` })
          return
        }
        if (condition.length > 500) {
          setFormMessage({ type: 'error', text: `${prefix}syarat progres maksimal 500 karakter.` })
          return
        }
      }
    }

    const milestones: MilestoneInput[] = drafts.map((draft) => {
      const input: MilestoneInput = {
        label: draft.label.trim(),
        amountIdr: parseRupiahInput(draft.amount),
        trigger: draft.trigger,
      }
      if (draft.trigger === 'DATE') input.readyOn = draft.readyOn
      else input.progressCondition = draft.progressCondition.trim()
      if (draft.agreedDueOn) input.agreedDueOn = draft.agreedDueOn
      return input
    })

    setSubmitting(true)
    try {
      const created = await createProject(clientId, { title: cleanTitle, milestones })
      setFormMessage({
        type: 'success',
        text: `Proyek "${created.title}" dengan ${created.milestones.length} milestone berhasil dibuat.`,
      })
      setTitle('')
      setDrafts([emptyDraft()])
      setDetailMessage(null)
      setIssueMilestoneId(null)
      await onRefresh()
      setSelectedProjectId(created.id)
    } catch (err) {
      setFormMessage({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setSubmitting(false)
    }
  }

  function selectProject(projectId: string) {
    setSelectedProjectId(projectId)
    setDetailMessage(null)
    setIssueMilestoneId(null)
    setIssueError('')
  }

  async function handleConfirmProgress(milestone: Milestone) {
    setBusyMilestoneId(milestone.id)
    setDetailMessage(null)
    try {
      await confirmMilestoneProgress(milestone.id)
      setDetailMessage({
        type: 'success',
        text: `Progres milestone "${milestone.label}" dikonfirmasi. Milestone siap ditagih.`,
      })
      await onRefresh()
      setReloadToken((token) => token + 1)
    } catch (err) {
      setDetailMessage({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setBusyMilestoneId(null)
    }
  }

  function openIssue(milestone: Milestone) {
    setIssueMilestoneId(milestone.id)
    setIssueDueOn(milestone.agreedDueOn ?? wibDatePlusDays(7))
    setIssueError('')
    setDetailMessage(null)
  }

  async function handleIssueInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!detail || !issueMilestoneId) return
    const milestone = detail.milestones.find((item) => item.id === issueMilestoneId)
    if (!milestone) return
    setIssueError('')

    const hasAgreedDueDate = Boolean(milestone.agreedDueOn)
    if (!hasAgreedDueDate && !issueDueOn) {
      setIssueError('Tanggal jatuh tempo invoice wajib diisi.')
      return
    }

    setBusyMilestoneId(milestone.id)
    try {
      const invoice = await issueMilestoneInvoice(
        milestone.id,
        hasAgreedDueDate ? undefined : issueDueOn,
      )
      setIssueMilestoneId(null)
      setDetailMessage({
        type: 'success',
        text: `Invoice ${invoice.reference} untuk milestone "${milestone.label}" berhasil diterbitkan.`,
      })
      await onRefresh()
      setReloadToken((token) => token + 1)
    } catch (err) {
      setIssueError(getErrorMessage(err))
    } finally {
      setBusyMilestoneId(null)
    }
  }

  const issueMilestone =
    detail?.milestones.find((milestone) => milestone.id === issueMilestoneId) ?? null

  const projectTotal = detail
    ? detail.milestones
        .reduce((sum, milestone) => sum + BigInt(milestone.amountIdr || '0'), 0n)
        .toString()
    : '0'

  const showLoadingDetail = Boolean(selectedProjectId) && detailLoading && detail?.id !== selectedProjectId

  return (
    <div className="stack">
      <section className="clients-hero">
        <div className="clients-hero-copy">
          <h2>Proyek &amp; Milestone</h2>
          <p>Bagi proyek menjadi milestone, konfirmasi progres, lalu terbitkan invoice dari milestone yang siap ditagih.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div className="clients-hero-stat">
            <span>Total Proyek</span>
            <strong>
              <CountUp to={projects.length} />
            </strong>
          </div>
        </div>
      </section>

      <form className="card form-card" onSubmit={handleCreateProject}>
        <div className="card-head-row">
          <h2>Buat Proyek Baru</h2>
          <span className="muted" style={{ fontSize: '0.82rem' }}>
            Minimal 1 milestone per proyek
          </span>
        </div>
        {clients.length === 0 && (
          <p className="alert alert-info">
            Belum ada klien. Tambahkan klien terlebih dahulu di menu <strong>Klien</strong>.
          </p>
        )}
        <div className="form-grid">
          <label className="field">
            <span>Klien</span>
            <select value={clientId} onChange={(event) => setClientId(event.target.value)}>
              <option value="">-- Pilih klien --</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.displayName} ({client.email})
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Nama proyek</span>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Contoh: Website company profile"
              maxLength={120}
            />
          </label>
        </div>

        <div className="milestone-editor">
          <div className="milestone-editor-head">
            <strong>Milestone ({drafts.length})</strong>
          </div>
          {drafts.map((draft, index) => (
            <div className="milestone-draft" key={draft.key}>
              <div className="milestone-draft-head">
                <strong>Milestone #{index + 1}</strong>
                <button
                  className="btn btn-small"
                  type="button"
                  onClick={() => removeDraft(draft.key)}
                  disabled={drafts.length <= 1}
                >
                  Hapus
                </button>
              </div>
              <div className="form-grid">
                <label className="field">
                  <span>Nama milestone</span>
                  <input
                    type="text"
                    value={draft.label}
                    onChange={(event) => updateDraft(draft.key, { label: event.target.value })}
                    placeholder="Contoh: DP 50%"
                    maxLength={120}
                  />
                </label>
                <label className="field">
                  <span>Jumlah (Rp)</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={draft.amount}
                    onChange={(event) => updateDraft(draft.key, { amount: event.target.value })}
                    placeholder="Contoh: 1500000"
                  />
                </label>
                <label className="field">
                  <span>Pemicu penagihan</span>
                  <select
                    value={draft.trigger}
                    onChange={(event) =>
                      updateDraft(draft.key, { trigger: event.target.value as MilestoneTrigger })
                    }
                  >
                    <option value="DATE">Tanggal tetap</option>
                    <option value="PROGRESS">Konfirmasi progres</option>
                  </select>
                </label>
                {draft.trigger === 'DATE' ? (
                  <label className="field">
                    <span>Siap ditagih pada</span>
                    <input
                      type="date"
                      value={draft.readyOn}
                      onChange={(event) => updateDraft(draft.key, { readyOn: event.target.value })}
                    />
                  </label>
                ) : (
                  <label className="field">
                    <span>Syarat progres</span>
                    <input
                      type="text"
                      value={draft.progressCondition}
                      onChange={(event) =>
                        updateDraft(draft.key, { progressCondition: event.target.value })
                      }
                      placeholder="Contoh: Desain disetujui klien"
                      maxLength={500}
                    />
                  </label>
                )}
                <label className="field">
                  <span>Jatuh tempo disepakati (opsional)</span>
                  <input
                    type="date"
                    value={draft.agreedDueOn}
                    onChange={(event) =>
                      updateDraft(draft.key, { agreedDueOn: event.target.value })
                    }
                  />
                </label>
              </div>
            </div>
          ))}
          <div className="row-actions">
            <button
              className="btn btn-small"
              type="button"
              onClick={addDraft}
              disabled={drafts.length >= 50}
            >
              + Tambah Milestone
            </button>
          </div>
          <p className="hint">
            Pemicu <strong>Tanggal tetap</strong> membuat milestone siap ditagih setelah tanggalnya tiba.
            Pemicu <strong>Konfirmasi progres</strong> membuat milestone siap setelah Anda menekan
            Konfirmasi Progres di detail proyek. Jika jatuh tempo disepakati diisi, invoice memakai
            tanggal tersebut; jika kosong, Anda memilih jatuh tempo saat menagih.
          </p>
        </div>

        <div className="form-actions" style={{ marginTop: '14px' }}>
          <button
            className="btn btn-primary"
            type="submit"
            disabled={submitting || clients.length === 0}
          >
            {submitting ? 'Menyimpan...' : 'Simpan Proyek'}
          </button>
        </div>
        {formMessage && (
          <p
            className={`alert alert-${formMessage.type}`}
            role={formMessage.type === 'error' ? 'alert' : 'status'}
          >
            {formMessage.text}
          </p>
        )}
      </form>

      <div className="card">
        <div className="card-head-row">
          <h2>Daftar Proyek ({projects.length})</h2>
        </div>
        {projects.length === 0 ? (
          <p className="empty">Belum ada proyek. Buat proyek dan milestone lewat formulir di atas.</p>
        ) : (
          <div className="ref-table-scroll">
            <table className="ref-table">
              <thead>
                <tr>
                  <th>Proyek</th>
                  <th>Klien</th>
                  <th>Dibuat</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr
                    key={project.id}
                    className={selectedProjectId === project.id ? 'is-selected' : undefined}
                  >
                    <td className="ref-fw">{project.title}</td>
                    <td>{clientName(project.clientId)}</td>
                    <td>{formatDateTime(project.createdAt)}</td>
                    <td>
                      <button
                        className="btn btn-small"
                        type="button"
                        onClick={() => selectProject(project.id)}
                      >
                        {selectedProjectId === project.id ? 'Dipilih' : 'Lihat Milestone'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {issueMilestone && detail && (
        <div className="card action-panel">
          <div className="action-head">
            <h2>Terbitkan Invoice: {issueMilestone.label}</h2>
            <button
              className="btn btn-small"
              type="button"
              onClick={() => setIssueMilestoneId(null)}
            >
              Tutup
            </button>
          </div>
          <p className="muted">
            Proyek: <strong>{detail.title}</strong> · Klien:{' '}
            <strong>{clientName(detail.clientId)}</strong> · Jumlah:{' '}
            <strong>{formatIdr(issueMilestone.amountIdr)}</strong>
          </p>
          <form onSubmit={handleIssueInvoice}>
            <div className="form-grid">
              {issueMilestone.agreedDueOn ? (
                <p className="hint" style={{ margin: 0 }}>
                  Jatuh tempo mengikuti kesepakatan:{' '}
                  <strong>{formatDateOnly(issueMilestone.agreedDueOn)}</strong>
                </p>
              ) : (
                <label className="field">
                  <span>Jatuh tempo invoice</span>
                  <input
                    type="date"
                    value={issueDueOn}
                    onChange={(event) => setIssueDueOn(event.target.value)}
                  />
                </label>
              )}
              <div className="form-actions">
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={busyMilestoneId === issueMilestone.id}
                >
                  {busyMilestoneId === issueMilestone.id ? 'Menerbitkan...' : 'Terbitkan Invoice'}
                </button>
              </div>
            </div>
          </form>
          {issueError && (
            <p className="alert alert-error" role="alert">
              {issueError}
            </p>
          )}
        </div>
      )}

      {detailError && (
        <p className="alert alert-error" role="alert">
          {detailError}
        </p>
      )}

      {selectedProjectId && (
        <div className="card">
          {showLoadingDetail ? (
            <div className="state-card" role="status">
              <span className="spinner" aria-hidden="true" />
              <p className="muted">Memuat milestone proyek...</p>
            </div>
          ) : detail && detail.id === selectedProjectId ? (
            <>
              <div className="card-head-row" style={{ flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h2>Milestone: {detail.title}</h2>
                  <p className="muted" style={{ margin: 0 }}>
                    Klien: <strong>{clientName(detail.clientId)}</strong> · Total nilai proyek:{' '}
                    <strong>{formatIdr(projectTotal)}</strong>
                  </p>
                </div>
                {detailLoading && (
                  <span className="muted" style={{ fontSize: '0.82rem' }}>
                    Memuat ulang...
                  </span>
                )}
              </div>

              {detail.milestones.length === 0 ? (
                <p className="empty">Proyek ini tidak memiliki milestone.</p>
              ) : (
                <ul className="milestone-list">
                  {detail.milestones.map((milestone) => (
                    <li className="milestone-item" key={milestone.id}>
                      <div className="milestone-item-head">
                        <div className="milestone-item-title">
                          <strong>{milestone.label}</strong>
                          <span
                            className={`ref-status status-${milestone.status.toLowerCase()}`}
                          >
                            <i aria-hidden="true" />
                            {milestoneStatusLabel[milestone.status]}
                          </span>
                        </div>
                        <span className="ref-fw">{formatIdr(milestone.amountIdr)}</span>
                      </div>
                      <div className="milestone-item-meta">
                        <span>Pemicu: {milestoneTriggerLabel[milestone.trigger]}</span>
                        {milestone.trigger === 'DATE' ? (
                          <span>Siap ditagih: {formatDateOnly(milestone.readyOn)}</span>
                        ) : (
                          <span>Syarat: {milestone.progressCondition || '-'}</span>
                        )}
                        {milestone.trigger === 'PROGRESS' && milestone.progressConfirmedAt && (
                          <span>Progres dikonfirmasi {formatDateTime(milestone.progressConfirmedAt)}</span>
                        )}
                        {milestone.agreedDueOn && (
                          <span>Jatuh tempo disepakati: {formatDateOnly(milestone.agreedDueOn)}</span>
                        )}
                      </div>
                      <div className="row-actions">
                        {milestone.trigger === 'PROGRESS' &&
                          milestone.status === 'BLOCKED' &&
                          !milestone.progressConfirmedAt && (
                            <button
                              className="btn btn-small btn-primary"
                              type="button"
                              disabled={busyMilestoneId === milestone.id}
                              onClick={() => void handleConfirmProgress(milestone)}
                            >
                              {busyMilestoneId === milestone.id
                                ? 'Menyimpan...'
                                : 'Konfirmasi Progres'}
                            </button>
                          )}
                        {milestone.status === 'READY' && (
                          <button
                            className="btn btn-small btn-primary"
                            type="button"
                            disabled={busyMilestoneId === milestone.id}
                            onClick={() => openIssue(milestone)}
                          >
                            Tagih Sekarang
                          </button>
                        )}
                        {milestone.status === 'INVOICED' && (
                          <>
                            <span className="muted">
                              Invoice: <strong className="mono">{invoiceReference(milestone.invoiceId)}</strong>
                            </span>
                            <button
                              className="btn btn-small"
                              type="button"
                              onClick={() => onNavigate('invoice')}
                            >
                              Lihat Invoice
                            </button>
                          </>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {detailMessage && (
                <p
                  className={`alert alert-${detailMessage.type}`}
                  role={detailMessage.type === 'error' ? 'alert' : 'status'}
                >
                  {detailMessage.text}
                </p>
              )}
            </>
          ) : null}
        </div>
      )}
    </div>
  )
}
