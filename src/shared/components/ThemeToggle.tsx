import { Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { getTheme, saveTheme } from '../theme'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setTheme] = useState(getTheme)
  const isDark = theme === 'dark'
  const Icon = isDark ? Sun : Moon

  function toggle() {
    const next = isDark ? 'light' : 'dark'
    saveTheme(next)
    setTheme(next)
  }

  return (
    <button
      aria-label="Dark mode"
      aria-pressed={isDark}
      className={`icon-btn ${className}`}
      onClick={toggle}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      type="button"
    >
      <Icon aria-hidden="true" size={20} />
    </button>
  )
}
