import { useState } from 'react'
import { selectVisibleTasks } from '../taskView'
import type { TaskFilter, TaskItem, TaskSort } from '../types'

export function useTaskView(tasks: TaskItem[]) {
  const [filter, setFilter] = useState<TaskFilter>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<TaskSort>('manual')

  return {
    filter,
    setFilter,
    query,
    setQuery,
    sort,
    setSort,
    // Moving rows only makes sense when every task is shown in the saved order.
    canReorder: filter === 'all' && sort === 'manual' && !query.trim(),
    visibleTasks: selectVisibleTasks(tasks, { filter, query, sort }),
  }
}
