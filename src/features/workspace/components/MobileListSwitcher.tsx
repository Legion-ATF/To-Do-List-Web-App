import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { WorkspaceListItem, WorkspaceListsStatus } from '../types'

interface MobileListSwitcherProps {
  lists: WorkspaceListItem[]
  selectedListId: string | null
  status: WorkspaceListsStatus
  canCreate: boolean
  onSelectList: (listId: string) => void
  onCreateRequest: () => void
}

interface MobileListSheetProps extends MobileListSwitcherProps {
  onClose: () => void
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'

function useSheetFocus(
  isOpen: boolean,
  triggerRef: RefObject<HTMLButtonElement | null>,
  sheetRef: RefObject<HTMLDivElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!isOpen) return
    const trigger = triggerRef.current
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusable = sheetRef.current?.querySelectorAll<HTMLElement>(
      FOCUSABLE_SELECTOR,
    )
    focusable?.[0]?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !sheetRef.current) return

      const items = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      )
      if (items.length === 0) {
        event.preventDefault()
        sheetRef.current.focus()
        return
      }

      const first = items[0]
      const last = items[items.length - 1]
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          !sheetRef.current.contains(document.activeElement))
      ) {
        event.preventDefault()
        last.focus()
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !sheetRef.current.contains(document.activeElement))
      ) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (previousFocus?.isConnected) previousFocus.focus()
      else trigger?.focus()
    }
  }, [isOpen, onClose, sheetRef, triggerRef])
}

function MobileListSheet({
  lists,
  selectedListId,
  status,
  canCreate,
  onSelectList,
  onCreateRequest,
  onClose,
}: MobileListSheetProps) {
  return (
    <div className="mobile-list-sheet-backdrop">
      <button
        aria-label="Close list selector"
        className="mobile-list-sheet-dismiss"
        onClick={onClose}
        tabIndex={-1}
        type="button"
      />
      <div
        aria-labelledby="mobile-list-sheet-title"
        aria-modal="true"
        className="mobile-list-sheet"
        role="dialog"
        tabIndex={-1}
      >
        <div className="mobile-list-sheet-handle" aria-hidden="true" />
        <div className="mobile-list-sheet-heading">
          <div>
            <p className="mobile-list-context-label">WORKSPACE</p>
            <h2 id="mobile-list-sheet-title">Choose a list</h2>
          </div>
          <button
            aria-label="Close list selector"
            className="mobile-list-sheet-close"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>
        {status === 'loading' ? (
          <p className="mobile-list-sheet-message" role="status">
            Loading your lists…
          </p>
        ) : status === 'error' ? (
          <p className="mobile-list-sheet-message" role="alert">
            Your lists could not be loaded. Try again in a moment.
          </p>
        ) : status === 'unavailable' ? (
          <p className="mobile-list-sheet-message">
            List storage is not connected yet.
          </p>
        ) : lists.length === 0 ? (
          <p className="mobile-list-sheet-message">
            You haven't created a list yet.
          </p>
        ) : (
          <ul aria-label="Available lists" className="mobile-list-sheet-options">
            {lists.map((list) => (
              <li key={list.id}>
                <button
                  aria-current={list.id === selectedListId ? 'true' : undefined}
                  className={
                    list.id === selectedListId
                      ? 'mobile-list-option is-selected'
                      : 'mobile-list-option'
                  }
                  data-list-option
                  onClick={() => onSelectList(list.id)}
                  type="button"
                >
                  <span className="mobile-list-option-name">{list.name}</span>
                  <span aria-hidden="true" className="mobile-list-option-check">
                    {list.id === selectedListId ? '✓' : '›'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {canCreate && (
          <button
            className="mobile-list-create"
            onClick={onCreateRequest}
            type="button"
          >
            <span aria-hidden="true">＋</span> Create a new list
          </button>
        )}
      </div>
    </div>
  )
}

export function MobileListSwitcher({
  lists,
  selectedListId,
  status,
  canCreate,
  onSelectList,
  onCreateRequest,
}: MobileListSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const selectedList = lists.find((list) => list.id === selectedListId)
  const closeSheet = useCallback(() => setIsOpen(false), [])

  useSheetFocus(isOpen, triggerRef, sheetRef, closeSheet)

  function chooseList(listId: string) {
    onSelectList(listId)
    setIsOpen(false)
  }

  function createList() {
    setIsOpen(false)
    onCreateRequest()
  }

  return (
    <div className="mobile-list-switcher">
      <div className="mobile-list-context">
        <span className="mobile-list-context-label">CURRENT LIST</span>
        <span className="mobile-list-context-name">
          {selectedList?.name ?? 'Choose a list'}
        </span>
      </div>
      <button
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="mobile-list-switcher-trigger"
        onClick={() => setIsOpen(true)}
        ref={triggerRef}
        type="button"
      >
        Change list <span aria-hidden="true">⌄</span>
      </button>
      {isOpen && (
        <div ref={sheetRef}>
          <MobileListSheet
            canCreate={canCreate}
            lists={lists}
            onClose={() => setIsOpen(false)}
            onCreateRequest={createList}
            onSelectList={chooseList}
            selectedListId={selectedListId}
            status={status}
          />
        </div>
      )}
    </div>
  )
}
