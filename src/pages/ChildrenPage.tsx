import { AppLink } from '@/lib/router'
import { Icon } from '@/components/Icon'
import { CHALLENGE_LEVELS } from '@/data/challenges'
/* challenge totals helper not needed for average rating */
import type { Progress } from '@/types'

interface ChildrenPageProps {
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

function starsForRecord(accuracy: number, gamesPlayed: number): number {
  if (gamesPlayed === 0) return 0
  if (accuracy >= 90) return 3
  if (accuracy >= 70) return 2
  return 1
}

export function ChildrenPage({ progress, profiles }: ChildrenPageProps) {
  const namedProfiles = profiles.filter((profile) => profile.childName.trim().length > 0)

  return (
    <div className="page container">
      <AppLink to="/progress" className="back-link">
        <Icon name="arrow-left" size={17} /> Progress
      </AppLink>

      <div className="page-heading">
        <div>
          <p className="eyebrow">All children</p>
          <h1>Challenge star ratings</h1>
          <p>Compare every saved child by Sprout, Star, and Champion challenge performance.</p>
        </div>
      </div>

      {namedProfiles.length === 0 ? (
        <div className="card" style={{ padding: 24 }}>
          <p>No named child profiles yet. Add a child name on the Home page to track progress separately.</p>
        </div>
      ) : (
        <div className="card children-summary-card">
          <div className="children-summary-table-wrap">
            <table className="children-summary-table">
              <thead>
                <tr>
                  <th>Child</th>
                  {CHALLENGE_LEVELS.map((level) => (
                    <th key={level.id}>{level.name}</th>
                  ))}
                  <th>Overall (avg)</th>
                </tr>
              </thead>
              <tbody>
                {namedProfiles.map((profile) => {
                  const childLevelAccuracies = CHALLENGE_LEVELS.map((level) => {
                    const record = profile.challenge[level.id]
                    return record.totalAnswered > 0
                      ? Math.round((record.totalCorrect / record.totalAnswered) * 100)
                      : 0
                  })
                  const overall = Math.round(
                    childLevelAccuracies.reduce((sum, value) => sum + value, 0) /
                      childLevelAccuracies.length,
                  )
                  const anyPlayed = CHALLENGE_LEVELS.some(
                    (level) => profile.challenge[level.id].gamesPlayed > 0,
                  )
                  const overallRating = gradeForAccuracy(overall, anyPlayed ? 1 : 0)

                  return (
                    <tr key={profile.childName} className={profile.childName === progress.childName ? 'is-active' : ''}>
                      <td>
                        <strong>{profile.childName}</strong>
                        {profile.childName === progress.childName ? <span className="current-child-pill">Current</span> : null}
                      </td>
                      {CHALLENGE_LEVELS.map((level) => {
                        const record = profile.challenge[level.id]
                        const accuracy = record.totalAnswered > 0
                          ? Math.round((record.totalCorrect / record.totalAnswered) * 100)
                          : 0
                        const stars = starsForRecord(accuracy, record.gamesPlayed)
                        const rating = gradeForAccuracy(accuracy, record.gamesPlayed)
                        return (
                          <td key={level.id}>
                            <div className="child-rating-cell">
                              <span className="child-stars" aria-label={`${stars} stars`}>
                                {'★'.repeat(stars)}{'☆'.repeat(3 - stars)}
                              </span>
                              <span className="child-grade">{rating.grade}</span>
                              <span className="child-accuracy">{record.gamesPlayed > 0 ? `${accuracy}%` : '—'}</span>
                            </div>
                          </td>
                        )
                      })}
                      <td>
                        <div className="child-rating-cell">
                          <span className="child-stars" aria-label={`${starsForRecord(overall, anyPlayed ? 1 : 0)} stars`}>
                            {'★'.repeat(starsForRecord(overall, anyPlayed ? 1 : 0))}{'☆'.repeat(3 - starsForRecord(overall, anyPlayed ? 1 : 0))}
                          </span>
                          <span className="child-grade">{overallRating.grade}</span>
                          <span className="child-accuracy">{anyPlayed ? `${overall}%` : '—'}</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="children-summary-note">Overall is the average of Sprout, Star, and Champion accuracy.</p>
    </div>
  )
}
