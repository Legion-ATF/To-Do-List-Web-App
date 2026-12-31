import { useEffect, useId, useRef, useState } from 'react'

const accountMenuLabelClassName =
  'text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500'

interface AccountMenuProps {
  userEmail: string
  isSigningOut: boolean
  onSignOut: () => void
}

export function AccountMenu({ userEmail, isSigningOut, onSignOut }: AccountMenuProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuContainerRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!isMenuOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    function handlePointerDown(event: MouseEvent) {
      if (
        menuContainerRef.current &&
        event.target instanceof Node &&
        !menuContainerRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('mousedown', handlePointerDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('mousedown', handlePointerDown)
    }
  }, [isMenuOpen])

  const displayInitial = userEmail.trim().charAt(0).toUpperCase() || 'U'

  return (
    <div className="relative shrink-0" ref={menuContainerRef}>
      <button
        aria-controls={menuId}
        aria-expanded={isMenuOpen}
        aria-haspopup="menu"
        aria-label="Account menu"
        className="account-menu-trigger"
        onClick={() => setIsMenuOpen((open) => !open)}
        ref={menuButtonRef}
        type="button"
      >
        <span aria-hidden="true" className="account-avatar">
          {displayInitial}
        </span>
        <span className="hidden max-w-44 truncate sm:inline">
          {userEmail || 'Account'}
        </span>
        <span aria-hidden="true" className="text-[10px] text-slate-500">
          ▾
        </span>
      </button>

      {isMenuOpen && (
        <div
          aria-label="Account options"
          className="account-menu-popover"
          id={menuId}
          role="menu"
        >
          <div className="account-menu-meta">
            <p className={accountMenuLabelClassName}>
              Signed in as
            </p>
            <p className="account-menu-email mt-1">
              {userEmail || 'Authenticated user'}
            </p>
          </div>
          <div className="pt-1.5">
            <button
              className="account-menu-item disabled:opacity-50"
              disabled={isSigningOut}
              onClick={() => {
                setIsMenuOpen(false)
                onSignOut()
              }}
              role="menuitem"
              type="button"
            >
              {isSigningOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
