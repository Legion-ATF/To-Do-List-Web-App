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

const inputClassName =
  'mt-1.5 block w-full rounded-xl border border-stone-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/15 disabled:cursor-not-allowed disabled:bg-stone-100'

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
    <fieldset className="space-y-5" disabled={disabled}>
      <div>
        <label className="text-sm font-medium text-slate-800" htmlFor="email">
          Email address
        </label>
        <input
          autoComplete="email"
          className={inputClassName}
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
        <label className="text-sm font-medium text-slate-800" htmlFor="password">
          Password
        </label>
        <input
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          className={inputClassName}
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
          <label
            className="text-sm font-medium text-slate-800"
            htmlFor="confirm-password"
          >
            Confirm password
          </label>
          <input
            autoComplete="new-password"
            className={inputClassName}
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
