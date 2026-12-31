import { useCallback, useId, useState } from 'react'
import type { ReactNode } from 'react'
import type {
  WorkspaceListActions,
  WorkspaceListItem,
  WorkspaceListsStatus,
} from '../types'
import { Notice } from '../../../shared/components/Notice'
import { ListNavigation } from './ListNavigation'
import { Sidebar } from './Sidebar'
import { WorkspaceDialogs } from './WorkspaceDialogs'
import { WorkspaceEmptyState } from './WorkspaceEmptyState'
import { WorkspaceHeader } from './WorkspaceHeader'

export interface WorkspaceShellProps extends WorkspaceListActions {
  userEmail: string
  /** Enables sharing controls when provided. */
  userId?: string
  onLeftList?: () => void
  lists: WorkspaceListItem[]
  listsStatus: WorkspaceListsStatus
  listsErrorMessage?: string | null
  selectedListId: string | null
  onSelectList: (listId: string) => void
  onSignOut: () => Promise<{ error: string | null }>
  renderSelectedList?: (selectedList: WorkspaceListItem) => ReactNode
}

function useSignOut(onSignOut: WorkspaceShellProps['onSignOut']) {
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)

  async function signOut() {
    if (isSigningOut) return
    setSignOutError(null)
    setIsSigningOut(true)
    try {
      const result = await onSignOut()
      if (result.error) setSignOutError(result.error)
    } finally {
      setIsSigningOut(false)
    }
  }

  return { isSigningOut, signOutError, signOut }
}

function useSharingDialog(onOpen: () => void) {
  const [sharingList, setSharingList] = useState<WorkspaceListItem | null>(null)
  // Stable so the dialog does not reset focus on unrelated renders.
  const closeSharing = useCallback(() => setSharingList(null), [])
  const requestSharing = (list: WorkspaceListItem) => {
    onOpen()
    setSharingList(list)
  }

  return { sharingList, requestSharing, closeSharing }
}

function WorkspaceAlerts({
  signOutError,
  statusNotice,
}: {
  signOutError: string | null
  statusNotice: string | null
}) {
  return (
    <div className="workspace-alerts">
      {signOutError && (
        <Notice role="alert" tone="danger">
          {signOutError}
        </Notice>
      )}
      {statusNotice && (
        <Notice aria-live="polite" role="status" tone="success">
          {statusNotice}
        </Notice>
      )}
    </div>
  )
}

interface WorkspaceMainAreaProps {
  signOutError: string | null
  statusNotice: string | null
  selectedList: WorkspaceListItem | null
  listsStatus: WorkspaceListsStatus
  hasLists: boolean
  canCreate: boolean
  onCreateRequest: () => void
  renderSelectedList?: (selectedList: WorkspaceListItem) => ReactNode
}

function WorkspaceMainArea({
  signOutError,
  statusNotice,
  selectedList,
  listsStatus,
  hasLists,
  canCreate,
  onCreateRequest,
  renderSelectedList,
}: WorkspaceMainAreaProps) {
  return (
    <main className="workspace-main" id="main-content">
      <div className="workspace-content">
        <WorkspaceAlerts signOutError={signOutError} statusNotice={statusNotice} />
        {selectedList && renderSelectedList ? (
          renderSelectedList(selectedList)
        ) : (
          <WorkspaceEmptyState
            canCreate={canCreate}
            hasLists={hasLists}
            listsStatus={listsStatus}
            onCreateRequest={onCreateRequest}
            selectedList={selectedList}
          />
        )}
      </div>
    </main>
  )
}

export function WorkspaceShell({
  userEmail,
  userId,
  onLeftList,
  lists,
  listsStatus,
  listsErrorMessage = null,
  selectedListId,
  onSelectList,
  onSignOut,
  onCreateList,
  onRenameList,
  onDeleteList,
  onRetryLoad,
  renderSelectedList,
}: WorkspaceShellProps) {
  const sidebarId = useId()
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const { isSigningOut, signOutError, signOut } = useSignOut(onSignOut)
  const [statusNotice, setStatusNotice] = useState<string | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [renamingList, setRenamingList] = useState<WorkspaceListItem | null>(null)
  const [deletingList, setDeletingList] = useState<WorkspaceListItem | null>(null)

  const selectedList = lists.find((list) => list.id === selectedListId) ?? null
  const canCreate = Boolean(onCreateList) && listsStatus !== 'unavailable'
  const closeMobileNav = useCallback(() => setIsMobileNavOpen(false), [])
  const { sharingList, requestSharing, closeSharing } = useSharingDialog(closeMobileNav)
  // A dialog opened over the drawer leaves the page inert, so close the drawer first.
  const closingNav =
    (open: (list: WorkspaceListItem) => void) => (list: WorkspaceListItem) => {
      closeMobileNav()
      open(list)
    }

  return (
    <div className="app-shell" data-workspace-shell>
      <WorkspaceHeader
        isMobileNavOpen={isMobileNavOpen}
        isSigningOut={isSigningOut}
        onSignOut={() => void signOut()}
        onToggleMobileNav={() => setIsMobileNavOpen((open) => !open)}
        sidebarId={sidebarId}
        userEmail={userEmail}
      />

      <div className="workspace-frame">
        <Sidebar
          id={sidebarId}
          isMobileOpen={isMobileNavOpen}
          onCloseMobile={closeMobileNav}
        >
          <ListNavigation
            canCreate={canCreate}
            canManage={Boolean(onRenameList || onDeleteList)}
            errorMessage={listsErrorMessage}
            lists={lists}
            onCreateRequest={() => {
              setIsMobileNavOpen(false)
              setIsCreateOpen(true)
            }}
            onDeleteRequest={onDeleteList ? closingNav(setDeletingList) : undefined}
            onRenameRequest={onRenameList ? closingNav(setRenamingList) : undefined}
            onRetry={onRetryLoad}
            onShareRequest={userId ? requestSharing : undefined}
            onSelectList={(listId) => {
              onSelectList(listId)
              setIsMobileNavOpen(false)
            }}
            selectedListId={selectedListId}
            status={listsStatus}
          />
        </Sidebar>

        <WorkspaceMainArea
          canCreate={canCreate}
          hasLists={lists.length > 0}
          listsStatus={listsStatus}
          onCreateRequest={() => setIsCreateOpen(true)}
          renderSelectedList={renderSelectedList}
          selectedList={selectedList}
          signOutError={signOutError}
          statusNotice={statusNotice}
        />
      </div>

      <WorkspaceDialogs
        deletingList={deletingList}
        isCreateOpen={isCreateOpen}
        onCloseCreate={() => setIsCreateOpen(false)}
        onCloseDelete={() => setDeletingList(null)}
        onCloseRename={() => setRenamingList(null)}
        onCloseSharing={closeSharing}
        onLeftList={onLeftList}
        sharingList={sharingList}
        userId={userId}
        onCreateList={onCreateList}
        onDeleteList={onDeleteList}
        onNotice={setStatusNotice}
        onRenameList={onRenameList}
        renamingList={renamingList}
      />
    </div>
  )
}
