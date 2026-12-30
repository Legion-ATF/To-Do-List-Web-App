import { useSyncExternalStore } from 'react'
import type { AnchorHTMLAttributes, MouseEvent } from 'react'

const subscribeToPathname = (onStoreChange: () => void) => {
  window.addEventListener('popstate', onStoreChange)
  return () => window.removeEventListener('popstate', onStoreChange)
}

const getPathname = () => window.location.pathname

export function usePathname() {
  return useSyncExternalStore(subscribeToPathname, getPathname, () => '/')
}

export function navigate(path: string, replace = false) {
  if (typeof window === 'undefined') return

  const destination = new URL(path, window.location.origin)
  if (destination.origin !== window.location.origin) {
    throw new Error('Application navigation must stay on this origin.')
  }

  const nextPath = `${destination.pathname}${destination.search}${destination.hash}`
  if (window.location.pathname === destination.pathname) return

  if (replace) {
    window.history.replaceState(null, '', nextPath)
  } else {
    window.history.pushState(null, '', nextPath)
  }

  window.dispatchEvent(new Event('popstate'))
}

type RouteLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string
}

export function RouteLink({ to, onClick, children, ...props }: RouteLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }

    event.preventDefault()
    navigate(to)
  }

  return (
    <a href={to} {...props} onClick={handleClick}>
      {children}
    </a>
  )
}
