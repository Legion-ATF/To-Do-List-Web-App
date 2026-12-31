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
      className={`grid size-10 shrink-0 place-items-center rounded-xl border border-stone-300 bg-white text-slate-700 hover:bg-stone-100 ${className}`}
      onClick={toggle}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      type="button"
    >
      <span aria-hidden="true">{isDark ? '☀' : '☾'}</span>
    </button>
  )
}
