import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { PropsWithChildren } from 'react'
import { supabase } from '../../../lib/supabase'
import { getFriendlyAuthError } from '../utils/authErrors'
import type {
  AuthActionResult,
  AuthContextValue,
  SignUpResult,
} from '../types'

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthContextValue['user']>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    if (!supabase) {
      setIsLoading(false)
      return () => {
        isMounted = false
      }
    }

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

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { error: 'Authentication is not configured. Add the Supabase URL and publishable key.' }
      }

      try {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        return { error: error ? getFriendlyAuthError(error) : null }
      } catch (error) {
        return { error: getFriendlyAuthError(error) }
      }
    },
    [],
  )

  const signUp = useCallback(
    async (email: string, password: string): Promise<SignUpResult> => {
      if (!supabase) {
        return {
          error: 'Authentication is not configured. Add the Supabase URL and publishable key.',
          confirmationRequired: false,
        }
      }

      try {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) {
          return {
            error: getFriendlyAuthError(error),
            confirmationRequired: false,
          }
        }

        if (data.user?.identities?.length === 0) {
          return {
            error: 'An account with this email may already exist. Try signing in instead.',
            confirmationRequired: false,
          }
        }

        return {
          error: null,
          confirmationRequired: !data.session,
        }
      } catch (error) {
        return {
          error: getFriendlyAuthError(error),
          confirmationRequired: false,
        }
      }
    },
    [],
  )

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) return { error: null }

    try {
      const { error } = await supabase.auth.signOut()
      if (error) return { error: getFriendlyAuthError(error) }
      setUser(null)
      return { error: null }
    } catch (error) {
      return { error: getFriendlyAuthError(error) }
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
    }),
    [user, isLoading, signIn, signUp, signOut],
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
