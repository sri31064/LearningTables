import { useEffect, useRef, useState } from 'react'
import { AppLink } from '@/lib/router'
import { Icon } from '@/components/Icon'
import { Mascot } from '@/components/Mascot'
import { FactVisual } from '@/components/FactVisual'
import { StarsRow } from '@/components/StarsRow'
import { TABLE_NUMBERS, TABLE_TIPS } from '@/data/tables'
import { getTableMastery, getTableStats } from '@/lib/progress'
import type { Progress } from '@/types'

interface LearnPageProps {
  table: number
  progress: Progress
}

const MULTIPLIERS = Array.from({ length: 12 }, (_, index) => index + 1)

export function LearnPage({ table, progress }: LearnPageProps) {
  const [selected, setSelected] = useState(1)
  const [showAnswers, setShowAnswers] = useState(true)
  const [revealed, setRevealed] = useState<number[]>([])
  const pillsRef = useRef<HTMLDivElement>(null)
  const [canSpeak] = useState(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window,
  )
  const stats = getTableStats(progress, table)
  const mastery = getTableMastery(stats)
  const selectedProduct = table * selected
  const selectedRevealed = showAnswers || revealed.includes(selected)

  useEffect(() => {
    const scroller = pillsRef.current
    const active = scroller?.querySelector<HTMLElement>(`[data-table="${table}"]`)
    if (scroller && active) {
      scroller.scrollLeft = Math.max(
        0,
        active.offsetLeft - scroller.clientWidth / 2 + active.offsetWidth / 2,
      )
    }
  }, [pillsRef, table])

  useEffect(() => {
    return () => {
      if (canSpeak) window.speechSynthesis.cancel()
    }
  }, [canSpeak])

  const chooseMultiplier = (multiplier: number) => {
    setSelected(multiplier)
    if (!showAnswers && !revealed.includes(multiplier)) {
      setRevealed((current) => [...current, multiplier])
    }
  }

  const toggleAnswers = () => {
    setShowAnswers((current) => !current)
    setRevealed([])
  }

  const speakFact = (multiplier: number) => {
    if (!canSpeak) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(
      `${table} times ${multiplier} equals ${table * multiplier}`,
    )
    utterance.rate = 0.9
    utterance.pitch = 1.05
    window.speechSynthesis.speak(utterance)
  }

  return (
    <div className="page container learn-page">
      <AppLink to="/" className="back-link">
        <Icon name="arrow-left" size={17} /> All tables
      </AppLink>

      <div className="page-heading learn-heading">
        <div>
          <p className="eyebrow">Learn mode</p>
          <h1>
            The <span className="accent-number">{table}</span> times table
          </h1>
          <p>Follow the pattern, picture each fact, and then try it yourself.</p>
        </div>
        <div className="table-progress-badge">
          <StarsRow
            count={mastery.stars}
            size="large"
            label={`${mastery.stars} of 3 stars for the ${table} times table`}
          />
          <span>
            {stats.correct} correct {stats.correct === 1 ? 'answer' : 'answers'} · {mastery.label}
          </span>
        </div>
      </div>

      <div className="table-pills-wrap">
        <div
          className="table-pills"
          data-table-scroller
          role="group"
          aria-label="Choose a times table"
          ref={pillsRef}
        >
          {TABLE_NUMBERS.map((number) => (
            <AppLink
              key={number}
              to={`/learn/${number}`}
              data-table={number}
              className={`table-pill${number === table ? ' is-active' : ''}`}
              aria-current={number === table ? 'page' : undefined}
              aria-label={`${number} times table`}
            >
              {number}
            </AppLink>
          ))}
        </div>
      </div>

      <div className="learn-layout">
        <section className="card table-card" aria-labelledby="fact-list-title">
          <header className="card-head">
            <div>
              <p className="card-kicker">Step by step</p>
              <h2 id="fact-list-title">Follow the pattern</h2>
            </div>
            <button
              type="button"
              className="switch-button"
              role="switch"
              aria-checked={showAnswers}
              onClick={toggleAnswers}
            >
              <span className="switch-track" aria-hidden="true">
                <span />
              </span>
              Answers {showAnswers ? 'on' : 'off'}
            </button>
          </header>

          {!showAnswers ? (
            <p className="hidden-hint">Tap a row to peek at its answer.</p>
          ) : null}

          <div className="fact-list">
            {MULTIPLIERS.map((multiplier) => {
              const isRevealed = showAnswers || revealed.includes(multiplier)
              const isSelected = selected === multiplier
              return (
                <div
                  className={`fact-row${isSelected ? ' is-selected' : ''}`}
                  key={multiplier}
                >
                  <button
                    type="button"
                    className="fact-select"
                    onClick={() => chooseMultiplier(multiplier)}
                    aria-pressed={isSelected}
                    aria-label={`${table} times ${multiplier} ${
                      isRevealed ? `equals ${table * multiplier}` : 'answer hidden'
                    }`}
                  >
                    <span className="fact-index">{String(multiplier).padStart(2, '0')}</span>
                    <span className="fact-equation">
                      <strong>{table}</strong>
                      <span className="fact-op">×</span>
                      <strong>{multiplier}</strong>
                      <span className="fact-op">=</span>
                      <span className={`fact-result${isRevealed ? '' : ' is-hidden'}`}>
                        {isRevealed ? table * multiplier : '?'}
                      </span>
                    </span>
                  </button>
                  {canSpeak ? (
                    <button
                      type="button"
                      className="speak-btn"
                      onClick={() => speakFact(multiplier)}
                      aria-label={`Read aloud: ${table} times ${multiplier} equals ${table * multiplier}`}
                    >
                      <Icon name="speaker" size={18} />
                    </button>
                  ) : null}
                </div>
              )
            })}
          </div>
        </section>

        <aside className="learn-sidebar">
          <section className="card visual-card" aria-labelledby="visual-title">
            <div className="visual-card-head">
              <p className="card-kicker">See it</p>
              <span className="visual-pill">{selected} × {table}</span>
            </div>
            <h2 id="visual-title" className="visual-equation">
              {table} <span>×</span> {selected} <span>=</span>{' '}
              <strong>{selectedRevealed ? selectedProduct : '?'}</strong>
            </h2>
            <p className="visual-subtitle">
              {selected} {selected === 1 ? 'group' : 'groups'} of {table}
            </p>
            <FactVisual
              table={table}
              multiplier={selected}
              hideAnswer={!selectedRevealed}
            />
          </section>

          <section className="tip-card" aria-labelledby="tip-title">
            <span className="tip-icon" aria-hidden="true">
              <Icon name="lightbulb" size={24} />
            </span>
            <div>
              <h2 id="tip-title">Super tip</h2>
              <p>{TABLE_TIPS[table]}</p>
            </div>
          </section>

          <div className="learn-actions">
            <AppLink to={`/practice/table-${table}`} className="btn btn-primary btn-block">
              Practice the {table}s <Icon name="arrow-right" size={19} />
            </AppLink>
            <AppLink to="/challenge" className="btn btn-ghost btn-block">
              Try a challenge <Icon name="trophy" size={18} />
            </AppLink>
          </div>

          <div className="learn-mascot" aria-hidden="true">
            <Mascot />
          </div>
        </aside>
      </div>
    </div>
  )
}
