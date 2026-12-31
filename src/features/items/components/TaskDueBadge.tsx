import { CalendarClock, CalendarDays, CircleAlert } from 'lucide-react'
import { formatDueDate, getDueStatus, type DueStatus } from '../dueDate'

const styles = {
  overdue: { label: 'Overdue', Icon: CircleAlert },
  today: { label: 'Due today', Icon: CalendarClock },
  upcoming: { label: 'Due', Icon: CalendarDays },
} satisfies Record<DueStatus, { label: string; Icon: typeof CircleAlert }>

interface TaskDueBadgeProps {
  dueDate: string
  isDone: boolean
}

export function TaskDueBadge({ dueDate, isDone }: TaskDueBadgeProps) {
  // A finished task is never highlighted as overdue.
  const status = isDone ? 'upcoming' : getDueStatus(dueDate)
  const { label, Icon } = styles[status]

  return (
    <span className={`task-due task-due--${status}`}>
      <Icon aria-hidden="true" size={14} />
      {label} <time dateTime={dueDate}>{formatDueDate(dueDate)}</time>
    </span>
  )
}
