import { useId, useRef } from 'react'
import type { TaskSort } from '../types'

const sortOptions: Array<{ value: TaskSort; label: string }> = [
  { value: 'manual', label: 'My order' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'newest', label: 'Newest first' },
  { value: 'alphabetical', label: 'A to Z' },
  { value: 'due', label: 'Due date' },
]

interface TaskSearchSortControlsProps {
  query: string
  sort: TaskSort
  resultCount: number
  onQueryChange: (query: string) => void
  onSortChange: (sort: TaskSort) => void
}

const fieldClassName =
  'min-h-9 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-sm text-slate-900'

export function TaskSearchSortControls({
  query,
  sort,
  resultCount,
  onQueryChange,
  onSortChange,
}: TaskSearchSortControlsProps) {
  const searchId = useId()
  const sortId = useId()
  const searchRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 gap-2">
        <label className="sr-only" htmlFor={searchId}>
          Search tasks
        </label>
        <input
          className={`min-w-0 flex-1 ${fieldClassName}`}
          id={searchId}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search tasks"
          ref={searchRef}
          type="search"
          value={query}
        />
        {query && (
          <button
            className={`text-xs font-semibold hover:bg-stone-100 ${fieldClassName}`}
            onClick={() => {
              onQueryChange('')
              searchRef.current?.focus()
            }}
            type="button"
          >
            Clear search
          </button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-slate-700" htmlFor={sortId}>
          Sort by
        </label>
        <select
          className={fieldClassName}
          id={sortId}
          onChange={(event) => onSortChange(event.target.value as TaskSort)}
          value={sort}
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <p aria-live="polite" className="sr-only">
        {query.trim() &&
          `${resultCount} matching ${resultCount === 1 ? 'task' : 'tasks'}`}
      </p>
    </div>
  )
}
