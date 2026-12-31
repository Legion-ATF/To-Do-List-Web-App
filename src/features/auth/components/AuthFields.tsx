import type { ChangeEvent } from 'react'

type AuthMode = 'login' | 'signup'

interface AuthFieldsProps {
  mode: AuthMode
  email: string
  password: string
  confirmPassword: string
  disabled: boolean
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onConfirmPasswordChange: (value: string) => void
}

export function AuthFields({
  mode,
  email,
  password,
  confirmPassword,
  disabled,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
}: AuthFieldsProps) {
  const isSignUp = mode === 'signup'

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    onEmailChange(event.target.value)
  }

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    onPasswordChange(event.target.value)
  }

  function handleConfirmPasswordChange(event: ChangeEvent<HTMLInputElement>) {
    onConfirmPasswordChange(event.target.value)
  }

  return (
    <fieldset disabled={disabled}>
      <div>
        <label className="field-label" htmlFor="email">
          Email address
        </label>
        <input
          autoComplete="email"
          className="field"
          id="email"
          name="email"
          onChange={handleEmailChange}
          placeholder="you@example.com"
          required
          type="email"
          value={email}
        />
      </div>

      <div>
        <label className="field-label" htmlFor="password">
          Password
        </label>
        <input
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          className="field"
          id="password"
          name="password"
          onChange={handlePasswordChange}
          placeholder="Enter your password"
          required
          type="password"
          value={password}
        />
      </div>

      {isSignUp && (
        <div>
          <label className="field-label" htmlFor="confirm-password">
            Confirm password
          </label>
          <input
            autoComplete="new-password"
            className="field"
            id="confirm-password"
            name="confirm-password"
            onChange={handleConfirmPasswordChange}
            placeholder="Enter your password again"
            required
            type="password"
            value={confirmPassword}
          />
        </div>
      )}
    </fieldset>
  )
}
