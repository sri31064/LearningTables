import { Icon } from '@/components/Icon'

interface StarsRowProps {
  count: number
  total?: number
  size?: 'small' | 'medium' | 'large'
  label?: string
}

export function StarsRow({
  count,
  total = 3,
  size = 'medium',
  label,
}: StarsRowProps) {
  return (
    <span
      className={`stars stars-${size}`}
      role="img"
      aria-label={label ?? `${count} of ${total} stars`}
    >
      {Array.from({ length: total }, (_, index) => (
        <Icon
          key={index}
          name="star"
          size={size === 'large' ? 30 : size === 'medium' ? 18 : 14}
          filled={index < count}
          className={index < count ? 'is-filled' : undefined}
        />
      ))}
    </span>
  )
}
