export function historyQuery(search: Record<string, string | string[] | undefined>) {
  const page = search.page ?? '1';
  const limit = search.limit ?? '20';
  if (
    typeof page !== 'string' ||
    typeof limit !== 'string' ||
    !/^[1-9]\d*$/.test(page) ||
    !/^[1-9]\d*$/.test(limit) ||
    !Number.isSafeInteger(Number(page)) ||
    Number(limit) > 100
  ) {
    return null;
  }
  return { page, limit };
}

export function historyPath(
  proposalId: string,
  query: { page: string; limit: string },
) {
  return `/audit-events?${new URLSearchParams({ proposalId, ...query })}`;
}

const actions: Record<string, string> = {
  PROPOSAL_CREATED: 'Proposal dibuat',
  PROPOSAL_REVISED: 'Revisi disimpan',
  PROPOSAL_APPROVED: 'Proposal disetujui',
  PROPOSAL_SKIPPED: 'Proposal dilewati',
  PROPOSAL_CANCELLED: 'Proposal dibatalkan',
  PROPOSAL_EXECUTED: 'Tindakan dijalankan',
  EMAIL_DISPATCHED: 'Hasil pengajuan email',
};

export function auditActionLabel(action: string) {
  return Object.hasOwn(actions, action) ? actions[action] : 'Tindakan lain';
}
