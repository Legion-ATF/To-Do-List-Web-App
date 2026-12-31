import { supabase } from '../lib/supabase'
import {
  mapRepositoryError,
  repositoryFailure,
  repositorySuccess,
  type RepositoryResult,
} from './errors'

export interface ListMember {
  userId: string
  email: string
}

export type ShareOutcome = 'shared' | 'self' | 'user_not_found'

type Client = NonNullable<typeof supabase>

/** Shared configuration check and error mapping for the calls below. */
async function withClient<T>(
  run: (client: Client) => Promise<RepositoryResult<T>>,
): Promise<RepositoryResult<T>> {
  if (!supabase) return repositoryFailure('CONFIGURATION_ERROR')

  try {
    return await run(supabase)
  } catch (error) {
    return { data: null, error: mapRepositoryError(error) }
  }
}

export function getListMembers(listId: string) {
  return withClient<ListMember[]>(async (client) => {
    const { data, error } = await client
      .from('todo_list_members')
      .select('user_id, email')
      .eq('list_id', listId)
      .order('created_at', { ascending: true })

    if (error) return { data: null, error: mapRepositoryError(error) }
    return repositorySuccess(
      data.map((row) => ({ userId: row.user_id, email: row.email })),
    )
  })
}

export function shareTodoList(listId: string, email: string) {
  return withClient<ShareOutcome>(async (client) => {
    const { data, error } = await client.rpc('share_todo_list', {
      p_list_id: listId,
      p_email: email.trim(),
    })

    if (error) return { data: null, error: mapRepositoryError(error) }
    return repositorySuccess(data as ShareOutcome)
  })
}

/** Used both by an owner removing someone and by a member leaving. */
export function removeListMember(listId: string, userId: string) {
  return withClient<void>(async (client) => {
    const { data, error } = await client
      .from('todo_list_members')
      .delete()
      .eq('list_id', listId)
      .eq('user_id', userId)
      .select('user_id')
      .maybeSingle()

    if (error) return { data: null, error: mapRepositoryError(error) }
    if (!data) return repositoryFailure('NOT_FOUND')
    return repositorySuccess(undefined)
  })
}
