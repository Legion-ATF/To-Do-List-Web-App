import { useState } from 'react'
import type { WorkspaceListItem, WorkspaceMutationResult } from '../types'
import { ModalDialog } from '../../../shared/components/ModalDialog'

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
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-sm text-rose-950">
          <p className="font-medium">
            Permanent deletion: <span className="break-words">{list?.name}</span>
          </p>
          <p className="mt-1 text-rose-800">
            Deleting this list permanently removes the list and all tasks inside it.
          </p>
        </div>

        {error && (
          <p
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            className="min-h-10 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-stone-100 disabled:opacity-50"
            disabled={isDeleting}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="min-h-10 rounded-xl bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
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
