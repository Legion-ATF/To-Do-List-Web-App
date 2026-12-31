import { supabase } from '../lib/supabase'
import type { TodoItem } from '../types/todo'
import {
  mapRepositoryError,
  repositoryFailure,
  repositorySuccess,
  type RepositoryResult,
} from './errors'

interface TodoItemRow {
  id: string
  list_id: string
  text: string
  is_done: boolean
  position: number
  due_date: string | null
  created_at: string
  updated_at: string
}

export interface CreateTodoItemInput {
  listId: string
  text: string
  position?: number
  dueDate?: string | null
}

export interface GetTodoItemsInput {
  listId: string
}

export interface EditTodoItemInput {
  listId: string
  itemId: string
  text: string
  /** Omit to leave unchanged; null clears it. */
  dueDate?: string | null
}

export interface ToggleTodoItemInput {
  listId: string
  itemId: string
  isDone: boolean
}

export interface DeleteTodoItemInput {
  listId: string
  itemId: string
}

export interface ClearCompletedTodoItemsInput {
  listId: string
}

function mapTodoItem(row: TodoItemRow): TodoItem {
  return {
    id: row.id,
    listId: row.list_id,
    text: row.text,
    isDone: row.is_done,
    position: row.position,
    dueDate: row.due_date ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

/** Accepts only real calendar days within the database constraint. */
function isValidDueDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1900-01-01') return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)
}

function isValidNewItem(input: CreateTodoItemInput, text: string): boolean {
  if (!input.listId || !text || text.length > 500) return false
  if (input.dueDate && !isValidDueDate(input.dueDate)) return false

  const { position } = input
  return position === undefined || (Number.isInteger(position) && position >= 0)
}

export async function createTodoItem(
  input: CreateTodoItemInput,
): Promise<RepositoryResult<TodoItem>> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  const text = input.text.trim()

  if (!isValidNewItem(input, text)) {
    return repositoryFailure('VALIDATION_ERROR')
  }

  try {
    const { data, error } = await supabase
      .from('todo_items')
      .insert({
        list_id: input.listId,
        text,
        ...(input.position !== undefined && { position: input.position }),
        ...(input.dueDate && { due_date: input.dueDate }),
      })
      .select('*')
      .single()

    if (error) {
      return { data: null, error: mapRepositoryError(error) }
    }

    return repositorySuccess(mapTodoItem(data))
  } catch (error) {
    return { data: null, error: mapRepositoryError(error) }
  }
}

export async function getTodoItems(
  input: GetTodoItemsInput,
): Promise<RepositoryResult<TodoItem[]>> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  if (!input.listId) {
    return repositoryFailure('VALIDATION_ERROR')
  }

  try {
    const { data, error } = await supabase
      .from('todo_items')
      .select('*')
      .eq('list_id', input.listId)
      .order('position', { ascending: true })
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })

    if (error) {
      return { data: null, error: mapRepositoryError(error) }
    }

    return repositorySuccess(data.map(mapTodoItem))
  } catch (error) {
    return { data: null, error: mapRepositoryError(error) }
  }
}

type TodoItemUpdate = Pick<Partial<TodoItemRow>, 'text' | 'is_done' | 'due_date'>

async function updateTodoItemRecord(
  listId: string,
  itemId: string,
  updates: TodoItemUpdate,
): Promise<RepositoryResult<TodoItem>> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  try {
    const { data, error } = await supabase
      .from('todo_items')
      .update(updates)
      .eq('list_id', listId)
      .eq('id', itemId)
      .select('*')
      .maybeSingle()

    if (error) {
      return { data: null, error: mapRepositoryError(error) }
    }

    if (!data) {
      return repositoryFailure('NOT_FOUND')
    }

    return repositorySuccess(mapTodoItem(data))
  } catch (error) {
    return { data: null, error: mapRepositoryError(error) }
  }
}
export async function editTodoItem(
  input: EditTodoItemInput,
): Promise<RepositoryResult<TodoItem>> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  const text = input.text.trim()

  if (
    !input.listId ||
    !input.itemId ||
    !text ||
    text.length > 500 ||
    (input.dueDate && !isValidDueDate(input.dueDate))
  ) {
    return repositoryFailure('VALIDATION_ERROR')
  }

  return updateTodoItemRecord(input.listId, input.itemId, {
    text,
    ...(input.dueDate !== undefined && { due_date: input.dueDate }),
  })
}

export async function toggleTodoItem(
  input: ToggleTodoItemInput,
): Promise<RepositoryResult<TodoItem>> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  if (!input.listId || !input.itemId || typeof input.isDone !== 'boolean') {
    return repositoryFailure('VALIDATION_ERROR')
  }

  return updateTodoItemRecord(input.listId, input.itemId, {
    is_done: input.isDone,
  })
}

export async function deleteTodoItem(
  input: DeleteTodoItemInput,
): Promise<RepositoryResult<void>> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  if (!input.listId || !input.itemId) {
    return repositoryFailure('VALIDATION_ERROR')
  }

  try {
    const { data, error } = await supabase
      .from('todo_items')
      .delete()
      .eq('list_id', input.listId)
      .eq('id', input.itemId)
      .select('id')
      .maybeSingle()

    if (error) {
      return { data: null, error: mapRepositoryError(error) }
    }

    if (!data) {
      return repositoryFailure('NOT_FOUND')
    }

    return repositorySuccess(undefined)
  } catch (error) {
    return { data: null, error: mapRepositoryError(error) }
  }
}

/**
 * Deletes completed items from one list. The user's RLS policy remains the
 * authority for which rows can actually be removed.
 */
export async function clearCompletedTodoItems(
  input: ClearCompletedTodoItemsInput,
): Promise<RepositoryResult<number>> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  if (!input.listId) {
    return repositoryFailure('VALIDATION_ERROR')
  }

  try {
    const { data, error } = await supabase
      .from('todo_items')
      .delete()
      .eq('list_id', input.listId)
      .eq('is_done', true)
      .select('id')

    if (error) {
      return { data: null, error: mapRepositoryError(error) }
    }

    return repositorySuccess(data?.length ?? 0)
  } catch (error) {
    return { data: null, error: mapRepositoryError(error) }
  }
}

export async function reorderTodoItems(input: {
  listId: string
  itemIds: string[]
}): Promise<RepositoryResult<void>> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  if (!input.listId || input.itemIds.length === 0) {
    return repositoryFailure('VALIDATION_ERROR')
  }

  try {
    const { error } = await supabase.rpc('reorder_todo_items', {
      p_list_id: input.listId,
      p_item_ids: input.itemIds,
    })

    if (error) {
      return { data: null, error: mapRepositoryError(error) }
    }

    return repositorySuccess(undefined)
  } catch (error) {
    return { data: null, error: mapRepositoryError(error) }
  }
}
