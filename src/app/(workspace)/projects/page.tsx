import { ProjectsManager } from '@/components/ProjectsManager';
import { PageHeader } from '@/components/ui';
import { nestData } from '@/lib/server/nest';
import type { Client, Project } from '@/lib/types';

export default async function ProjectsPage() {
  const [clients, projects] = await Promise.all([
    nestData<Client[]>('/clients?limit=100'),
    nestData<Project[]>('/projects?limit=100'),
  ]);
  return (
    <div>
      <PageHeader
        title="Projects"
        description="Agreement project dan jadwal milestone."
      />
      <ProjectsManager clients={clients} initialProjects={projects} />
    </div>
  );
}
