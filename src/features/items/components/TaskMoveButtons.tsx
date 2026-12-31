import type { MouseEvent } from 'react'
import type { TaskReorder } from '../types'

const buttonClassName =
  'grid size-9 place-items-center rounded-lg border border-stone-200 bg-white text-xs font-semibold text-slate-700 hover:bg-stone-100 aria-disabled:opacity-40'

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
        className={buttonClassName}
        onClick={(event) => void move(event, index - 1)}
        type="button"
      >
        <span aria-hidden="true">↑</span>
      </button>
      <button
        aria-disabled={index === total - 1}
        aria-label={`Move "${text}" down`}
        className={buttonClassName}
        onClick={(event) => void move(event, index + 1)}
        type="button"
      >
        <span aria-hidden="true">↓</span>
      </button>
    </>
  )
}
