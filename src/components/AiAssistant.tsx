import { useCallback, useEffect, useState } from 'react'
import {
  approveProposal,
  getErrorMessage,
  listProposalAuditEvents,
  listProposals,
  reviseProposal,
  runAgentCheck,
  skipProposal,
  type AgentCheckResult,
  type AuditEvent,
  type Proposal,
  type ProposalOutcome,
} from '../api'
import {
  agentToolLabel,
  auditActionLabel,
  auditActorLabel,
  factKindLabel,
  formatDateOnly,
  formatDateTime,
  formatFactSummary,
  proposalOutcomeLabel,
  proposalStatusLabel,
  proposalTypeLabel,
} from '../format'
import AgentChat from './AgentChat'

interface AiAssistantProps {
  open: boolean
  initialTab?: 'chat' | 'proposals'
  onClose: () => void
  onPendingCountChange?: (count: number) => void
  onDataChanged: () => Promise<void>
}

type Message = { type: 'success' | 'error'; text: string } | null
type ActionKind = 'approve' | 'skip' | 'revise'
interface BusyState {
  id: string
  action: ActionKind
}

function AiMarkIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="m9 14 2 2 4-4" />
    </svg>
  )
}

function approvalQuestion(type: Proposal['type']): string {
  switch (type) {
    case 'ISSUE_INVOICE':
      return 'Setujui dan terbitkan invoice? Backend akan mencoba mengirim email invoice ke klien.'
    case 'SEND_REMINDER':
      return 'Setujui dan kirim email pengingat ke klien?'
    case 'SETTLE_PAYMENT':
      return 'Setujui dan selesaikan pembayaran ini? Invoice akan ditandai Lunas.'
    default:
      return 'Setujui usulan ini?'
  }
}

function advisoryNote(type: Proposal['type']): string {
  switch (type) {
    case 'WAIT':
      return 'Hanya informasi: saat ini belum ada tindakan yang perlu dilakukan.'
    case 'NEEDS_CONTEXT':
      return 'Hanya informasi: lengkapi data terkait agar AI bisa menyarankan tindakan.'
    default:
      return 'Hanya informasi: tidak ada aksi otomatis untuk usulan ini.'
  }
}

interface ProposalCardProps {
  proposal: Proposal
  busyAction: ActionKind | null
  disabled: boolean
  onApprove: (proposal: Proposal) => void
  onSkip: (proposal: Proposal) => void
  onRevise: (proposal: Proposal, dueOn: string) => void
}

