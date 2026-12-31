import { Plus } from 'lucide-react'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import type { TaskMutationResult } from '../types'
import { MAX_TASK_TEXT_LENGTH, validateTaskText } from '../validation'
import { Notice } from '../../../shared/components/Notice'
import { DueDateField } from './DueDateField'

interface TaskCreateFormProps {
  disabled?: boolean
  onCreateTask: (text: string, dueDate?: string) => Promise<TaskMutationResult>
  onSuccessNotice: (message: string) => void
}

export function TaskCreateForm({
  disabled = false,
  onCreateTask,
  onSuccessNotice,
}: TaskCreateFormProps) {
  const inputId = useId()
  const errorId = useId()
  const [text, setText] = useState('')
  const [dueDate, setDueDate] = useState('')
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
      onSuccessNotice('Task added.')
    } catch {
      setError('Unable to add task. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      className="task-create-form task-section"
      noValidate
      onSubmit={(e) => void handleSubmit(e)}
    >
      <label className="sr-only" htmlFor={inputId}>
        Add a task
      </label>
      <div className="task-create-row">
        <input
          aria-describedby={error ? errorId : undefined}
          aria-invalid={Boolean(error)}
          className="field"
          disabled={disabled || isSubmitting}
          id={inputId}
          maxLength={MAX_TASK_TEXT_LENGTH + 10}
          onChange={(event) => {
            setText(event.target.value)
            if (error) setError(null)
          }}
          placeholder="What needs to be done?"
          type="text"
          value={text}
        />
        <button
          className="btn btn-primary"
          disabled={disabled || isSubmitting}
          type="submit"
        >
          <Plus aria-hidden="true" size={18} />
          {isSubmitting ? 'Adding task…' : 'Add task'}
        </button>
      </div>
      <DueDateField
        disabled={disabled || isSubmitting}
        label="Due date (optional)"
        onChange={setDueDate}
        value={dueDate}
      />
      {error && (
        <Notice id={errorId} role="alert" tone="danger">
          {error}
        </Notice>
      )}
    </form>
  )
}
