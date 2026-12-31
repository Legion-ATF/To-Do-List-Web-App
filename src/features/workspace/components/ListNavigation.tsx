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
  canCreate: boolean
  onCreateRequest: () => void
  onRetry?: () => void
}

function LoadingLists() {
  return (
    <div aria-live="polite" className="space-y-2 py-2" role="status">
      <p className="text-sm text-slate-600">Loading lists…</p>
      <div className="h-10 animate-pulse rounded-xl bg-stone-200/70" />
      <div className="h-10 animate-pulse rounded-xl bg-stone-200/70" />
    </div>
  )
}

function ListLoadError({
  errorMessage,
  onRetry,
}: Pick<ListNavigationFeedbackProps, 'errorMessage' | 'onRetry'>) {
  return (
    <div
      className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900"
      role="alert"
    >
      <p className="font-semibold">Unable to load lists</p>
      <p className="mt-1 text-rose-800">
        {errorMessage ?? 'Please check your connection and try again.'}
      </p>
      {onRetry && (
        <button
          className="mt-3 min-h-9 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100"
          onClick={onRetry}
          type="button"
        >
          Try again
        </button>
      )}
    </div>
  )
}

function UnavailableLists() {
  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-sm text-slate-700">
      <p className="font-semibold text-slate-900">List storage not connected</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">
        Typed list repositories (Issue #3) are not wired yet. List creation and syncing
        will become active once connected.
      </p>
    </div>
  )
}

function EmptyLists({
  canCreate,
  onCreateRequest,
}: Pick<ListNavigationFeedbackProps, 'canCreate' | 'onCreateRequest'>) {
  return (
    <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50/70 p-4 text-center">
      <p className="text-sm font-medium text-slate-800">No lists created yet</p>
      <p className="mt-1 text-xs text-slate-600">
        Create your first list to organize your tasks.
      </p>
      {canCreate && (
        <button
          className="mt-3 min-h-9 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-stone-100"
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
  canCreate,
  onCreateRequest,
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
          className="workspace-new-list-button"
          disabled={!canCreate}
          onClick={onCreateRequest}
          type="button"
        >
          <span aria-hidden="true" className="text-base leading-none">
            +
          </span>
          New list
        </button>
      </div>

      <ListNavigationFeedback
        canCreate={canCreate}
        errorMessage={errorMessage}
        onCreateRequest={onCreateRequest}
        onRetry={onRetry}
        status={status}
      />

      {status === 'ready' &&
        (lists.length === 0 ? (
          <EmptyLists canCreate={canCreate} onCreateRequest={onCreateRequest} />
        ) : (
          <ul aria-label="Your lists" className="space-y-1.5">
            {lists.map((list) => (
              <ListItemRow key={list.id} list={list} {...rowProps(list.id)} />
            ))}
          </ul>
        ))}
    </div>
  )
}
