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
  created_at: string
  updated_at: string
}

export interface CreateTodoItemInput {
  listId: string
  text: string
  position?: number
}

export interface GetTodoItemsInput {
  listId: string
}

export interface EditTodoItemInput {
  listId: string
  itemId: string
  text: string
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
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function createTodoItem(
  input: CreateTodoItemInput,
): Promise<RepositoryResult<TodoItem>> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  const text = input.text.trim()

  if (
    !input.listId ||
    !text ||
    text.length > 500 ||
    (input.position !== undefined &&
      (!Number.isInteger(input.position) || input.position < 0))
  ) {
    return repositoryFailure('VALIDATION_ERROR')
  }

  try {
    const { data, error } = await supabase
      .from('todo_items')
      .insert({
        list_id: input.listId,
        text,
        ...(input.position !== undefined && { position: input.position }),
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

type TodoItemUpdate = Pick<Partial<TodoItemRow>, 'text' | 'is_done'>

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

  if (!input.listId || !input.itemId || !text || text.length > 500) {
    return repositoryFailure('VALIDATION_ERROR')
  }

  return updateTodoItemRecord(input.listId, input.itemId, { text })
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
