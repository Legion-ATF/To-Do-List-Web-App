import { useState } from 'react'
import { Notice } from '../../../shared/components/Notice'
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
  if (!error && !notice) return null

  return (
    <div className="task-status task-section space-y-2 py-2.5!">
      {error && (
        <Notice role="alert" tone="danger">
          {error}
        </Notice>
      )}
      {notice && (
        <Notice aria-live="polite" role="status" tone="success">
          {notice}
        </Notice>
      )}
    </div>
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

function TaskToolbar({
  view,
  canReorderList,
}: {
  view: ReturnType<typeof useTaskView>
  canReorderList: boolean
}) {
  return (
    <>
      <div className="task-toolbar">
        <TaskFilterControls filter={view.filter} onFilterChange={view.setFilter} />
        <TaskSearchSortControls
          onQueryChange={view.setQuery}
          onSortChange={view.setSort}
          query={view.query}
          resultCount={view.visibleTasks.length}
          sort={view.sort}
        />
      </div>
      {canReorderList && !view.canReorder && (
        <p className="text-muted px-5 py-2 text-xs">
          To reorder, show All tasks, sort by My order and clear the search.
        </p>
      )}
    </>
  )
}

function ClearCompletedFooter({
  count,
  onClearRequest,
}: {
  count: number
  onClearRequest: () => void
}) {
  if (count === 0) return null

  return (
    <div className="task-footer">
      <button className="btn btn-quiet-danger" onClick={onClearRequest} type="button">
        Clear completed ({count})
      </button>
    </div>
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
    <section className="task-panel">
      <TaskPanelHeader
        listName={listName}
        openTaskCountLabel={openTaskCountLabel(openItemCount)}
      />

      <div className="task-panel-body sheet">
        {canCreateTask && onCreateTask && (
          <TaskCreateForm
            disabled={status === 'loading'}
            onCreateTask={onCreateTask}
            onSuccessNotice={handleSuccessNotice}
          />
        )}

        <TaskStatusAlerts error={actionError} notice={notice} />

        {showTaskFilters && (
          <TaskToolbar canReorderList={Boolean(onReorderTasks)} view={view} />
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

        {showTaskFilters && onClearCompletedTasks && (
          <ClearCompletedFooter
            count={completedTaskCount}
            onClearRequest={() => setIsClearDialogOpen(true)}
          />
        )}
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
