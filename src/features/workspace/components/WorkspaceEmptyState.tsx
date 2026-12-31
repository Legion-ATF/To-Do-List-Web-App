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
      <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-100 pb-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
              Selected list
            </p>
            <h1 className="mt-1 break-words text-2xl font-semibold tracking-tight text-slate-900">
              {selectedList.name}
            </h1>
          </div>
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {countText}
          </span>
        </div>

        <p className="mt-5 max-w-2xl text-sm leading-6 text-slate-600">
          This list is selected. Use the task panel to add, edit, complete, reopen or
          remove its tasks.
        </p>
      </section>
    )
  }

  const copy = getWorkspaceEmptyStateCopy(listsStatus, hasLists)

  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
        Workspace
      </p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        {copy.title}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
        {copy.description}
      </p>
      {canCreate && !hasLists && listsStatus === 'ready' && (
        <button
          className="mt-5 min-h-10 rounded-xl bg-emerald-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
          onClick={onCreateRequest}
          type="button"
        >
          Create your first list
        </button>
      )}
    </section>
  )
}
