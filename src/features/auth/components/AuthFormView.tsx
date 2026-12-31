import type { FormEvent } from 'react'
import { RouteLink } from '../../../app/navigation'
import { Notice } from '../../../shared/components/Notice'
import { AuthFields } from './AuthFields'
import { AuthScreen } from './AuthScreen'

type AuthMode = 'login' | 'signup'

interface AuthFormViewProps {
  mode: AuthMode
  isConfigured: boolean
  isSubmitting: boolean
  email: string
  password: string
  confirmPassword: string
  error: string | null
  notice: string | null
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onConfirmPasswordChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

function AuthFormIntro({ mode }: { mode: AuthMode }) {
  const isSignUp = mode === 'signup'

  return (
    <div>
      <h1>{isSignUp ? 'Create your account' : 'Welcome back'}</h1>
      <p className="auth-intro">
        {isSignUp
          ? 'Create an account to keep your lists and tasks private and in sync.'
          : 'Sign in to continue to your lists and tasks.'}
      </p>
    </div>
  )
}

function AuthFeedback({
  isConfigured,
  error,
  notice,
}: Pick<AuthFormViewProps, 'isConfigured' | 'error' | 'notice'>) {
  return (
    <>
      {!isConfigured && (
        <Notice role="status" tone="warning">
          Authentication is not configured yet. Add{' '}
          <code className="font-semibold">VITE_SUPABASE_URL</code> and{' '}
          <code className="font-semibold">VITE_SUPABASE_PUBLISHABLE_KEY</code> to your
          local environment before testing sign-in.
        </Notice>
      )}

      {error && (
        <Notice role="alert" tone="danger">
          {error}
        </Notice>
      )}

      {notice && (
        <Notice role="status" tone="success">
          {notice}
        </Notice>
      )}
    </>
  )
}

function AuthSubmitButton({
  mode,
  isConfigured,
  isSubmitting,
}: Pick<AuthFormViewProps, 'mode' | 'isConfigured' | 'isSubmitting'>) {
  const label = isSubmitting
    ? 'Please wait…'
    : mode === 'signup'
      ? 'Create account'
      : 'Sign in'

  return (
    <button
      className="btn btn-primary"
      disabled={!isConfigured || isSubmitting}
      type="submit"
    >
      {label}
    </button>
  )
}

export function AuthFormView({
  mode,
  isConfigured,
  isSubmitting,
  email,
  password,
  confirmPassword,
  error,
  notice,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onSubmit,
}: AuthFormViewProps) {
  const isSignUp = mode === 'signup'

  return (
    <AuthScreen>
      <AuthFormIntro mode={mode} />
      <AuthFeedback error={error} isConfigured={isConfigured} notice={notice} />

      <form className="auth-form" onSubmit={onSubmit}>
        <AuthFields
          confirmPassword={confirmPassword}
          disabled={!isConfigured || isSubmitting}
          email={email}
          mode={mode}
          onConfirmPasswordChange={onConfirmPasswordChange}
          onEmailChange={onEmailChange}
          onPasswordChange={onPasswordChange}
          password={password}
        />
        <AuthSubmitButton
          isConfigured={isConfigured}
          isSubmitting={isSubmitting}
          mode={mode}
        />
      </form>

      <div className="auth-links">
        {!isSignUp && (
          <p>
            <RouteLink className="text-link" to="/forgot-password">
              Forgot password?
            </RouteLink>
          </p>
        )}
        <p>
          {isSignUp ? 'Already have an account?' : 'New to the app?'}{' '}
          <RouteLink className="text-link" to={isSignUp ? '/login' : '/signup'}>
            {isSignUp ? 'Sign in' : 'Create an account'}
          </RouteLink>
        </p>
      </div>
    </AuthScreen>
  )
}
