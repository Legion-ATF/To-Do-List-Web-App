import { formatDueDate, getDueStatus, type DueStatus } from '../dueDate'

const styles: Record<DueStatus, { label: string; icon: string; className: string }> = {
  overdue: {
    label: 'Overdue',
    icon: '!',
    className: 'border-rose-300 bg-rose-50 text-rose-800',
  },
  today: {
    label: 'Due today',
    icon: '●',
    className: 'border-amber-300 bg-amber-50 text-amber-900',
  },
  upcoming: {
    label: 'Due',
    icon: '○',
    className: 'border-stone-300 bg-white text-slate-700',
  },
}

interface TaskDueBadgeProps {
  dueDate: string
  isDone: boolean
}

export function TaskDueBadge({ dueDate, isDone }: TaskDueBadgeProps) {
  // A finished task is never highlighted as overdue.
  const { label, icon, className } = styles[isDone ? 'upcoming' : getDueStatus(dueDate)]

  return (
    <span
      className={`mr-1.5 mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${className}`}
    >
      <span aria-hidden="true">{icon}</span>
      {label} <time dateTime={dueDate}>{formatDueDate(dueDate)}</time>
    </span>
  )
}
