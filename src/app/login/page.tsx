import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/LoginForm';
import { Brand } from '@/components/tagihin/brand';
import { isProfile, safeReturnTo, SESSION_EXPIRED_PARAM } from '@/lib/api/auth';
import { getSessionToken, nestEnvelope } from '@/lib/server/nest';

export const metadata = {
  title: 'Masuk | Tagihin',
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

  let signedIn = false;
  try {
    const token = await getSessionToken();
    if (token) {
      const me = await nestEnvelope<unknown>('/auth/me', { token });
      signedIn = isProfile(me.data);
    }
  } catch {
    signedIn = false;
  }
  if (signedIn) redirect(safeReturnTo(returnTo));

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-5 bg-canvas px-4 pt-8 pb-16 text-ink">
      <Brand size="md" />
      <section className="w-full max-w-[424px] rounded-panel bg-surface px-5 py-6 shadow-panel tablet:p-8">
        <h1
          id="login-title"
          className="text-[1.75rem] leading-[1.15] font-[650] tracking-[-0.03em] text-ink"
        >
          Masuk ke Tagihin
        </h1>
        <p className="mt-2 mb-6 max-w-[54ch] text-[0.90625rem] leading-[1.45] text-ink-muted wrap-anywhere">
          Gunakan email dan kata sandi akun yang diberikan untuk workspace kamu.
        </p>
        <LoginForm returnTo={returnTo} sessionExpired={sessionExpired} />
      </section>
      <p className="max-w-[40ch] text-center text-[0.78125rem] leading-[1.5] text-ink-muted">
        Tagihin · Workspace penagihan untuk freelancer Indonesia.
      </p>
    </main>
  );
}
