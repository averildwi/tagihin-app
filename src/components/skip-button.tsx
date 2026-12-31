'use client';

import { ConfirmDialog } from '@/components/confirm-dialog';

export function SkipButton({
  version,
  description,
  disabled = false,
  onConfirm,
}: {
  version: number;
  description: string;
  disabled?: boolean;
  onConfirm: () => void | Promise<void>;
}) {
  return (
    <ConfirmDialog
      title={`Lewati proposal versi ${version}?`}
      description={description}
      triggerLabel="Lewati proposal"
      confirmLabel="Lewati proposal"
      cancelLabel="Batal"
      destructive
      triggerVariant="ghost"
      triggerClassName="w-full"
      disabled={disabled}
      onConfirm={onConfirm}
    />
  );
}
