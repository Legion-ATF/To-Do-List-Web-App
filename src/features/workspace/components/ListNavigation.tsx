import { Plus } from 'lucide-react'
import { Notice } from '../../../shared/components/Notice'
import type { WorkspaceListItem, WorkspaceListsStatus } from '../types'
import { ListItemRow } from './ListItemRow'

interface ListNavigationProps {
  lists: WorkspaceListItem[]
  selectedListId: string | null
  status: WorkspaceListsStatus
  errorMessage: string | null
  canCreate: boolean
  canManage: boolean
  onSelectList: (listId: string) => void
  onCreateRequest: () => void
  onRenameRequest?: (list: WorkspaceListItem) => void
  onDeleteRequest?: (list: WorkspaceListItem) => void
  onShareRequest?: (list: WorkspaceListItem) => void
  onRetry?: () => void
}

interface ListNavigationFeedbackProps {
  status: WorkspaceListsStatus
  errorMessage: string | null
  onRetry?: () => void
}

function LoadingLists() {
  return (
    <div aria-live="polite" className="space-y-2 px-2.5" role="status">
      <p className="text-muted text-sm">Loading lists…</p>
      <div className="skeleton h-9" />
      <div className="skeleton h-9" />
    </div>
  )
}

function ListLoadError({
  errorMessage,
  onRetry,
}: Pick<ListNavigationFeedbackProps, 'errorMessage' | 'onRetry'>) {
  return (
    <Notice role="alert" tone="danger">
      <p className="font-bold">Unable to load lists</p>
      <p>{errorMessage ?? 'Please check your connection and try again.'}</p>
      {onRetry && (
        <button className="btn btn-secondary mt-2" onClick={onRetry} type="button">
          Try again
        </button>
      )}
    </Notice>
  )
}

function UnavailableLists() {
  return (
    <div className="text-muted px-2.5 text-sm">
      <p className="text-text font-semibold">List storage not connected</p>
      <p className="mt-1">
        Typed list repositories (Issue #3) are not wired yet. List creation and syncing
        will become active once connected.
      </p>
    </div>
  )
}

function EmptyLists({
  canCreate,
  onCreateRequest,
}: Pick<ListNavigationProps, 'canCreate' | 'onCreateRequest'>) {
  return (
    <div className="text-muted px-2.5 text-sm">
      <p className="text-text font-semibold">No lists created yet</p>
      <p className="mt-1">Create your first list to organize your tasks.</p>
      {canCreate && (
        <button
          className="btn btn-secondary mt-3"
          onClick={onCreateRequest}
          type="button"
        >
          Create a list
        </button>
      )}
    </div>
  )
}

function ListNavigationFeedback({
  status,
  errorMessage,
  onRetry,
}: ListNavigationFeedbackProps) {
  switch (status) {
    case 'loading':
      return <LoadingLists />
    case 'error':
      return <ListLoadError errorMessage={errorMessage} onRetry={onRetry} />
    case 'unavailable':
      return <UnavailableLists />
    case 'ready':
      return null
  }
}

export function ListNavigation({
  lists,
  selectedListId,
  status,
  errorMessage,
  canCreate,
  canManage,
  onSelectList,
  onCreateRequest,
  onRenameRequest,
  onDeleteRequest,
  onShareRequest,
  onRetry,
}: ListNavigationProps) {
  const rowProps = (listId: string) => ({
    canManage,
    isSelected: listId === selectedListId,
    onDeleteRequest,
    onRenameRequest,
    onSelect: onSelectList,
    onShareRequest,
  })

  return (
    <div className="flex h-full flex-col">
      <div className="workspace-nav-heading">
        <h2 className="workspace-nav-title">Your lists</h2>
        <button
          aria-label="+ New list"
          className="btn btn-secondary"
          disabled={!canCreate}
          onClick={onCreateRequest}
          type="button"
        >
          <Plus aria-hidden="true" size={16} />
          New list
        </button>
      </div>

      <ListNavigationFeedback
        errorMessage={errorMessage}
        onRetry={onRetry}
        status={status}
      />

      {status === 'ready' &&
        (lists.length === 0 ? (
          <EmptyLists canCreate={canCreate} onCreateRequest={onCreateRequest} />
        ) : (
          <ul aria-label="Your lists" className="workspace-list">
            {lists.map((list) => (
              <ListItemRow key={list.id} list={list} {...rowProps(list.id)} />
            ))}
          </ul>
        ))}
    </div>
  )
}
