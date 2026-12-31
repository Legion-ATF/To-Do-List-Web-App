import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRouter } from '../../../app/AppRouter'
import { AuthProvider, useAuth } from './AuthProvider'

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
}))

vi.mock('../../../lib/supabase', () => ({
  supabase: {
    auth: mocks,
  },
}))

function AuthStateText() {
  const { user, isLoading } = useAuth()
  if (isLoading) return <p>Loading session</p>
  return <p>{user?.email ?? 'Signed out'}</p>
}

function renderWithAuth(children: ReactNode) {
  return render(<AuthProvider>{children}</AuthProvider>)
}

afterEach(() => {
  window.history.replaceState(null, '', '/')
})

beforeEach(() => {
  vi.clearAllMocks()
  mocks.getSession.mockResolvedValue({ data: { session: null }, error: null })
  mocks.onAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: vi.fn() } },
  })
  mocks.signInWithPassword.mockResolvedValue({
    data: { user: null, session: null },
    error: null,
  })
  mocks.signUp.mockResolvedValue({
    data: {
      user: {
        id: 'user-1',
        identities: [{ identity_id: 'identity-1' }],
      },
      session: null,
    },
    error: null,
  })
  mocks.signOut.mockResolvedValue({ error: null })
})

describe('auth session handling', () => {
  it('restores a Supabase session when the app mounts', async () => {
    mocks.getSession.mockResolvedValue({
      data: {
        session: {
          user: { id: 'user-1', email: 'brian@example.com' },
        },
      },
      error: null,
    })

    renderWithAuth(<AuthStateText />)

    expect(await screen.findByText('brian@example.com')).toBeVisible()
  })

  it('redirects signed-out visitors away from the protected workspace', async () => {
    window.history.replaceState(null, '', '/app')

    renderWithAuth(<AppRouter />)

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeVisible()
    expect(window.location.pathname).toBe('/login')
  })

  it('signs out and returns the user to the sign-in page', async () => {
    const user = userEvent.setup()
    mocks.getSession.mockResolvedValue({
      data: {
        session: {
          user: { id: 'user-1', email: 'brian@example.com' },
        },
      },
      error: null,
    })

    renderWithAuth(<AppRouter />)
    await user.click(await screen.findByRole('button', { name: 'Account menu' }))
    await user.click(screen.getByRole('menuitem', { name: 'Sign out' }))

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeVisible()
    expect(mocks.signOut).toHaveBeenCalledOnce()
    expect(window.location.pathname).toBe('/login')
  })
})
