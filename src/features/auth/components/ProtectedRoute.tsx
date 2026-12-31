import { useEffect } from 'react'
import type { PropsWithChildren } from 'react'
import { navigate } from '../../../app/navigation'
import { useAuth } from '../hooks/AuthProvider'

export function AuthLoadingScreen() {
  return (
    <main
      aria-live="polite"
      className="text-muted grid min-h-screen place-items-center px-5 text-sm"
    >
      Restoring your session…
    </main>
  )
}

export function ProtectedRoute({ children }: PropsWithChildren) {
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading && !user) navigate('/login', true)
  }, [isLoading, user])

  if (isLoading || !user) return <AuthLoadingScreen />
  return children
}

export function PublicOnlyRoute({ children }: PropsWithChildren) {
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading && user) navigate('/app', true)
  }, [isLoading, user])

  if (isLoading || user) return <AuthLoadingScreen />
  return children
}
