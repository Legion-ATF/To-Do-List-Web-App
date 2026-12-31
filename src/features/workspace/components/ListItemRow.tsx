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

const actionClassName = 'workspace-list-action'

function ListItemActions({
  list,
  onRenameRequest,
  onDeleteRequest,
  onShareRequest,
}: ListItemActionsProps) {
  // Renaming and deleting are owner-only; members can only leave.
  const isOwner = !list.isSharedWithMe

  return (
    <div className="workspace-list-actions">
      {onShareRequest && (
        <button
          aria-label={`Sharing options for ${list.name}`}
          className={actionClassName}
          onClick={() => onShareRequest(list)}
          title="Sharing"
          type="button"
        >
          <span aria-hidden="true">♧</span>
        </button>
      )}
      {isOwner && onRenameRequest && (
        <button
          aria-label={`Rename ${list.name}`}
          className={actionClassName}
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
          className={`${actionClassName} workspace-list-action--danger`}
          onClick={() => onDeleteRequest(list)}
          title="Delete list"
          type="button"
        >
          <span aria-hidden="true">×</span>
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
  const selectedDotBackground = isSelected ? 'bg-emerald-700' : 'bg-stone-300'
  const countLabel =
    list.openItemCount === null
      ? 'Open task count unavailable'
      : `${list.openItemCount} open ${list.openItemCount === 1 ? 'task' : 'tasks'}`

  return (
    <li className={`workspace-list-item group ${isSelected ? 'is-selected' : ''}`}>
      <button
        aria-current={isSelected ? 'page' : undefined}
        className="workspace-list-select"
        onClick={() => onSelect(list.id)}
        type="button"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`size-2 shrink-0 rounded-full ${selectedDotBackground}`}
          />
          <span className="workspace-list-name">{list.name}</span>
          {list.isSharedWithMe && (
            <span className="workspace-shared-label">Shared</span>
          )}
        </span>

        <span aria-label={countLabel} className="workspace-list-count">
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
