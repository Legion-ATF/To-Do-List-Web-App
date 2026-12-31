import { describe, expect, it } from 'vitest'
import { partitionTodoItems } from './todoItemUtils'
import type { TodoItem } from '../types/todo'

const items: TodoItem[] = [
  {
    id: '1',
    listId: 'list-1',
    text: 'First task',
    isDone: false,
    position: 1,
    dueDate: null,
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-01T10:00:00Z',
  },
  {
    id: '2',
    listId: 'list-1',
    text: 'Second task',
    isDone: true,
    position: 2,
    dueDate: null,
    createdAt: '2026-12-01T11:00:00Z',
    updatedAt: '2026-12-01T11:00:00Z',
  },
  {
    id: '3',
    listId: 'list-1',
    text: 'Third task',
    isDone: false,
    position: 3,
    dueDate: null,
    createdAt: '2026-12-01T12:00:00Z',
    updatedAt: '2026-12-01T12:00:00Z',
  },
]

describe('partitionTodoItems', () => {
  it('separates open and completed items while preserving their order', () => {
    const result = partitionTodoItems(items)

    expect(result.openItems.map((item) => item.id)).toEqual(['1', '3'])
    expect(result.completedItems.map((item) => item.id)).toEqual(['2'])
  })

  it('returns empty groups when there are no items', () => {
    expect(partitionTodoItems([])).toEqual({
      openItems: [],
      completedItems: [],
    })
  })

  it('does not modify the original array', () => {
    const original = [...items]

    partitionTodoItems(items)

    expect(items).toEqual(original)
  })
})
