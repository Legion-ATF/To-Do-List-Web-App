import type { WorkspaceListItem, WorkspaceListsStatus } from '../types'

interface WorkspaceEmptyStateProps {
  selectedList: WorkspaceListItem | null
  listsStatus: WorkspaceListsStatus
  hasLists: boolean
  canCreate: boolean
  onCreateRequest: () => void
}

function getWorkspaceHeading(
  listsStatus: WorkspaceListsStatus,
  hasLists: boolean,
): string {
  switch (listsStatus) {
    case 'unavailable':
      return 'Your workspace is ready'
    case 'loading':
      return 'Loading your lists…'
    case 'error':
      return 'Unable to load your lists'
    case 'ready':
      return hasLists ? 'Select a list to view tasks' : 'No lists created yet'
  }
}

function getWorkspaceDescription(
  listsStatus: WorkspaceListsStatus,
  hasLists: boolean,
): string {
  switch (listsStatus) {
    case 'unavailable':
      return 'Your authenticated session is active. Personal lists and tasks will appear here once the typed Supabase data layer (Issue #3) is integrated.'
    case 'loading':
      return 'Your personal lists are being loaded.'
    case 'error':
      return 'Your lists could not be loaded. Use the retry action in the sidebar to try again.'
    case 'ready':
      return hasLists
        ? 'Choose a list from the sidebar to review its tasks, rename it, or manage your open items.'
        : 'Organize your work by creating your first to-do list.'
  }
}

function SelectedListState({ list }: { list: WorkspaceListItem }) {
  const countText =
    list.openItemCount === null
      ? 'Open task count unavailable'
      : `${list.openItemCount} open ${list.openItemCount === 1 ? 'task' : 'tasks'}`

  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-100 pb-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
            Selected list
          </p>
          <h1 className="mt-1 break-words text-2xl font-semibold tracking-tight text-slate-900">
            {list.name}
          </h1>
        </div>
        <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {countText}
        </span>
      </div>

      <p className="mt-5 max-w-2xl text-sm leading-6 text-slate-600">
        Tasks for this list will appear here once task management (Issue #5) is
        connected.
      </p>
    </section>
  )
}

export function WorkspaceEmptyState({
  selectedList,
  listsStatus,
  hasLists,
  canCreate,
  onCreateRequest,
}: WorkspaceEmptyStateProps) {
  if (selectedList) return <SelectedListState list={selectedList} />

  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
        Workspace
      </p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        {getWorkspaceHeading(listsStatus, hasLists)}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
        {getWorkspaceDescription(listsStatus, hasLists)}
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
