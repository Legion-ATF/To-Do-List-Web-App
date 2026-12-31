import { useEffect, useId, useRef } from 'react'
import type { PropsWithChildren, RefObject } from 'react'

interface ModalDialogProps extends PropsWithChildren {
  isOpen: boolean
  title: string
  description?: string
  isDismissDisabled?: boolean
  onClose: () => void
}

interface DialogFocusOptions {
  isOpen: boolean
  isDismissDisabled: boolean
  onClose: () => void
  panelRef: RefObject<HTMLDivElement | null>
  overlayRef: RefObject<HTMLDivElement | null>
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function containDialogTab(event: KeyboardEvent, panel: HTMLDivElement) {
  if (event.key !== 'Tab') return

  const focusable = Array.from(
    panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter((element) => !element.hasAttribute('hidden'))

  if (focusable.length === 0) {
    event.preventDefault()
    panel.focus()
    return
  }

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const focusIsOutside = !panel.contains(document.activeElement)

  if (event.shiftKey && (document.activeElement === first || focusIsOutside)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && (document.activeElement === last || focusIsOutside)) {
    event.preventDefault()
    first.focus()
  }
}

function inertDialogBackground(overlay: HTMLDivElement | null) {
  const inertedSiblings: Array<{ element: HTMLElement; wasInert: boolean }> = []
  let current: HTMLElement | null = overlay

  while (current?.parentElement && current.parentElement !== document.body) {
    const parent: HTMLElement = current.parentElement
    for (const child of Array.from(parent.children)) {
      if (child instanceof HTMLElement && child !== current) {
        inertedSiblings.push({ element: child, wasInert: Boolean(child.inert) })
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

function useDialogFocusManagement({
  isOpen,
  isDismissDisabled,
  onClose,
  panelRef,
  overlayRef,
}: DialogFocusOptions) {
  useEffect(() => {
    if (!isOpen) return

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    panelRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus()
    const restoreBackground = inertDialogBackground(overlayRef.current)

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (!isDismissDisabled) {
          event.preventDefault()
          onClose()
        }
        return
      }

      if (panelRef.current) containDialogTab(event, panelRef.current)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      restoreBackground()
      previousFocus?.focus()
    }
  }, [isDismissDisabled, isOpen, onClose, overlayRef, panelRef])
}

export function ModalDialog({
  isOpen,
  title,
  description,
  isDismissDisabled = false,
  onClose,
  children,
}: ModalDialogProps) {
  const titleId = useId()
  const descriptionId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  useDialogFocusManagement({
    isOpen,
    isDismissDisabled,
    onClose,
    panelRef,
    overlayRef,
  })

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      ref={overlayRef}
    >
      <button
        aria-label={`Close ${title}`}
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
        disabled={isDismissDisabled}
        onClick={onClose}
        tabIndex={-1}
        type="button"
      />
      <div
        aria-describedby={description ? descriptionId : undefined}
        aria-labelledby={titleId}
        aria-modal="true"
        className="relative z-10 w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl"
        ref={panelRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-slate-900" id={titleId}>
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm text-slate-600" id={descriptionId}>
                {description}
              </p>
            )}
          </div>
          <button
            aria-label={`Close ${title}`}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-stone-100 hover:text-slate-800 disabled:opacity-50"
            disabled={isDismissDisabled}
            onClick={onClose}
            type="button"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  )
}
