import {
  Ban,
  CircleCheck,
  CircleHelp,
  CircleX,
  Clock,
  ClockAlert,
  FileText,
  Info,
  Lock,
  ScanSearch,
  SkipForward,
  type LucideIcon,
} from 'lucide-react';
import { BadgeApp, type BadgeAppTone } from './badge-app';

export type StatusTone = Extract<BadgeAppTone, 'neutral' | 'info' | 'success' | 'warning' | 'danger'>;

export interface StatusBadgeMeta {
  label: string;
  tone: StatusTone;
  icon: LucideIcon | null;
}

const STATUS_META: Record<string, StatusBadgeMeta> = {
  BLOCKED: { label: 'Belum siap ditagih', tone: 'warning', icon: Lock },
  READY: { label: 'Siap ditagih', tone: 'success', icon: CircleCheck },
  INVOICED: { label: 'Sudah ditagih', tone: 'info', icon: FileText },
  OPEN: { label: 'Belum dibayar', tone: 'neutral', icon: Clock },
  PAYMENT_REVIEW: { label: 'Pembayaran terdeteksi, sedang ditinjau', tone: 'info', icon: ScanSearch },
  PAID: { label: 'Lunas', tone: 'success', icon: CircleCheck },
  DETECTED: { label: 'Terdeteksi', tone: 'info', icon: ScanSearch },
  RECORDED: { label: 'Tercatat', tone: 'success', icon: CircleCheck },
  ADVISORY: { label: 'Saran', tone: 'neutral', icon: Info },
  PENDING: { label: 'Menunggu tinjauan', tone: 'warning', icon: Clock },
  SKIPPED: { label: 'Dilewati', tone: 'neutral', icon: SkipForward },
  CANCELLED: { label: 'Dibatalkan', tone: 'neutral', icon: Ban },
  APPROVED: { label: 'Disetujui, sedang diproses', tone: 'info', icon: Clock },
  FAILED: { label: 'Email gagal dikirim', tone: 'danger', icon: CircleX },
  UNCONFIRMED: { label: 'Hasil pengiriman email belum terkonfirmasi', tone: 'warning', icon: CircleHelp },
  OVERDUE: { label: 'Lewat jatuh tempo', tone: 'warning', icon: ClockAlert },
  NEEDS_REVIEW: { label: 'Perlu rekonsiliasi', tone: 'warning', icon: ScanSearch },
};

const UNKNOWN: StatusBadgeMeta = {
  label: 'Status tidak dikenal',
  tone: 'neutral',
  icon: null,
};

const PROPOSAL_TYPE_LABELS: Record<string, string> = {
  ISSUE_INVOICE: 'Terbitkan invoice',
  SEND_REMINDER: 'Kirim pengingat',
  SETTLE_PAYMENT: 'Pencatatan pembayaran',
  WAIT: 'Tunggu',
  NEEDS_CONTEXT: 'Butuh konteks',
};

export function proposalTypeLabel(type: string | null | undefined): string {
  if (!type) return '-';
  return Object.hasOwn(PROPOSAL_TYPE_LABELS, type) ? PROPOSAL_TYPE_LABELS[type] : 'Proposal';
}

export function statusBadgeMeta(value: string | null | undefined, proposalType?: string): StatusBadgeMeta {
  if (!value) return { label: '-', tone: 'neutral', icon: null };
  if (value === 'EXECUTED') {
    if (proposalType === 'SETTLE_PAYMENT') {
      return { label: 'Pembayaran tercatat', tone: 'success', icon: CircleCheck };
    }
    if (proposalType === 'ISSUE_INVOICE' || proposalType === 'SEND_REMINDER') {
      return { label: 'Email diterima penyedia untuk dikirim', tone: 'success', icon: CircleCheck };
    }
    return { label: 'Tindakan selesai', tone: 'success', icon: CircleCheck };
  }
  return Object.hasOwn(STATUS_META, value) ? STATUS_META[value] : UNKNOWN;
}

export function StatusBadge({
  value,
  proposalType,
  className,
}: {
  value: string;
  proposalType?: string;
  className?: string;
}) {
  const meta = statusBadgeMeta(value, proposalType);
  const Icon = meta.icon;
  return (
    <BadgeApp tone={meta.tone} className={className}>
      {Icon ? <Icon aria-hidden="true" /> : null}
      {meta.label}
    </BadgeApp>
  );
}
