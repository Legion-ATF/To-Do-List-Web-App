import { useState } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TaskPanel } from '../components/TaskPanel'
import type { TaskItem, TaskListStatus } from '../types'

interface TaskHarnessProps {
  initialTasks?: TaskItem[]
  status?: TaskListStatus
  errorMessage?: string | null
  onRetryTasks?: () => void
}

function TaskPanelHarness({
  initialTasks = [
    { id: 'task-1', text: 'Draft project outline', isDone: false },
    { id: 'task-2', text: 'Send weekly status', isDone: true },
  ],
  status = 'ready',
  errorMessage = null,
  onRetryTasks,
}: TaskHarnessProps) {
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks)
  const openCount = tasks.filter((item) => !item.isDone).length

  return (
    <TaskPanel
      errorMessage={errorMessage}
      listName="Work"
      onCreateTask={async (text) => {
        setTasks((current) => [
          ...current,
          { id: `task-${current.length + 1}`, text, isDone: false },
        ])
        return { error: null }
      }}
      onDeleteTask={async (taskId) => {
        setTasks((current) => current.filter((item) => item.id !== taskId))
        return { error: null }
      }}
      onEditTask={async (taskId, text) => {
        setTasks((current) =>
          current.map((item) => (item.id === taskId ? { ...item, text } : item)),
        )
        return { error: null }
      }}
      onRetryTasks={onRetryTasks}
      onToggleTask={async (taskId, nextDone) => {
        setTasks((current) =>
          current.map((item) =>
            item.id === taskId ? { ...item, isDone: nextDone } : item,
          ),
        )
        return { error: null }
      }}
      openItemCount={status === 'ready' ? openCount : null}
      status={status}
      tasks={tasks}
    />
  )
}

describe('TaskPanel CRUD and completion workflows', () => {
  it('validates and creates a task and updates the open-task count', async () => {
    const user = userEvent.setup()
    render(<TaskPanelHarness />)

    expect(screen.getByText('1 open task')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Add task' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a task description.')

    await user.type(screen.getByLabelText('Add a task'), 'Review pull request')
    await user.click(screen.getByRole('button', { name: 'Add task' }))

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
      screen.getByRole('checkbox', { name: 'Mark "Draft project outline" as complete' }),
    )
    expect(screen.getByText('0 open tasks')).toBeVisible()

    await user.click(
      screen.getByRole('checkbox', { name: 'Reopen "Draft project outline"' }),
    )
    expect(screen.getByText('1 open task')).toBeVisible()
  })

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
})

describe('TaskPanel states', () => {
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
