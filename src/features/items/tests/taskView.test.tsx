import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { TaskPanel } from '../components/TaskPanel'
import { selectVisibleTasks } from '../taskView'
import type { TaskItem } from '../types'

const tasks: TaskItem[] = [
  { id: '1', text: 'Buy milk', isDone: false, createdAt: '2026-01-01' },
  {
    id: '2',
    text: 'apply for visa',
    isDone: true,
    createdAt: '2026-01-02',
    dueDate: '2027-02-01',
  },
  {
    id: '3',
    text: 'Buy stamps',
    isDone: false,
    createdAt: '2026-01-03',
    dueDate: '2027-01-01',
  },
]

const ids = (result: TaskItem[]) => result.map((task) => task.id)

describe('selectVisibleTasks', () => {
  it.each([
    ['oldest', ['1', '2', '3']],
    ['newest', ['3', '2', '1']],
    ['alphabetical', ['2', '1', '3']],
    ['due', ['3', '2', '1']],
  ] as const)('sorts by %s', (sort, expected) => {
    expect(ids(selectVisibleTasks(tasks, { filter: 'all', query: '', sort }))).toEqual(
      expected,
    )
  })

  it('combines filter, case-insensitive search and sort', () => {
    const result = selectVisibleTasks(tasks, {
      filter: 'open',
      query: '  BUY ',
      sort: 'due',
    })
    expect(ids(result)).toEqual(['3', '1'])
  })

  it('does not mutate the source order', () => {
    selectVisibleTasks(tasks, { filter: 'all', query: '', sort: 'newest' })
    expect(ids(tasks)).toEqual(['1', '2', '3'])
  })
})

describe('TaskPanel search', () => {
  it('shows an empty-results state and clears the search in one action', async () => {
    const user = userEvent.setup()
    render(
      <TaskPanel listName="Errands" openItemCount={2} status="ready" tasks={tasks} />,
    )
    const search = screen.getByRole('searchbox', { name: 'Search tasks' })

    await user.type(search, 'zzz')
    expect(screen.getByText('No tasks match “zzz” in this view.')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(search).toHaveFocus()
    const list = screen.getByRole('list', { name: 'Tasks in Errands' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)
  })
})
