'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { ButtonApp } from './button-app';
import { cn } from './cn';

export type DialogAppTone = 'default' | 'destructive';

export interface DialogAppProps {
  id?: string;
  trigger: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  tone?: DialogAppTone;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
}

export function DialogApp({
  id,
  trigger,
  title,
  description,
  children,
  footer,
  tone = 'default',
  open,
  onOpenChange,
  defaultOpen,
}: DialogAppProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange} defaultOpen={defaultOpen}>
      <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-scrim data-[state=closed]:animate-[dialog-overlay-out_140ms_ease-in] data-[state=open]:animate-[dialog-overlay-in_200ms_cubic-bezier(0.2,0.8,0.2,1)]" />
        <DialogPrimitive.Content
          id={id}
          data-tone={tone}
          className="fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-[420px] -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto overscroll-contain rounded-panel bg-surface p-6 text-ink shadow-overlay outline-none data-[state=closed]:animate-[dialog-card-out_140ms_ease-in] data-[state=open]:animate-[dialog-card-in_200ms_cubic-bezier(0.2,0.8,0.2,1)] tablet:p-7"
        >
          <header className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <DialogPrimitive.Title
                className={cn(
                  'text-[1.375rem] leading-7 font-[650] tracking-[-0.02em] wrap-anywhere',
                  tone === 'destructive' ? 'text-danger' : 'text-ink',
                )}
              >
                {title}
              </DialogPrimitive.Title>
              {description != null ? (
                <DialogPrimitive.Description asChild>
                  <div className="mt-2 text-[0.90625rem] leading-[1.45] text-ink-muted wrap-anywhere">
                    {description}
                  </div>
                </DialogPrimitive.Description>
              ) : null}
            </div>
            <DialogPrimitive.Close asChild>
              <ButtonApp variant="ghost" size="icon" aria-label="Tutup dialog" className="-mt-2 -mr-2">
                <X className="size-[18px]" aria-hidden="true" />
              </ButtonApp>
            </DialogPrimitive.Close>
          </header>
          {children != null ? <div className="min-w-0 text-[0.875rem] leading-[1.45]">{children}</div> : null}
          {footer != null ? (
            <footer className="flex flex-col-reverse gap-2 [&>*]:w-full tablet:flex-row tablet:justify-end tablet:[&>*]:w-auto">
              {footer}
            </footer>
          ) : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
