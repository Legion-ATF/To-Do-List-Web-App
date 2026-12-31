import { ListTodo } from 'lucide-react'
import type { WorkspaceListItem, WorkspaceListsStatus } from '../types'

interface WorkspaceEmptyStateProps {
  selectedList: WorkspaceListItem | null
  listsStatus: WorkspaceListsStatus
  hasLists: boolean
  canCreate: boolean
  onCreateRequest: () => void
}

interface WorkspaceEmptyStateCopy {
  title: string
  description: string
}

function getWorkspaceEmptyStateCopy(
  status: WorkspaceListsStatus,
  hasLists: boolean,
): WorkspaceEmptyStateCopy {
  switch (status) {
    case 'unavailable':
      return {
        title: 'Your workspace is ready',
        description:
          'Your session is active, but list storage is not configured for this environment. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, then reload the application.',
      }
    case 'loading':
      return {
        title: 'Loading your lists…',
        description: 'Your personal lists are being loaded.',
      }
    case 'error':
      return {
        title: 'Unable to load your lists',
        description:
          'Your lists could not be loaded. Use the retry action in the sidebar to try again.',
      }
    case 'ready':
      return hasLists
        ? {
            title: 'Select a list to view tasks',
            description:
              'Choose a list from the sidebar to review its tasks, rename it, or manage your open items.',
          }
        : {
            title: 'No lists created yet',
            description: 'Organize your work by creating your first to-do list.',
          }
  }
}

export function WorkspaceEmptyState({
  selectedList,
  listsStatus,
  hasLists,
  canCreate,
  onCreateRequest,
}: WorkspaceEmptyStateProps) {
  if (selectedList) {
    const countText =
      selectedList.openItemCount === null
        ? 'Open task count unavailable'
        : `${selectedList.openItemCount} open ${
            selectedList.openItemCount === 1 ? 'task' : 'tasks'
          }`

    return (
      <section className="sheet p-6">
        <h1 className="text-xl font-bold break-words">{selectedList.name}</h1>
        <p className="text-muted mt-1 text-sm">{countText}</p>
        <p className="text-muted mt-4 max-w-2xl text-sm">
          This list is selected. Use the task panel to add, edit, complete, reopen or
          remove its tasks.
        </p>
      </section>
    )
  }

  const copy = getWorkspaceEmptyStateCopy(listsStatus, hasLists)

  return (
    <section className="sheet sheet-empty">
      <ListTodo aria-hidden="true" size={32} />
      <h1 className="text-text text-xl font-bold">{copy.title}</h1>
      <p className="max-w-md">{copy.description}</p>
      {canCreate && !hasLists && listsStatus === 'ready' && (
        <button className="btn btn-primary mt-4" onClick={onCreateRequest} type="button">
          Create your first list
        </button>
      )}
    </section>
  )
}
