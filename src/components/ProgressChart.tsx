import { TABLE_NUMBERS } from '@/data/tables'
import { getTableAccuracy, getTableMastery, getTableStats } from '@/lib/progress'
import type { Progress } from '@/types'

interface ProgressChartProps {
  progress: Progress
}

export function ProgressChart({ progress }: ProgressChartProps) {
  return (
    <div className="progress-chart card" aria-label="Progress chart by times table">
      <div className="progress-chart-head">
        <div>
          <p className="card-kicker">Progress chart</p>
          <h3>How each table is going</h3>
          <p>Each bar shows accuracy for that table. Practice more to grow the weaker ones.</p>
        </div>
        <div className="chart-legend" aria-label="Chart legend">
          <span><i className="legend-dot legend-low" /> Needs practice</span>
          <span><i className="legend-dot legend-mid" /> Getting there</span>
          <span><i className="legend-dot legend-high" /> Strong</span>
        </div>
      </div>

      <div className="chart-grid" role="list" aria-label="Accuracy by table">
        {TABLE_NUMBERS.map((table) => {
          const stats = getTableStats(progress, table)
          const accuracy = getTableAccuracy(stats)
          const mastery = getTableMastery(stats)
          const tone = mastery.stars >= 3 ? 'high' : mastery.stars >= 2 ? 'mid' : 'low'
          const label = `${table} times table: ${accuracy}% accuracy, ${stats.correct} of ${stats.attempts} correct`

          return (
            <div className="chart-col" role="listitem" key={table} aria-label={label}>
              <div className="chart-value">{stats.attempts === 0 ? '—' : `${accuracy}%`}</div>
              <div className="chart-track" aria-hidden="true">
                <div
                  className={`chart-fill chart-fill-${tone}`}
                  style={{ height: `${stats.attempts === 0 ? 6 : Math.max(8, accuracy)}%` }}
                >
                  {stats.attempts === 0 ? <span className="chart-empty-dot" /> : null}
                </div>
              </div>
              <div className="chart-label">{table}×</div>
              <div className="chart-meta">{stats.correct}/{stats.attempts}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
