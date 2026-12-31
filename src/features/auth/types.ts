import type { User } from '@supabase/supabase-js'

export interface AuthActionResult {
  error: string | null
}

export interface SignUpResult extends AuthActionResult {
  confirmationRequired: boolean
}

export interface AuthContextValue {
  user: User | null
  isLoading: boolean
  isConfigured: boolean
  signIn: (email: string, password: string) => Promise<AuthActionResult>
  signUp: (email: string, password: string) => Promise<SignUpResult>
  signOut: () => Promise<AuthActionResult>
  requestPasswordReset: (email: string) => Promise<AuthActionResult>
  updatePassword: (password: string) => Promise<AuthActionResult>
}
