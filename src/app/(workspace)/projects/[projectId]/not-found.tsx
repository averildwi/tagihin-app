import Link from 'next/link';
import { ButtonApp } from '@/components/tagihin/button-app';
import { NotFoundState } from '@/components/tagihin/states';

export const metadata = {
  title: 'Project tidak ditemukan | Tagihin',
};

export default function ProjectNotFound() {
  return (
    <div className="grid min-h-[50svh] place-items-center py-8">
      <NotFoundState
        title="Project tidak ditemukan"
        action={
          <ButtonApp variant="soft" asChild>
            <Link href="/projects" prefetch={false}>
              Kembali ke projects
            </Link>
          </ButtonApp>
        }
      >
        Project yang kamu cari tidak tersedia di workspace ini.
      </NotFoundState>
    </div>
  );
}
