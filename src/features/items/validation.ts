export const MAX_TASK_TEXT_LENGTH = 500

export interface TaskTextValidation {
  normalizedText: string
  error: string | null
}

/**
 * Validates task descriptions against the database constraint (1..500 trimmed chars).
 */
export function validateTaskText(
  rawText: string,
  previousText?: string,
): TaskTextValidation {
  const normalizedText = rawText.trim()

  if (!normalizedText) {
    return {
      normalizedText,
      error: 'Enter a task description.',
    }
  }

  if (normalizedText.length > MAX_TASK_TEXT_LENGTH) {
    return {
      normalizedText,
      error: `Task description must be ${MAX_TASK_TEXT_LENGTH} characters or fewer.`,
    }
  }

  if (previousText !== undefined && normalizedText === previousText.trim()) {
    return {
      normalizedText,
      error: 'Edit the task description before saving.',
    }
  }

  return {
    normalizedText,
    error: null,
  }
}

/** An edit may change the text, the due date, or both. */
export function validateTaskEdit(
  rawText: string,
  previousText: string,
  dueDateChanged: boolean,
): TaskTextValidation {
  return validateTaskText(rawText, dueDateChanged ? undefined : previousText)
}
