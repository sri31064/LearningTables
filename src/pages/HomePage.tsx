import { useState } from 'react'
import { StarsRow } from '@/components/StarsRow'
import { Mascot } from '@/components/Mascot'
import { Icon } from '@/components/Icon'
import { ProgressChart } from '@/components/ProgressChart'
import { AppLink } from '@/lib/router'
import { TABLE_NUMBERS } from '@/data/tables'
import {
  getMasteredCount,
  getOverallAccuracy,
  getTableMastery,
} from '@/lib/progress'
import type { Progress } from '@/types'

interface HomePageProps {
  progress: Progress
  profiles: Progress[]
  totalStars: number
  selectChild: (name: string) => void
}

const MODES = [
  {
    label: 'Learn',
    icon: 'book' as const,
    tone: 'yellow',
    step: 'Step 1',
    title: 'See the table',
    description: 'Explore each table, spot the pattern, and see every fact come to life.',
    action: 'Explore tables',
    to: '/learn',
  },
  {
    label: 'Practice',
    icon: 'pencil' as const,
    tone: 'mint',
    step: 'Step 2',
    title: 'Take your time',
    description: 'Friendly questions, helpful hints, and no timer. Mistakes are welcome!',
    action: 'Start practicing',
    to: '/practice',
  },
  {
    label: 'Challenge',
    icon: 'trophy' as const,
    tone: 'coral',
    step: 'Step 3',
    title: 'Beat the clock',
    description: 'Answer as many as you can, build a streak, and chase a new high score.',
    action: 'Take the challenge',
    to: '/challenge',
  },
]

