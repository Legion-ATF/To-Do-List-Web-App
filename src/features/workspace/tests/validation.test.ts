import { describe, expect, it } from 'vitest'
import { MAX_LIST_NAME_LENGTH, validateListName } from '../validation'

describe('validateListName', () => {
  it('rejects empty or whitespace-only names', () => {
    expect(validateListName('')).toEqual({
      normalizedName: '',
      error: 'Enter a list name.',
    })
    expect(validateListName('   \t  ')).toEqual({
      normalizedName: '',
      error: 'Enter a list name.',
    })
  })

  it('rejects names exceeding the maximum length', () => {
    const oversized = 'a'.repeat(MAX_LIST_NAME_LENGTH + 1)
    expect(validateListName(oversized)).toEqual({
      normalizedName: oversized,
      error: `List name must be ${MAX_LIST_NAME_LENGTH} characters or fewer.`,
    })
  })

  it('rejects unchanged names when renaming', () => {
    expect(validateListName('  Groceries  ', 'Groceries')).toEqual({
      normalizedName: 'Groceries',
      error: 'Enter a different name to rename this list.',
    })
  })

  it('returns trimmed valid list names', () => {
    expect(validateListName('  Weekly errands  ')).toEqual({
      normalizedName: 'Weekly errands',
      error: null,
    })
  })
})
