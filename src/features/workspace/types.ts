export interface WorkspaceListItem {
  id: string
  name: string
  /** Number of incomplete tasks, or null when counts are unavailable/loading. */
  openItemCount: number | null
  /** True when someone else owns the list. */
  isSharedWithMe?: boolean
}

export type WorkspaceListsStatus = 'loading' | 'ready' | 'error' | 'unavailable'

export interface WorkspaceMutationResult {
  error: string | null
}

export interface WorkspaceListActions {
  onCreateList?: (name: string) => Promise<WorkspaceMutationResult>
  onRenameList?: (listId: string, name: string) => Promise<WorkspaceMutationResult>
  onDeleteList?: (listId: string) => Promise<WorkspaceMutationResult>
  onRetryLoad?: () => void
}
