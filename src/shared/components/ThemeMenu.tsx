import { Monitor, Moon, Sun } from 'lucide-react'
import { useId, useState } from 'react'
import { getThemePreference, saveThemePreference } from '../theme'
import type { ThemePreference } from '../theme'
import { useDismissableMenu } from '../useDismissableMenu'

const OPTIONS = [
  { value: 'system', label: 'System', Icon: Monitor },
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
] as const

export function ThemeMenu({ className = '' }: { className?: string }) {
  const [preference, setPreference] = useState<ThemePreference>(getThemePreference)
  const { isOpen, setIsOpen, containerRef, triggerRef } = useDismissableMenu()
  const panelId = useId()
  const current = OPTIONS.find((option) => option.value === preference) ?? OPTIONS[0]

  function choose(next: ThemePreference) {
    saveThemePreference(next)
    setPreference(next)
  }

  return (
    <div className={className}>
      <div className="relative" ref={containerRef}>
        <button
          aria-controls={panelId}
          aria-expanded={isOpen}
          aria-label={`Theme: ${current.label}`}
          className="icon-btn"
          onClick={() => setIsOpen((open) => !open)}
          ref={triggerRef}
          title={`Theme: ${current.label}`}
          type="button"
        >
          <current.Icon aria-hidden="true" size={20} />
        </button>

        {isOpen && (
          <fieldset className="account-menu-popover theme-popover" id={panelId}>
            <legend className="sr-only">Theme</legend>
            {OPTIONS.map(({ value, label, Icon }) => (
              <label className="theme-option" key={value}>
                <input
                  checked={preference === value}
                  name={panelId}
                  onChange={() => choose(value)}
                  type="radio"
                  value={value}
                />
                <Icon aria-hidden="true" size={16} />
                {label}
              </label>
            ))}
          </fieldset>
        )}
      </div>
    </div>
  )
}
