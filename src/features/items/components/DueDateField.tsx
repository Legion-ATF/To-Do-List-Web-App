import { useId } from 'react'

interface DueDateFieldProps {
  label: string
  value: string
  disabled?: boolean
  onChange: (value: string) => void
}

export function DueDateField({ label, value, disabled, onChange }: DueDateFieldProps) {
  const inputId = useId()

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="text-xs font-medium text-slate-700" htmlFor={inputId}>
        {label}
      </label>
      <input
        className="min-h-9 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-sm text-slate-900 disabled:bg-stone-100"
        disabled={disabled}
        id={inputId}
        max="9999-12-31"
        min="1900-01-01"
        onChange={(event) => onChange(event.target.value)}
        type="date"
        value={value}
      />
      {value && (
        <button
          className="min-h-9 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-stone-100 disabled:opacity-50"
          disabled={disabled}
          onClick={() => onChange('')}
          type="button"
        >
          Clear due date
        </button>
      )}
    </div>
  )
}
