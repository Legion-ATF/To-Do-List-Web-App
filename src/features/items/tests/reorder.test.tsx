import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TaskPanel } from '../components/TaskPanel'
import { moveItem } from '../reorder'

const tasks = [
  { id: '1', text: 'First', isDone: false },
  { id: '2', text: 'Second', isDone: false },
]

function renderPanel(error: string | null = null) {
  const onReorderTasks = vi.fn().mockResolvedValue({ error })
  render(
    <TaskPanel
      listName="Work"
      onReorderTasks={onReorderTasks}
      openItemCount={2}
      status="ready"
      tasks={tasks}
    />,
  )
  return onReorderTasks
}

describe('moveItem', () => {
  it('moves within bounds and ignores invalid moves', () => {
    expect(moveItem(tasks, '2', 0).map((task) => task.id)).toEqual(['2', '1'])
    expect(moveItem(tasks, '1', -1)).toBe(tasks)
    expect(moveItem(tasks, 'missing', 0)).toBe(tasks)
  })
})

describe('TaskPanel reordering', () => {
  it('moves with the keyboard and announces the new position', async () => {
    const user = userEvent.setup()
    const onReorderTasks = renderPanel()

    screen.getByRole('button', { name: 'Move "Second" up' }).focus()
    await user.keyboard('{Enter}')

    expect(onReorderTasks).toHaveBeenCalledWith(['2', '1'])
    expect(screen.getByRole('status')).toHaveTextContent(
      'Moved "Second" to position 1 of 2.',
    )
  })

  it('reports a failed save', async () => {
    const user = userEvent.setup()
    renderPanel('Could not save order.')

    await user.click(screen.getByRole('button', { name: 'Move "First" down' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Could not save order.')
  })

  it('hides move controls outside the saved order', async () => {
    const user = userEvent.setup()
    renderPanel()

    await user.selectOptions(screen.getByLabelText('Sort by'), 'alphabetical')

    expect(screen.queryByRole('button', { name: /^Move/ })).not.toBeInTheDocument()
    expect(screen.getByText(/To reorder/)).toBeVisible()
  })
})
