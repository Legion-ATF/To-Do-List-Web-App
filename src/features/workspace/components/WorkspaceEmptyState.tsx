import type { WorkspaceListItem, WorkspaceListsStatus } from '../types'

interface WorkspaceEmptyStateProps {
  selectedList: WorkspaceListItem | null
  listsStatus: WorkspaceListsStatus
  hasLists: boolean
  canCreate: boolean
  onCreateRequest: () => void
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
          Tasks for this list will appear here once task management (Issue #5) is
          connected.
        </p>
      </section>
    )
  }

  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
        Workspace
      </p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        {listsStatus === 'unavailable'
          ? 'Your workspace is ready'
          : listsStatus === 'loading'
            ? 'Loading your lists…'
            : listsStatus === 'error'
              ? 'Unable to load your lists'
              : hasLists
                ? 'Select a list to view tasks'
                : 'No lists created yet'}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
        {listsStatus === 'unavailable'
          ? 'Your authenticated session is active. Personal lists and tasks will appear here once the typed Supabase data layer (Issue #3) is integrated.'
          : listsStatus === 'loading'
            ? 'Your personal lists are being loaded.'
            : listsStatus === 'error'
              ? 'Your lists could not be loaded. Use the retry action in the sidebar to try again.'
              : hasLists
                ? 'Choose a list from the sidebar to review its tasks, rename it, or manage your open items.'
                : 'Organize your work by creating your first to-do list.'}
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
