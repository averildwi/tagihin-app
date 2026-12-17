import Link from 'next/link';
import { LoginForm } from '@/components/LoginForm';
import { safeReturnTo, SESSION_EXPIRED_PARAM } from '@/lib/api/auth';

export const metadata = {
  title: 'Masuk - Tagihin',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    returnTo?: string | string[];
    [SESSION_EXPIRED_PARAM]?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const rawReturnTo = Array.isArray(params.returnTo) ? params.returnTo[0] : params.returnTo;
  const returnTo = safeReturnTo(rawReturnTo);
  const rawExpired = Array.isArray(params[SESSION_EXPIRED_PARAM])
    ? params[SESSION_EXPIRED_PARAM][0]
    : params[SESSION_EXPIRED_PARAM];
  const sessionExpired = rawExpired === '1';

  return (
    <main className="flex min-h-screen justify-center bg-canvas px-4 py-10 sm:py-16">
      <div className="w-full max-w-md">
        <Link href="/login" className="inline-block text-2xl font-bold leading-8 text-ink">
          Tagihin
        </Link>
        <h1 className="mt-8 text-h1 text-ink">Masuk</h1>
        <p className="mt-2 max-w-reading text-small text-ink-muted">
          Gunakan email dan kata sandi workspace kamu untuk melanjutkan.
        </p>
        <section className="mt-6 rounded-panel border border-border bg-surface p-5 sm:p-6">
          <LoginForm returnTo={returnTo} sessionExpired={sessionExpired} />
        </section>
      </div>
    </main>
  );
}
