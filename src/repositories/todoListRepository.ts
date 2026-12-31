import { supabase } from '../lib/supabase'
import type { TodoList, TodoListWithOpenItemCount } from '../types/todo'
import {
  mapRepositoryError,
  repositoryFailure,
  repositorySuccess,
  type RepositoryResult,
} from './errors'

interface TodoListRow {
  id: string
  owner_id: string
  name: string
  created_at: string
  updated_at: string
}

interface TodoListWithCountsRow extends TodoListRow {
  open_items: Array<{ count: number }>
}

export interface CreateTodoListInput {
  name: string
}

export interface RenameTodoListInput {
  listId: string
  name: string
}

export interface DeleteTodoListInput {
  listId: string
}

function mapTodoList(row: TodoListRow): TodoList {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function createTodoList(
  input: CreateTodoListInput,
): Promise<RepositoryResult<TodoList>> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  const name = input.name.trim()

  if (!name || name.length > 120) {
    return repositoryFailure('VALIDATION_ERROR')
  }

  try {
    const { data, error } = await supabase
      .from('todo_lists')
      .insert({ name })
      .select('*')
      .single()

    if (error) {
      return { data: null, error: mapRepositoryError(error) }
    }

    return repositorySuccess(mapTodoList(data))
  } catch (error) {
    return { data: null, error: mapRepositoryError(error) }
  }
}

export async function getTodoLists(): Promise<
  RepositoryResult<TodoListWithOpenItemCount[]>
> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  try {
    const { data, error } = await supabase
      .from('todo_lists')
      .select('id, owner_id, name, created_at, updated_at, open_items:todo_items(count)')
      .eq('open_items.is_done', false)
      .order('created_at', { ascending: true })

    if (error) {
      return { data: null, error: mapRepositoryError(error) }
    }

    const rows = data as unknown as TodoListWithCountsRow[]

    return repositorySuccess(
      rows.map((row) => ({
        ...mapTodoList(row),
        openItemCount: row.open_items[0]?.count ?? 0,
      })),
    )
  } catch (error) {
    return { data: null, error: mapRepositoryError(error) }
  }
}

export async function renameTodoList(
  input: RenameTodoListInput,
): Promise<RepositoryResult<TodoList>> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  const name = input.name.trim()

  if (!input.listId || !name || name.length > 120) {
    return repositoryFailure('VALIDATION_ERROR')
  }

  try {
    const { data, error } = await supabase
      .from('todo_lists')
      .update({ name })
      .eq('id', input.listId)
      .select('*')
      .maybeSingle()

    if (error) {
      return { data: null, error: mapRepositoryError(error) }
    }

    if (!data) {
      return repositoryFailure('NOT_FOUND')
    }

    return repositorySuccess(mapTodoList(data))
  } catch (error) {
    return { data: null, error: mapRepositoryError(error) }
  }
}

export async function deleteTodoList(
  input: DeleteTodoListInput,
): Promise<RepositoryResult<void>> {
  if (!supabase) {
    return repositoryFailure('CONFIGURATION_ERROR')
  }

  if (!input.listId) {
    return repositoryFailure('VALIDATION_ERROR')
  }

  try {
    const { data, error } = await supabase
      .from('todo_lists')
      .delete()
      .eq('id', input.listId)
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
