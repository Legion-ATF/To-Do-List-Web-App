import type { TaskFilter, TaskItem, TaskSort } from './types'

const matchesFilter: Record<TaskFilter, (task: TaskItem) => boolean> = {
  all: () => true,
  open: (task) => !task.isDone,
  done: (task) => task.isDone,
}

type Comparator = (a: TaskItem, b: TaskItem) => number

const byText: Comparator = (a, b) =>
  a.text.localeCompare(b.text, undefined, { numeric: true, sensitivity: 'base' })

const byCreated: Comparator = (a, b) =>
  (a.createdAt ?? '').localeCompare(b.createdAt ?? '')

// Tasks without a due date sort last.
const byDueDate: Comparator = (a, b) =>
  (a.dueDate ?? '9999-99-99').localeCompare(b.dueDate ?? '9999-99-99')

const comparators: Record<TaskSort, Comparator> = {
  // The server already returns tasks in the saved order.
  manual: () => 0,
  oldest: byCreated,
  newest: (a, b) => byCreated(b, a),
  alphabetical: byText,
  due: byDueDate,
}

export interface TaskViewOptions {
  filter: TaskFilter
  query: string
  sort: TaskSort
}

/** Filter, search and sort in the browser; persisted data is never changed. */
export function selectVisibleTasks(
  tasks: TaskItem[],
  { filter, query, sort }: TaskViewOptions,
): TaskItem[] {
  const needle = query.trim().toLocaleLowerCase()

  return tasks
    .filter(matchesFilter[filter])
    .filter((task) => task.text.toLocaleLowerCase().includes(needle))
    .sort(comparators[sort])
}
