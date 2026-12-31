import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TaskDueBadge } from '../components/TaskDueBadge'
import { formatDueDate, getDueStatus, toLocalDateString } from '../dueDate'
import { validateTaskEdit } from '../validation'

describe('due date helpers', () => {
  it('uses the local calendar day', () => {
    expect(toLocalDateString(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })

  it('classifies overdue, today and upcoming', () => {
    expect(getDueStatus('2026-12-30', '2026-12-31')).toBe('overdue')
    expect(getDueStatus('2026-12-31', '2026-12-31')).toBe('today')
    expect(getDueStatus('2027-01-01', '2026-12-31')).toBe('upcoming')
  })

  it('never shifts the displayed day', () => {
    expect(formatDueDate('2027-01-01', 'en-GB')).toBe('1 Jan 2027')
  })

  it('allows a due-date-only edit but rejects a no-op', () => {
    expect(validateTaskEdit('Same', 'Same', true).error).toBeNull()
    expect(validateTaskEdit('Same', 'Same', false).error).not.toBeNull()
  })
})

describe('TaskDueBadge', () => {
  it('labels an open past task as overdue in text', () => {
    render(<TaskDueBadge dueDate="2000-01-01" isDone={false} />)
    expect(screen.getByText(/Overdue/)).toBeVisible()
  })

  it('does not flag a completed task as overdue', () => {
    render(<TaskDueBadge dueDate="2000-01-01" isDone />)
    expect(screen.queryByText(/Overdue/)).not.toBeInTheDocument()
  })
})
