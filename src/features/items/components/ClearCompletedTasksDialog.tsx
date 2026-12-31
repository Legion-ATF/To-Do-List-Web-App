import { useState } from 'react'
import { ModalDialog } from '../../../shared/components/ModalDialog'
import { Notice } from '../../../shared/components/Notice'
import type { TaskMutationResult } from '../types'

interface ClearCompletedTasksDialogProps {
  completedCount: number
  isOpen: boolean
  onClose: () => void
  onConfirm: () => Promise<TaskMutationResult>
}

export function ClearCompletedTasksDialog({
  completedCount,
  isOpen,
  onClose,
  onConfirm,
}: ClearCompletedTasksDialogProps) {
  const [error, setError] = useState<string | null>(null)
  const [isClearing, setIsClearing] = useState(false)

  async function handleConfirm() {
    if (isClearing || completedCount === 0) return

    setError(null)
    setIsClearing(true)
    try {
      const result = await onConfirm()
      if (result.error) {
        setError(result.error)
        return
      }
      onClose()
    } catch {
      setError('Unable to clear completed tasks. Please try again.')
    } finally {
      setIsClearing(false)
    }
  }

  return (
    <ModalDialog
      description="This action cannot be undone."
      isDismissDisabled={isClearing}
      isOpen={isOpen}
      onClose={onClose}
      title="Clear completed tasks?"
    >
      <div className="space-y-4">
        <p className="text-sm">
          Permanently delete all {completedCount} completed{' '}
          {completedCount === 1 ? 'task' : 'tasks'} in this list?
        </p>

        {error && (
          <Notice role="alert" tone="danger">
            {error}
          </Notice>
        )}

        <div className="dialog-actions">
          <button
            className="btn btn-secondary"
            disabled={isClearing}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="btn btn-danger"
            disabled={isClearing || completedCount === 0}
            onClick={() => void handleConfirm()}
            type="button"
          >
            {isClearing ? 'Clearing tasks…' : 'Clear completed'}
          </button>
        </div>
      </div>
    </ModalDialog>
  )
}
