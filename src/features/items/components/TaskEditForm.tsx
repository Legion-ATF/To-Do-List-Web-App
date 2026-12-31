import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { TaskMutationResult } from '../types'
import { MAX_TASK_TEXT_LENGTH, validateTaskEdit } from '../validation'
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
    <div className="flex flex-wrap justify-end gap-2">
      <button
        className="min-h-9 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-100 disabled:opacity-50"
        disabled={isSaving}
        onClick={onCancel}
        type="button"
      >
        Cancel
      </button>
      <button
        className="min-h-9 rounded-lg bg-emerald-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
        disabled={isSaving}
        type="submit"
      >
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
    <li className="rounded-2xl border border-emerald-700 bg-emerald-50/40 p-3.5">
      <form className="space-y-2.5" noValidate onSubmit={(e) => void handleSubmit(e)}>
        <label className="sr-only" htmlFor={editInputId}>
          Edit task description
        </label>
        <input
          aria-describedby={editError ? editErrorId : undefined}
          aria-invalid={Boolean(editError)}
          className="min-h-10 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 disabled:bg-stone-100"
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
          <p className="text-sm text-rose-800" id={editErrorId} role="alert">
            {editError}
          </p>
        )}
        <TaskEditActions isSaving={isSaving} onCancel={onDone} />
      </form>
    </li>
  )
}
