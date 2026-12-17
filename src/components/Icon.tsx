import type { ReactNode } from 'react'

export type IconName =
  | 'home'
  | 'book'
  | 'pencil'
  | 'trophy'
  | 'star'
  | 'clock'
  | 'flame'
  | 'check'
  | 'x'
  | 'arrow-right'
  | 'arrow-left'
  | 'lightbulb'
  | 'speaker'
  | 'play'
  | 'sprout'
  | 'refresh'
  | 'bolt'

const ICON_PATHS: Record<IconName, ReactNode> = {
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V21h13V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.5C10.2 5 8 4.5 4.5 4.5v13c3.5 0 5.7.5 7.5 2 1.8-1.5 4-2 7.5-2v-13c-3.5 0-5.7.5-7.5 2Z" />
      <path d="M12 6.5v13" />
    </>
  ),
  pencil: (
    <>
      <path d="m4 20 4.5-1 10.2-10.2a2.1 2.1 0 0 0-3-3L5.5 16Z" />
      <path d="m14.5 6.5 3 3" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0Z" />
      <path d="M8 5H5v2a3 3 0 0 0 3 3" />
      <path d="M16 5h3v2a3 3 0 0 1-3 3" />
      <path d="M12 13v4" />
      <path d="M8 21h8" />
      <path d="M10 17h4v4h-4z" />
    </>
  ),
  star: <path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5.5l3.5 2" />
    </>
  ),
  flame: (
    <path d="M12.3 2.5c.6 3.4-1.3 4.6-2.8 6.1-1.7 1.7-3.5 3.6-3.5 7.1A6 6 0 0 0 18 15.7c0-3.2-1.6-5.3-3-6.7.2 2.2-.8 3.2-1.7 3.7.3-3.4-1.4-7.5-1-10.2Z" />
  ),
  check: <path d="m4.5 12.5 5 5L20 7" />,
  x: (
    <>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </>
  ),
  'arrow-right': (
    <>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  'arrow-left': (
    <>
      <path d="M20 12H5" />
      <path d="m11 6-6 6 6 6" />
    </>
  ),
  lightbulb: (
    <>
      <path d="M9 18h6" />
      <path d="M10 21h4" />
      <path d="M8.5 15.5a6 6 0 1 1 7 0c-.8.6-1.3 1.4-1.4 2.5h-4.2c-.1-1.1-.6-1.9-1.4-2.5Z" />
    </>
  ),
  speaker: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9Z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7" />
      <path d="M19 6a8.5 8.5 0 0 1 0 12" />
    </>
  ),
  play: <path d="m8 5 11 7-11 7Z" />,
  sprout: (
    <>
      <path d="M12 21v-8" />
      <path d="M12 14c-4.5 0-7-2.6-7-6.5 4.5 0 7 2.6 7 6.5Z" />
      <path d="M12 16c4.5 0 7-2.6 7-6.5-4.5 0-7 2.6-7 6.5Z" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 0 0-14-4.5L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14 4.5L20 16" />
      <path d="M20 20v-4h-4" />
    </>
  ),
  bolt: <path d="M13.5 2 5 13h6l-1 9 9-12h-6Z" />,
}

interface IconProps {
  name: IconName
  size?: number
  className?: string
  filled?: boolean
  strokeWidth?: number
}

export function Icon({
  name,
  size = 20,
  className,
  filled = false,
  strokeWidth = 2.1,
}: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled && name === 'star' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICON_PATHS[name]}
    </svg>
  )
}
