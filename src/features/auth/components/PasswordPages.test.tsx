import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ForgotPasswordPage } from './ForgotPasswordPage'
import { ResetPasswordPage } from './ResetPasswordPage'

const auth = vi.hoisted(() => ({
  user: null as { id: string } | null,
  isLoading: false,
  isConfigured: true,
  requestPasswordReset: vi.fn(),
  updatePassword: vi.fn(),
}))

vi.mock('../hooks/AuthProvider', () => ({ useAuth: () => auth }))

beforeEach(() => {
  auth.user = null
  auth.requestPasswordReset.mockReset().mockResolvedValue({ error: null })
  auth.updatePassword.mockReset().mockResolvedValue({ error: null })
})

describe('password reset', () => {
  it('requests a link without revealing whether the account exists', async () => {
    const user = userEvent.setup()
    render(<ForgotPasswordPage />)

    await user.type(screen.getByLabelText('Email address'), ' Me@Example.test ')
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))

    expect(auth.requestPasswordReset).toHaveBeenCalledWith('me@example.test')
    expect(screen.getByRole('status')).toHaveTextContent('If an account exists')
  })

  it('rejects an expired link', () => {
    render(<ResetPasswordPage />)
    expect(screen.getByRole('alert')).toHaveTextContent('invalid or has expired')
  })

  it('requires matching passwords before updating', async () => {
    auth.user = { id: 'me' }
    const user = userEvent.setup()
    render(<ResetPasswordPage />)

    await user.type(screen.getByLabelText('New password'), 'secret-one')
    await user.type(screen.getByLabelText('Confirm new password'), 'secret-two')
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(screen.getByRole('alert')).toHaveTextContent('do not match')
    expect(auth.updatePassword).not.toHaveBeenCalled()
  })
})
