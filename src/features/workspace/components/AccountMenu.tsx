import { useEffect, useId, useRef, useState } from 'react'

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
        className="flex min-h-10 max-w-56 items-center gap-2.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-stone-100"
        onClick={() => setIsMenuOpen((open) => !open)}
        ref={menuButtonRef}
        type="button"
      >
        <span
          aria-hidden="true"
          className="grid size-6 shrink-0 place-items-center rounded-full bg-emerald-900 text-xs font-semibold text-white"
        >
          {displayInitial}
        </span>
        <span className="hidden truncate sm:inline">{userEmail || 'Account'}</span>
        <span aria-hidden="true" className="text-xs text-slate-500">
          ▾
        </span>
      </button>

      {isMenuOpen && (
        <div
          aria-label="Account options"
          className="absolute right-0 mt-2 w-64 rounded-2xl border border-stone-200 bg-white p-2 shadow-lg"
          id={menuId}
          role="menu"
        >
          <div className="border-b border-stone-100 px-3 py-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Signed in as
            </p>
            <p className="mt-0.5 truncate text-sm font-medium text-slate-900">
              {userEmail || 'Authenticated user'}
            </p>
          </div>
          <div className="pt-1.5">
            <button
              className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-800 hover:bg-stone-100 disabled:opacity-50"
              disabled={isSigningOut}
              onClick={() => {
                setIsMenuOpen(false)
                onSignOut()
              }}
              role="menuitem"
              type="button"
            >
              <span>{isSigningOut ? 'Signing out…' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
