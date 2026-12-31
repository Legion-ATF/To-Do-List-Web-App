import { ThemeToggle } from '../../../shared/components/ThemeToggle'
import { AccountMenu } from './AccountMenu'

interface WorkspaceHeaderProps {
  userEmail: string
  isMobileNavOpen: boolean
  isSigningOut: boolean
  sidebarId: string
  onToggleMobileNav: () => void
  onSignOut: () => void
}

export function WorkspaceHeader({
  userEmail,
  isMobileNavOpen,
  isSigningOut,
  sidebarId,
  onToggleMobileNav,
  onSignOut,
}: WorkspaceHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
      <a
        className="sr-only rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10"
        href="#main-content"
      >
        Skip to tasks
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            aria-controls={sidebarId}
            aria-expanded={isMobileNavOpen}
            aria-label={
              isMobileNavOpen ? 'Close lists navigation' : 'Open lists navigation'
            }
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-stone-300 bg-white text-slate-700 hover:bg-stone-100 md:hidden"
            onClick={onToggleMobileNav}
            type="button"
          >
            <span aria-hidden="true" className="text-base font-semibold">
              {isMobileNavOpen ? '✕' : '☰'}
            </span>
          </button>

          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-950 text-base font-semibold text-white"
            >
              ✓
            </span>
            <span className="truncate text-sm font-semibold tracking-[0.16em] text-slate-900">
              TO-DO LIST
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <AccountMenu
            isSigningOut={isSigningOut}
            onSignOut={onSignOut}
            userEmail={userEmail}
          />
        </div>
      </div>
    </header>
  )
}
