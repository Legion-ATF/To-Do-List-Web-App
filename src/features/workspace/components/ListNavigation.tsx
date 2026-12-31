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
      <div className="flex items-center justify-between gap-2 pb-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
          Lists
        </h2>
        <button
          className="min-h-9 rounded-lg bg-emerald-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-slate-600"
          disabled={!canCreate}
          onClick={onCreateRequest}
          type="button"
        >
          + New list
        </button>
      </div>

      {status === 'loading' && (
        <div aria-live="polite" className="space-y-2 py-2" role="status">
          <p className="text-sm text-slate-600">Loading lists…</p>
          <div className="h-10 animate-pulse rounded-xl bg-stone-200/70" />
          <div className="h-10 animate-pulse rounded-xl bg-stone-200/70" />
        </div>
      )}

      {status === 'error' && (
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
      )}

      {status === 'unavailable' && (
        <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">List storage not connected</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Typed list repositories (Issue #3) are not wired yet. List creation and
            syncing will become active once connected.
          </p>
        </div>
      )}

      {status === 'ready' && lists.length === 0 && (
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
      )}

      {status === 'ready' && lists.length > 0 && (
        <ul aria-label="Your lists" className="space-y-1">
          {lists.map((list) => (
            <ListItemRow key={list.id} list={list} {...rowProps(list.id)} />
          ))}
        </ul>
      )}
    </div>
  )
}