function ProposalCard({
  proposal,
  busyAction,
  disabled,
  onApprove,
  onSkip,
  onRevise,
}: ProposalCardProps) {
  const [confirming, setConfirming] = useState(false)
  const [dueOn, setDueOn] = useState(proposal.dueOn ?? '')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [history, setHistory] = useState<AuditEvent[] | null>(null)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')

  useEffect(() => {
    if (!historyOpen) return
    let active = true
    setHistoryLoading(true)
    setHistoryError('')
    listProposalAuditEvents(proposal.id)
      .then((list) => {
        if (active) setHistory(list)
      })
      .catch((err: unknown) => {
        if (active) setHistoryError(getErrorMessage(err))
      })
      .finally(() => {
        if (active) setHistoryLoading(false)
      })
    return () => {
      active = false
    }
  }, [historyOpen, proposal.id, proposal.status, proposal.version])

  const typeLabel = proposalTypeLabel[proposal.type] ?? proposal.type
  const statusLabel = proposalStatusLabel[proposal.status] ?? proposal.status
  const isPending = proposal.status === 'PENDING'
  const locked = disabled || busyAction !== null

  return (
    <article className={`ai-card ${isPending ? 'ai-card-pending' : ''}`}>
      <div className="ai-card-head">
        <span className="badge ai-type-badge">{typeLabel}</span>
        <span className={`badge ai-status-${proposal.status.toLowerCase()}`}>{statusLabel}</span>
      </div>

      {proposal.reason && <p className="ai-reason">{proposal.reason}</p>}

      {(proposal.dueOn || proposal.recipientEmail) && (
        <div className="ai-meta">
          {proposal.dueOn && (
            <span>
              Jatuh tempo: <strong>{formatDateOnly(proposal.dueOn)}</strong>
            </span>
          )}
          {proposal.recipientEmail && (
            <span>
              Email: <strong>{proposal.recipientEmail}</strong>
            </span>
          )}
        </div>
      )}

      {Array.isArray(proposal.facts) && proposal.facts.length > 0 && (
        <div className="ai-facts-block">
          <span className="ai-facts-label">Data terkait</span>
          <ul className="ai-facts">
            {proposal.facts.map((fact, index) => (
              <li key={`${fact.kind}-${fact.recordId}-${index}`}>
                <span className="ai-fact-kind">{factKindLabel[fact.kind] ?? fact.kind}</span>{' '}
                {formatFactSummary(fact)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {(proposal.emailSubject || proposal.emailBody) && (
        <details className="ai-draft">
          <summary>Lihat draf email</summary>
          {proposal.emailSubject && (
            <p>
              <strong>Subjek:</strong> {proposal.emailSubject}
            </p>
          )}
          {proposal.emailBody && <p className="ai-email-body">{proposal.emailBody}</p>}
          {proposal.emailBody?.includes('{{shareUrl}}') && (
            <p className="ai-draft-note">
              Tautan invoice akan menggantikan <code>{'{{shareUrl}}'}</code> saat email dikirim.
            </p>
          )}
        </details>
      )}

      {proposal.status === 'ADVISORY' && (
        <p className="ai-card-note">{advisoryNote(proposal.type)}</p>
      )}

      {isPending && proposal.dueOnEditable && (
        <div className="ai-revise">
          <label className="ai-date-field">
            <span>{proposal.dueOn ? 'Ubah tanggal jatuh tempo' : 'Tentukan tanggal jatuh tempo'}</span>
            <input
              type="date"
              value={dueOn}
              onChange={(event) => setDueOn(event.target.value)}
              disabled={locked}
            />
          </label>
          <button
            className="btn btn-small"
            type="button"
            disabled={locked}
            onClick={() => onRevise(proposal, dueOn)}
          >
            {busyAction === 'revise' ? 'Menyimpan...' : 'Simpan tanggal'}
          </button>
        </div>
      )}

      {isPending && (
        <div className="ai-card-actions">
          {confirming && proposal.canApprove ? (
            <div className="ai-confirm" role="group" aria-label="Konfirmasi persetujuan">
              <span>{approvalQuestion(proposal.type)}</span>
              <div className="ai-confirm-actions">
                <button
                  className="btn btn-small btn-primary"
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    setConfirming(false)
                    onApprove(proposal)
                  }}
                >
                  {busyAction === 'approve' ? 'Memproses...' : 'Ya, setujui'}
                </button>
                <button
                  className="btn btn-small"
                  type="button"
                  disabled={locked}
                  onClick={() => setConfirming(false)}
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <>
              {proposal.canApprove && (
                <button
                  className="btn btn-small btn-primary"
                  type="button"
                  disabled={locked}
                  onClick={() => setConfirming(true)}
                >
                  Setujui
                </button>
              )}
              <button
                className="btn btn-small"
                type="button"
                disabled={locked}
                onClick={() => onSkip(proposal)}
              >
                {busyAction === 'skip' ? 'Melewati...' : 'Lewati'}
              </button>
            </>
          )}
        </div>
      )}

      {isPending && !proposal.canApprove && (
        <p className="ai-card-note">
          {proposal.dueOnEditable && proposal.type === 'ISSUE_INVOICE'
            ? 'Tentukan tanggal jatuh tempo terlebih dahulu agar usulan bisa disetujui.'
            : 'Usulan ini belum memenuhi syarat untuk disetujui.'}
        </p>
      )}

      <div className="ai-history">
        <button
          className="btn btn-small"
          type="button"
          aria-expanded={historyOpen}
          onClick={() => setHistoryOpen((prev) => !prev)}
        >
          {historyOpen ? 'Sembunyikan riwayat' : 'Lihat riwayat'}
        </button>
        {historyOpen && (
          <div className="ai-history-body">
            {historyLoading && !history && <p className="ai-hint">Memuat riwayat...</p>}
            {historyError && (
              <p className="alert alert-error" role="alert">
                {historyError}
              </p>
            )}
            {history && history.length === 0 && (
              <p className="ai-hint">Belum ada riwayat untuk usulan ini.</p>
            )}
            {history && history.length > 0 && (
              <ol className="ai-history-list">
                {history.map((event) => {
                  const outcome = event.outcome
                    ? (proposalOutcomeLabel[event.outcome as ProposalOutcome] ?? event.outcome)
                    : ''
                  const redundantOutcome =
                    event.action === 'PROPOSAL_APPROVED' && event.outcome === 'APPROVED'
                  return (
                    <li key={event.id}>
                      <span className="ai-history-action">
                        {auditActionLabel[event.action] ?? event.action}
                        {outcome && !redundantOutcome ? ` (${outcome})` : ''}
                      </span>
                      <span className="ai-history-meta">
                        {auditActorLabel[event.actorKind] ?? event.actorKind} ·{' '}
                        {formatDateTime(event.createdAt)}
                      </span>
                    </li>
                  )
                })}
              </ol>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

export default function AiAssistant({
  open,
  initialTab = 'chat',
  onClose,
  onPendingCountChange,
  onDataChanged,
}: AiAssistantProps) {
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [listLoading, setListLoading] = useState(true)
  const [listError, setListError] = useState('')
  const [message, setMessage] = useState<Message>(null)
  const [runBusy, setRunBusy] = useState(false)
  const [busy, setBusy] = useState<BusyState | null>(null)
  const [lastRun, setLastRun] = useState<AgentCheckResult | null>(null)
  const [tab, setTab] = useState<'chat' | 'proposals'>(initialTab)

  useEffect(() => {
    if (open) setTab(initialTab)
  }, [open, initialTab])

  const loadProposals = useCallback(async (silent = false): Promise<void> => {
    if (!silent) setListLoading(true)
    try {
      const list = await listProposals(50)
      setProposals(Array.isArray(list) ? list : [])
      setListError('')
    } catch (err) {
      setListError(getErrorMessage(err))
    } finally {
      if (!silent) setListLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    listProposals(50)
      .then((list) => {
        if (!active) return
        setProposals(list)
        setListError('')
      })
      .catch((err: unknown) => {
        if (active) setListError(getErrorMessage(err))
      })
      .finally(() => {
        if (active) setListLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!open) return
    setMessage(null)
    void loadProposals()
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose, loadProposals])

  async function handleRunCheck() {
    setRunBusy(true)
    setMessage(null)
    try {
      const result = await runAgentCheck()
      setLastRun(result)
      const parts = [
        result.proposalCount > 0
          ? `${result.proposalCount} usulan tindakan baru dibuat.`
          : 'Pemeriksaan selesai, tidak ada usulan tindakan baru.',
      ]
      if (result.advisoryCount > 0) {
        parts.push(
          `${result.advisoryCount} catatan informasi (belum perlu tindakan) tidak ditampilkan di daftar usulan.`,
        )
      }
      if (result.discardedStaleCount > 0) {
        parts.push(`${result.discardedStaleCount} kandidat kedaluwarsa diabaikan.`)
      }
      setMessage({ type: 'success', text: parts.join(' ') })
      await Promise.allSettled([loadProposals(true), onDataChanged()])
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setRunBusy(false)
    }
  }

  async function handleApprove(proposal: Proposal) {
    setBusy({ id: proposal.id, action: 'approve' })
    setMessage(null)
    try {
      const result = await approveProposal(proposal.id, proposal.version)
      const outcome = proposalOutcomeLabel[result.outcome] ?? result.outcome
      let text = `Usulan "${proposalTypeLabel[proposal.type] ?? proposal.type}" diproses: ${outcome}.`
      if (result.outcome === 'FAILED') {
        text += ' Email gagal dikirim; tindakan lain (jika ada) tetap tercatat.'
      } else if (result.outcome === 'UNCONFIRMED') {
        text += ' Status pengiriman email belum pasti; periksa daftar usulan nanti.'
      }
      const failed = result.outcome === 'FAILED' || result.outcome === 'UNCONFIRMED'
      setMessage({ type: failed ? 'error' : 'success', text })
      await Promise.allSettled([loadProposals(true), onDataChanged()])
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) })
      await loadProposals(true)
    } finally {
      setBusy(null)
    }
  }

  async function handleSkip(proposal: Proposal) {
    setBusy({ id: proposal.id, action: 'skip' })
    setMessage(null)
    try {
      await skipProposal(proposal.id, proposal.version)
      setMessage({
        type: 'success',
        text: `Usulan "${proposalTypeLabel[proposal.type] ?? proposal.type}" dilewati.`,
      })
      await Promise.allSettled([loadProposals(true), onDataChanged()])
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) })
      await loadProposals(true)
    } finally {
      setBusy(null)
    }
  }

  async function handleRevise(proposal: Proposal, dueOn: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueOn)) {
      setMessage({ type: 'error', text: 'Tentukan tanggal jatuh tempo terlebih dahulu.' })
      return
    }
    setBusy({ id: proposal.id, action: 'revise' })
    setMessage(null)
    try {
      const updated = await reviseProposal(proposal.id, { version: proposal.version, dueOn })
      const suffix = updated.canApprove ? ' Usulan sekarang siap disetujui.' : ''
      setMessage({
        type: 'success',
        text: `Tanggal jatuh tempo usulan diperbarui menjadi ${formatDateOnly(updated.dueOn)}.${suffix}`,
      })
      await loadProposals(true)
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) })
      await loadProposals(true)
    } finally {
      setBusy(null)
    }
  }

  const safeProposals = Array.isArray(proposals) ? proposals : []
  const pendingCount = safeProposals.filter((proposal) => proposal.status === 'PENDING').length
  const sorted = [...safeProposals].sort(
    (a, b) => Number(b.status === 'PENDING') - Number(a.status === 'PENDING'),
  )
  const anyBusy = runBusy || busy !== null

  useEffect(() => {
    onPendingCountChange?.(pendingCount)
  }, [pendingCount, onPendingCountChange])

  if (!open) return null

  return (
    <div className="ai-layer">
      <div className="ai-backdrop" aria-hidden="true" onClick={onClose} />
      <aside className="ai-panel" id="ai-panel" role="dialog" aria-modal="true" aria-label="Asisten AI Tagihin">
        <header className="ai-panel-head">
          <div className="ai-panel-title">
            <span className="ai-title-icon">
              <AiMarkIcon className="ai-fab-icon" />
            </span>
            <div>
              <h2>Asisten AI</h2>
              <p>Tanya data atau minta rekomendasi tindakan</p>
            </div>
          </div>
          <button className="ai-close" type="button" aria-label="Tutup menu AI" onClick={onClose}>
            ×
          </button>
        </header>

        <div className="ai-tabs" role="tablist" aria-label="Mode Asisten AI">
          <button
            id="ai-tab-chat"
            type="button"
            role="tab"
            className={`ai-tab ${tab === 'chat' ? 'is-active' : ''}`}
            aria-selected={tab === 'chat'}
            aria-controls="ai-tabpanel-chat"
            onClick={() => setTab('chat')}
          >
            Tanya AI
          </button>
          <button
            id="ai-tab-proposals"
            type="button"
            role="tab"
            className={`ai-tab ${tab === 'proposals' ? 'is-active' : ''}`}
            aria-selected={tab === 'proposals'}
            aria-controls="ai-tabpanel-proposals"
            onClick={() => setTab('proposals')}
          >
            Usulan AI
            {pendingCount > 0 && (
              <span className="ai-tab-badge">{pendingCount > 99 ? '99+' : pendingCount}</span>
            )}
          </button>
        </div>

        <div
          className="ai-tabpanel-chat ai-tabpanel"
          id="ai-tabpanel-chat"
          role="tabpanel"
          aria-labelledby="ai-tab-chat"
          hidden={tab !== 'chat'}
        >
          <AgentChat active={tab === 'chat'} />
        </div>

        <div
          className="ai-panel-body ai-tabpanel"
          id="ai-tabpanel-proposals"
          role="tabpanel"
          aria-labelledby="ai-tab-proposals"
          hidden={tab !== 'proposals'}
        >
          <button
            className="btn btn-primary btn-block"
            type="button"
            disabled={anyBusy}
            onClick={() => void handleRunCheck()}
          >
            {runBusy ? 'AI sedang menganalisis...' : 'Jalankan Cek AI'}
          </button>
          <p className="ai-hint">
            AI membaca data workspace lalu membuat usulan tindakan. Tidak ada invoice atau email
            yang dijalankan tanpa persetujuan Anda.
          </p>

          {message && (
            <p
              className={`alert alert-${message.type}`}
              role={message.type === 'error' ? 'alert' : 'status'}
            >
              {message.text}
            </p>
          )}

          {lastRun && (
            <div className="ai-run-result">
              <p>
                <strong>Cek AI terakhir:</strong> {lastRun.proposalCount} usulan tindakan baru
                {lastRun.advisoryCount > 0 ? ` · ${lastRun.advisoryCount} info` : ''} ·{' '}
                {lastRun.discardedStaleCount} kedaluwarsa
              </p>
              {lastRun.trace.length > 0 && (
                <details className="ai-trace">
                  <summary>Detail proses ({lastRun.trace.length} panggilan data)</summary>
                  <ul>
                    {lastRun.trace.map((entry, index) => (
                      <li key={`${entry.tool}-${index}`}>
                        {agentToolLabel[entry.tool] ?? entry.tool} ·{' '}
                        {entry.outcome === 'OK' ? 'berhasil' : 'gagal'} · {entry.recordCount}{' '}
                        data · {entry.durationMs} ms
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          )}

          <div className="ai-list-head">
            <h3>Usulan untuk ditindaklanjuti ({proposals.length})</h3>
            <button
              className="btn btn-small"
              type="button"
              disabled={listLoading || anyBusy}
              onClick={() => void loadProposals()}
            >
              {listLoading ? 'Memuat...' : 'Muat ulang'}
            </button>
          </div>
          <p className="ai-hint">
            Hanya usulan yang bisa ditindaklanjuti yang ditampilkan. Catatan informasi AI yang
            tidak memerlukan tindakan tidak dimasukkan ke daftar ini.
          </p>

          {listError && (
            <p className="alert alert-error" role="alert">
              {listError}
            </p>
          )}

          {listLoading && proposals.length === 0 ? (
            <p className="empty">Memuat usulan...</p>
          ) : proposals.length === 0 ? (
            !listError && (
              <p className="empty">
                Belum ada usulan yang bisa ditindaklanjuti. Klik{' '}
                <strong>Jalankan Cek AI</strong> untuk meminta AI memeriksa data tagihan Anda.
              </p>
            )
          ) : (
            <div className="ai-list">
              {sorted.map((proposal) => (
                <ProposalCard
                  key={`${proposal.id}:${proposal.version}`}
                  proposal={proposal}
                  busyAction={busy?.id === proposal.id ? busy.action : null}
                  disabled={anyBusy}
                  onApprove={(item) => void handleApprove(item)}
                  onSkip={(item) => void handleSkip(item)}
                  onRevise={(item, dueOn) => void handleRevise(item, dueOn)}
                />
              ))}
            </div>
          )}
        </div>

        <p className="ai-panel-foot">
          AI hanya memberi informasi dan rekomendasi. Keputusan akhir tetap di tangan Anda.
        </p>
      </aside>
    </div>
  )
}
