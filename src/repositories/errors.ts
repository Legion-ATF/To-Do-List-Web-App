export type RepositoryErrorCode =
  | 'CONFIGURATION_ERROR'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'PERMISSION_DENIED'
  | 'CONSTRAINT_VIOLATION'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR'

export interface RepositoryError {
  code: RepositoryErrorCode
  message: string
}

export type RepositoryResult<T> =
  { data: T; error: null } | { data: null; error: RepositoryError }

const SAFE_MESSAGES: Record<RepositoryErrorCode, string> = {
  CONFIGURATION_ERROR: 'The data service is not configured. Please try again later.',
  VALIDATION_ERROR: 'Please check the information and try again.',
  NOT_FOUND: 'The requested record could not be found.',
  PERMISSION_DENIED: 'You do not have permission to perform this action.',
  CONSTRAINT_VIOLATION: 'The information does not meet the required constraints.',
  NETWORK_ERROR:
    'We could not reach the data service. Check your connection and try again.',
  UNKNOWN_ERROR: 'Something went wrong. Please try again.',
}

function getDatabaseErrorCode(error: unknown): string | undefined {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
  ) {
    return error.code
  }

  return undefined
}

export function mapRepositoryError(error: unknown): RepositoryError {
  const databaseCode = getDatabaseErrorCode(error)

  let code: RepositoryErrorCode

  switch (databaseCode) {
    case '42501':
      code = 'PERMISSION_DENIED'
      break
    case 'PGRST116':
      code = 'NOT_FOUND'
      break
    case '23514':
    case '23503':
    case '23505':
      code = 'CONSTRAINT_VIOLATION'
      break
    default:
      code = error instanceof TypeError ? 'NETWORK_ERROR' : 'UNKNOWN_ERROR'
  }

  return {
    code,
    message: SAFE_MESSAGES[code],
  }
}

export function repositoryFailure<T>(code: RepositoryErrorCode): RepositoryResult<T> {
  return {
    data: null,
    error: {
      code,
      message: SAFE_MESSAGES[code],
    },
  }
}

export function repositorySuccess<T>(data: T): RepositoryResult<T> {
  return { data, error: null }
}
