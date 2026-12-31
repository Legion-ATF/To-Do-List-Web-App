import type { PropsWithChildren } from 'react'
import { RouteLink } from '../../../app/navigation'
import { ThemeToggle } from '../../../shared/components/ThemeToggle'

export const passwordInputClassName =
  'mt-1.5 block w-full rounded-xl border border-stone-300 bg-white px-3.5 py-3 text-sm text-slate-900 focus:border-emerald-800 disabled:bg-stone-100'
export const passwordButtonClassName =
  'w-full rounded-xl bg-emerald-950 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50'

interface PasswordPageLayoutProps extends PropsWithChildren {
  title: string
  error: string | null
  notice: string | null
}

export function PasswordPageLayout({
  title,
  error,
  notice,
  children,
}: PasswordPageLayoutProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-stone-50 px-5 py-12 text-slate-900">
      <ThemeToggle className="absolute right-4 top-4" />
      <section className="w-full max-w-md space-y-5 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {error && (
          <p
            className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
            role="alert"
          >
            {error}
          </p>
        )}
        {notice && (
          <p
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"
            role="status"
          >
            {notice}
          </p>
        )}
        {children}
        <p className="text-center text-sm">
          <RouteLink className="font-semibold text-emerald-900 underline" to="/login">
            Back to sign in
          </RouteLink>
        </p>
      </section>
    </main>
  )
}
