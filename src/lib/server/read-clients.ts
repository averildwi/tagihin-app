import type { Client } from '../types';
import { isClient } from '../api/clients';
import { NetworkError, ProtocolError } from '../api/errors';
import { nestRequest } from './nest';

export interface ClientsLookup {
  ok: boolean;
  status: number;
  clients: Client[];
}

const PAGE_LIMIT = 100;
const MAX_PAGES = 100;

/** Loads every owned client (limit 100 per page while more remain); never invents a name. */
export async function readAllClients(): Promise<ClientsLookup> {
  const clients: Client[] = [];
  try {
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const result = await nestRequest<Client[]>(`/clients?page=${page}&limit=${PAGE_LIMIT}`);
      const data = result.body?.data;
      if (!result.ok || !Array.isArray(data) || data.some((item) => !isClient(item))) {
        return { ok: false, status: result.ok ? 502 : result.status, clients };
      }
      clients.push(...data);
      const meta = result.body?.meta;
      if (!meta || meta.page >= Math.max(1, meta.totalPages)) {
        return { ok: true, status: 200, clients };
      }
    }
    return { ok: true, status: 200, clients };
  } catch (error) {
    if (error instanceof NetworkError || error instanceof ProtocolError) {
      return { ok: false, status: 502, clients: [] };
    }
    throw error;
  }
}
