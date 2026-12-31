import { ClearCompletedTasksDialog } from './ClearCompletedTasksDialog'
import { DeleteTaskDialog } from './DeleteTaskDialog'
import type { TaskItem, TaskMutationResult } from '../types'

interface TaskPanelDialogsProps {
  deletingTask: TaskItem | null
  clearCompletedTaskCount: number
  isClearDialogOpen: boolean
  onDeleteTask?: (taskId: string) => Promise<TaskMutationResult>
  onClearCompletedTasks?: () => Promise<TaskMutationResult>
  onCloseDeleteDialog: () => void
  onCloseClearDialog: () => void
  onSuccessNotice: (message: string) => void
}

export function TaskPanelDialogs({
  deletingTask,
  clearCompletedTaskCount,
  isClearDialogOpen,
  onDeleteTask,
  onClearCompletedTasks,
  onCloseDeleteDialog,
  onCloseClearDialog,
  onSuccessNotice,
}: TaskPanelDialogsProps) {
  async function confirmDelete(taskId: string) {
    if (!onDeleteTask) return { error: 'Delete is unavailable.' }

    const result = await onDeleteTask(taskId)
    if (!result.error) onSuccessNotice('Task deleted.')
    return result
  }

  async function confirmClearCompleted() {
    if (!onClearCompletedTasks) return { error: 'Clear completed is unavailable.' }

    const result = await onClearCompletedTasks()
    if (!result.error) {
      const label = clearCompletedTaskCount === 1 ? 'task' : 'tasks'
      onSuccessNotice(`${clearCompletedTaskCount} completed ${label} cleared.`)
    }
    return result
  }

  return (
    <>
      {onDeleteTask && (
        <DeleteTaskDialog
          onClose={onCloseDeleteDialog}
          onConfirm={confirmDelete}
          task={deletingTask}
        />
      )}

      {onClearCompletedTasks && (
        <ClearCompletedTasksDialog
          completedCount={clearCompletedTaskCount}
          isOpen={isClearDialogOpen}
          onClose={onCloseClearDialog}
          onConfirm={confirmClearCompleted}
        />
      )}
    </>
  )
}
