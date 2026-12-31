import { useState } from 'react'
import { ModalDialog } from '../../../shared/components/ModalDialog'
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
        <p className="break-words rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-sm text-rose-950">
          Are you sure you want to permanently delete{' '}
          <span className="font-semibold">{task?.text}</span>?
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
            {isDeleting ? 'Deleting task…' : 'Delete task'}
          </button>
        </div>
      </div>
    </ModalDialog>
  )
}
