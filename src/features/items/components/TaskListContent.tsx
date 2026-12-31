import type { TaskActions, TaskItem, TaskListStatus } from '../types'
import { TaskRow } from './TaskRow'
import { useTaskReorder } from '../hooks/useTaskReorder'

interface TaskListContentProps {
  listName: string
  tasks: TaskItem[]
  hasTasks: boolean
  emptyMessage: string
  status: TaskListStatus
  errorMessage: string | null
  onEditTask?: TaskActions['onEditTask']
  onToggleTask?: TaskActions['onToggleTask']
  onRetryTasks?: TaskActions['onRetryTasks']
  onReorderTasks?: TaskActions['onReorderTasks']
  onDeleteRequest?: (task: TaskItem) => void
  onError: (message: string) => void
  onSuccessNotice: (message: string) => void
}

export function TaskListContent({
  listName,
  tasks,
  hasTasks,
  emptyMessage,
  status,
  errorMessage,
  onEditTask,
  onToggleTask,
  onRetryTasks,
  onReorderTasks,
  onDeleteRequest,
  onError,
  onSuccessNotice,
}: TaskListContentProps) {
  const reorderFor = useTaskReorder({
    tasks,
    onReorderTasks,
    onError,
    onSuccessNotice,
  })

  if (status === 'loading') {
    return (
      <div aria-live="polite" className="space-y-2.5" role="status">
        <p className="text-sm text-slate-600">Loading tasks…</p>
        <div className="h-14 animate-pulse rounded-2xl bg-stone-100" />
        <div className="h-14 animate-pulse rounded-2xl bg-stone-100" />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div
        className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
        role="alert"
      >
        <p className="font-semibold">Unable to load tasks</p>
        <p className="mt-1 text-rose-800">
          {errorMessage ?? 'Please check your connection and try again.'}
        </p>
        {onRetryTasks && (
          <button
            className="mt-3 min-h-9 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100"
            onClick={onRetryTasks}
            type="button"
          >
            Try again
          </button>
        )}
      </div>
    )
  }

  if (status === 'unavailable') {
    return (
      <p className="text-sm leading-6 text-slate-600">
        Tasks for this list will appear here once the typed Supabase data layer (Issue #3)
        is integrated.
      </p>
    )
  }

  if (!hasTasks) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-6 text-center">
        <p className="text-sm font-medium text-slate-800">No tasks in this list yet</p>
        <p className="mt-1 text-xs text-slate-600">
          Use the form above to add your first task.
        </p>
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <p
        aria-live="polite"
        className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-6 text-center text-sm text-slate-600"
        role="status"
      >
        {emptyMessage}
      </p>
    )
  }

  return (
    <ul aria-label={`Tasks in ${listName}`} className="space-y-2.5">
      {tasks.map((task, index) => (
        <TaskRow
          key={task.id}
          onDeleteRequest={onDeleteRequest}
          onEdit={onEditTask}
          onError={onError}
          onSuccessNotice={onSuccessNotice}
          onToggle={onToggleTask}
          reorder={reorderFor(task, index)}
          task={task}
        />
      ))}
    </ul>
  )
}
