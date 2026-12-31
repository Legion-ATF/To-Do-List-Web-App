import { useState } from 'react'
import { ModalDialog } from '../../../shared/components/ModalDialog'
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
        <p className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-sm text-rose-950">
          Permanently delete all {completedCount} completed{' '}
          {completedCount === 1 ? 'task' : 'tasks'} in this list?
        </p>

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
            disabled={isClearing}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="min-h-10 rounded-xl bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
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
