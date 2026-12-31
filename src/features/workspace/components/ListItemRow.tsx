import { Pencil, Trash2, Users } from 'lucide-react'
import type { CSSProperties } from 'react'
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
          className="icon-btn"
          onClick={() => onShareRequest(list)}
          title="Sharing"
          type="button"
        >
          <Users aria-hidden="true" size={16} />
        </button>
      )}
      {isOwner && onRenameRequest && (
        <button
          aria-label={`Rename ${list.name}`}
          className="icon-btn"
          onClick={() => onRenameRequest(list)}
          title="Rename list"
          type="button"
        >
          <Pencil aria-hidden="true" size={16} />
        </button>
      )}
      {isOwner && onDeleteRequest && (
        <button
          aria-label={`Delete ${list.name}`}
          className="icon-btn icon-btn--danger"
          onClick={() => onDeleteRequest(list)}
          title="Delete list"
          type="button"
        >
          <Trash2 aria-hidden="true" size={16} />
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
      className={`workspace-list-item ${isSelected ? 'is-selected' : ''}`}
      style={{ '--action-count': list.isSharedWithMe ? 1 : 3 } as CSSProperties}
    >
      <button
        aria-current={isSelected ? 'page' : undefined}
        className="workspace-list-select"
        onClick={() => onSelect(list.id)}
        type="button"
      >
        <span className="workspace-list-name">{list.name}</span>
        {list.isSharedWithMe && <span className="workspace-shared-label">Shared</span>}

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
