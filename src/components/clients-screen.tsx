'use client';

import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { ButtonApp, type ButtonAppVariant } from './tagihin/button-app';
import { PageHeaderApp } from './tagihin/page-header-app';
import { ClientCreateForm } from './client-create-form';

const CREATE_CARD_ID = 'client-create';

interface ClientsFormState {
  open: boolean;
  canOpen: boolean;
  setOpen: (open: boolean) => void;
}

const ClientsFormContext = createContext<ClientsFormState | null>(null);

function useClientsForm() {
  const value = useContext(ClientsFormContext);
  if (!value) throw new Error('Clients form controls require ClientsScreen.');
  return value;
}

export function OpenClientForm({
  children = 'Tambah client',
  variant = 'soft',
}: {
  children?: ReactNode;
  variant?: ButtonAppVariant;
}) {
  const { open, canOpen, setOpen } = useClientsForm();
  if (open || !canOpen) return null;
  return (
    <ButtonApp type="button" variant={variant} onClick={() => setOpen(true)}>
      {children}
    </ButtonApp>
  );
}

export function ClientsScreen({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const value = useMemo<ClientsFormState>(
    () => ({ open, canOpen: true, setOpen }),
    [open],
  );

  function close() {
    setOpen(false);
    window.setTimeout(() => toggleRef.current?.focus(), 0);
  }

  return (
    <ClientsFormContext.Provider value={value}>
      <div className="page-enter">
        <PageHeaderApp
          title="Clients"
          description="Daftar client dalam workspace kamu."
          actions={
            <ButtonApp
              ref={toggleRef}
              type="button"
              className="w-full tablet:w-auto"
              aria-expanded={open}
              aria-controls={open ? CREATE_CARD_ID : undefined}
              onClick={() => setOpen((current) => !current)}
            >
              Tambah client
            </ButtonApp>
          }
        />
        {open ? (
          <div className="mt-5">
            <ClientCreateForm id={CREATE_CARD_ID} onClose={close} />
          </div>
        ) : null}
        <div className="mt-5">{children}</div>
      </div>
    </ClientsFormContext.Provider>
  );
}
