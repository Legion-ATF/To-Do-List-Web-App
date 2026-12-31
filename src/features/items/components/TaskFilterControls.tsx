import type { TaskFilter } from '../types'

interface TaskFilterControlsProps {
  filter: TaskFilter
  onFilterChange: (filter: TaskFilter) => void
}

function getFilterButtonClassName(isActive: boolean) {
  return `task-filter-button ${isActive ? 'is-active' : ''}`
}

const taskFilters: Array<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'done', label: 'Done' },
]

export function TaskFilterControls({ filter, onFilterChange }: TaskFilterControlsProps) {
  return (
    <div aria-label="Filter tasks" className="task-filter-group" role="group">
      {taskFilters.map((item) => (
        <button
          aria-pressed={filter === item.value}
          className={getFilterButtonClassName(filter === item.value)}
          key={item.value}
          onClick={() => onFilterChange(item.value)}
          type="button"
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
