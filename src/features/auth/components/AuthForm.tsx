import { useState } from 'react'
import type { FormEvent } from 'react'
import { navigate } from '../../../app/navigation'
import { useAuth } from '../hooks/AuthProvider'
import { AuthFormView } from './AuthFormView'

type AuthMode = 'login' | 'signup'

interface AuthFormProps {
  mode: AuthMode
}

interface AuthFormValidation {
  email: string
  error: string | null
}

function validateAuthForm(
  mode: AuthMode,
  email: string,
  password: string,
  confirmPassword: string,
): AuthFormValidation {
  const normalizedEmail = email.trim().toLowerCase()
  if (!normalizedEmail || !password) {
    return { email: normalizedEmail, error: 'Enter your email address and password.' }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { email: normalizedEmail, error: 'Enter a valid email address.' }
  }

  if (mode === 'signup' && password.length < 6) {
    return {
      email: normalizedEmail,
      error: 'Your password must be at least 6 characters long.',
    }
  }

  if (mode === 'signup' && password !== confirmPassword) {
    return { email: normalizedEmail, error: 'Your passwords do not match.' }
  }

  return { email: normalizedEmail, error: null }
}

export function AuthForm({ mode }: AuthFormProps) {
  const { signIn, signUp, isConfigured } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNotice(null)

    const validation = validateAuthForm(mode, email, password, confirmPassword)
    if (validation.error) {
      setError(validation.error)
      return
    }

    setIsSubmitting(true)
    try {
      const result =
        mode === 'signup'
          ? await signUp(validation.email, password)
          : await signIn(validation.email, password)

      if (result.error) {
        setError(result.error)
        return
      }

      if ('confirmationRequired' in result && result.confirmationRequired) {
        setNotice(
          'Your account has been created. Check your inbox for the confirmation link, then return here to sign in.',
        )
        return
      }

      navigate('/app', true)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthFormView
      confirmPassword={confirmPassword}
      email={email}
      error={error}
      isConfigured={isConfigured}
      isSubmitting={isSubmitting}
      mode={mode}
      notice={notice}
      onConfirmPasswordChange={setConfirmPassword}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmit={(event) => void handleSubmit(event)}
      password={password}
    />
  )
}
