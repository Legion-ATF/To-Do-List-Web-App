import { Menu, X } from 'lucide-react'
import { BrandMark } from '../../auth/components/AuthBrand'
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
      <a className="skip-link btn btn-primary" href="#main-content">
        Skip to tasks
      </a>
      <div className="app-header-inner">
        <div className="flex min-w-0 items-center gap-2">
          <button
            aria-controls={sidebarId}
            aria-expanded={isMobileNavOpen}
            aria-label={
              isMobileNavOpen ? 'Close lists navigation' : 'Open lists navigation'
            }
            className="app-mobile-nav-toggle icon-btn"
            onClick={onToggleMobileNav}
            type="button"
          >
            {isMobileNavOpen ? (
              <X aria-hidden="true" size={22} />
            ) : (
              <Menu aria-hidden="true" size={22} />
            )}
          </button>

          <div className="app-brand">
            <BrandMark />
            <span className="app-brand-name">TO-DO LIST</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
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
