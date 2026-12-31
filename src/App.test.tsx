import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('./lib/supabase', () => ({
  supabase: null,
}))

import App from './App'

describe('App authentication entry point', () => {
  it('renders sign-in and explains missing Supabase configuration', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
    expect(screen.getByLabelText('Email address')).toBeVisible()
    expect(screen.getByLabelText('Password')).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Authentication is not configured yet',
    )
  })
})
