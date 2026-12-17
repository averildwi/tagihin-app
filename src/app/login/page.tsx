import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/LoginForm';
import { Card } from '@/components/ui';
import { getSessionToken } from '@/lib/server/nest';

export default async function LoginPage() {
  if (await getSessionToken()) redirect('/');
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <Link href="/login" className="text-2xl font-bold text-slate-900">
            Tagihin
          </Link>
          <p className="mt-1 text-sm text-slate-500">
            Masuk ke workspace billing kamu
          </p>
        </div>
        <Card>
          <LoginForm />
        </Card>
      </div>
    </main>
  );
}
