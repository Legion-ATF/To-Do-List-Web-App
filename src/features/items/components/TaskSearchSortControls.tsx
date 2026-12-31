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
    <div className="task-search-sort">
      <div className="task-search-wrap">
        <label className="sr-only" htmlFor={searchId}>
          Search tasks
        </label>
        <input
          className="task-search-input"
          id={searchId}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search tasks"
          ref={searchRef}
          type="search"
          value={query}
        />
        {query && (
          <button
            className="task-control-input text-xs font-semibold hover:bg-stone-100"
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
      <div className="task-sort-wrap">
        <label className="task-sort-label" htmlFor={sortId}>
          Sort by
        </label>
        <select
          className="task-sort-select"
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
