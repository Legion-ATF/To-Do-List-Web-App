import { ChevronDown, LogOut } from 'lucide-react'
import { useId } from 'react'
import { useDismissableMenu } from '../../../shared/useDismissableMenu'

interface AccountMenuProps {
  userEmail: string
  isSigningOut: boolean
  onSignOut: () => void
}

export function AccountMenu({ userEmail, isSigningOut, onSignOut }: AccountMenuProps) {
  const {
    isOpen: isMenuOpen,
    setIsOpen: setIsMenuOpen,
    containerRef: menuContainerRef,
    triggerRef: menuButtonRef,
  } = useDismissableMenu()
  const menuId = useId()

  const displayInitial = userEmail.trim().charAt(0).toUpperCase() || 'U'

  return (
    <div className="relative shrink-0" ref={menuContainerRef}>
      <button
        aria-controls={menuId}
        aria-expanded={isMenuOpen}
        aria-haspopup="menu"
        aria-label="Account menu"
        className="account-trigger"
        onClick={() => setIsMenuOpen((open) => !open)}
        ref={menuButtonRef}
        type="button"
      >
        <span aria-hidden="true" className="account-avatar">
          {displayInitial}
        </span>
        <span className="hidden max-w-48 truncate sm:inline">
          {userEmail || 'Account'}
        </span>
        <ChevronDown aria-hidden="true" className="text-muted" size={16} />
      </button>

      {isMenuOpen && (
        <div
          aria-label="Account options"
          className="account-menu-popover"
          id={menuId}
          role="menu"
        >
          <div className="account-menu-meta">
            <p className="text-muted text-xs">Signed in as</p>
            <p className="font-semibold">{userEmail || 'Authenticated user'}</p>
          </div>
          <button
            className="account-menu-item btn btn-quiet"
            disabled={isSigningOut}
            onClick={() => {
              setIsMenuOpen(false)
              onSignOut()
            }}
            role="menuitem"
            type="button"
          >
            <LogOut aria-hidden="true" size={16} />
            {isSigningOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      )}
    </div>
  )
}
