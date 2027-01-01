import { Plus } from 'lucide-react'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import type { TaskMutationResult } from '../types'
import { MAX_TASK_TEXT_LENGTH, validateTaskText } from '../validation'
import { ModalDialog } from '../../../shared/components/ModalDialog'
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
  const [isOpen, setIsOpen] = useState(false)
  const [text, setText] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function openComposer() {
    setError(null)
    setIsOpen(true)
  }

  function closeComposer() {
    if (isSubmitting) return
    setIsOpen(false)
    setText('')
    setDueDate('')
    setError(null)
  }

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
      setIsOpen(false)
      onSuccessNotice('Task added.')
    } catch {
      setError('Unable to add task. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <div className="task-create-launcher">
        <button
          aria-haspopup="dialog"
          className="task-create-trigger btn btn-primary"
          disabled={disabled}
          onClick={openComposer}
          type="button"
        >
          <Plus aria-hidden="true" size={20} />
          Add task
        </button>
      </div>

      <ModalDialog
        description="Add a task to this list. A due date is optional."
        isDismissDisabled={isSubmitting}
        isOpen={isOpen}
        onClose={closeComposer}
        title="Add a task"
      >
        <form className="task-create-form" noValidate onSubmit={(e) => void handleSubmit(e)}>
          <label className="field-label" htmlFor={inputId}>
            Task
          </label>
          <input
            aria-describedby={error ? errorId : undefined}
            aria-invalid={Boolean(error)}
            autoComplete="off"
            autoFocus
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
          <div className="dialog-actions">
            <button
              className="btn btn-secondary"
              disabled={isSubmitting}
              onClick={closeComposer}
              type="button"
            >
              Cancel
            </button>
            <button className="btn btn-primary" disabled={disabled || isSubmitting} type="submit">
              <Plus aria-hidden="true" size={18} />
              {isSubmitting ? 'Adding task…' : 'Add task'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </>
  )
}
