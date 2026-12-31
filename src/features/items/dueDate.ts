export type DueStatus = 'overdue' | 'today' | 'upcoming'

/** The viewer's local calendar day as YYYY-MM-DD. */
export function toLocalDateString(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** ISO date strings sort chronologically, so no Date parsing is needed. */
export function getDueStatus(dueDate: string, today = toLocalDateString()): DueStatus {
  if (dueDate < today) return 'overdue'
  return dueDate === today ? 'today' : 'upcoming'
}

/** Formats in UTC so the calendar day is identical in every timezone. */
export function formatDueDate(dueDate: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${dueDate}T00:00:00Z`))
}
