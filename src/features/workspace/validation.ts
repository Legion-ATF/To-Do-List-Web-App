export const MAX_LIST_NAME_LENGTH = 120

export interface ListNameValidation {
  normalizedName: string
  error: string | null
}

/**
 * Validates list names against the database constraint (1..120 trimmed characters).
 */
export function validateListName(
  rawName: string,
  previousName?: string,
): ListNameValidation {
  const normalizedName = rawName.trim()

  if (!normalizedName) {
    return {
      normalizedName,
      error: 'Enter a list name.',
    }
  }

  if (normalizedName.length > MAX_LIST_NAME_LENGTH) {
    return {
      normalizedName,
      error: `List name must be ${MAX_LIST_NAME_LENGTH} characters or fewer.`,
    }
  }

  if (previousName !== undefined && normalizedName === previousName.trim()) {
    return {
      normalizedName,
      error: 'Enter a different name to rename this list.',
    }
  }

  return {
    normalizedName,
    error: null,
  }
}
