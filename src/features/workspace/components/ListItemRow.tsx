import type { WorkspaceListItem } from '../types'

interface ListItemRowProps {
  list: WorkspaceListItem
  isSelected: boolean
  canManage: boolean
  onSelect: (listId: string) => void
  onRenameRequest?: (list: WorkspaceListItem) => void
  onDeleteRequest?: (list: WorkspaceListItem) => void
  onShareRequest?: (list: WorkspaceListItem) => void
}

type ListItemActionsProps = Pick<
  ListItemRowProps,
  'list' | 'onRenameRequest' | 'onDeleteRequest' | 'onShareRequest'
>

const actionClassName = 'grid size-9 place-items-center rounded-lg text-xs font-medium'

function ListItemActions({
  list,
  onRenameRequest,
  onDeleteRequest,
  onShareRequest,
}: ListItemActionsProps) {
  // Renaming and deleting are owner-only; members can only leave.
  const isOwner = !list.isSharedWithMe

  return (
    <div className="flex shrink-0 items-center gap-0.5">
      {onShareRequest && (
        <button
          aria-label={`Sharing options for ${list.name}`}
          className={`${actionClassName} text-slate-600 hover:bg-white hover:text-slate-900`}
          onClick={() => onShareRequest(list)}
          title="Sharing"
          type="button"
        >
          <span aria-hidden="true">👥</span>
        </button>
      )}
      {isOwner && onRenameRequest && (
        <button
          aria-label={`Rename ${list.name}`}
          className={`${actionClassName} text-slate-600 hover:bg-white hover:text-slate-900`}
          onClick={() => onRenameRequest(list)}
          title="Rename list"
          type="button"
        >
          <span aria-hidden="true">✎</span>
        </button>
      )}
      {isOwner && onDeleteRequest && (
        <button
          aria-label={`Delete ${list.name}`}
          className={`${actionClassName} text-rose-700 hover:bg-rose-50 hover:text-rose-900`}
          onClick={() => onDeleteRequest(list)}
          title="Delete list"
          type="button"
        >
          <span aria-hidden="true">✕</span>
        </button>
      )}
    </div>
  )
}

export function ListItemRow({
  list,
  isSelected,
  canManage,
  onSelect,
  onRenameRequest,
  onDeleteRequest,
  onShareRequest,
}: ListItemRowProps) {
  const countLabel =
    list.openItemCount === null
      ? 'Open task count unavailable'
      : `${list.openItemCount} open ${list.openItemCount === 1 ? 'task' : 'tasks'}`

  return (
    <li
      className={`group flex items-center gap-1.5 rounded-xl border p-1 transition-colors ${
        isSelected
          ? 'border-emerald-700 bg-emerald-50/90 text-emerald-950 shadow-xs'
          : 'border-transparent text-slate-700 hover:border-stone-200 hover:bg-stone-100/80'
      }`}
    >
      <button
        aria-current={isSelected ? 'page' : undefined}
        className="flex min-h-10 min-w-0 flex-1 items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left"
        onClick={() => onSelect(list.id)}
        type="button"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className={`size-2 shrink-0 rounded-full ${
              isSelected ? 'bg-emerald-800' : 'bg-stone-300'
            }`}
          />
          <span
            className={`truncate text-sm ${
              isSelected ? 'font-semibold text-emerald-950' : 'font-medium text-slate-800'
            }`}
          >
            {list.name}
          </span>
          {list.isSharedWithMe && (
            <span className="shrink-0 text-[11px] font-semibold text-slate-600">
              Shared
            </span>
          )}
        </span>

        <span
          aria-label={countLabel}
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
            isSelected ? 'bg-emerald-900 text-white' : 'bg-stone-200/80 text-slate-700'
          }`}
        >
          {list.openItemCount === null ? '—' : list.openItemCount}
        </span>
      </button>

      {canManage && (
        <ListItemActions
          list={list}
          onDeleteRequest={onDeleteRequest}
          onRenameRequest={onRenameRequest}
          onShareRequest={onShareRequest}
        />
      )}
    </li>
  )
}
