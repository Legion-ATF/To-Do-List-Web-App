import { useState } from 'react'
import type { FormEvent } from 'react'
import { navigate, RouteLink } from '../../../app/navigation'
import { useAuth } from '../hooks/AuthProvider'

type AuthMode = 'login' | 'signup'

interface AuthFormProps {
  mode: AuthMode
}

const inputClassName =
  'mt-1.5 block w-full rounded-xl border border-stone-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/15 disabled:cursor-not-allowed disabled:bg-stone-100'

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function AuthForm({ mode }: AuthFormProps) {
  const { signIn, signUp, isConfigured } = useAuth()
  const isSignUp = mode === 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNotice(null)

    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail || !password) {
      setError('Enter your email address and password.')
      return
    }

    if (!isValidEmail(normalizedEmail)) {
      setError('Enter a valid email address.')
      return
    }

    if (isSignUp && password.length < 6) {
      setError('Your password must be at least 6 characters long.')
      return
    }

    if (isSignUp && password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      if (isSignUp) {
        const result = await signUp(normalizedEmail, password)
        if (result.error) {
          setError(result.error)
        } else if (result.confirmationRequired) {
          setNotice(
            'Your account has been created. Check your inbox for the confirmation link, then return here to sign in.',
          )
        } else {
          navigate('/app', true)
        }
      } else {
        const result = await signIn(normalizedEmail, password)
        if (result.error) {
          setError(result.error)
        } else {
          navigate('/app', true)
        }
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-5 py-12 text-slate-900 sm:px-8">
      <div className="w-full max-w-md">
        <header className="mb-8 flex items-center justify-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 place-items-center rounded-xl bg-emerald-950 text-lg font-semibold text-white"
          >
            ✓
          </span>
          <span className="text-sm font-semibold tracking-[0.16em]">TO-DO LIST</span>
        </header>

        <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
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

          <form className="mt-6 space-y-5" onSubmit={(event) => void handleSubmit(event)}>
            <fieldset className="space-y-5" disabled={!isConfigured || isSubmitting}>
              <div>
                <label className="text-sm font-medium text-slate-800" htmlFor="email">
                  Email address
                </label>
                <input
                  autoComplete="email"
                  className={inputClassName}
                  id="email"
                  name="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  type="email"
                  value={email}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-800" htmlFor="password">
                  Password
                </label>
                <input
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  className={inputClassName}
                  id="password"
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  type="password"
                  value={password}
                />
              </div>

              {isSignUp && (
                <div>
                  <label
                    className="text-sm font-medium text-slate-800"
                    htmlFor="confirm-password"
                  >
                    Confirm password
                  </label>
                  <input
                    autoComplete="new-password"
                    className={inputClassName}
                    id="confirm-password"
                    name="confirm-password"
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Enter your password again"
                    required
                    type="password"
                    value={confirmPassword}
                  />
                </div>
              )}
            </fieldset>

            <button
              className="flex w-full items-center justify-center rounded-xl bg-emerald-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!isConfigured || isSubmitting}
              type="submit"
            >
              {isSubmitting
                ? 'Please wait…'
                : isSignUp
                  ? 'Create account'
                  : 'Sign in'}
            </button>
          </form>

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
