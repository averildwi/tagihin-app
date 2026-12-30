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
    <main className="grid min-h-svh place-items-center bg-canvas px-gutter py-section text-ink">
      <div className="grid w-full max-w-sign-in gap-section rounded-panel border border-surface-muted bg-surface p-gutter tablet:p-section">
        <header className="grid gap-row tablet:gap-gutter">
          <div className="flex items-center gap-compact tablet:gap-row">
            <span aria-hidden="true" className="grid size-7 place-items-center rounded-control bg-primary text-caption font-bold text-primary-fg tablet:size-8">
              T
            </span>
            <span className="text-small font-control">Tagihin</span>
          </div>
          <div className="grid gap-unit border-t border-surface-muted pt-row">
            <h1 id="login-title" className="text-h2 tablet:text-h1">Masuk ke Tagihin</h1>
            <p className="text-small text-ink-muted">
              Gunakan akun yang sudah disiapkan untuk mengakses workspace.
            </p>
          </div>
        </header>
        <LoginForm returnTo={returnTo} sessionExpired={sessionExpired} />
      </div>
    </main>
  );
}