export function HomePage({ progress, profiles, totalStars, selectChild }: HomePageProps) {
  const mastered = getMasteredCount(progress)
  const accuracy = getOverallAccuracy(progress)
  const name = progress.childName.trim()
  const [nameInput, setNameInput] = useState(progress.childName)
  const savedNames = profiles.map((profile) => profile.childName.trim()).filter(Boolean)

  const applyName = () => {
    const next = nameInput.trim()
    if (!next) return
    selectChild(next)
  }

  return (
    <div className="home-page">
      <section className="hero container" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-dot" /> Times tables made fun
          </p>
          <h1 id="home-title">
            {name ? (
              <>
                {name}&apos;s big numbers? <span className="hero-highlight">No problem!</span>
              </>
            ) : (
              <>
                Big numbers? <span className="hero-highlight">No problem!</span>
              </>
            )}
          </h1>
          <p className="hero-lede">
            Learn, practice, and conquer multiplication tables from 1 to 15 — one
            playful step at a time.
          </p>
          <div className="hero-actions">
            <AppLink to="/practice" className="btn btn-primary btn-lg">
              Start practicing <Icon name="arrow-right" size={20} />
            </AppLink>
            <AppLink to="/challenge" className="btn btn-secondary btn-lg">
              <Icon name="trophy" size={19} /> Take the challenge
            </AppLink>
          </div>
          <ul className="hero-perks" aria-label="What you get">
            <li>
              <Icon name="check" size={16} /> Tables 1–15
            </li>
            <li>
              <Icon name="lightbulb" size={16} /> Helpful hints
            </li>
            <li>
              <Icon name="star" size={16} filled /> Stars to collect
            </li>
          </ul>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="hero-art-blob" />
          <span className="hero-doodle hero-doodle-a">×</span>
          <span className="hero-doodle hero-doodle-b">+</span>
          <span className="hero-doodle hero-doodle-c">7</span>
          <div className="float-card float-card-a">7 × 8 = 56</div>
          <div className="float-card float-card-b">12 × 3 = 36</div>
          <div className="float-badge">
            <Icon name="star" size={26} filled />
            <span>
              Super
              <br />
              star!
            </span>
          </div>
          <Mascot className="hero-mascot" />
        </div>
      </section>

      <section className="section container" aria-labelledby="progress-title">
        <div className="section-heading progress-heading-row">
          <div>
            <h2 id="progress-title">Learning progress</h2>
            <p>See which tables feel easy and which ones need a little more practice.</p>
          </div>
          <div className="child-profile-controls">
            <label className="child-name-field">
              <span>Child&apos;s name</span>
              <div className="child-name-row">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(event) => setNameInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      applyName()
                    }
                  }}
                  placeholder="Type a child name"
                  maxLength={40}
                  aria-label="Child's name"
                />
                <button type="button" className="btn btn-secondary btn-sm" onClick={applyName}>
                  Show progress
                </button>
              </div>
            </label>
            {savedNames.length > 0 ? (
              <label className="child-name-field">
                <span>Saved children</span>
                <select
                  value={progress.childName}
                  onChange={(event) => {
                    setNameInput(event.target.value)
                    selectChild(event.target.value)
                  }}
                  aria-label="Select saved child"
                >
                  <option value="">Select a child</option>
                  {savedNames.map((savedName) => (
                    <option key={savedName} value={savedName}>
                      {savedName}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <p className="child-profile-note">
              {name ? `Showing progress for ${name}.` : 'Type a name and press “Show progress” to save/switch child profiles.'}
            </p>
          </div>
        </div>
        <ProgressChart progress={progress} />
      </section>

      <section className="section container" aria-labelledby="modes-title">
        <div className="section-heading">
          <div>
            <h2 id="modes-title">Choose your adventure</h2>
            <p>Three ways to become a times-table hero.</p>
          </div>
        </div>

        <div className="mode-grid">
          {MODES.map((mode) => (
            <AppLink
              key={mode.label}
              to={mode.to}
              className={`mode-card mode-${mode.tone}`}
            >
              <span className="mode-card-top">
                <span className="mode-icon">
                  <Icon name={mode.icon} size={28} />
                </span>
                <span className="mode-step">{mode.step}</span>
              </span>
              <h3>{mode.title}</h3>
              <p>{mode.description}</p>
              <span className="mode-action">
                {mode.action} <Icon name="arrow-right" size={18} />
              </span>
            </AppLink>
          ))}
        </div>
      </section>

      <section className="section container tables-section" aria-labelledby="tables-title">
        <div className="tables-heading">
          <div>
            <h2 id="tables-title">Pick a table to learn</h2>
            <p>Tap any number to explore its table. Collect 3 stars to master it!</p>
          </div>
          <div className="mastery-summary">
            <div className="mastery-summary-value">
              <strong>
                {mastered} <span>/ 15</span>
              </strong>
              <span>tables mastered</span>
            </div>
            <div
              className="mastery-bar"
              role="progressbar"
              aria-label="Tables mastered"
              aria-valuemin={0}
              aria-valuemax={15}
              aria-valuenow={mastered}
            >
              <span style={{ width: `${(mastered / 15) * 100}%` }} />
            </div>
            <p>
              {totalStars} stars · {progress.totalCorrect} correct answers · {accuracy}% accuracy
            </p>
          </div>
        </div>

        <div className="table-grid">
          {TABLE_NUMBERS.map((table) => {
            const mastery = getTableMastery(progress.tables[String(table)])
            const tone = table <= 5 ? 'coral' : table <= 10 ? 'teal' : 'purple'
            return (
              <AppLink
                to={`/learn/${table}`}
                key={table}
                className={`table-tile tone-${tone}${mastery.stars === 3 ? ' is-mastered' : ''}`}
                aria-label={`${table} times table. ${mastery.label}. ${mastery.stars} of 3 stars.`}
              >
                <span className="table-tile-top">
                  <span className="table-tile-number">{table}</span>
                  <span className="table-tile-times">×</span>
                </span>
                <span className="table-tile-bottom">
                  <span className="table-tile-status">{mastery.label}</span>
                  <StarsRow count={mastery.stars} size="small" label={`${mastery.stars} of 3 stars`} />
                </span>
              </AppLink>
            )
          })}
        </div>
      </section>
    </div>
  )
}
