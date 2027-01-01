'use client';

import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { ButtonApp, type ButtonAppVariant } from './tagihin/button-app';
import { PageHeaderApp } from './tagihin/page-header-app';
import { ProjectCreateForm } from './project-create-form';
import type { Client } from '@/lib/types';

const CREATE_CARD_ID = 'project-create';

interface ProjectsFormState {
  open: boolean;
  canOpen: boolean;
  setOpen: (open: boolean) => void;
}

const ProjectsFormContext = createContext<ProjectsFormState | null>(null);

function useProjectsForm() {
  const value = useContext(ProjectsFormContext);
  if (!value) throw new Error('Projects form controls require ProjectsScreen.');
  return value;
}

export function OpenProjectForm({
  children = 'Tambah project',
  variant = 'soft',
}: {
  children?: ReactNode;
  variant?: ButtonAppVariant;
}) {
  const { open, canOpen, setOpen } = useProjectsForm();
  if (open || !canOpen) return null;
  return (
    <ButtonApp type="button" variant={variant} onClick={() => setOpen(true)}>
      {children}
    </ButtonApp>
  );
}

export function ProjectsScreen({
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
  const value = useMemo<ProjectsFormState>(
    () => ({ open: showForm, canOpen: clientsOk, setOpen }),
    [showForm, clientsOk],
  );

  function close() {
    setOpen(false);
    window.setTimeout(() => toggleRef.current?.focus(), 0);
  }

  return (
    <ProjectsFormContext.Provider value={value}>
      <div className="page-enter">
        <PageHeaderApp
          title="Projects"
          description="Daftar project dan termin dalam workspace kamu."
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
              Tambah project
            </ButtonApp>
          }
        />
        {showForm ? (
          <div className="mt-5">
            <ProjectCreateForm id={CREATE_CARD_ID} clients={clients} onClose={close} />
          </div>
        ) : null}
        <div className="mt-5 flex flex-col gap-4">{children}</div>
      </div>
    </ProjectsFormContext.Provider>
  );
}
