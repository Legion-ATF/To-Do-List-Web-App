const AUTH_ERROR_MESSAGES: Array<{ patterns: string[]; message: string }> = [
  {
    patterns: ['invalid login credentials'],
    message: 'The email or password is incorrect. Check your details and try again.',
  },
  {
    patterns: [
      'user already registered',
      'already registered',
      'email address is already in use',
    ],
    message: 'An account with this email already exists. Sign in instead.',
  },
  {
    patterns: ['different from the old password'],
    message: 'Choose a password you have not used before.',
  },
  {
    patterns: ['email not confirmed'],
    message: 'Please confirm your email address before signing in.',
  },
  {
    patterns: ['password should be at least'],
    message: 'Choose a stronger password that meets the password requirements.',
  },
  {
    patterns: ['rate limit'],
    message: 'Too many attempts. Please wait a moment before trying again.',
  },
  {
    patterns: ['fetch', 'network', 'failed to send'],
    message:
      'We could not reach the authentication service. Check your connection and try again.',
  },
]

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message.toLowerCase()

  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message.toLowerCase()
  }

  return ''
}

export function getFriendlyAuthError(error: unknown): string {
  const message = getErrorMessage(error)
  const match = AUTH_ERROR_MESSAGES.find(({ patterns }) =>
    patterns.some((pattern) => message.includes(pattern)),
  )

  return (
    match?.message ??
    'We could not complete that authentication request. Please try again.'
  )
}
