import type { TaskFilter } from '../types'

interface TaskFilterControlsProps {
  filter: TaskFilter
  completedTaskCount: number
  showClearCompleted: boolean
  onFilterChange: (filter: TaskFilter) => void
  onClearRequest: () => void
}

const taskFilters: Array<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'done', label: 'Done' },
]

export function TaskFilterControls({
  filter,
  completedTaskCount,
  showClearCompleted,
  onFilterChange,
  onClearRequest,
}: TaskFilterControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div aria-label="Filter tasks" className="flex flex-wrap gap-1.5" role="group">
        {taskFilters.map((item) => (
          <button
            aria-pressed={filter === item.value}
            className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${
              filter === item.value
                ? 'border-emerald-900 bg-emerald-950 text-white'
                : 'border-stone-300 bg-white text-slate-700 hover:bg-stone-100'
            }`}
            key={item.value}
            onClick={() => onFilterChange(item.value)}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>

      {showClearCompleted && completedTaskCount > 0 && (
        <button
          className="min-h-9 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
          onClick={onClearRequest}
          type="button"
        >
          Clear completed ({completedTaskCount})
        </button>
      )}
    </div>
  )
}
