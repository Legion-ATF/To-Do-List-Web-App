import { Plus } from 'lucide-react'
import { useCallback, useId, useState } from 'react'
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

interface TaskCreateDialogProps extends Omit<TaskCreateFormProps, 'disabled'> {
  isOpen: boolean
  onClose: () => void
}

interface TaskCreateDialogFormProps {
  inputId: string
  errorId: string
  text: string
  dueDate: string
  error: string | null
  isSubmitting: boolean
  onTextChange: (value: string) => void
  onDueDateChange: (value: string) => void
  onCancel: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

function TaskCreateDialogForm({
  inputId,
  errorId,
  text,
  dueDate,
  error,
  isSubmitting,
  onTextChange,
  onDueDateChange,
  onCancel,
  onSubmit,
}: TaskCreateDialogFormProps) {
  return (
    <form className="task-create-form" noValidate onSubmit={onSubmit}>
      <label className="field-label" htmlFor={inputId}>
        Task
      </label>
      <input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        autoComplete="off"
        className="field"
        disabled={isSubmitting}
        id={inputId}
        maxLength={MAX_TASK_TEXT_LENGTH + 10}
        onChange={(event) => onTextChange(event.target.value)}
        placeholder="What needs to be done?"
        type="text"
        value={text}
      />
      <DueDateField
        disabled={isSubmitting}
        label="Due date (optional)"
        onChange={onDueDateChange}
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
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
        <button className="btn btn-primary" disabled={isSubmitting} type="submit">
          <Plus aria-hidden="true" size={18} />
          {isSubmitting ? 'Adding task…' : 'Add task'}
        </button>
      </div>
    </form>
  )
}

function TaskCreateDialog({
  isOpen,
  onClose,
  onCreateTask,
  onSuccessNotice,
}: TaskCreateDialogProps) {
  const inputId = useId()
  const errorId = useId()
  const [text, setText] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const closeAndReset = useCallback(() => {
    if (isSubmitting) return

    setText('')
    setDueDate('')
    setError(null)
    onClose()
  }, [isSubmitting, onClose])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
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
      onClose()
      onSuccessNotice('Task added.')
    } catch {
      setError('Unable to add task. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ModalDialog
      description="Add a task to this list. A due date is optional."
      isDismissDisabled={isSubmitting}
      isOpen={isOpen}
      onClose={closeAndReset}
      title="Add a task"
    >
      <TaskCreateDialogForm
        dueDate={dueDate}
        error={error}
        errorId={errorId}
        inputId={inputId}
        isSubmitting={isSubmitting}
        onCancel={closeAndReset}
        onDueDateChange={setDueDate}
        onSubmit={(event) => void handleSubmit(event)}
        onTextChange={(value) => {
          setText(value)
          if (error) setError(null)
        }}
        text={text}
      />
    </ModalDialog>
  )
}

export function TaskCreateForm({
  disabled = false,
  onCreateTask,
  onSuccessNotice,
}: TaskCreateFormProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <div className="task-create-launcher">
        <button
          aria-haspopup="dialog"
          className="task-create-trigger btn btn-primary"
          disabled={disabled}
          onClick={() => setIsOpen(true)}
          type="button"
        >
          <Plus aria-hidden="true" size={20} />
          Add task
        </button>
      </div>
      <TaskCreateDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onCreateTask={onCreateTask}
        onSuccessNotice={onSuccessNotice}
      />
    </>
  )
}
