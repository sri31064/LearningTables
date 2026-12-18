import { AppLink } from '@/lib/router'
import { Icon } from '@/components/Icon'
import { ProgressChart } from '@/components/ProgressChart'
import { CHALLENGE_LEVELS } from '@/data/challenges'
import { getChallengeTotals, getMasteredCount, getOverallAccuracy, getTableStats, getTableAccuracy } from '@/lib/progress'
import { TABLE_NUMBERS } from '@/data/tables'
import type { Progress } from '@/types'

interface ProgressPageProps {
  progress: Progress
  profiles: Progress[]
}


function gradeForAccuracy(accuracy: number, gamesPlayed: number): { grade: string; label: string } {
  if (gamesPlayed === 0) return { grade: '—', label: 'Not tried yet' }
  if (accuracy >= 95) return { grade: 'A+', label: 'Excellent' }
  if (accuracy >= 90) return { grade: 'A', label: 'Amazing' }
  if (accuracy >= 80) return { grade: 'B', label: 'Very good' }
  if (accuracy >= 70) return { grade: 'C', label: 'Good progress' }
  if (accuracy >= 50) return { grade: 'D', label: 'Keep practicing' }
  return { grade: 'E', label: 'Needs more practice' }
}

export function ProgressPage({ progress, profiles }: ProgressPageProps) {
  void profiles
  const name = progress.childName.trim() || 'This child'
  const totals = getChallengeTotals(progress)
  const levelAccuracies = CHALLENGE_LEVELS.map((level) => {
    const record = progress.challenge[level.id]
    return record.totalAnswered > 0
      ? Math.round((record.totalCorrect / record.totalAnswered) * 100)
      : 0
  })
  const overallAccuracy = Math.round(
    levelAccuracies.reduce((sum, value) => sum + value, 0) / levelAccuracies.length,
  )
  const mastered = getMasteredCount(progress)
  const practiceAccuracy = getOverallAccuracy(progress)
  const weakest = [...TABLE_NUMBERS]
    .map((table) => {
      const stats = getTableStats(progress, table)
      return { table, accuracy: getTableAccuracy(stats), attempts: stats.attempts }
    })
    .filter((entry) => entry.attempts > 0)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
    .slice(0, 3)

  return (
    <div className="page container progress-page">
      <AppLink to="/" className="back-link">
        <Icon name="arrow-left" size={17} /> Home
      </AppLink>

      <div className="page-heading">
        <div>
          <p className="eyebrow">Progress summary</p>
          <h1>{name}&apos;s learning progress</h1>
          <p>See practice and challenge progress for the selected child. Switch child on the Home page.</p>
        </div>
      </div>

      <div className="summary-stats-grid">
        <div className="card summary-stat">
          <span className="summary-stat-label">Tables mastered</span>
          <strong>{mastered}<small>/15</small></strong>
        </div>
        <div className="card summary-stat">
          <span className="summary-stat-label">Practice accuracy</span>
          <strong>{practiceAccuracy}%</strong>
        </div>
        <div className="card summary-stat">
          <span className="summary-stat-label">Challenge games</span>
          <strong>{totals.gamesPlayed}</strong>
        </div>
        <div className="card summary-stat">
          <span className="summary-stat-label">Challenge accuracy</span>
          <strong>{overallAccuracy}%</strong>
        </div>
      </div>

      <section className="section" aria-labelledby="challenge-summary-title" style={{ marginTop: 28 }}>
        <div className="section-heading">
          <div>
            <h2 id="challenge-summary-title">Challenge progress</h2>
            <p>Ratings are based on challenge accuracy and consistency.</p>
          </div>
        </div>

        <div className="challenge-summary-grid">
          {CHALLENGE_LEVELS.map((level) => {
            const record = progress.challenge[level.id]
            const accuracy = record.totalAnswered > 0
              ? Math.round((record.totalCorrect / record.totalAnswered) * 100)
              : 0
            const rating = gradeForAccuracy(accuracy, record.gamesPlayed)
            return (
              <article className={`card challenge-summary-card level-${level.tone}`} key={level.id}>
                <div className="challenge-summary-top">
                  <span className={`level-chip level-chip-${level.tone}`}>
                    <Icon name={level.icon} size={16} /> {level.name}
                  </span>
                  <span className={`grade-badge grade-${rating.grade.replace('+', 'plus')}`}>
                    {rating.grade}
                  </span>
                </div>
                <h3>{level.description}</h3>
                <p className="challenge-summary-rating">{rating.label}</p>
                <dl className="challenge-summary-stats">
                  <div><dt>Games played</dt><dd>{record.gamesPlayed}</dd></div>
                  <div><dt>High score</dt><dd>{record.highScore}</dd></div>
                  <div><dt>Best streak</dt><dd>{record.bestStreak}</dd></div>
                  <div><dt>Accuracy</dt><dd>{accuracy}%</dd></div>
                  <div><dt>Correct answers</dt><dd>{record.totalCorrect}/{record.totalAnswered}</dd></div>
                  <div><dt>Last game</dt><dd>{record.gamesPlayed > 0 ? `${record.lastAccuracy}%` : '—'}</dd></div>
                </dl>
              </article>
            )
          })}
        </div>
      </section>

      <section className="section" aria-labelledby="all-children-title" style={{ marginTop: 28 }}>
        <div className="section-heading">
          <div>
            <h2 id="all-children-title">All children summary</h2>
            <p>See challenge star ratings for every saved child on a separate page.</p>
          </div>
          <AppLink to="/children" className="btn btn-secondary">
            View all children <Icon name="arrow-right" size={18} />
          </AppLink>
        </div>
      </section>

      <section className="section" aria-labelledby="tables-progress-title" style={{ marginTop: 28 }}>
        <div className="section-heading">
          <div>
            <h2 id="tables-progress-title">Table-by-table progress</h2>
            <p>
              {weakest.length > 0
                ? `Focus next: ${weakest.map((entry) => `${entry.table}× (${entry.accuracy}%)`).join(', ')}.`
                : 'Start practicing to build table-by-table progress.'}
            </p>
          </div>
        </div>
        <ProgressChart progress={progress} />
      </section>
    </div>
  )
}
