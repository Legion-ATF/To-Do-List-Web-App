import { useState } from 'react'
import type { TaskActions, TaskFilter, TaskItem, TaskListStatus } from '../types'
import { TaskFilterControls } from './TaskFilterControls'
import { TaskPanelDialogs } from './TaskPanelDialogs'
import { TaskPanelHeader } from './TaskPanelHeader'
import { TaskCreateForm } from './TaskCreateForm'
import { TaskListContent } from './TaskListContent'
import { TaskSearchSortControls } from './TaskSearchSortControls'
import { useTaskView } from '../hooks/useTaskView'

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

function emptyViewMessage(filter: TaskFilter, query: string) {
  if (query.trim()) return `No tasks match “${query.trim()}” in this view.`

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
  onReorderTasks,
  onRetryTasks,
}: TaskPanelProps) {
  const [actionError, setActionError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [deletingTask, setDeletingTask] = useState<TaskItem | null>(null)
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false)
  const view = useTaskView(tasks)

  const completedTaskCount = tasks.filter((task) => task.isDone).length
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
          <>
            <TaskSearchSortControls
              onQueryChange={view.setQuery}
              onSortChange={view.setSort}
              query={view.query}
              resultCount={view.visibleTasks.length}
              sort={view.sort}
            />
            <TaskFilterControls
              completedTaskCount={completedTaskCount}
              filter={view.filter}
              onClearRequest={() => setIsClearDialogOpen(true)}
              onFilterChange={view.setFilter}
              showClearCompleted={Boolean(onClearCompletedTasks)}
            />
          </>
        )}

        {showTaskFilters && onReorderTasks && !view.canReorder && (
          <p className="text-xs text-slate-600">
            To reorder, show All tasks, sort by My order and clear the search.
          </p>
        )}

        <TaskListContent
          emptyMessage={emptyViewMessage(view.filter, view.query)}
          errorMessage={errorMessage}
          hasTasks={tasks.length > 0}
          listName={listName}
          onDeleteRequest={onDeleteTask ? setDeletingTask : undefined}
          onEditTask={onEditTask}
          onError={handleActionError}
          onReorderTasks={view.canReorder ? onReorderTasks : undefined}
          onRetryTasks={onRetryTasks}
          onSuccessNotice={handleSuccessNotice}
          onToggleTask={onToggleTask}
          status={status}
          tasks={view.visibleTasks}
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
