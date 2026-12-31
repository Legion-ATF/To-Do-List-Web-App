import type { WorkspaceListItem, WorkspaceMutationResult } from '../types'
import { DeleteListDialog } from './DeleteListDialog'
import { ListFormDialog } from './ListFormDialog'
import { ListSharingDialog } from './ListSharingDialog'

interface WorkspaceDialogsProps {
  sharingList: WorkspaceListItem | null
  userId?: string
  onCloseSharing: () => void
  onLeftList?: () => void
  isCreateOpen: boolean
  renamingList: WorkspaceListItem | null
  deletingList: WorkspaceListItem | null
  onCloseCreate: () => void
  onCloseRename: () => void
  onCloseDelete: () => void
  onCreateList?: (name: string) => Promise<WorkspaceMutationResult>
  onRenameList?: (listId: string, name: string) => Promise<WorkspaceMutationResult>
  onDeleteList?: (listId: string) => Promise<WorkspaceMutationResult>
  onNotice: (message: string) => void
}

export function WorkspaceDialogs({
  sharingList,
  userId,
  onCloseSharing,
  onLeftList,
  isCreateOpen,
  renamingList,
  deletingList,
  onCloseCreate,
  onCloseRename,
  onCloseDelete,
  onCreateList,
  onRenameList,
  onDeleteList,
  onNotice,
}: WorkspaceDialogsProps) {
  return (
    <>
      {isCreateOpen && onCreateList && (
        <ListFormDialog
          isOpen
          mode="create"
          onClose={onCloseCreate}
          onSubmit={async (name) => {
            const result = await onCreateList(name)
            if (!result.error) onNotice(`List "${name}" created.`)
            return result
          }}
        />
      )}

      {renamingList && onRenameList && (
        <ListFormDialog
          initialName={renamingList.name}
          isOpen
          key={renamingList.id}
          mode="rename"
          onClose={onCloseRename}
          onSubmit={async (name) => {
            const result = await onRenameList(renamingList.id, name)
            if (!result.error) onNotice(`List renamed to "${name}".`)
            return result
          }}
        />
      )}

      {sharingList && userId && (
        <ListSharingDialog
          currentUserId={userId}
          key={sharingList.id}
          list={sharingList}
          onClose={onCloseSharing}
          onLeft={() => {
            onCloseSharing()
            onNotice(`You left "${sharingList.name}".`)
            onLeftList?.()
          }}
        />
      )}

      {onDeleteList && (
        <DeleteListDialog
          list={deletingList}
          onClose={onCloseDelete}
          onConfirm={async (listId) => {
            const targetName = deletingList?.name
            const result = await onDeleteList(listId)
            if (!result.error) {
              onNotice(targetName ? `List "${targetName}" deleted.` : 'List deleted.')
            }
            return result
          }}
        />
      )}
    </>
  )
}
