import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createTodoList,
  deleteTodoList,
  getTodoLists,
  renameTodoList,
} from './todoListRepository'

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
  query.order.mockResolvedValue(result)

  return query
}

const listRow = {
  id: 'list-1',
  owner_id: 'user-1',
  name: 'Work',
  created_at: '2026-12-01T10:00:00Z',
  updated_at: '2026-12-01T10:00:00Z',
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('Todo list repository', () => {
  it('creates a list without accepting a client-supplied owner ID', async () => {
    const query = makeQuery({ data: listRow, error: null })
    mocks.from.mockReturnValue(query)

    const result = await createTodoList({ name: '  Work  ' })

    expect(result.error).toBeNull()
    expect(result.data).toEqual({
      id: 'list-1',
      ownerId: 'user-1',
      name: 'Work',
      createdAt: listRow.created_at,
      updatedAt: listRow.updated_at,
    })
    expect(query.insert).toHaveBeenCalledWith({ name: 'Work' })
    expect(query.insert).not.toHaveBeenCalledWith(
      expect.objectContaining({ owner_id: expect.anything() }),
    )
  })

  it('rejects an empty or oversized list name', async () => {
    const emptyResult = await createTodoList({ name: '   ' })
    const longResult = await createTodoList({ name: 'a'.repeat(121) })

    expect(emptyResult.error?.code).toBe('VALIDATION_ERROR')
    expect(longResult.error?.code).toBe('VALIDATION_ERROR')
    expect(mocks.from).not.toHaveBeenCalled()
  })

  it('retrieves lists with correct open-item counts, including zero', async () => {
    const query = makeQuery({
      data: [
        { ...listRow, open_items: [{ count: 3 }] },
        {
          ...listRow,
          id: 'list-2',
          name: 'Personal',
          open_items: [{ count: 0 }],
        },
      ],
      error: null,
    })
    mocks.from.mockReturnValue(query)

    const result = await getTodoLists()

    expect(result.error).toBeNull()
    expect(result.data?.map((list) => list.openItemCount)).toEqual([3, 0])
    expect(query.select).toHaveBeenCalledWith(
      'id, owner_id, name, created_at, updated_at, open_items:todo_items(count)',
    )
    expect(query.eq).toHaveBeenCalledWith('open_items.is_done', false)
    expect(query.order).toHaveBeenCalledWith('created_at', {
      ascending: true,
    })
  })

  it('renames a list using its ID and returns the updated list', async () => {
    const renamedRow = { ...listRow, name: 'Projects' }
    const query = makeQuery({ data: renamedRow, error: null })
    mocks.from.mockReturnValue(query)

    const result = await renameTodoList({
      listId: 'list-1',
      name: ' Projects ',
    })

    expect(result.error).toBeNull()
    expect(result.data?.name).toBe('Projects')
    expect(query.update).toHaveBeenCalledWith({ name: 'Projects' })
    expect(query.eq).toHaveBeenCalledWith('id', 'list-1')
  })

  it('returns NOT_FOUND when a list to rename does not exist', async () => {
    const query = makeQuery({ data: null, error: null })
    mocks.from.mockReturnValue(query)

    const result = await renameTodoList({
      listId: 'missing-list',
      name: 'Projects',
    })

    expect(result.error?.code).toBe('NOT_FOUND')
  })

  it('deletes a list using its ID', async () => {
    const query = makeQuery({ data: { id: 'list-1' }, error: null })
    mocks.from.mockReturnValue(query)

    const result = await deleteTodoList({ listId: 'list-1' })

    expect(result).toEqual({ data: undefined, error: null })
    expect(query.delete).toHaveBeenCalledOnce()
    expect(query.eq).toHaveBeenCalledWith('id', 'list-1')
  })
})
