import { useState } from 'react'
import { selectVisibleTasks } from '../taskView'
import type { TaskFilter, TaskItem, TaskSort } from '../types'

export function useTaskView(tasks: TaskItem[]) {
  const [filter, setFilter] = useState<TaskFilter>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<TaskSort>('oldest')

  return {
    filter,
    setFilter,
    query,
    setQuery,
    sort,
    setSort,
    visibleTasks: selectVisibleTasks(tasks, { filter, query, sort }),
  }
}
