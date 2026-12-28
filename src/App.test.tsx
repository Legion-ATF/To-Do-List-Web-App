import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the project foundation and backend setup guidance', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'Make space for what matters.' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Backend configuration' }),
    ).toBeInTheDocument()
  })
})
