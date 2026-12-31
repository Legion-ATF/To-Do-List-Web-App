import { ListChecks, SearchX } from 'lucide-react'
import { Notice } from '../../../shared/components/Notice'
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
      <div aria-live="polite" className="task-section space-y-4" role="status">
        <p className="text-muted text-sm">Loading tasks…</p>
        {['w-3/5', 'w-2/5', 'w-1/2'].map((width) => (
          <div className="flex items-center gap-3" key={width}>
            <div className="skeleton size-6" />
            <div className={`skeleton h-4 ${width}`} />
          </div>
        ))}
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="task-section">
        <Notice role="alert" tone="danger">
          <p className="font-bold">Unable to load tasks</p>
          <p>{errorMessage ?? 'Please check your connection and try again.'}</p>
          {onRetryTasks && (
            <button
              className="btn btn-secondary mt-2"
              onClick={onRetryTasks}
              type="button"
            >
              Try again
            </button>
          )}
        </Notice>
      </div>
    )
  }

  if (status === 'unavailable') {
    return (
      <p className="task-section text-muted text-sm">
        Tasks for this list will appear here once the typed Supabase data layer (Issue #3)
        is integrated.
      </p>
    )
  }

  if (!hasTasks) {
    return (
      <div className="sheet-empty">
        <ListChecks aria-hidden="true" size={32} />
        <p className="sheet-empty-title">No tasks in this list yet</p>
        <p>Use the form above to add your first task.</p>
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div aria-live="polite" className="sheet-empty" role="status">
        <SearchX aria-hidden="true" size={32} />
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <ul aria-label={`Tasks in ${listName}`} className="task-list">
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
