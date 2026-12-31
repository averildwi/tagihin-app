'use client';

import { useState, type ReactNode, type RefObject } from 'react';
import { ButtonApp } from './tagihin/button-app';
import { DialogApp } from './tagihin/dialog-app';

export function ConfirmDialog({
  title,
  description,
  triggerLabel,
  confirmLabel,
  cancelLabel = 'Batal',
  onConfirm,
  destructive = false,
  disabled = false,
  triggerClassName,
  triggerDescribedBy,
  triggerVariant,
}: {
  title: string;
  description: ReactNode;
  triggerLabel: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void | Promise<void>;
  destructive?: boolean;
  disabled?: boolean;
  triggerClassName?: string;
  triggerDescribedBy?: string;
  triggerVariant?: 'primary' | 'soft' | 'ghost' | 'danger';
  returnFocusRef?: RefObject<HTMLElement | null>;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function confirm() {
    if (pending) return;
    setPending(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <DialogApp
      trigger={
        <ButtonApp
          type="button"
          variant={triggerVariant ?? (destructive ? 'danger' : 'primary')}
          disabled={disabled}
          aria-describedby={triggerDescribedBy}
          className={triggerClassName}
          fullWidth={Boolean(triggerClassName?.includes('w-full'))}
        >
          {triggerLabel}
        </ButtonApp>
      }
      title={title}
      description={description}
      tone={destructive ? 'destructive' : 'default'}
      open={open}
      onOpenChange={(next) => {
        if (pending && !next) return;
        setOpen(next);
      }}
      footer={
        <>
          <ButtonApp type="button" variant="soft" disabled={pending} onClick={() => setOpen(false)}>
            {cancelLabel}
          </ButtonApp>
          <ButtonApp
            type="button"
            variant={destructive ? 'danger' : 'primary'}
            disabled={pending}
            isLoading={pending}
            onClick={() => void confirm()}
          >
            {pending ? 'Memproses.' : confirmLabel}
          </ButtonApp>
        </>
      }
    />
  );
}
