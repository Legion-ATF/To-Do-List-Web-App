import { useState } from 'react'
import type { FormEvent } from 'react'
import { navigate } from '../../../app/navigation'
import { useAuth } from '../hooks/AuthProvider'
import { AuthFormView } from './AuthFormView'

type AuthMode = 'login' | 'signup'

interface AuthFormProps {
  mode: AuthMode
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function AuthForm({ mode }: AuthFormProps) {
  const { signIn, signUp, isConfigured } = useAuth()
  const isSignUp = mode === 'signup'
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

    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail || !password) {
      setError('Enter your email address and password.')
      return
    }

    if (!isValidEmail(normalizedEmail)) {
      setError('Enter a valid email address.')
      return
    }

    if (isSignUp && password.length < 6) {
      setError('Your password must be at least 6 characters long.')
      return
    }

    if (isSignUp && password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      if (isSignUp) {
        const result = await signUp(normalizedEmail, password)
        if (result.error) {
          setError(result.error)
        } else if (result.confirmationRequired) {
          setNotice(
            'Your account has been created. Check your inbox for the confirmation link, then return here to sign in.',
          )
        } else {
          navigate('/app', true)
        }
      } else {
        const result = await signIn(normalizedEmail, password)
        if (result.error) {
          setError(result.error)
        } else {
          navigate('/app', true)
        }
      }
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
