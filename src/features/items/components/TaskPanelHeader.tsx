interface TaskPanelHeaderProps {
  listName: string
  openTaskCountLabel: string
}

export function TaskPanelHeader({
  listName,
  openTaskCountLabel,
}: TaskPanelHeaderProps) {
  return (
    <div
      className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-100 pb-4"
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
          Selected list
        </p>
        <h1
          className="mt-1 break-words text-2xl font-semibold tracking-tight text-slate-900"
        >
          {listName}
        </h1>
      </div>
      <span
        className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-slate-700"
      >
        {openTaskCountLabel}
      </span>
    </div>
  )
}
