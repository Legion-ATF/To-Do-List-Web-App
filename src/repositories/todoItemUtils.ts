import type { TodoItem } from '../types/todo'

export interface PartitionedTodoItems {
  openItems: TodoItem[]
  completedItems: TodoItem[]
}

/**
 * Separates items for UI sections without changing their existing order.
 */
export function partitionTodoItems(items: TodoItem[]): PartitionedTodoItems {
  return {
    openItems: items.filter((item) => !item.isDone),
    completedItems: items.filter((item) => item.isDone),
  }
}
