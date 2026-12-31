import { useRef } from 'react'
import { moveItem } from '../reorder'
import type { TaskActions, TaskItem, TaskReorder } from '../types'

interface UseTaskReorderOptions {
  tasks: TaskItem[]
  onReorderTasks?: TaskActions['onReorderTasks']
  onError: (message: string) => void
  onSuccessNotice: (message: string) => void
}

export function useTaskReorder({
  tasks,
  onReorderTasks,
  onError,
  onSuccessNotice,
}: UseTaskReorderOptions) {
  const isSaving = useRef(false)

  async function move(itemId: string, toIndex: number) {
    const next = moveItem(tasks, itemId, toIndex)
    if (!onReorderTasks || isSaving.current || next === tasks) return

    isSaving.current = true
    try {
      const { error } = await onReorderTasks(next.map((task) => task.id))
      if (error) return onError(error)
      const { text } = next[toIndex]
      onSuccessNotice(`Moved "${text}" to position ${toIndex + 1} of ${next.length}.`)
    } catch {
      onError('Unable to save the new order. Please try again.')
    } finally {
      isSaving.current = false
    }
  }

  return (task: TaskItem, index: number): TaskReorder | undefined =>
    onReorderTasks && tasks.length > 1
      ? {
          index,
          total: tasks.length,
          onMove: (toIndex) => move(task.id, toIndex),
          onDropItem: (itemId) => move(itemId, index),
        }
      : undefined
}
