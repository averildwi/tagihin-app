import type { ReactNode } from 'react';
import { ForbiddenState, RetryState } from '@/components/data-state';
import { LogoutButton } from '@/components/LogoutButton';
import { RetryWorkspaceRead, WorkspaceNavigation } from '@/components/workspace-navigation';
import { AUTH_COPY } from '@/lib/api/auth';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { nestRequest } from '@/lib/server/nest';
import type { Profile, Workspace } from '@/lib/types';

function WorkspaceNotice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-sign-in px-gutter py-region">
      <p className="mb-section text-h2">Tagihin</p>
      <h1 className="mb-gutter text-h1">{title}</h1>
      {children}
    </main>
  );
}

function WorkspaceUnavailable() {
  return (
    <WorkspaceNotice title="Workspace belum bisa dimuat">
      <RetryState title="" action={<RetryWorkspaceRead />}>
        Muat ulang data untuk membuka workspace.
      </RetryState>
    </WorkspaceNotice>
  );
}

export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  let profileResult;
  let workspaceResult;
  try {
    [profileResult, workspaceResult] = await Promise.all([
      nestRequest<Profile>('/auth/me'),
      nestRequest<Workspace>('/workspaces/current'),
    ]);
  } catch (error) {
    if (error instanceof NetworkError || error instanceof ProtocolError) return <WorkspaceUnavailable />;
    throw error;
  }

  if (profileResult.status === 403 || workspaceResult.status === 403) {
    return (
      <WorkspaceNotice title="Akses workspace ditolak">
        <ForbiddenState title="" action={<LogoutButton />} />
      </WorkspaceNotice>
    );
  }
  const profile = profileResult.body?.data;
  if (profile && workspaceResult.status === 404) {
    return (
      <WorkspaceNotice title={AUTH_COPY.workspaceMissing}>
        <div className="space-y-gutter rounded-panel border border-divider bg-surface p-gutter">
          <p className="wrap-anywhere text-small text-ink-muted">Akun {profile.email} belum terhubung ke workspace.</p>
          <LogoutButton />
        </div>
      </WorkspaceNotice>
    );
  }
  const workspace = workspaceResult.body?.data;
  if (!profile || !workspace) return <WorkspaceUnavailable />;

  return (
    <div className="min-h-svh bg-canvas laptop:grid laptop:grid-cols-[16rem_minmax(0,1fr)]">
      <a href="#workspace-content" className="sr-only z-10 rounded-control bg-surface px-gutter py-row text-small font-control text-primary focus:not-sr-only focus:fixed focus:inset-bs-compact focus:inset-s-compact">
        Lewati ke konten
      </a>
      <WorkspaceNavigation displayName={workspace.displayName} email={profile.email} />
      <main id="workspace-content" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-workspace p-gutter tablet:p-section wide:p-block">
        {children}
      </main>
    </div>
  );
}
