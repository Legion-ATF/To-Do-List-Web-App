import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, RefObject } from 'react'
import type { TaskItem, TaskMutationResult } from '../types'
import { MAX_TASK_TEXT_LENGTH, validateTaskText } from '../validation'

interface TaskRowProps {
  task: TaskItem
  onToggle?: (taskId: string, nextDone: boolean) => Promise<TaskMutationResult>
  onEdit?: (taskId: string, text: string) => Promise<TaskMutationResult>
  onDeleteRequest?: (task: TaskItem) => void
  onError: (message: string) => void
  onSuccessNotice: (message: string) => void
}

interface TaskEditFormProps {
  initialText: string
  onSave: (text: string) => Promise<TaskMutationResult>
  onDone: () => void
  onSuccessNotice: (message: string) => void
}

interface TaskRowDisplayProps {
  task: TaskItem
  checkboxId: string
  isToggling: boolean
  editButtonRef: RefObject<HTMLButtonElement | null>
  onToggle: () => void
  onEditRequest?: () => void
  onDeleteRequest?: (task: TaskItem) => void
}

function TaskEditForm({
  initialText,
  onSave,
  onDone,
  onSuccessNotice,
}: TaskEditFormProps) {
  const editInputId = useId()
  const editErrorId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [draftText, setDraftText] = useState(initialText)
  const [editError, setEditError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const validation = validateTaskText(draftText, initialText)
    if (validation.error) {
      setEditError(validation.error)
      return
    }

    setEditError(null)
    setIsSaving(true)
    try {
      const result = await onSave(validation.normalizedText)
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
        {editError && (
          <p className="text-sm text-rose-800" id={editErrorId} role="alert">
            {editError}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <button
            className="min-h-9 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-100 disabled:opacity-50"
            disabled={isSaving}
            onClick={onDone}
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
      </form>
    </li>
  )
}

function TaskRowDisplay({
  task,
  checkboxId,
  isToggling,
  editButtonRef,
  onToggle,
  onEditRequest,
  onDeleteRequest,
}: TaskRowDisplayProps) {
  return (
    <li
      className={`flex flex-col gap-3 rounded-2xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
        task.isDone ? 'border-stone-200 bg-stone-50/80' : 'border-stone-200 bg-white'
      }`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <input
          aria-label={
            task.isDone ? `Reopen "${task.text}"` : `Mark "${task.text}" as complete`
          }
          checked={task.isDone}
          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded border-stone-400 accent-emerald-900 disabled:cursor-not-allowed"
          disabled={isToggling || !onToggle}
          id={checkboxId}
          onChange={onToggle}
          type="checkbox"
        />
        <div className="min-w-0 flex-1">
          <label
            className={`block cursor-pointer break-words text-sm leading-6 ${
              task.isDone ? 'text-slate-500 line-through' : 'font-medium text-slate-900'
            }`}
            htmlFor={checkboxId}
          >
            {task.text}
          </label>
          {task.isDone && (
            <span className="mt-1 inline-block rounded-full bg-stone-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
              Completed
            </span>
          )}
        </div>
      </div>

      {(onEditRequest || onDeleteRequest) && (
        <div className="flex shrink-0 items-center justify-end gap-1.5">
          {onEditRequest && (
            <button
              aria-label={`Edit "${task.text}"`}
              ref={editButtonRef}
              className="min-h-9 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-100 disabled:opacity-50"
              disabled={isToggling}
              onClick={onEditRequest}
              type="button"
            >
              Edit
            </button>
          )}
          {onDeleteRequest && (
            <button
              aria-label={`Delete "${task.text}"`}
              className="min-h-9 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
              disabled={isToggling}
              onClick={() => onDeleteRequest(task)}
              type="button"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </li>
  )
}

export function TaskRow({
  task,
  onToggle,
  onEdit,
  onDeleteRequest,
  onError,
  onSuccessNotice,
}: TaskRowProps) {
  const checkboxId = useId()
  const [isEditing, setIsEditing] = useState(false)
  const [isToggling, setIsToggling] = useState(false)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const wasEditingRef = useRef(false)

  useEffect(() => {
    if (!isEditing && wasEditingRef.current) editButtonRef.current?.focus()
    wasEditingRef.current = isEditing
  }, [isEditing])

  async function handleToggle() {
    if (!onToggle || isToggling) return
    setIsToggling(true)
    try {
      const result = await onToggle(task.id, !task.isDone)
      if (result.error) {
        onError(result.error)
      } else {
        onSuccessNotice(task.isDone ? 'Task reopened.' : 'Task completed.')
      }
    } catch {
      onError('Unable to update task status. Please try again.')
    } finally {
      setIsToggling(false)
    }
  }

  if (isEditing && onEdit) {
    return (
      <TaskEditForm
        initialText={task.text}
        onDone={() => setIsEditing(false)}
        onSave={(text) => onEdit(task.id, text)}
        onSuccessNotice={onSuccessNotice}
      />
    )
  }

  return (
    <TaskRowDisplay
      checkboxId={checkboxId}
      editButtonRef={editButtonRef}
      isToggling={isToggling}
      onDeleteRequest={onDeleteRequest}
      onEditRequest={onEdit ? () => setIsEditing(true) : undefined}
      onToggle={() => void handleToggle()}
      task={task}
    />
  )
}
