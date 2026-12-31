export type Theme = 'light' | 'dark'
export type ThemePreference = Theme | 'system'

const STORAGE_KEY = 'theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

export function getThemePreference(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : 'system'
  } catch {
    // Storage can be blocked; follow the operating system.
    return 'system'
  }
}

function resolveTheme(preference: ThemePreference): Theme {
  if (preference !== 'system') return preference
  return window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light'
}

export function applyTheme(preference: ThemePreference) {
  const isDark = resolveTheme(preference) === 'dark'
  document.documentElement.classList.toggle('dark', isDark)
}

export function saveThemePreference(preference: ThemePreference) {
  applyTheme(preference)
  try {
    window.localStorage.setItem(STORAGE_KEY, preference)
  } catch {
    // The choice still applies until the page is closed.
  }
}

/** Applies the stored choice and keeps "system" in step with the operating system. */
export function startTheme() {
  applyTheme(getThemePreference())
  window
    .matchMedia?.(DARK_QUERY)
    .addEventListener('change', () => applyTheme(getThemePreference()))
}
