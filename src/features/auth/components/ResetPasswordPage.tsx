import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../hooks/AuthProvider'
import { PasswordPageLayout } from './PasswordPageLayout'
import { AuthLoadingScreen } from './ProtectedRoute'

/** The emailed link signs the user in; without that session there is nothing to reset. */
export function ResetPasswordPage() {
  const { user, isLoading, updatePassword } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (password.length < 6) {
      return setError('Your password must be at least 6 characters long.')
    }
    if (password !== confirmation) return setError('Your passwords do not match.')

    setError(null)
    setIsSubmitting(true)
    const result = await updatePassword(password)
    setIsSubmitting(false)
    if (result.error) return setError(result.error)
    setNotice('Your password has been updated. You are signed in.')
  }

  if (isLoading) return <AuthLoadingScreen />

  if (!user) {
    return (
      <PasswordPageLayout
        error="This reset link is invalid or has expired. Request a new one."
        notice={null}
        title="Choose a new password"
      >
        <a className="btn btn-primary" href="/forgot-password">
          Request a new link
        </a>
      </PasswordPageLayout>
    )
  }

  return (
    <PasswordPageLayout error={error} notice={notice} title="Choose a new password">
      {notice ? (
        <a className="btn btn-primary" href="/app">
          Go to your lists
        </a>
      ) : (
        <form className="auth-form" noValidate onSubmit={(e) => void handleSubmit(e)}>
          <label className="field-label">
            New password
            <input
              autoComplete="new-password"
              className="field"
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              value={password}
            />
          </label>
          <label className="field-label">
            Confirm new password
            <input
              autoComplete="new-password"
              className="field"
              onChange={(event) => setConfirmation(event.target.value)}
              type="password"
              value={confirmation}
            />
          </label>
          <button className="btn btn-primary" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Please wait…' : 'Update password'}
          </button>
        </form>
      )}
    </PasswordPageLayout>
  )
}
