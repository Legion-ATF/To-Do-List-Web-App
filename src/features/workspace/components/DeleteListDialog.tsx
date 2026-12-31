import { useState } from 'react'
import type { WorkspaceListItem, WorkspaceMutationResult } from '../types'
import { ModalDialog } from '../../../shared/components/ModalDialog'
import { Notice } from '../../../shared/components/Notice'

interface DeleteListDialogProps {
  list: WorkspaceListItem | null
  onClose: () => void
  onConfirm: (listId: string) => Promise<WorkspaceMutationResult>
}

export function DeleteListDialog({ list, onClose, onConfirm }: DeleteListDialogProps) {
  const [error, setError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleConfirm() {
    if (!list || isDeleting) return
    setError(null)
    setIsDeleting(true)
    try {
      const result = await onConfirm(list.id)
      if (result.error) {
        setError(result.error)
        return
      }
      onClose()
    } catch {
      setError('Unable to delete list. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <ModalDialog
      description="This action cannot be undone."
      isDismissDisabled={isDeleting}
      isOpen={Boolean(list)}
      onClose={onClose}
      title="Delete list?"
    >
      <div className="space-y-4">
        <div className="text-sm">
          <p className="font-semibold">
            Permanent deletion: <span className="break-words">{list?.name}</span>
          </p>
          <p className="text-muted mt-1">
            Deleting this list permanently removes the list and all tasks inside it.
          </p>
        </div>

        {error && (
          <Notice role="alert" tone="danger">
            {error}
          </Notice>
        )}

        <div className="dialog-actions">
          <button
            className="btn btn-secondary"
            disabled={isDeleting}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="btn btn-danger"
            disabled={isDeleting}
            onClick={() => void handleConfirm()}
            type="button"
          >
            {isDeleting ? 'Deleting list…' : 'Delete list'}
          </button>
        </div>
      </div>
    </ModalDialog>
  )
}
