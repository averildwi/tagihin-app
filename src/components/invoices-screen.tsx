'use client';

import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { ButtonApp, type ButtonAppVariant } from './tagihin/button-app';
import { PageHeaderApp } from './tagihin/page-header-app';
import { InvoiceCreateForm } from './invoice-create-form';
import type { Client } from '@/lib/types';

const CREATE_CARD_ID = 'invoice-create';

interface InvoicesFormState {
  open: boolean;
  canOpen: boolean;
  setOpen: (open: boolean) => void;
}

const InvoicesFormContext = createContext<InvoicesFormState | null>(null);

function useInvoicesForm() {
  const value = useContext(InvoicesFormContext);
  if (!value) throw new Error('Invoices form controls require InvoicesScreen.');
  return value;
}

export function OpenInvoiceForm({
  children = 'Buat invoice',
  variant = 'soft',
}: {
  children?: ReactNode;
  variant?: ButtonAppVariant;
}) {
  const { open, canOpen, setOpen } = useInvoicesForm();
  if (open || !canOpen) return null;
  return (
    <ButtonApp type="button" variant={variant} onClick={() => setOpen(true)}>
      {children}
    </ButtonApp>
  );
}

export function InvoicesScreen({
  clients,
  clientsOk,
  children,
}: {
  clients: Client[];
  clientsOk: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const showForm = open && clientsOk;
  const value = useMemo<InvoicesFormState>(
    () => ({ open: showForm, canOpen: clientsOk, setOpen }),
    [showForm, clientsOk],
  );

  function close() {
    setOpen(false);
    window.setTimeout(() => toggleRef.current?.focus(), 0);
  }

  return (
    <InvoicesFormContext.Provider value={value}>
      <div className="page-enter">
        <PageHeaderApp
          title="Invoices"
          description="One-off invoice dan invoice hasil milestone."
          actions={
            <ButtonApp
              ref={toggleRef}
              type="button"
              className="w-full tablet:w-auto"
              disabled={!clientsOk}
              aria-expanded={showForm}
              aria-controls={showForm ? CREATE_CARD_ID : undefined}
              onClick={() => setOpen((current) => !current)}
            >
              Buat invoice
            </ButtonApp>
          }
        />
        {showForm ? (
          <div className="mt-5">
            <InvoiceCreateForm id={CREATE_CARD_ID} clients={clients} onClose={close} />
          </div>
        ) : null}
        <div className="mt-5 flex flex-col gap-4">{children}</div>
      </div>
    </InvoicesFormContext.Provider>
  );
}
