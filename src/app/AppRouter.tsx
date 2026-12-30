import { useState } from 'react'
import { navigate, RouteLink, usePathname } from './navigation'
import { AuthForm } from '../features/auth/components/AuthForm'
import {
  ProtectedRoute,
  PublicOnlyRoute,
} from '../features/auth/components/ProtectedRoute'
import { useAuth } from '../features/auth/hooks/AuthProvider'

function WorkspacePage() {
  const { user, signOut } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function handleSignOut() {
    setError(null)
    setIsSigningOut(true)
    try {
      const result = await signOut()
      if (result.error) {
        setError(result.error)
      } else {
        navigate('/login', true)
      }
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 px-5 py-8 text-slate-900 sm:px-8 sm:py-12">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 place-items-center rounded-xl bg-emerald-950 text-lg font-semibold text-white"
            >
              ✓
            </span>
            <span className="text-sm font-semibold tracking-[0.16em]">TO-DO LIST</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="max-w-48 truncate text-sm text-slate-600">
              {user?.email}
            </span>
            <button
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:opacity-50"
              disabled={isSigningOut}
              onClick={() => void handleSignOut()}
              type="button"
            >
              {isSigningOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </header>

        {error && (
          <p
            className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
            role="alert"
          >
            {error}
          </p>
        )}

        <section
          className="rounded-3xl border border-stone-200 bg-white p-8 shadow-sm sm:p-10"
        >
          <p
            className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800"
          >
            Signed in
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">Your workspace</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Your session is active. Personal lists and tasks will appear here as the
            workspace and data features are integrated.
          </p>
        </section>
      </div>
    </main>
  )
}

function NotFoundPage() {
  return (
    <main
      className="grid min-h-screen place-items-center bg-stone-50 px-5 text-center text-slate-900"
    >
      <div>
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          That page is not part of this application.
        </p>
        <RouteLink
          className="mt-5 inline-block font-semibold text-emerald-900 underline underline-offset-4"
          to="/login"
        >
          Go to sign in
        </RouteLink>
      </div>
    </main>
  )
}

export function AppRouter() {
  const pathname = usePathname()

  if (pathname === '/signup') {
    return (
      <PublicOnlyRoute>
        <AuthForm mode="signup" />
      </PublicOnlyRoute>
    )
  }

  if (pathname === '/login' || pathname === '/') {
    return (
      <PublicOnlyRoute>
        <AuthForm mode="login" />
      </PublicOnlyRoute>
    )
  }

  if (pathname === '/app') {
    return (
      <ProtectedRoute>
        <WorkspacePage />
      </ProtectedRoute>
    )
  }

  return <NotFoundPage />
}
