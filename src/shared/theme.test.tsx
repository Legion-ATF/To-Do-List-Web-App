import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ThemeMenu } from './components/ThemeMenu'
import { startTheme } from './theme'

function stubSystemTheme(initiallyDark: boolean) {
  const query = {
    matches: initiallyDark,
    listener: () => {},
    addEventListener: (_: string, listener: () => void) => {
      query.listener = listener
    },
  }
  vi.stubGlobal('matchMedia', () => query)
  return (dark: boolean) => {
    query.matches = dark
    query.listener()
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  window.localStorage.clear()
  document.documentElement.classList.remove('dark')
})

describe('theme preference', () => {
  it('follows the system by default, including later changes', () => {
    const setSystemDark = stubSystemTheme(true)
    startTheme()
    expect(document.documentElement).toHaveClass('dark')

    setSystemDark(false)
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('keeps an explicit choice and can return to the system setting', async () => {
    const setSystemDark = stubSystemTheme(false)
    const user = userEvent.setup()
    startTheme()
    render(<ThemeMenu />)

    await user.click(screen.getByRole('button', { name: 'Theme: System' }))
    await user.click(screen.getByRole('radio', { name: 'Dark' }))
    setSystemDark(false)
    expect(document.documentElement).toHaveClass('dark')
    expect(window.localStorage.getItem('theme')).toBe('dark')

    await user.click(screen.getByRole('radio', { name: 'System' }))
    expect(document.documentElement).not.toHaveClass('dark')
    expect(screen.getByRole('button', { name: 'Theme: System' })).toBeVisible()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('radio')).not.toBeInTheDocument()
  })
})
