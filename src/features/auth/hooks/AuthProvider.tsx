import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { supabase } from '../../../lib/supabase'
import type { AuthContextValue } from '../types'
import { useAuthActions } from './useAuthActions'

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthContextValue['user']>(null)
  const [isLoading, setIsLoading] = useState(Boolean(supabase))
  const actions = useAuthActions(setUser)
  const { signIn, signUp, signOut, requestPasswordReset, updatePassword } = actions

  useEffect(() => {
    let isMounted = true
    if (!supabase) return

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return
        setUser(error ? null : (data.session?.user ?? null))
        setIsLoading(false)
      })
      .catch(() => {
        if (!isMounted) return
        setUser(null)
        setIsLoading(false)
      })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isConfigured: Boolean(supabase),
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
    }),
    [user, isLoading, signIn, signUp, signOut, requestPasswordReset, updatePassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.')
  }
  return context
}
