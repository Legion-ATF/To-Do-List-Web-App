export interface TaskItem {
  id: string
  text: string
  isDone: boolean
}

export type TaskListStatus = 'loading' | 'ready' | 'error' | 'unavailable'
export type TaskFilter = 'all' | 'open' | 'done'

export interface TaskMutationResult {
  error: string | null
}

export interface TaskActions {
  onCreateTask?: (text: string) => Promise<TaskMutationResult>
  onEditTask?: (taskId: string, text: string) => Promise<TaskMutationResult>
  onToggleTask?: (taskId: string, nextDone: boolean) => Promise<TaskMutationResult>
  onDeleteTask?: (taskId: string) => Promise<TaskMutationResult>
  onClearCompletedTasks?: () => Promise<TaskMutationResult>
  onRetryTasks?: () => void
}
