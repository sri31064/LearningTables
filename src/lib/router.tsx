import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
} from 'react'
import { parseFocus } from '@/data/tables'
import type { FocusId } from '@/types'

export type Route =
  | { name: 'home' }
  | { name: 'learn'; table: number }
  | { name: 'practice'; focus: FocusId }
  | { name: 'challenge' }
  | { name: 'progress' }
  | { name: 'children' }

export function parseRoute(rawPath: string): Route {
  const path = rawPath.split('?')[0].split('#')[0]
  const segments = path.split('/').filter(Boolean)

  if (segments.length === 0) return { name: 'home' }

  if (segments[0] === 'learn') {
    const rawTable = segments[1]
    const table = rawTable ? Number(rawTable) : 1
    if (Number.isInteger(table) && table >= 1 && table <= 15) {
      return { name: 'learn', table }
    }
    return { name: 'learn', table: 1 }
  }

  if (segments[0] === 'practice') {
    return { name: 'practice', focus: parseFocus(segments[1]) }
  }

  if (segments[0] === 'challenge') {
    return { name: 'challenge' }
  }

  if (segments[0] === 'progress') {
    return { name: 'progress' }
  }

  if (segments[0] === 'children') {
    return { name: 'children' }
  }

  return { name: 'home' }
}

function currentPath(): string {
  const hash = window.location.hash
  if (hash.startsWith('#/')) return hash.slice(1)
  if (hash === '#' || hash === '') return '/'
  return '/'
}

export interface HashLocation {
  path: string
  nonce: number
}

export function useHashRouter(): {
  route: Route
  location: HashLocation
  navigate: (to: string) => void
} {
  const [location, setLocation] = useState<HashLocation>(() => ({
    path: currentPath(),
    nonce: 0,
  }))

  useEffect(() => {
    const syncFromLocation = () => {
      setLocation((previous) => {
        const nextPath = currentPath()
        // Ignore hashchange echoes for the exact entry we just pushed.
        if (nextPath === previous.path && window.location.hash === `#${previous.path}`) {
          return previous
        }
        return { path: nextPath, nonce: previous.nonce + 1 }
      })
    }

    window.addEventListener('hashchange', syncFromLocation)
    window.addEventListener('popstate', syncFromLocation)
    return () => {
      window.removeEventListener('hashchange', syncFromLocation)
      window.removeEventListener('popstate', syncFromLocation)
    }
  }, [])

  const navigate = useCallback((to: string) => {
    const normalized = to.startsWith('/') ? to : `/${to}`
    const targetHash = `#${normalized}`
    const currentHash = window.location.hash || '#/'

    if (currentHash === targetHash) {
      setLocation((previous) => ({ path: normalized, nonce: previous.nonce + 1 }))
      return
    }

    try {
      window.history.pushState(null, '', targetHash)
    } catch {
      window.location.hash = normalized
    }
    setLocation((previous) => ({ path: normalized, nonce: previous.nonce + 1 }))
  }, [])

  return { route: parseRoute(location.path), location, navigate }
}

export const NavigationContext = createContext<(to: string) => void>(() => {})

export interface AppLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string
}

/**
 * An internal link that keeps the hash URL in sync, supports open-in-new-tab,
 * and lets the app reset the current screen even when the link points to it.
 */
export function AppLink({ to, onClick, children, ...rest }: AppLinkProps) {
  const navigate = useContext(NavigationContext)

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (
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
    <a href={`#${to}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}
