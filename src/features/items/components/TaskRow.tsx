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
    <div className="task-row-actions">
      {reorder && <TaskMoveButtons reorder={reorder} text={task.text} />}
      {onEditRequest && (
        <button
          aria-label={`Edit "${task.text}"`}
          ref={editButtonRef}
          className="task-action-button"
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
          className="task-action-button task-action-button--danger"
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
      className={`task-row ${reorder ? 'cursor-grab' : ''} ${task.isDone ? 'is-complete' : ''}`}
    >
      <div className="task-row-main">
        <input
          aria-label={
            task.isDone ? `Reopen "${task.text}"` : `Mark "${task.text}" as complete`
          }
          checked={task.isDone}
          className="task-row-checkbox"
          disabled={isToggling || !onToggle}
          id={checkboxId}
          onChange={onToggle}
          type="checkbox"
        />
        <div className="min-w-0 flex-1">
          <label
            className={`task-row-text ${task.isDone ? 'is-complete' : ''}`}
            htmlFor={checkboxId}
          >
            {task.text}
          </label>
          {task.dueDate && <TaskDueBadge dueDate={task.dueDate} isDone={task.isDone} />}
          {task.isDone && (
            <span className="mt-1 inline-flex rounded-md bg-stone-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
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
