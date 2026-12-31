import { CalendarDays } from 'lucide-react'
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
    <div className="due-field">
      <label className="due-field-label" htmlFor={inputId}>
        <CalendarDays aria-hidden="true" size={16} />
        {label}
      </label>
      <input
        className="field"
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
          className="btn btn-quiet"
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
