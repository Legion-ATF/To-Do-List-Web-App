export function getFriendlyAuthError(error: unknown): string {
  const message =
    error instanceof Error
      ? error.message.toLowerCase()
      : typeof error === 'object' &&
          error !== null &&
          'message' in error &&
          typeof error.message === 'string'
        ? error.message.toLowerCase()
        : ''

  if (message.includes('invalid login credentials')) {
    return 'The email or password is incorrect. Check your details and try again.'
  }

  if (
    message.includes('user already registered') ||
    message.includes('already registered') ||
    message.includes('email address is already in use')
  ) {
    return 'An account with this email already exists. Sign in instead.'
  }

  if (message.includes('email not confirmed')) {
    return 'Please confirm your email address before signing in.'
  }

  if (message.includes('password should be at least')) {
    return 'Choose a stronger password that meets the password requirements.'
  }

  if (message.includes('rate limit')) {
    return 'Too many attempts. Please wait a moment before trying again.'
  }

  if (
    message.includes('fetch') ||
    message.includes('network') ||
    message.includes('failed to send')
  ) {
    return 'We could not reach the authentication service. Check your connection and try again.'
  }

  return 'We could not complete that authentication request. Please try again.'
}
