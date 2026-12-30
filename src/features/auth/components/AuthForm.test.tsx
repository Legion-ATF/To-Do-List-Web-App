import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthForm } from './components/AuthForm'
import { AuthProvider } from './hooks/AuthProvider'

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

function renderWithAuth(mode: 'login' | 'signup') {
  return render(
    <AuthProvider>
      <AuthForm mode={mode} />
    </AuthProvider>,
  )
}

describe('sign-in form', () => {
  it('signs in and navigates to the protected workspace', async () => {
    const user = userEvent.setup()
    mocks.signInWithPassword.mockResolvedValue({
      data: {
        user: { id: 'user-1', email: 'brian@example.com' },
        session: { access_token: 'test-token' },
      },
      error: null,
    })

    renderWithAuth('login')
    await user.type(screen.getByLabelText('Email address'), 'brian@example.com')
    await user.type(screen.getByLabelText('Password'), 'secure-pass')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(window.location.pathname).toBe('/app')
  })

  it('shows a useful message for invalid credentials', async () => {
    const user = userEvent.setup()
    mocks.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: 'Invalid login credentials' },
    })

    renderWithAuth('login')
    await user.type(screen.getByLabelText('Email address'), 'brian@example.com')
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The email or password is incorrect.',
    )
  })
})

describe('sign-up form', () => {
  it('asks a new user to confirm their email when Supabase returns no session', async () => {
    const user = userEvent.setup()

    renderWithAuth('signup')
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

    renderWithAuth('signup')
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
