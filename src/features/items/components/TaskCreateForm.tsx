import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import type { TaskMutationResult } from '../types'
import { MAX_TASK_TEXT_LENGTH, validateTaskText } from '../validation'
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
    <form className="space-y-2" noValidate onSubmit={(e) => void handleSubmit(e)}>
      <label className="block text-sm font-medium text-slate-800" htmlFor={inputId}>
        Add a task
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          aria-describedby={error ? errorId : undefined}
          aria-invalid={Boolean(error)}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 disabled:bg-stone-100"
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
          className="min-h-11 shrink-0 rounded-xl bg-emerald-950 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
          disabled={disabled || isSubmitting}
          type="submit"
        >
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
        <p
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
          id={errorId}
          role="alert"
        >
          {error}
        </p>
      )}
    </form>
  )
}
