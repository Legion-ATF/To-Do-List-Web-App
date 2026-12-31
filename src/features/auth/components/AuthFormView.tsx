import type { FormEvent } from 'react'
import { RouteLink } from '../../../app/navigation'
import { ThemeToggle } from '../../../shared/components/ThemeToggle'
import { AuthFields } from './AuthFields'

type AuthMode = 'login' | 'signup'

interface AuthFormViewProps {
  mode: AuthMode
  isConfigured: boolean
  isSubmitting: boolean
  email: string
  password: string
  confirmPassword: string
  error: string | null
  notice: string | null
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onConfirmPasswordChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

function AuthBrand() {
  return (
    <header className="mb-8 flex items-center justify-center gap-3">
      <span
        aria-hidden="true"
        className="grid size-10 place-items-center rounded-xl bg-emerald-950 text-lg font-semibold text-white"
      >
        ✓
      </span>
      <span className="text-sm font-semibold tracking-[0.16em]">TO-DO LIST</span>
    </header>
  )
}

function AuthFormIntro({ mode }: { mode: AuthMode }) {
  const isSignUp = mode === 'signup'

  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
        Your personal workspace
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">
        {isSignUp ? 'Create your account' : 'Welcome back'}
      </h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        {isSignUp
          ? 'Create an account to keep your lists and tasks private and in sync.'
          : 'Sign in to continue to your lists and tasks.'}
      </p>
    </>
  )
}

function AuthFeedback({
  isConfigured,
  error,
  notice,
}: Pick<AuthFormViewProps, 'isConfigured' | 'error' | 'notice'>) {
  return (
    <>
      {!isConfigured && (
        <div
          className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-950"
          role="status"
        >
          Authentication is not configured yet. Add{' '}
          <code className="font-semibold">VITE_SUPABASE_URL</code> and{' '}
          <code className="font-semibold">VITE_SUPABASE_PUBLISHABLE_KEY</code> to your
          local environment before testing sign-in.
        </div>
      )}

      {error && (
        <p
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm leading-6 text-rose-800"
          role="alert"
        >
          {error}
        </p>
      )}

      {notice && (
        <p
          className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm leading-6 text-emerald-900"
          role="status"
        >
          {notice}
        </p>
      )}
    </>
  )
}

function AuthSubmitButton({
  mode,
  isConfigured,
  isSubmitting,
}: Pick<AuthFormViewProps, 'mode' | 'isConfigured' | 'isSubmitting'>) {
  const label = isSubmitting
    ? 'Please wait…'
    : mode === 'signup'
      ? 'Create account'
      : 'Sign in'

  return (
    <button
      className="flex w-full items-center justify-center rounded-xl bg-emerald-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
      disabled={!isConfigured || isSubmitting}
      type="submit"
    >
      {label}
    </button>
  )
}

export function AuthFormView({
  mode,
  isConfigured,
  isSubmitting,
  email,
  password,
  confirmPassword,
  error,
  notice,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onSubmit,
}: AuthFormViewProps) {
  const isSignUp = mode === 'signup'

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-stone-50 px-5 py-12 text-slate-900 sm:px-8">
      <ThemeToggle className="absolute right-4 top-4" />
      <div className="w-full max-w-md">
        <AuthBrand />
        <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <AuthFormIntro mode={mode} />
          <AuthFeedback error={error} isConfigured={isConfigured} notice={notice} />

          <form className="mt-6 space-y-5" onSubmit={onSubmit}>
            <AuthFields
              confirmPassword={confirmPassword}
              disabled={!isConfigured || isSubmitting}
              email={email}
              mode={mode}
              onConfirmPasswordChange={onConfirmPasswordChange}
              onEmailChange={onEmailChange}
              onPasswordChange={onPasswordChange}
              password={password}
            />
            <AuthSubmitButton
              isConfigured={isConfigured}
              isSubmitting={isSubmitting}
              mode={mode}
            />
          </form>

          {!isSignUp && (
            <p className="mt-4 text-center text-sm">
              <RouteLink
                className="font-semibold text-emerald-900 underline underline-offset-4"
                to="/forgot-password"
              >
                Forgot password?
              </RouteLink>
            </p>
          )}

          <p className="mt-6 text-center text-sm text-slate-600">
            {isSignUp ? 'Already have an account?' : 'New to the app?'}{' '}
            <RouteLink
              className="font-semibold text-emerald-900 underline decoration-emerald-900/30 underline-offset-4 hover:decoration-emerald-900"
              to={isSignUp ? '/login' : '/signup'}
            >
              {isSignUp ? 'Sign in' : 'Create an account'}
            </RouteLink>
          </p>
        </section>
      </div>
    </main>
  )
}
