import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  getCurrentWorkspace,
  getErrorMessage,
  getIncomeSummary,
  listActionQueueItems,
  listClients,
  listInvoices,
  listPayments,
  listProjects,
  type ActionQueueItem,
  type Client,
  type IncomeSummary,
  type Invoice,
  type Payment,
  type Profile,
  type Project,
  type Workspace,
} from '../api'
import AiAssistant from './AiAssistant'
import ChangePasswordPanel from './ChangePasswordPanel'
import ClientsTab from './ClientsTab'
import InvoicesTab from './InvoicesTab'
import OverviewTab from './OverviewTab'
import PaymentsTab from './PaymentsTab'
import ProjectsTab from './ProjectsTab'

interface DashboardProps {
  profile: Profile
  onLogout: () => Promise<void>
}

interface DashboardData {
  workspace: Workspace
  summary: IncomeSummary
  actionItems: ActionQueueItem[]
  clients: Client[]
  projects: Project[]
  invoices: Invoice[]
  payments: Payment[]
}

function SvgIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function IconDashboard() {
  return (
    <SvgIcon>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </SvgIcon>
  )
}

function IconClients() {
  return (
    <SvgIcon>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </SvgIcon>
  )
}

function IconProjects() {
  return (
    <SvgIcon>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="m8 13 2.5 2.5L16 10" />
    </SvgIcon>
  )
}

function IconInvoice() {
  return (
    <SvgIcon>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8" />
      <path d="M8 17h5" />
    </SvgIcon>
  )
}

function IconPayment() {
  return (
    <SvgIcon>
      <rect x="2" y="5" width="20" height="14" rx="2.5" />
      <path d="M2 10h20" />
    </SvgIcon>
  )
}

function AiMarkIcon() {
  return (
    <SvgIcon>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="m9 14 2 2 4-4" />
    </SvgIcon>
  )
}

function IconRefresh() {
  return (
    <SvgIcon>
      <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" />
      <path d="M3 21v-5h5" />
      <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" />
      <path d="M21 3v5h-5" />
    </SvgIcon>
  )
}

function IconLogout() {
  return (
    <SvgIcon>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </SvgIcon>
  )
}

function IconMenu() {
  return (
    <SvgIcon>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </SvgIcon>
  )
}

function IconClose() {
  return (
    <SvgIcon>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </SvgIcon>
  )
}

type TabId = 'ringkasan' | 'klien' | 'proyek' | 'invoice' | 'pembayaran'

interface TabDef {
  id: TabId
  label: string
  subtitle: string
  icon: ReactNode
}

const tabs: TabDef[] = [
  {
    id: 'ringkasan',
    label: 'Ringkasan',
    subtitle: 'Pantau arus kas dan status tagihan workspace Anda.',
    icon: <IconDashboard />,
  },
  {
    id: 'klien',
    label: 'Klien',
    subtitle: 'Kelola daftar klien dan kontak penagihan.',
    icon: <IconClients />,
  },
  {
    id: 'proyek',
    label: 'Proyek',
    subtitle: 'Kelola proyek & milestone, konfirmasi progres, dan tagih milestone.',
    icon: <IconProjects />,
  },
  {
    id: 'invoice',
    label: 'Invoice',
    subtitle: 'Buat invoice baru serta catat pembayaran atau janji bayar.',
    icon: <IconInvoice />,
  },
  {
    id: 'pembayaran',
    label: 'Pembayaran',
    subtitle: 'Riwayat pembayaran yang tercatat di workspace.',
    icon: <IconPayment />,
  },
]

async function fetchAllData(): Promise<DashboardData> {
  const [workspace, summary, actionItems, clients, projects, invoices, payments] =
    await Promise.all([
      getCurrentWorkspace(),
      getIncomeSummary(),
      listActionQueueItems(),
      listClients(),
      listProjects(),
      listInvoices(),
      listPayments(),
    ])
  return { workspace, summary, actionItems, clients, projects, invoices, payments }
}

