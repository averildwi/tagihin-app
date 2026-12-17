import Link from 'next/link';
import { EmptyState } from '@/components/data-state';
import { textLinkClass } from '@/components/ui';

export default function ProposalNotFound() {
  return (
    <EmptyState
      title="Proposal tidak ditemukan"
      action={
        <Link
          href="/proposals"
          className={`${textLinkClass} inline-flex min-h-target items-center`}
        >
          Semua proposal
        </Link>
      }
    />
  );
}
