import { useState } from 'react'
import { ModalDialog } from '../../../shared/components/ModalDialog'
import { Notice } from '../../../shared/components/Notice'
import type { TaskItem, TaskMutationResult } from '../types'

interface DeleteTaskDialogProps {
  task: TaskItem | null
  onClose: () => void
  onConfirm: (taskId: string) => Promise<TaskMutationResult>
}

export function DeleteTaskDialog({ task, onClose, onConfirm }: DeleteTaskDialogProps) {
  const [error, setError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleConfirm() {
    if (!task || isDeleting) return
    setError(null)
    setIsDeleting(true)
    try {
      const result = await onConfirm(task.id)
      if (result.error) {
        setError(result.error)
        return
      }
      onClose()
    } catch {
      setError('Unable to delete task. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <ModalDialog
      description="This action cannot be undone."
      isDismissDisabled={isDeleting}
      isOpen={Boolean(task)}
      onClose={onClose}
      title="Delete task?"
    >
      <div className="space-y-4">
        <p className="text-sm break-words">
          Are you sure you want to permanently delete{' '}
          <span className="font-semibold">{task?.text}</span>?
        </p>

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
            {isDeleting ? 'Deleting task…' : 'Delete task'}
          </button>
        </div>
      </div>
    </ModalDialog>
  )
}
