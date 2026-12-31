import { useEffect, useRef } from 'react'
import type { PropsWithChildren } from 'react'

interface SidebarProps extends PropsWithChildren {
  id: string
  isMobileOpen: boolean
  onCloseMobile: () => void
}

const DRAWER_FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function inertDrawerBackground(overlay: HTMLDivElement | null) {
  const inertedSiblings: Array<{ element: HTMLElement; wasInert: boolean }> = []
  let current: HTMLElement | null = overlay

  while (current?.parentElement && current.parentElement !== document.body) {
    const parent: HTMLElement = current.parentElement
    for (const child of Array.from(parent.children)) {
      if (child instanceof HTMLElement && child !== current) {
        inertedSiblings.push({ element: child, wasInert: child.inert })
        child.inert = true
      }
    }
    current = parent
  }

  return () => {
    inertedSiblings.forEach(({ element, wasInert }) => {
      element.inert = wasInert
    })
  }
}

export function Sidebar({ id, isMobileOpen, onCloseMobile, children }: SidebarProps) {
  const drawerRef = useRef<HTMLElement>(null)
  const drawerOverlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isMobileOpen) return

    const trigger = document.querySelector<HTMLButtonElement>(
      `button[aria-controls="${id}"]`,
    )
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const firstFocusable = drawerRef.current?.querySelector<HTMLElement>(
      DRAWER_FOCUSABLE_SELECTOR,
    )
    firstFocusable?.focus()
    const restoreBackground = inertDrawerBackground(drawerOverlayRef.current)

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseMobile()
        trigger?.focus()
        return
      }

      if (event.key !== 'Tab' || !drawerRef.current) return

      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(DRAWER_FOCUSABLE_SELECTOR),
      ).filter((element) => !element.hasAttribute('hidden'))

      if (focusable.length === 0) {
        event.preventDefault()
        drawerRef.current.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const focusIsOutside = !drawerRef.current.contains(document.activeElement)

      if (event.shiftKey && (document.activeElement === first || focusIsOutside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || focusIsOutside)) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      restoreBackground()
      if (previousFocus?.isConnected) {
        previousFocus.focus()
      } else {
        trigger?.focus()
      }
    }
  }, [id, isMobileOpen, onCloseMobile])

  return (
    <>
      <aside
        aria-label="Workspace lists"
        className="hidden w-72 shrink-0 border-r border-stone-200 bg-white p-4 md:block"
      >
        {children}
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden" ref={drawerOverlayRef}>
          <button
            aria-label="Close lists navigation"
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            tabIndex={-1}
            type="button"
          />
          <aside
            aria-label="Workspace lists"
            aria-modal="true"
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-stone-200 bg-white p-4 shadow-xl"
            id={id}
            ref={drawerRef}
            role="dialog"
            tabIndex={-1}
          >
            <div className="mb-3 flex items-center justify-between border-b border-stone-100 pb-3">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">
                Navigation
              </span>
              <button
                aria-label="Close lists navigation"
                className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-stone-100 hover:text-slate-900"
                onClick={onCloseMobile}
                type="button"
              >
                <span aria-hidden="true">✕</span>
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
          </aside>
        </div>
      )}
    </>
  )
}