export default function Dashboard({ profile, onLogout }: DashboardProps) {
  const [tab, setTab] = useState<TabId>('ringkasan')
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [aiOpen, setAiOpen] = useState(false)
  const [aiStartTab, setAiStartTab] = useState<'chat' | 'proposals'>('chat')
  const [aiPending, setAiPending] = useState(0)
  const [passwordOpen, setPasswordOpen] = useState(false)

  const refresh = useCallback(async () => {
    setRefreshing(true)
    try {
      const next = await fetchAllData()
      setData(next)
      setLoadError('')
    } catch (err) {
      setLoadError(getErrorMessage(err))
    } finally {
      setRefreshing(false)
    }
  }, [])

  const closeAi = useCallback(() => setAiOpen(false), [])

  useEffect(() => {
    let active = true
    fetchAllData()
      .then((next) => {
        if (!active) return
        setData(next)
        setLoadError('')
      })
      .catch((err: unknown) => {
        if (active) setLoadError(getErrorMessage(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!sidebarOpen) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [sidebarOpen])

  async function handleRetry() {
    setLoading(true)
    setLoadError('')
    try {
      const next = await fetchAllData()
      setData(next)
    } catch (err) {
      setLoadError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await onLogout()
    } finally {
      setLoggingOut(false)
    }
  }

  function selectTab(next: TabId) {
    setTab(next)
    setSidebarOpen(false)
  }

  function openAi(tab: 'chat' | 'proposals' = 'chat') {
    setAiStartTab(tab)
    setAiOpen(true)
    setSidebarOpen(false)
  }

  const currentTab = tabs.find((item) => item.id === tab) ?? tabs[0]
  const workspaceName = data?.workspace.displayName ?? 'Workspace'
  const avatarInitial = profile.email.charAt(0).toUpperCase() || 'U'

  return (
    <div className="app-shell">
      <aside
        className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}
        aria-label="Navigasi utama"
      >
        <div className="sidebar-brand">
          <div className="sidebar-brand-lockup">
            <img src="/Gemini_Generated_Image_bdbcefe9b376fd1d.png" alt="Tagihin." width={1024} height={1024} />
          </div>
          <button
            className="sidebar-close"
            type="button"
            aria-label="Tutup menu navigasi"
            onClick={() => setSidebarOpen(false)}
          >
            <IconClose />
          </button>
        </div>

        <div className="sidebar-workspace" title={workspaceName}>
          <span>Workspace</span>
          <strong>{workspaceName}</strong>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Menu</span>
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${tab === item.id ? 'nav-item-active' : ''}`}
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => selectTab(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}

          <span className="sidebar-section-label sidebar-section-gap">Asisten</span>
          <button
            type="button"
            className={`nav-item ${aiOpen ? 'nav-item-active' : ''}`}
            aria-haspopup="dialog"
            aria-expanded={aiOpen}
            onClick={() => openAi('chat')}
          >
            <span className="nav-icon nav-icon-ai">
              <AiMarkIcon />
            </span>
            <span>Asisten AI</span>
            {aiPending > 0 && (
              <span className="nav-badge" aria-label={`${aiPending} usulan menunggu persetujuan`}>
                {aiPending > 99 ? '99+' : aiPending}
              </span>
            )}
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="user-avatar" aria-hidden="true">
              {avatarInitial}
            </span>
            <span className="sidebar-user-email" title={profile.email}>
              {profile.email}
            </span>
          </div>
          <button
            className="btn btn-sidebar-password"
            type="button"
            onClick={() => {
              setSidebarOpen(false)
              setPasswordOpen(true)
            }}
          >
            <span>Ubah Kata Sandi</span>
          </button>
          <button
            className="btn btn-sidebar-logout"
            type="button"
            onClick={() => void handleLogout()}
            disabled={loggingOut}
          >
            <IconLogout />
            <span>{loggingOut ? 'Keluar...' : 'Keluar'}</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="app-body">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn menu-toggle"
              type="button"
              aria-label="Buka menu navigasi"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              <IconMenu />
            </button>
            <div className="topbar-heading">
              <h1>{currentTab.label}</h1>
              <p>{currentTab.subtitle}</p>
            </div>
          </div>
          <div className="topbar-actions">
            <button
              className="btn btn-ghost"
              type="button"
              aria-label="Muat ulang data"
              onClick={() => void refresh()}
              disabled={loading || refreshing}
            >
              <span className={`btn-icon ${refreshing ? 'spin' : ''}`}>
                <IconRefresh />
              </span>
              <span className="btn-label">{refreshing ? 'Memuat...' : 'Muat ulang'}</span>
            </button>
          </div>
        </header>

        <main className="app-main">
          {loading && !data ? (
            <div className="card state-card" role="status">
              <span className="spinner" aria-hidden="true" />
              <p className="muted">Memuat data dari backend...</p>
            </div>
          ) : !data ? (
            <div className="card state-card">
              {loadError && (
                <p className="alert alert-error" role="alert">
                  {loadError}
                </p>
              )}
              <button className="btn btn-primary" type="button" onClick={() => void handleRetry()}>
                Coba lagi
              </button>
            </div>
          ) : (
            <>
              {loadError && (
                <p className="alert alert-error" role="alert">
                  {loadError}
                </p>
              )}

              {tab === 'ringkasan' && (
                <OverviewTab
                  summary={data.summary}
                  workspaceName={workspaceName}
                  actionItems={data.actionItems}
                  clients={data.clients}
                  invoices={data.invoices}
                  payments={data.payments}
                  onNavigate={selectTab}
                  onOpenAi={openAi}
                />
              )}
              {tab === 'klien' && <ClientsTab clients={data.clients} onRefresh={refresh} />}
              {tab === 'proyek' && (
                <ProjectsTab
                  projects={data.projects}
                  clients={data.clients}
                  invoices={data.invoices}
                  onRefresh={refresh}
                  onNavigate={selectTab}
                />
              )}
              {tab === 'invoice' && (
                <InvoicesTab invoices={data.invoices} clients={data.clients} onRefresh={refresh} />
              )}
              {tab === 'pembayaran' && (
                <PaymentsTab payments={data.payments} invoices={data.invoices} />
              )}
            </>
          )}
        </main>
      </div>

      <AiAssistant
        open={aiOpen}
        initialTab={aiStartTab}
        onClose={closeAi}
        onPendingCountChange={setAiPending}
        onDataChanged={refresh}
      />

      {passwordOpen && <ChangePasswordPanel onClose={() => setPasswordOpen(false)} />}
    </div>
  )
}
