import { hasSupabaseConfig } from './lib/supabase'

function App() {
  return (
    <main className="min-h-screen bg-stone-50 px-5 py-16 text-slate-900 sm:px-8">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
        <header className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="grid size-10 place-items-center rounded-xl bg-emerald-950 text-lg font-semibold text-white"
          >
            ✓
          </div>
          <span className="text-sm font-semibold tracking-wide">TO-DO LIST</span>
        </header>

        <section className="flex flex-col gap-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800">
            Project foundation
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Make space for what matters.
          </h1>
          <p className="max-w-xl text-base leading-7 text-slate-600">
            The application scaffold is in place. We are now building the account, list
            and task workflows on top of a secure server-side data model.
          </p>
        </section>

        <section
          aria-labelledby="setup-heading"
          className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="setup-heading" className="font-semibold">
                Backend configuration
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Supabase environment variables
              </p>
            </div>
            <span
              className={
                hasSupabaseConfig
                  ? 'inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800'
                  : 'inline-flex w-fit items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800'
              }
            >
              {hasSupabaseConfig ? 'Configuration detected' : 'Setup required'}
            </span>
          </div>
          {!hasSupabaseConfig && (
            <p className="mt-4 text-sm leading-6 text-slate-600">
              Copy{' '}
              <code className="rounded bg-stone-100 px-1.5 py-0.5">.env.example</code> to{' '}
              <code className="rounded bg-stone-100 px-1.5 py-0.5">.env.local</code> and
              add your Supabase project URL and publishable key. Never add a service-role
              key to the frontend.
            </p>
          )}
        </section>

        <footer className="border-t border-stone-200 pt-5 text-sm text-slate-500">
          Authentication and personal task workflows are the next implementation
          milestones.
        </footer>
      </div>
    </main>
  )
}

export default App
