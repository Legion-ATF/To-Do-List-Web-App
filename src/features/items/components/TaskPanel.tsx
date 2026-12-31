import { useState } from 'react'
import type { TaskActions, TaskItem, TaskListStatus } from '../types'
import { ClearCompletedTasksDialog } from './ClearCompletedTasksDialog'
import { DeleteTaskDialog } from './DeleteTaskDialog'
import { TaskCreateForm } from './TaskCreateForm'
import { TaskRow } from './TaskRow'

interface TaskPanelProps extends TaskActions {
  listName: string
  tasks: TaskItem[]
  status: TaskListStatus
  errorMessage?: string | null
  openItemCount: number | null
}

type TaskFilter = 'all' | 'open' | 'done'

const taskFilters: Array<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'done', label: 'Done' },
]

function TaskStatusAlerts({
  error,
  notice,
}: {
  error: string | null
  notice: string | null
}) {
  return (
    <>
      {error && (
        <p
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
          role="alert"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          aria-live="polite"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-900"
          role="status"
        >
          {notice}
        </p>
      )}
    </>
  )
}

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
  onDeleteRequest?: (task: TaskItem) => void
  onError: (message: string) => void
  onSuccessNotice: (message: string) => void
}

function TaskListContent({
  listName,
  tasks,
  hasTasks,
  emptyMessage,
  status,
  errorMessage,
  onEditTask,
  onToggleTask,
  onRetryTasks,
  onDeleteRequest,
  onError,
  onSuccessNotice,
}: TaskListContentProps) {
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
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          onDeleteRequest={onDeleteRequest}
          onEdit={onEditTask}
          onError={onError}
          onSuccessNotice={onSuccessNotice}
          onToggle={onToggleTask}
          task={task}
        />
      ))}
    </ul>
  )
}

export function TaskPanel({
  listName,
  tasks,
  status,
  errorMessage = null,
  openItemCount,
  onCreateTask,
  onEditTask,
  onToggleTask,
  onDeleteTask,
  onClearCompletedTasks,
  onRetryTasks,
}: TaskPanelProps) {
  const [actionError, setActionError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [deletingTask, setDeletingTask] = useState<TaskItem | null>(null)
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false)
  const [filter, setFilter] = useState<TaskFilter>('all')

  const completedTaskCount = tasks.filter((task) => task.isDone).length
  const visibleTasks = tasks.filter((task) => {
    if (filter === 'open') return !task.isDone
    if (filter === 'done') return task.isDone
    return true
  })

  const countText =
    openItemCount === null
      ? 'Open task count unavailable'
      : `${openItemCount} open ${openItemCount === 1 ? 'task' : 'tasks'}`

  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-100 pb-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
            Selected list
          </p>
          <h1 className="mt-1 break-words text-2xl font-semibold tracking-tight text-slate-900">
            {listName}
          </h1>
        </div>
        <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {countText}
        </span>
      </div>

      <div className="mt-5 space-y-5">
        {onCreateTask && status !== 'unavailable' && (
          <TaskCreateForm
            disabled={status === 'loading'}
            onCreateTask={onCreateTask}
            onSuccessNotice={(msg) => {
              setActionError(null)
              setNotice(msg)
            }}
          />
        )}

        <TaskStatusAlerts error={actionError} notice={notice} />

        {status === 'ready' && tasks.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div aria-label="Filter tasks" className="flex flex-wrap gap-1.5" role="group">
              {taskFilters.map((item) => (
                <button
                  aria-pressed={filter === item.value}
                  className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${
                    filter === item.value
                      ? 'border-emerald-900 bg-emerald-950 text-white'
                      : 'border-stone-300 bg-white text-slate-700 hover:bg-stone-100'
                  }`}
                  key={item.value}
                  onClick={() => setFilter(item.value)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {onClearCompletedTasks && completedTaskCount > 0 && (
              <button
                className="min-h-9 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                onClick={() => setIsClearDialogOpen(true)}
                type="button"
              >
                Clear completed ({completedTaskCount})
              </button>
            )}
          </div>
        )}

        <TaskListContent
          emptyMessage={
            filter === 'open'
              ? 'There are no open tasks in this list.'
              : filter === 'done'
                ? 'There are no completed tasks in this list.'
                : 'There are no tasks to show.'
          }
          errorMessage={errorMessage}
          hasTasks={tasks.length > 0}
          listName={listName}
          onDeleteRequest={onDeleteTask ? setDeletingTask : undefined}
          onEditTask={onEditTask}
          onError={(msg) => {
            setNotice(null)
            setActionError(msg)
          }}
          onRetryTasks={onRetryTasks}
          onSuccessNotice={(msg) => {
            setActionError(null)
            setNotice(msg)
          }}
          onToggleTask={onToggleTask}
          status={status}
          tasks={visibleTasks}
        />
      </div>

      {onDeleteTask && (
        <DeleteTaskDialog
          onClose={() => setDeletingTask(null)}
          onConfirm={async (taskId) => {
            const result = await onDeleteTask(taskId)
            if (!result.error) {
              setActionError(null)
              setNotice('Task deleted.')
            }
            return result
          }}
          task={deletingTask}
        />
      )}

      {onClearCompletedTasks && (
        <ClearCompletedTasksDialog
          completedCount={completedTaskCount}
          isOpen={isClearDialogOpen}
          onClose={() => setIsClearDialogOpen(false)}
          onConfirm={async () => {
            const result = await onClearCompletedTasks()
            if (!result.error) {
              setActionError(null)
              setNotice(
                `${completedTaskCount} completed ${completedTaskCount === 1 ? 'task' : 'tasks'} cleared.`,
              )
            }
            return result
          }}
        />
      )}
    </section>
  )
}
