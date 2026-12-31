import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clearCompletedTodoItems,
  createTodoItem,
  deleteTodoItem,
  editTodoItem,
  getTodoItems,
  toggleTodoItem,
} from './todoItemRepository'

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
}))

vi.mock('../lib/supabase', () => ({
  supabase: { from: mocks.from },
}))

function makeQuery(result: { data: unknown; error: unknown }) {
  const query = {
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    select: vi.fn(),
    eq: vi.fn(),
    order: vi.fn(),
    single: vi.fn().mockResolvedValue(result),
    maybeSingle: vi.fn().mockResolvedValue(result),
  }

  query.insert.mockReturnValue(query)
  query.update.mockReturnValue(query)
  query.delete.mockReturnValue(query)
  query.select.mockReturnValue(query)
  query.eq.mockReturnValue(query)
  query.order.mockReturnValue(query)

  return query
}

const itemRow = {
  id: 'item-1',
  list_id: 'list-1',
  text: 'Prepare report',
  is_done: false,
  position: 1,
  due_date: null,
  created_at: '2026-12-01T10:00:00Z',
  updated_at: '2026-12-01T10:00:00Z',
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('Todo item creation', () => {
  it('creates an item scoped to its list', async () => {
    const query = makeQuery({ data: itemRow, error: null })
    mocks.from.mockReturnValue(query)

    const result = await createTodoItem({
      listId: 'list-1',
      text: ' Prepare report ',
      position: 1,
    })

    expect(result.error).toBeNull()
    expect(result.data).toEqual({
      id: 'item-1',
      listId: 'list-1',
      text: 'Prepare report',
      isDone: false,
      position: 1,
      dueDate: null,
      createdAt: itemRow.created_at,
      updatedAt: itemRow.updated_at,
    })
    expect(query.insert).toHaveBeenCalledWith({
      list_id: 'list-1',
      text: 'Prepare report',
      position: 1,
    })
  })

  it('rejects invalid item input before querying Supabase', async () => {
    const emptyText = await createTodoItem({
      listId: 'list-1',
      text: '  ',
    })
    const longText = await createTodoItem({
      listId: 'list-1',
      text: 'a'.repeat(501),
    })
    const invalidPosition = await createTodoItem({
      listId: 'list-1',
      text: 'Task',
      position: -1,
    })

    expect(emptyText.error?.code).toBe('VALIDATION_ERROR')
    expect(longText.error?.code).toBe('VALIDATION_ERROR')
    expect(invalidPosition.error?.code).toBe('VALIDATION_ERROR')
    expect(mocks.from).not.toHaveBeenCalled()
  })
})

describe('Todo item retrieval', () => {
  it('retrieves items for one list in deterministic order', async () => {
    const secondItem = {
      ...itemRow,
      id: 'item-2',
      text: 'Review report',
      position: 2,
    }
    const query = makeQuery({
      data: [itemRow, secondItem],
      error: null,
    })

    query.order
      .mockReturnValueOnce(query)
      .mockReturnValueOnce(query)
      .mockResolvedValueOnce({
        data: [itemRow, secondItem],
        error: null,
      })

    mocks.from.mockReturnValue(query)

    const result = await getTodoItems({ listId: 'list-1' })

    expect(result.error).toBeNull()
    expect(result.data?.map((item) => item.id)).toEqual(['item-1', 'item-2'])
    expect(query.eq).toHaveBeenCalledWith('list_id', 'list-1')
    expect(query.order).toHaveBeenNthCalledWith(1, 'position', {
      ascending: true,
    })
    expect(query.order).toHaveBeenNthCalledWith(2, 'created_at', {
      ascending: true,
    })
    expect(query.order).toHaveBeenNthCalledWith(3, 'id', {
      ascending: true,
    })
  })
})

describe('Todo item updates', () => {
  it('edits an item using both its list ID and item ID', async () => {
    const editedRow = { ...itemRow, text: 'Updated report' }
    const query = makeQuery({ data: editedRow, error: null })
    mocks.from.mockReturnValue(query)

    const result = await editTodoItem({
      listId: 'list-1',
      itemId: 'item-1',
      text: ' Updated report ',
    })

    expect(result.error).toBeNull()
    expect(result.data?.text).toBe('Updated report')
    expect(query.update).toHaveBeenCalledWith({
      text: 'Updated report',
    })
    expect(query.eq).toHaveBeenNthCalledWith(1, 'list_id', 'list-1')
    expect(query.eq).toHaveBeenNthCalledWith(2, 'id', 'item-1')
  })

  it('sets an item completion state explicitly', async () => {
    const completedRow = { ...itemRow, is_done: true }
    const query = makeQuery({ data: completedRow, error: null })
    mocks.from.mockReturnValue(query)

    const result = await toggleTodoItem({
      listId: 'list-1',
      itemId: 'item-1',
      isDone: true,
    })

    expect(result.error).toBeNull()
    expect(result.data?.isDone).toBe(true)
    expect(query.update).toHaveBeenCalledWith({ is_done: true })
    expect(query.eq).toHaveBeenNthCalledWith(1, 'list_id', 'list-1')
    expect(query.eq).toHaveBeenNthCalledWith(2, 'id', 'item-1')
  })

  it('returns NOT_FOUND when an item is not accessible in the specified list', async () => {
    const query = makeQuery({ data: null, error: null })
    mocks.from.mockReturnValue(query)

    const result = await editTodoItem({
      listId: 'another-list',
      itemId: 'item-1',
      text: 'Attempted edit',
    })

    expect(result.error?.code).toBe('NOT_FOUND')
    expect(query.eq).toHaveBeenNthCalledWith(1, 'list_id', 'another-list')
    expect(query.eq).toHaveBeenNthCalledWith(2, 'id', 'item-1')
  })
})

describe('Todo item deletion', () => {
  it('deletes an item using both its list ID and item ID', async () => {
    const query = makeQuery({
      data: { id: 'item-1' },
      error: null,
    })
    mocks.from.mockReturnValue(query)

    const result = await deleteTodoItem({
      listId: 'list-1',
      itemId: 'item-1',
    })

    expect(result).toEqual({ data: undefined, error: null })
    expect(query.eq).toHaveBeenNthCalledWith(1, 'list_id', 'list-1')
    expect(query.eq).toHaveBeenNthCalledWith(2, 'id', 'item-1')
  })
})

describe('Clear completed todo items', () => {
  it('deletes only completed rows in the requested list and returns the affected count', async () => {
    const query = makeQuery({
      data: [{ id: 'item-1' }, { id: 'item-2' }],
      error: null,
    })
    query.select.mockResolvedValue({
      data: [{ id: 'item-1' }, { id: 'item-2' }],
      error: null,
    })
    mocks.from.mockReturnValue(query)

    const result = await clearCompletedTodoItems({ listId: 'list-1' })

    expect(result).toEqual({ data: 2, error: null })
    expect(mocks.from).toHaveBeenCalledWith('todo_items')
    expect(query.delete).toHaveBeenCalledOnce()
    expect(query.eq).toHaveBeenNthCalledWith(1, 'list_id', 'list-1')
    expect(query.eq).toHaveBeenNthCalledWith(2, 'is_done', true)
    expect(query.select).toHaveBeenCalledWith('id')
  })

  it('rejects an empty list ID without querying Supabase', async () => {
    const result = await clearCompletedTodoItems({ listId: '' })

    expect(result.error?.code).toBe('VALIDATION_ERROR')
    expect(mocks.from).not.toHaveBeenCalled()
  })
})
