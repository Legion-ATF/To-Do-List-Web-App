import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TaskPanel } from '../components/TaskPanel'
import type { TaskActions, TaskItem, TaskListStatus } from '../types'

interface TaskHarnessProps {
  initialTasks?: TaskItem[]
  status?: TaskListStatus
  errorMessage?: string | null
  onRetryTasks?: () => void
  clearError?: string | null
}

function createHarnessActions(
  setTasks: Dispatch<SetStateAction<TaskItem[]>>,
  clearError: string | null,
): TaskActions {
  return {
    onCreateTask: async (text, dueDate) => {
      setTasks((current) => [
        ...current,
        { id: `task-${current.length + 1}`, text, isDone: false, dueDate },
      ])
      return { error: null }
    },
    onDeleteTask: async (taskId) => {
      setTasks((current) => current.filter((item) => item.id !== taskId))
      return { error: null }
    },
    onEditTask: async (taskId, text, dueDate) => {
      setTasks((current) =>
        current.map((item) =>
          item.id === taskId
            ? { ...item, text, ...(dueDate !== undefined && { dueDate }) }
            : item,
        ),
      )
      return { error: null }
    },
    onClearCompletedTasks: async () => {
      if (clearError) return { error: clearError }
      setTasks((current) => current.filter((item) => !item.isDone))
      return { error: null }
    },
    onToggleTask: async (taskId, nextDone) => {
      setTasks((current) =>
        current.map((item) =>
          item.id === taskId ? { ...item, isDone: nextDone } : item,
        ),
      )
      return { error: null }
    },
  }
}

function TaskPanelHarness({
  initialTasks = [
    { id: 'task-1', text: 'Draft project outline', isDone: false },
    { id: 'task-2', text: 'Send weekly status', isDone: true },
  ],
  status = 'ready',
  errorMessage = null,
  onRetryTasks,
  clearError = null,
}: TaskHarnessProps) {
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks)
  const actions = createHarnessActions(setTasks, clearError)
  const openCount = tasks.filter((item) => !item.isDone).length

  return (
    <TaskPanel
      {...actions}
      errorMessage={errorMessage}
      listName="Work"
      onRetryTasks={onRetryTasks}
      openItemCount={status === 'ready' ? openCount : null}
      status={status}
      tasks={tasks}
    />
  )
}

