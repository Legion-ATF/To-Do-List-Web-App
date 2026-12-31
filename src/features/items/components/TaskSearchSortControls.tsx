import { ArrowUpDown, X } from 'lucide-react'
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
          className="field field--compact"
          id={searchId}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search tasks"
          ref={searchRef}
          type="search"
          value={query}
        />
        {query && (
          <button
            aria-label="Clear search"
            className="icon-btn"
            onClick={() => {
              onQueryChange('')
              searchRef.current?.focus()
            }}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        )}
      </div>
      <div className="task-sort-wrap">
        <ArrowUpDown aria-hidden="true" size={16} />
        <label className="sr-only" htmlFor={sortId}>
          Sort by
        </label>
        <select
          className="field field--compact"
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
