import { useState } from 'react'
import type { TaskActions, TaskFilter, TaskItem, TaskListStatus } from '../types'
import { TaskFilterControls } from './TaskFilterControls'
import { TaskPanelDialogs } from './TaskPanelDialogs'
import { TaskPanelHeader } from './TaskPanelHeader'
import { TaskCreateForm } from './TaskCreateForm'
import { TaskRow } from './TaskRow'

interface TaskPanelProps extends TaskActions {
  listName: string
  tasks: TaskItem[]
  status: TaskListStatus
  errorMessage?: string | null
  openItemCount: number | null
}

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

function matchesTaskFilter(task: TaskItem, filter: TaskFilter) {
  switch (filter) {
    case 'open':
      return !task.isDone
    case 'done':
      return task.isDone
    case 'all':
      return true
  }
}

function filterEmptyMessage(filter: TaskFilter) {
  switch (filter) {
    case 'open':
      return 'There are no open tasks in this list.'
    case 'done':
      return 'There are no completed tasks in this list.'
    case 'all':
      return 'There are no tasks to show.'
  }
}

function openTaskCountLabel(count: number | null) {
  if (count === null) return 'Open task count unavailable'
  return `${count} open ${count === 1 ? 'task' : 'tasks'}`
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
  const visibleTasks = tasks.filter((task) => matchesTaskFilter(task, filter))
  const canCreateTask = Boolean(onCreateTask && status !== 'unavailable')
  const showTaskFilters = status === 'ready' && tasks.length > 0

  function handleActionError(message: string) {
    setNotice(null)
    setActionError(message)
  }

  function handleSuccessNotice(message: string) {
    setActionError(null)
    setNotice(message)
  }

  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:p-8">
      <TaskPanelHeader
        listName={listName}
        openTaskCountLabel={openTaskCountLabel(openItemCount)}
      />

      <div className="mt-5 space-y-5">
        {canCreateTask && onCreateTask && (
          <TaskCreateForm
            disabled={status === 'loading'}
            onCreateTask={onCreateTask}
            onSuccessNotice={handleSuccessNotice}
          />
        )}

        <TaskStatusAlerts error={actionError} notice={notice} />

        {showTaskFilters && (
          <TaskFilterControls
            completedTaskCount={completedTaskCount}
            filter={filter}
            onClearRequest={() => setIsClearDialogOpen(true)}
            onFilterChange={setFilter}
            showClearCompleted={Boolean(onClearCompletedTasks)}
          />
        )}

        <TaskListContent
          emptyMessage={filterEmptyMessage(filter)}
          errorMessage={errorMessage}
          hasTasks={tasks.length > 0}
          listName={listName}
          onDeleteRequest={onDeleteTask ? setDeletingTask : undefined}
          onEditTask={onEditTask}
          onError={handleActionError}
          onRetryTasks={onRetryTasks}
          onSuccessNotice={handleSuccessNotice}
          onToggleTask={onToggleTask}
          status={status}
          tasks={visibleTasks}
        />
      </div>

      <TaskPanelDialogs
        clearCompletedTaskCount={completedTaskCount}
        deletingTask={deletingTask}
        isClearDialogOpen={isClearDialogOpen}
        onClearCompletedTasks={onClearCompletedTasks}
        onCloseClearDialog={() => setIsClearDialogOpen(false)}
        onCloseDeleteDialog={() => setDeletingTask(null)}
        onDeleteTask={onDeleteTask}
        onSuccessNotice={handleSuccessNotice}
      />
    </section>
  )
}
