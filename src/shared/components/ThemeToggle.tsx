import { useState } from 'react'
import { getTheme, saveTheme } from '../theme'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setTheme] = useState(getTheme)
  const isDark = theme === 'dark'

  function toggle() {
    const next = isDark ? 'light' : 'dark'
    saveTheme(next)
    setTheme(next)
  }

  return (
    <button
      aria-label="Dark mode"
      aria-pressed={isDark}
      className={`app-icon-button ${className}`}
      onClick={toggle}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      type="button"
    >
      <span aria-hidden="true" className="text-base">
        {isDark ? '☀' : '☾'}
      </span>
    </button>
  )
}
