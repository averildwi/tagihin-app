import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { Building2, CloudOff, ShieldAlert, type LucideIcon } from 'lucide-react';
import { LogoutButton } from '@/components/LogoutButton';
import { SIDEBAR_COOKIE_NAME, sidebarDefaultOpen } from '@/components/tagihin/shell';
import { StateCard } from '@/components/tagihin/states';
import { RetryWorkspaceRead, WorkspaceChrome } from '@/components/workspace-navigation';
import { AUTH_COPY } from '@/lib/api/auth';
import { NetworkError, ProtocolError } from '@/lib/api/errors';
import { nestRequest } from '@/lib/server/nest';
import type { Profile, Workspace } from '@/lib/types';

function WorkspaceNotice({
  icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  action: ReactNode;
}) {
  return (
    <main className="grid min-h-svh place-items-center bg-canvas px-4 py-8">
      <StateCard icon={icon} title={title} description={description} action={action} />
    </main>
  );
}

function WorkspaceUnavailable() {
  return (
    <WorkspaceNotice
      icon={CloudOff}
      title="Workspace belum bisa dimuat"
      description="Muat ulang data untuk membuka workspace."
      action={<RetryWorkspaceRead />}
    />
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
      <WorkspaceNotice
        icon={ShieldAlert}
        title="Akses workspace ditolak"
        description="Akunmu tidak memiliki akses ke workspace ini."
        action={<LogoutButton variant="soft" />}
      />
    );
  }
  const profile = profileResult.body?.data;
  if (profile && workspaceResult.status === 404) {
    return (
      <WorkspaceNotice
        icon={Building2}
        title={AUTH_COPY.workspaceMissing}
        description={`Akun ${profile.email} belum terhubung ke workspace.`}
        action={<LogoutButton variant="soft" />}
      />
    );
  }
  const workspace = workspaceResult.body?.data;
  if (!profile || !workspace) return <WorkspaceUnavailable />;

  const sidebarCookie = (await cookies()).get(SIDEBAR_COOKIE_NAME)?.value;

  return (
    <WorkspaceChrome
      displayName={workspace.displayName}
      email={profile.email}
      defaultSidebarOpen={sidebarDefaultOpen(sidebarCookie)}
    >
      {children}
    </WorkspaceChrome>
  );
}
