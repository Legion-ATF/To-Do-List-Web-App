import { useCallback } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../../../lib/supabase'
import { getFriendlyAuthError } from '../authErrors'
import type { AuthActionResult, SignUpResult } from '../types'

export function useAuthActions(setUser: Dispatch<SetStateAction<User | null>>) {
  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return {
          error:
            'Authentication is not configured. Add the Supabase URL and publishable key.',
        }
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
          error:
            'Authentication is not configured. Add the Supabase URL and publishable key.',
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
            error:
              'An account with this email may already exist. Try signing in instead.',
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
  }, [setUser])

  return { signIn, signUp, signOut }
}
