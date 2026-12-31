import { describe, expect, it } from 'vitest'
import { MAX_TASK_TEXT_LENGTH, validateTaskText } from '../validation'

describe('validateTaskText', () => {
  it('rejects empty or whitespace-only task descriptions', () => {
    expect(validateTaskText('')).toEqual({
      normalizedText: '',
      error: 'Enter a task description.',
    })
    expect(validateTaskText('   \n  ')).toEqual({
      normalizedText: '',
      error: 'Enter a task description.',
    })
  })

  it('rejects task descriptions exceeding the maximum length', () => {
    const oversized = 't'.repeat(MAX_TASK_TEXT_LENGTH + 1)
    expect(validateTaskText(oversized)).toEqual({
      normalizedText: oversized,
      error: `Task description must be ${MAX_TASK_TEXT_LENGTH} characters or fewer.`,
    })
  })

  it('rejects unchanged descriptions when editing', () => {
    expect(validateTaskText('  Buy milk  ', 'Buy milk')).toEqual({
      normalizedText: 'Buy milk',
      error: 'Edit the task description before saving.',
    })
  })

  it('returns trimmed valid task descriptions', () => {
    expect(validateTaskText('  Book dentist appointment  ')).toEqual({
      normalizedText: 'Book dentist appointment',
      error: null,
    })
  })
})
