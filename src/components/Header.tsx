import { AppLink } from '@/lib/router'
import { Icon, type IconName } from '@/components/Icon'
import type { Route } from '@/lib/router'

const NAV_ITEMS: Array<{ label: string; to: string; icon: IconName; name: Route['name'] }> = [
  { label: 'Home', to: '/', icon: 'home', name: 'home' },
  { label: 'Learn', to: '/learn', icon: 'book', name: 'learn' },
  { label: 'Practice', to: '/practice', icon: 'pencil', name: 'practice' },
  { label: 'Challenge', to: '/challenge', icon: 'trophy', name: 'challenge' },
  { label: 'Progress', to: '/progress', icon: 'star', name: 'progress' },
  { label: 'Children', to: '/children', icon: 'trophy', name: 'children' },
]

interface HeaderProps {
  active: Route['name']
  stars: number
}

export function Header({ active, stars }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <AppLink to="/" className="brand" aria-label="Learning Tables home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
            <span>×</span>
          </span>
          <span className="brand-copy">
            <strong>Learning Tables</strong>
            <small>Multiply with confidence</small>
          </span>
        </AppLink>

        <nav className="desktop-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <AppLink
              key={item.name}
              to={item.to}
              className={`nav-link${active === item.name ? ' is-active' : ''}`}
              aria-current={active === item.name ? 'page' : undefined}
            >
              {item.label}
            </AppLink>
          ))}
        </nav>

        <div className="header-stars" title={`${stars} stars earned`}>
          <Icon name="star" size={18} filled />
          <strong>{stars}</strong>
          <span className="sr-only">stars earned</span>
        </div>
      </div>
    </header>
  )
}

export function MobileNav({ active }: { active: Route['name'] }) {
  return (
    <nav className="mobile-nav" aria-label="Main navigation">
      <div className="mobile-nav-inner">
        {NAV_ITEMS.map((item) => (
          <AppLink
            key={item.name}
            to={item.to}
            className={`mobile-nav-item${active === item.name ? ' is-active' : ''}`}
            aria-current={active === item.name ? 'page' : undefined}
          >
            <Icon name={item.icon} size={22} />
            <span>{item.label}</span>
          </AppLink>
        ))}
      </div>
    </nav>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <span>Made for curious minds.</span>
        <span>Learn a little. Play a lot. Multiply!</span>
      </div>
    </footer>
  )
}
