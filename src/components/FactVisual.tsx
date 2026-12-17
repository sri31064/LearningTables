import { MAX_MULTIPLIER } from '@/data/tables'
import { skipCount } from '@/lib/quiz'

interface FactVisualProps {
  table: number
  multiplier: number
  compact?: boolean
  hideAnswer?: boolean
}

/** Shows a multiplication fact as equal groups plus the skip-count pattern. */
export function FactVisual({
  table,
  multiplier,
  compact = false,
  hideAnswer = false,
}: FactVisualProps) {
  const columns = Math.min(table, 5)
  const steps = compact
    ? Math.min(MAX_MULTIPLIER, Math.max(multiplier + 1, 4))
    : MAX_MULTIPLIER
  const values = skipCount(table, steps)
  const groupWord = multiplier === 1 ? 'group' : 'groups'

  return (
    <div className={`fact-visual${compact ? ' fact-visual-compact' : ''}`}>
      <div className="fact-visual-caption">
        <span>
          {multiplier} {groupWord} of {table}
        </span>
        <strong>{hideAnswer ? '= ?' : `= ${table * multiplier}`}</strong>
      </div>

      <div className="dot-groups" aria-hidden="true">
        {Array.from({ length: multiplier }, (_, groupIndex) => (
          <div
            className="dot-group"
            key={groupIndex}
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: table }, (_, dotIndex) => (
              <span className="dot" key={dotIndex} />
            ))}
          </div>
        ))}
      </div>

      {!hideAnswer ? (
        <div className="skip-count">
          <span className="skip-count-label">Skip count by {table}</span>
          <div className="skip-chips" aria-label={`First ${steps} multiples of ${table}`}>
            {values.map((value, index) => (
              <span
                className={`skip-chip${index + 1 === multiplier ? ' is-active' : ''}`}
                key={value}
              >
                {value}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
