'use client';

import { useId, useRef, type ReactNode, type RefObject } from 'react';
import { buttonClass, dangerButtonClass, secondaryButtonClass } from './ui';

export function ConfirmDialog({
  title,
  description,
  triggerLabel,
  confirmLabel,
  onConfirm,
  destructive = false,
  disabled = false,
  triggerClassName,
  triggerDescribedBy,
  returnFocusRef,
}: {
  title: string;
  description: ReactNode;
  triggerLabel: string;
  confirmLabel: string;
  onConfirm: () => void;
  destructive?: boolean;
  disabled?: boolean;
  triggerClassName?: string;
  triggerDescribedBy?: string;
  returnFocusRef?: RefObject<HTMLElement | null>;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const actionClass = destructive ? dangerButtonClass : buttonClass;

  function restoreFocus() {
    if (document.activeElement !== document.body && document.activeElement !== trigger.current) return;
    const origin = trigger.current;
    (origin?.isConnected && !origin.disabled ? origin : returnFocusRef?.current)?.focus();
  }

  return (
    <>
      <button ref={trigger} type="button" className={triggerClassName ?? actionClass} disabled={disabled} aria-describedby={triggerDescribedBy} onClick={() => {
        dialog.current?.showModal();
        cancel.current?.focus();
      }}>
        {triggerLabel}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        onClose={restoreFocus}
        className="m-auto max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-sign-in space-y-gutter overflow-y-auto overscroll-contain rounded-panel border border-divider bg-surface p-section text-ink shadow-overlay backdrop:bg-ink/40"
      >
        <h2 id={`${id}-title`} className="wrap-anywhere text-h2">{title}</h2>
        <div id={`${id}-description`} className="wrap-anywhere space-y-compact text-small text-ink-muted">{description}</div>
        <div className="flex flex-wrap justify-end gap-row">
          <button ref={cancel} type="button" className={secondaryButtonClass} onClick={() => dialog.current?.close()}>Batal</button>
          <button type="button" className={actionClass} disabled={disabled} onClick={() => {
            dialog.current?.close();
            onConfirm();
          }}>
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
