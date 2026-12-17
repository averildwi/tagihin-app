import { ClientsManager } from '@/components/ClientsManager';
import { PageHeader } from '@/components/ui';
import { nestData } from '@/lib/server/nest';
import type { Client } from '@/lib/types';

export default async function ClientsPage() {
  const clients = await nestData<Client[]>('/clients?limit=100');
  return (
    <div>
      <PageHeader
        title="Clients"
        description="Daftar client dalam workspace kamu."
      />
      <ClientsManager initialClients={clients} />
    </div>
  );
}