describe('TaskPanel create, edit and completion workflows', () => {
  it('validates and creates a task and updates the open-task count', async () => {
    const user = userEvent.setup()
    render(<TaskPanelHarness />)

    expect(screen.getByText('1 open task')).toBeVisible()
    expect(screen.queryByLabelText('Task')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Add task' }))
    const dialog = screen.getByRole('dialog', { name: 'Add a task' })
    expect(within(dialog).getByLabelText('Task')).toBeVisible()

    await user.click(within(dialog).getByRole('button', { name: 'Add task' }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'Enter a task description.',
    )

    const taskInput = within(dialog).getByLabelText('Task')

    await user.type(taskInput, 'Review pull request')

    expect(taskInput).toHaveValue('Review pull request')
    expect(taskInput).toHaveFocus()

    await user.click(within(dialog).getByRole('button', { name: 'Add task' }))

    expect(screen.queryByRole('dialog', { name: 'Add a task' })).not.toBeInTheDocument()
    expect(screen.getByText('Review pull request')).toBeVisible()
    expect(screen.getByText('2 open tasks')).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent('Task added.')
  })

  it('edits an existing task and supports Escape cancellation', async () => {
    const user = userEvent.setup()
    render(<TaskPanelHarness />)

    await user.click(screen.getByRole('button', { name: 'Edit "Draft project outline"' }))
    const editInput = screen.getByLabelText('Edit task description')
    expect(editInput).toHaveValue('Draft project outline')

    await user.keyboard('{Escape}')
    expect(screen.queryByLabelText('Edit task description')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Edit "Draft project outline"' }))
    const activeInput = screen.getByLabelText('Edit task description')
    await user.clear(activeInput)
    await user.type(activeInput, 'Finalize project outline')
    await user.click(screen.getByRole('button', { name: 'Save task' }))

    expect(screen.getByText('Finalize project outline')).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent('Task updated.')
  })

  it('completes and reopens tasks while keeping open-task counts accurate', async () => {
    const user = userEvent.setup()
    render(<TaskPanelHarness />)

    expect(screen.getByText('1 open task')).toBeVisible()

    await user.click(
      screen.getByRole('checkbox', {
        name: 'Mark "Draft project outline" as complete',
      }),
    )
    expect(screen.getByText('0 open tasks')).toBeVisible()

    await user.click(
      screen.getByRole('checkbox', {
        name: 'Reopen "Draft project outline"',
      }),
    )
    expect(screen.getByText('1 open task')).toBeVisible()
  })
})

describe('TaskPanel filtering and bulk cleanup', () => {
  it('filters tasks by All, Open, and Done', async () => {
    const user = userEvent.setup()
    render(<TaskPanelHarness />)

    expect(screen.getByText('Draft project outline')).toBeVisible()
    expect(screen.getByText('Send weekly status')).toBeVisible()

    await user.click(screen.getByRole('button', { name: /^Open$/ }))
    expect(screen.getByText('Draft project outline')).toBeVisible()
    expect(screen.queryByText('Send weekly status')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Open$/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(screen.getByRole('button', { name: /^Done$/ }))
    expect(screen.queryByText('Draft project outline')).not.toBeInTheDocument()
    expect(screen.getByText('Send weekly status')).toBeVisible()

    await user.click(screen.getByRole('button', { name: /^All$/ }))
    expect(screen.getByText('Draft project outline')).toBeVisible()
    expect(screen.getByText('Send weekly status')).toBeVisible()
  })

  it('confirms before clearing completed tasks and keeps open tasks intact', async () => {
    const user = userEvent.setup()
    render(<TaskPanelHarness />)

    await user.click(screen.getByRole('button', { name: 'Clear completed (1)' }))
    const dialog = screen.getByRole('dialog', {
      name: 'Clear completed tasks?',
    })
    expect(dialog).toHaveTextContent('Permanently delete all 1 completed task')

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText('Send weekly status')).toBeVisible()
    expect(screen.getByText('Draft project outline')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Clear completed (1)' }))
    const confirmDialog = screen.getByRole('dialog', {
      name: 'Clear completed tasks?',
    })
    await user.click(
      within(confirmDialog).getByRole('button', { name: 'Clear completed' }),
    )

    expect(screen.queryByText('Send weekly status')).not.toBeInTheDocument()
    expect(screen.getByText('Draft project outline')).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent('1 completed task cleared.')
    expect(
      screen.queryByRole('button', { name: 'Clear completed (1)' }),
    ).not.toBeInTheDocument()
  })

  it('keeps the clear dialog open and reports a failed bulk delete', async () => {
    const user = userEvent.setup()
    render(<TaskPanelHarness clearError="Could not delete completed tasks." />)

    await user.click(screen.getByRole('button', { name: 'Clear completed (1)' }))
    const dialog = screen.getByRole('dialog', {
      name: 'Clear completed tasks?',
    })
    await user.click(within(dialog).getByRole('button', { name: 'Clear completed' }))

    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'Could not delete completed tasks.',
    )
    expect(screen.getByText('Send weekly status')).toBeVisible()
    expect(dialog).toBeInTheDocument()
  })
})

describe('TaskPanel deletion and loading states', () => {
  it('requires confirmation before deleting a task and updates counts', async () => {
    const user = userEvent.setup()
    render(<TaskPanelHarness />)

    await user.click(
      screen.getByRole('button', { name: 'Delete "Draft project outline"' }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Delete task?' })
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText('Draft project outline')).toBeVisible()
    expect(screen.getByText('1 open task')).toBeVisible()

    await user.click(
      screen.getByRole('button', { name: 'Delete "Draft project outline"' }),
    )
    const confirmDialog = screen.getByRole('dialog', { name: 'Delete task?' })
    await user.click(within(confirmDialog).getByRole('button', { name: 'Delete task' }))

    expect(screen.queryByText('Draft project outline')).not.toBeInTheDocument()
    expect(screen.getByText('0 open tasks')).toBeVisible()
  })

  it('renders loading, empty, error, and unavailable states distinctly', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    const { rerender } = render(<TaskPanelHarness initialTasks={[]} status="loading" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading tasks…')

    rerender(
      <TaskPanelHarness
        errorMessage="Request failed."
        initialTasks={[]}
        onRetryTasks={onRetry}
        status="error"
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load tasks')
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)

    rerender(<TaskPanelHarness initialTasks={[]} status="ready" />)
    expect(screen.getByText('No tasks in this list yet')).toBeVisible()

    rerender(<TaskPanelHarness initialTasks={[]} status="unavailable" />)
    expect(screen.getByText(/Issue #3/)).toBeVisible()
  })
})

describe('TaskPanel due dates', () => {
  it('sets a due date on a new task, then clears it', async () => {
    const user = userEvent.setup()
    render(<TaskPanelHarness initialTasks={[]} />)

    await user.click(screen.getByRole('button', { name: 'Add task' }))
    const dialog = screen.getByRole('dialog', { name: 'Add a task' })
    await user.type(within(dialog).getByLabelText('Task'), 'File taxes')
    await user.type(within(dialog).getByLabelText('Due date (optional)'), '2000-01-01')
    await user.click(within(dialog).getByRole('button', { name: 'Add task' }))
    expect(screen.getByText(/Overdue/)).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Edit "File taxes"' }))
    await user.click(screen.getByRole('button', { name: 'Clear due date' }))
    await user.click(screen.getByRole('button', { name: 'Save task' }))
    expect(screen.queryByText(/Overdue/)).not.toBeInTheDocument()
  })
})
