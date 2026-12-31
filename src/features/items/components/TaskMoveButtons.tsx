import { ChevronDown, ChevronUp } from 'lucide-react'
import type { MouseEvent } from 'react'
import type { TaskReorder } from '../types'

export function TaskMoveButtons({
  text,
  reorder,
}: {
  text: string
  reorder: TaskReorder
}) {
  const { index, total, onMove } = reorder

  async function move(event: MouseEvent<HTMLButtonElement>, toIndex: number) {
    const button = event.currentTarget
    await onMove(toIndex)
    // Keep keyboard users on the same control after the row moves.
    button.focus()
  }

  return (
    <>
      <button
        aria-disabled={index === 0}
        aria-label={`Move "${text}" up`}
        className="icon-btn"
        onClick={(event) => void move(event, index - 1)}
        type="button"
      >
        <ChevronUp aria-hidden="true" size={18} />
      </button>
      <button
        aria-disabled={index === total - 1}
        aria-label={`Move "${text}" down`}
        className="icon-btn"
        onClick={(event) => void move(event, index + 1)}
        type="button"
      >
        <ChevronDown aria-hidden="true" size={18} />
      </button>
    </>
  )
}
