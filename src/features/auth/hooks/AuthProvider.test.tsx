import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRouter } from '../../../app/AppRouter'
import { AuthForm } from '../components/AuthForm'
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

describe('AuthProvider and email/password forms', () => {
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

  it('signs in and navigates to the protected workspace', async () => {
    const user = userEvent.setup()
    mocks.signInWithPassword.mockResolvedValue({
      data: {
        user: { id: 'user-1', email: 'brian@example.com' },
        session: { access_token: 'test-token' },
      },
      error: null,
    })

    renderWithAuth(<AuthForm mode="login" />)
    await user.type(screen.getByLabelText('Email address'), 'brian@example.com')
    await user.type(screen.getByLabelText('Password'), 'secure-pass')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(window.location.pathname).toBe('/app')
  })

  it('shows a useful message for invalid login credentials', async () => {
    const user = userEvent.setup()
    mocks.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: 'Invalid login credentials' },
    })

    renderWithAuth(<AuthForm mode="login" />)
    await user.type(screen.getByLabelText('Email address'), 'brian@example.com')
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The email or password is incorrect.',
    )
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
    await user.click(await screen.findByRole('button', { name: 'Sign out' }))

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeVisible()
    expect(mocks.signOut).toHaveBeenCalledOnce()
    expect(window.location.pathname).toBe('/login')
  })

  it('asks a new user to confirm their email when Supabase returns no session', async () => {
    const user = userEvent.setup()

    renderWithAuth(<AuthForm mode="signup" />)
    await user.type(screen.getByLabelText('Email address'), 'new@example.com')
    await user.type(screen.getByLabelText('Password'), 'secure-pass')
    await user.type(screen.getByLabelText('Confirm password'), 'secure-pass')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Check your inbox for the confirmation link',
    )
    expect(mocks.signUp).toHaveBeenCalledWith({
      email: 'new@example.com',
      password: 'secure-pass',
    })
  })

  it('validates password confirmation before calling Supabase', async () => {
    const user = userEvent.setup()

    renderWithAuth(<AuthForm mode="signup" />)
    await user.type(screen.getByLabelText('Email address'), 'new@example.com')
    await user.type(screen.getByLabelText('Password'), 'secure-pass')
    await user.type(screen.getByLabelText('Confirm password'), 'different-pass')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Your passwords do not match.',
    )
    expect(mocks.signUp).not.toHaveBeenCalled()
  })
})
