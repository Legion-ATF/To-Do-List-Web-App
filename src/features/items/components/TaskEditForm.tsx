import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { TaskMutationResult } from '../types'
import { MAX_TASK_TEXT_LENGTH, validateTaskEdit } from '../validation'
import { Notice } from '../../../shared/components/Notice'
import { DueDateField } from './DueDateField'

interface TaskEditFormProps {
  initialText: string
  initialDueDate: string | null
  onSave: (text: string, dueDate?: string | null) => Promise<TaskMutationResult>
  onDone: () => void
  onSuccessNotice: (message: string) => void
}

function TaskEditActions({
  isSaving,
  onCancel,
}: {
  isSaving: boolean
  onCancel: () => void
}) {
  return (
    <div className="dialog-actions">
      <button
        className="btn btn-secondary"
        disabled={isSaving}
        onClick={onCancel}
        type="button"
      >
        Cancel
      </button>
      <button className="btn btn-primary" disabled={isSaving} type="submit">
        {isSaving ? 'Saving…' : 'Save task'}
      </button>
    </div>
  )
}

export function TaskEditForm({
  initialText,
  initialDueDate,
  onSave,
  onDone,
  onSuccessNotice,
}: TaskEditFormProps) {
  const editInputId = useId()
  const editErrorId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [draftText, setDraftText] = useState(initialText)
  const [draftDueDate, setDraftDueDate] = useState(initialDueDate ?? '')
  const [editError, setEditError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const nextDueDate = draftDueDate || null
    const dueDateChanged = nextDueDate !== initialDueDate
    const validation = validateTaskEdit(draftText, initialText, dueDateChanged)
    if (validation.error) {
      setEditError(validation.error)
      return
    }

    setEditError(null)
    setIsSaving(true)
    try {
      const result = await onSave(
        validation.normalizedText,
        dueDateChanged ? nextDueDate : undefined,
      )
      if (result.error) {
        setEditError(result.error)
        return
      }
      onDone()
      onSuccessNotice('Task updated.')
    } catch {
      setEditError('Unable to update task. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <li className="task-edit-row">
      <form noValidate onSubmit={(e) => void handleSubmit(e)}>
        <label className="sr-only" htmlFor={editInputId}>
          Edit task description
        </label>
        <input
          aria-describedby={editError ? editErrorId : undefined}
          aria-invalid={Boolean(editError)}
          className="field w-full"
          disabled={isSaving}
          id={editInputId}
          maxLength={MAX_TASK_TEXT_LENGTH + 10}
          onChange={(event) => {
            setDraftText(event.target.value)
            if (editError) setEditError(null)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && !isSaving) onDone()
          }}
          ref={inputRef}
          type="text"
          value={draftText}
        />
        <DueDateField
          disabled={isSaving}
          label="Due date"
          onChange={(value) => {
            setDraftDueDate(value)
            if (editError) setEditError(null)
          }}
          value={draftDueDate}
        />
        {editError && (
          <Notice id={editErrorId} role="alert" tone="danger">
            {editError}
          </Notice>
        )}
        <TaskEditActions isSaving={isSaving} onCancel={onDone} />
      </form>
    </li>
  )
}
