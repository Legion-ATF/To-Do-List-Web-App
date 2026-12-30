import { useEffect } from 'react'
import type { PropsWithChildren } from 'react'
import { navigate } from '../../../app/navigation'
import { useAuth } from '../hooks/AuthProvider'

export function AuthLoadingScreen() {
  return (
    <main
      aria-live="polite"
      className="grid min-h-screen place-items-center bg-stone-50 px-5 text-sm text-slate-600"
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
