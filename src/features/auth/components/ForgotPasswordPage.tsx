import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../hooks/AuthProvider'
import {
  PasswordPageLayout,
  passwordButtonClassName,
  passwordInputClassName,
} from './PasswordPageLayout'

export function ForgotPasswordPage() {
  const { requestPasswordReset, isConfigured } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(null)
    const address = email.trim().toLowerCase()
    if (!address) return setError('Enter your email address.')

    setError(null)
    setIsSubmitting(true)
    const result = await requestPasswordReset(address)
    setIsSubmitting(false)
    if (result.error) return setError(result.error)
    // Same wording either way, so this page never confirms who has an account.
    setNotice('If an account exists for that email, a reset link is on its way.')
  }

  return (
    <PasswordPageLayout error={error} notice={notice} title="Reset your password">
      <form className="space-y-4" noValidate onSubmit={(e) => void handleSubmit(e)}>
        <label className="block text-sm font-medium text-slate-800">
          Email address
          <input
            autoComplete="email"
            className={passwordInputClassName}
            disabled={!isConfigured || isSubmitting}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            value={email}
          />
        </label>
        <button
          className={passwordButtonClassName}
          disabled={!isConfigured || isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Please wait…' : 'Send reset link'}
        </button>
      </form>
    </PasswordPageLayout>
  )
}
