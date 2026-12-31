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
    <header className="app-topbar">
      <a
        className="sr-only rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10"
        href="#main-content"
      >
        Skip to tasks
      </a>
      <div className="mx-auto flex items-center justify-between gap-3 px-4 sm:px-6 app-header-inner">
        <div className="flex min-w-0 items-center gap-3">
          <button
            aria-controls={sidebarId}
            aria-expanded={isMobileNavOpen}
            aria-label={
              isMobileNavOpen ? 'Close lists navigation' : 'Open lists navigation'
            }
            className="app-mobile-nav-toggle md:hidden"
            onClick={onToggleMobileNav}
            type="button"
          >
            <span aria-hidden="true" className="text-lg leading-none">
              {isMobileNavOpen ? '×' : '☰'}
            </span>
          </button>

          <div className="app-brand">
            <span aria-hidden="true" className="app-brand-mark">
              ✓
            </span>
            <span className="app-brand-name">TO-DO LIST</span>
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
