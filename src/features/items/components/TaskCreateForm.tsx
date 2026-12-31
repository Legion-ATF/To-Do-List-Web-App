import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { TaskMutationResult } from '../types'
import { MAX_TASK_TEXT_LENGTH, validateTaskText } from '../validation'
import { DueDateField } from './DueDateField'

const taskCreateErrorClassName =
  'rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800'

interface TaskCreateFormProps {
  disabled?: boolean
  onCreateTask: (text: string, dueDate?: string) => Promise<TaskMutationResult>
  onSuccessNotice: (message: string) => void
}

export function TaskCreateForm({ disabled = false, onCreateTask, onSuccessNotice }: TaskCreateFormProps) {
  const inputId = useId()
  const errorId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [showDueDate, setShowDueDate] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || disabled) return

    const validation = validateTaskText(text)
    if (validation.error) {
      setError(validation.error)
      return
    }

    setError(null)
    setIsSubmitting(true)
    try {
      const result = await onCreateTask(validation.normalizedText, dueDate || undefined)
      if (result.error) {
        setError(result.error)
        return
      }
      setText('')
      setDueDate('')
      setShowDueDate(false)
      onSuccessNotice('Task added.')
      requestAnimationFrame(() => inputRef.current?.focus())
    } catch {
      setError('Unable to add task. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="task-create-form" noValidate onSubmit={(event) => void handleSubmit(event)}>
      <label className="task-create-label" htmlFor={inputId}>Add a task</label>
      <div className="task-create-row">
        <input
          aria-describedby={error ? errorId : undefined}
          aria-invalid={Boolean(error)}
          className="task-create-input"
          disabled={disabled || isSubmitting}
          id={inputId}
          maxLength={MAX_TASK_TEXT_LENGTH + 10}
          onChange={(event) => {
            setText(event.target.value)
            if (error) setError(null)
          }}
          placeholder="What needs to be done?"
          ref={inputRef}
          type="text"
          value={text}
        />
        <button className="task-create-submit" disabled={disabled || isSubmitting} type="submit">
          {isSubmitting ? 'Adding task…' : 'Add task'}
        </button>
      </div>
      <button
        aria-controls={`${inputId}-due-date`}
        aria-expanded={showDueDate || Boolean(dueDate)}
        className="task-due-date-toggle"
        disabled={disabled || isSubmitting}
        onClick={() => setShowDueDate((visible) => !visible)}
        type="button"
      >
        {showDueDate || dueDate ? '− Hide due date' : '+ Add a due date (optional)'}
      </button>
      {(showDueDate || Boolean(dueDate)) && (
        <div id={`${inputId}-due-date`} className="task-due-date-panel">
          <DueDateField
            disabled={disabled || isSubmitting}
            label="Due date"
            onChange={setDueDate}
            value={dueDate}
          />
        </div>
      )}
      {error && <p className={taskCreateErrorClassName} id={errorId} role="alert">{error}</p>}
    </form>
  )
}
