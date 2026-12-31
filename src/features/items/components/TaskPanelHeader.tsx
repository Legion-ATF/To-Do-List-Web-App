interface TaskPanelHeaderProps {
  listName: string
  openTaskCountLabel: string
}

const containerClassName = [
  'flex flex-wrap items-baseline justify-between gap-2',
  'border-b border-stone-100 pb-4',
].join(' ')

const titleClassName = [
  'mt-1 break-words text-2xl font-semibold tracking-tight',
  'text-slate-900',
].join(' ')

const countBadgeClassName = [
  'rounded-full bg-stone-100 px-3 py-1',
  'text-xs font-semibold text-slate-700',
].join(' ')

export function TaskPanelHeader({
  listName,
  openTaskCountLabel,
}: TaskPanelHeaderProps) {
  return (
    <div className={containerClassName}>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
          Selected list
        </p>
        <h1 className={titleClassName}>{listName}</h1>
      </div>
      <span className={countBadgeClassName}>{openTaskCountLabel}</span>
    </div>
  )
}
