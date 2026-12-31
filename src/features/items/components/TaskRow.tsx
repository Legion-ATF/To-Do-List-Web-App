import { useEffect, useId, useRef, useState } from 'react'
import type { DragEvent, RefObject } from 'react'
import type { TaskItem, TaskMutationResult, TaskReorder } from '../types'
import { TaskDueBadge } from './TaskDueBadge'
import { TaskEditForm } from './TaskEditForm'
import { TaskMoveButtons } from './TaskMoveButtons'

interface TaskRowProps {
  task: TaskItem
  reorder?: TaskReorder
  onToggle?: (taskId: string, nextDone: boolean) => Promise<TaskMutationResult>
  onEdit?: (
    taskId: string,
    text: string,
    dueDate?: string | null,
  ) => Promise<TaskMutationResult>
  onDeleteRequest?: (task: TaskItem) => void
  onError: (message: string) => void
  onSuccessNotice: (message: string) => void
}

interface TaskRowDisplayProps {
  task: TaskItem
  reorder?: TaskReorder
  checkboxId: string
  isToggling: boolean
  editButtonRef: RefObject<HTMLButtonElement | null>
  onToggle: () => void
  onEditRequest?: () => void
  onDeleteRequest?: (task: TaskItem) => void
}

type TaskRowActionsProps = Omit<TaskRowDisplayProps, 'checkboxId' | 'onToggle'>

function TaskRowActions({
  task,
  reorder,
  isToggling,
  editButtonRef,
  onEditRequest,
  onDeleteRequest,
}: TaskRowActionsProps) {
  if (!reorder && !onEditRequest && !onDeleteRequest) return null

  return (
    <div className="flex shrink-0 items-center justify-end gap-1.5">
      {reorder && <TaskMoveButtons reorder={reorder} text={task.text} />}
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
  )
}

/** Native drag and drop; the arrow buttons are the keyboard and touch path. */
function dragProps(taskId: string, reorder?: TaskReorder) {
  if (!reorder) return {}

  return {
    draggable: true,
    onDragStart: (event: DragEvent) => {
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', taskId)
    },
    onDragOver: (event: DragEvent) => event.preventDefault(),
    onDrop: (event: DragEvent) => {
      event.preventDefault()
      void reorder.onDropItem(event.dataTransfer.getData('text/plain'))
    },
  }
}

function TaskRowDisplay({
  task,
  reorder,
  checkboxId,
  isToggling,
  editButtonRef,
  onToggle,
  onEditRequest,
  onDeleteRequest,
}: TaskRowDisplayProps) {
  return (
    <li
      {...dragProps(task.id, reorder)}
      className={`${reorder ? 'cursor-grab ' : ''}flex flex-col gap-3 rounded-2xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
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
          {task.dueDate && <TaskDueBadge dueDate={task.dueDate} isDone={task.isDone} />}
          {task.isDone && (
            <span className="mt-1 inline-block rounded-full bg-stone-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
              Completed
            </span>
          )}
        </div>
      </div>

      <TaskRowActions
        editButtonRef={editButtonRef}
        isToggling={isToggling}
        onDeleteRequest={onDeleteRequest}
        onEditRequest={onEditRequest}
        reorder={reorder}
        task={task}
      />
    </li>
  )
}

export function TaskRow({
  task,
  reorder,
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
        initialDueDate={task.dueDate ?? null}
        initialText={task.text}
        onDone={() => setIsEditing(false)}
        onSave={(text, dueDate) => onEdit(task.id, text, dueDate)}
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
      reorder={reorder}
      task={task}
    />
  )
}
