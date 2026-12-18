import { useEffect, useReducer, useRef } from 'react'
import { AppLink } from '@/lib/router'
import { Confetti } from '@/components/Confetti'
import { Icon, type IconName } from '@/components/Icon'
import { Mascot } from '@/components/Mascot'
import { OptionButton } from '@/components/OptionButton'
import { StarsRow } from '@/components/StarsRow'
import {
  CHALLENGE_LEVELS,
  formatTime,
  getChallengeLevel,
} from '@/data/challenges'
import {
  challengeReducer,
  createInitialChallengeState,
} from '@/lib/challenge'
import { generateChallengeQuestion, questionSpoken } from '@/lib/quiz'
import { getAdaptiveTableWeights } from '@/lib/progress'
import type { ChallengeLevelId, ChallengeResult, Progress, Question } from '@/types'

interface ChallengePageProps {
  progress: Progress
  addAnswer: (question: Question, correct: boolean) => void
  saveChallengeResult: (
    levelId: ChallengeLevelId,
    score: number,
    bestStreak: number,
    correct: number,
    answered: number,
  ) => void
}

const HOW_IT_WORKS: Array<{ icon: IconName; title: string; text: string }> = [
  {
    icon: 'clock',
    title: 'Beat the clock',
    text: 'Answer as many questions as you can before time runs out.',
  },
  {
    icon: 'flame',
    title: 'Build a streak',
    text: 'Three right in a row starts a bonus on every answer.',
  },
  {
    icon: 'lightbulb',
    title: 'Watch for ?',
    text: 'Trickier rounds hide one of the numbers for you to find.',
  },
]

function resultMessage(result: ChallengeResult): string {
  if (result.answered === 0) return 'No answers this time — take a breath and try again!'
  if (result.accuracy >= 0.9) return 'Outstanding! Your multiplication brain is on fire.'
  if (result.accuracy >= 0.7) return 'Strong work! A little more practice and you will fly.'
  return 'Good effort! Every question makes the next one easier.'
}

function rankIcon(stars: number): IconName {
  if (stars >= 3) return 'trophy'
  if (stars >= 2) return 'star'
  return 'sprout'
}

export function ChallengePage({ progress, addAnswer, saveChallengeResult }: ChallengePageProps) {
  const [state, dispatch] = useReducer(
    challengeReducer,
    'sprout' as ChallengeLevelId,
    createInitialChallengeState,
  )
  const questionRef = useRef<HTMLHeadingElement>(null)
  const resultRef = useRef<HTMLHeadingElement>(null)
  const previousHighRef = useRef(0)
  const lastRecordedRef = useRef<ChallengeResult | null>(null)

  const level = getChallengeLevel(state.levelId)
  const result = state.result

  useEffect(() => {
    if (state.phase !== 'playing') return
    const timer = window.setInterval(() => {
      dispatch({ type: 'TICK', now: Date.now() })
    }, 200)
    return () => window.clearInterval(timer)
  }, [state.phase])

  useEffect(() => {
    if (state.phase !== 'playing' || state.selected === null) return
    const timer = window.setTimeout(() => {
      dispatch({ type: 'ADVANCE', now: Date.now() })
    }, 850)
    return () => window.clearTimeout(timer)
  }, [state.phase, state.selected, state.answered])

  useEffect(() => {
    if (state.phase === 'playing') {
      questionRef.current?.focus({ preventScroll: true })
    }
  }, [state.phase, state.question?.id])

  useEffect(() => {
    if (state.phase === 'results') resultRef.current?.focus({ preventScroll: true })
  }, [state.phase])

  useEffect(() => {
    if (state.phase !== 'results' || !state.result) return
    if (lastRecordedRef.current === state.result) return
    lastRecordedRef.current = state.result
    saveChallengeResult(
      state.result.levelId,
      state.result.score,
      state.result.bestStreak,
      state.result.correct,
      state.result.answered,
    )
  }, [state.phase, state.result, saveChallengeResult])

  const startGame = (levelId: ChallengeLevelId = state.levelId) => {
    const selectedLevel = getChallengeLevel(levelId)
    previousHighRef.current = progress.challenge[levelId]?.highScore ?? 0
    lastRecordedRef.current = null
    const weights = getAdaptiveTableWeights(progress, selectedLevel.tables)
    dispatch({
      type: 'START',
      levelId,
      seconds: selectedLevel.seconds,
      firstQuestion: generateChallengeQuestion(selectedLevel, null, Math.random, weights),
      now: Date.now(),
    })
  }

  const handleSelect = (option: number) => {
    if (state.phase !== 'playing' || state.selected !== null || !state.question) return
    const weights = getAdaptiveTableWeights(progress, level.tables)
    const nextQuestion = generateChallengeQuestion(level, state.question, Math.random, weights)
    addAnswer(state.question, option === state.question.answer)
    dispatch({
      type: 'SELECT',
      option,
      nextQuestion,
      now: Date.now(),
    })
  }

  useEffect(() => {
    if (state.phase !== 'playing') return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (
        target?.isContentEditable ||
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT'
      ) {
        return
      }

      if (state.selected === null && ['1', '2', '3', '4'].includes(event.key)) {
        event.preventDefault()
        const option = state.question?.options[Number(event.key) - 1]
        if (option !== undefined) handleSelect(option)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [state.phase, state.selected, state.question, state.levelId])

  if (state.phase === 'results' && result) {
    const isNewHigh = result.score > previousHighRef.current && result.score > 0
    const bestScore = Math.max(previousHighRef.current, result.score)

    return (
      <div className="challenge-arena results-arena">
        <div className="container">
          <section className="card challenge-results-card">
            <Confetti active={result.stars >= 2 || isNewHigh} />
            {isNewHigh ? (
              <p className="new-best">
                <Icon name="bolt" size={17} /> New high score!
              </p>
            ) : null}

            <span className={`result-rank-icon rank-${result.stars}`} aria-hidden="true">
              <Icon name={rankIcon(result.stars)} size={40} />
            </span>
            <StarsRow
              count={result.stars}
              size="large"
              label={`You earned ${result.stars} of 3 stars`}
            />
            <p className="result-grade" aria-label={`Grade ${result.grade}`}>
              Grade <strong>{result.grade}</strong>
              <span>{result.ratingLabel}</span>
            </p>
            <h1 ref={resultRef} tabIndex={-1}>
              {result.rank}
            </h1>
            <p className="challenge-results-subtitle">
              {level.name} challenge · {level.description}
            </p>

            <div className="challenge-result-stats">
              <div>
                <span>Score</span>
                <strong>{result.score}</strong>
              </div>
              <div>
                <span>Correct</span>
                <strong>
                  {result.correct}
                  <small>/{result.answered}</small>
                </strong>
              </div>
              <div>
                <span>Accuracy</span>
                <strong>{result.accuracy}%</strong>
              </div>
              <div>
                <span>Best streak</span>
                <strong>{result.bestStreak}</strong>
              </div>
            </div>

            <p className="challenge-result-message">{resultMessage(result)}</p>
            <p className="challenge-best-line">
              Best score on {level.name}: <strong>{bestScore}</strong>
            </p>

            <div className="results-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => startGame(state.levelId)}
              >
                <Icon name="refresh" size={18} /> Play again
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => dispatch({ type: 'QUIT' })}
              >
                Change level
              </button>
            </div>
          </section>
        </div>
      </div>
    )
  }

  if (state.phase === 'playing' && state.question) {
    const question: Question = state.question
    const questionNumber = state.answered + (state.selected === null ? 1 : 0)
    const feedback = state.feedback
    const prompt =
      question.kind === 'missing' ? (
        <>
          {question.a} <span className="math-op">×</span>{' '}
          <span className="answer-blank">?</span> <span className="math-op">=</span>{' '}
          {question.a * question.b}
        </>
      ) : (
        <>
          {question.a} <span className="math-op">×</span> {question.b}{' '}
          <span className="math-op">=</span> <span className="answer-blank">?</span>
        </>
      )

    return (
      <div className="challenge-arena">
        <div className="container challenge-arena-inner">
          <div className="challenge-hud">
            <button
              type="button"
              className="btn btn-hud-outline btn-sm"
              onClick={() => dispatch({ type: 'QUIT' })}
            >
              <Icon name="x" size={16} /> Quit
            </button>

            <div
              className={`timer-pill${state.timeLeft <= 10 ? ' is-low' : ''}`}
              role="timer"
              aria-label={`${state.timeLeft} seconds left`}
            >
              <Icon name="clock" size={19} />
              <strong>{formatTime(state.timeLeft)}</strong>
            </div>

            <div className="hud-stats">
              <span className="hud-pill" aria-label={`Score ${state.score}`}>
                <Icon name="star" size={17} filled /> {state.score}
              </span>
              <span
                className={`hud-pill hud-streak${state.streak >= 3 ? ' is-hot' : ''}`}
                aria-label={`Streak ${state.streak}`}
              >
                <Icon name="flame" size={17} /> {state.streak}
              </span>
            </div>
          </div>

          <div className="timer-track" aria-hidden="true">
            <span
              className={state.timeLeft <= 10 ? 'is-low' : ''}
              style={{ width: `${(state.timeLeft / level.seconds) * 100}%` }}
            />
          </div>

          <div className="arena-stage">
            <span className="arena-decor arena-decor-a" aria-hidden="true">
              6 × 6
            </span>
            <span className="arena-decor arena-decor-b" aria-hidden="true">
              ★
            </span>
            <span className="arena-decor arena-decor-c" aria-hidden="true">
              9 × 4
            </span>

            <section className="arena-card">
              <div className="arena-topline">
                <span className={`level-chip level-chip-${level.tone}`}>
                  <Icon name={level.icon} size={16} /> {level.name}
                </span>
                <span>Question {questionNumber}</span>
              </div>

              <div
                className={`challenge-question-type${question.kind === 'missing' ? ' is-missing' : ''}`}
              >
                <Icon name={question.kind === 'missing' ? 'lightbulb' : 'bolt'} size={15} />
                {question.kind === 'missing' ? 'Find the missing number' : 'Multiply'}
              </div>

              <h1
                ref={questionRef}
                tabIndex={-1}
                className="arena-question"
                aria-label={questionSpoken(question)}
              >
                {prompt}
              </h1>
              <p className="arena-sub">
                {question.kind === 'missing'
                  ? 'Which number goes in the box?'
                  : 'Tap the correct answer.'}
              </p>

              <div className="options-grid">
                {question.options.map((option, optionIndex) => (
                  <OptionButton
                    key={option}
                    option={option}
                    index={optionIndex}
                    selected={state.selected}
                    answer={question.answer}
                    disabled={state.selected !== null}
                    onSelect={handleSelect}
                  />
                ))}
              </div>

              <div
                className={`arena-feedback${feedback ? (feedback.correct ? ' is-correct' : ' is-wrong') : ''}`}
                role="status"
                aria-live="polite"
              >
                {feedback ? (
                  feedback.correct ? (
                    <>
                      <Icon name="check" size={18} /> Nice! +{feedback.gain} points
                      {state.streak >= 3 ? ' — streak bonus included!' : '.'}
                    </>
                  ) : (
                    <>
                      <Icon name="x" size={18} /> Not quite — the answer was {question.answer}.
                    </>
                  )
                ) : (
                  <span>&nbsp;</span>
                )}
              </div>
            </section>
          </div>

          <p className="arena-keyboard-tip">Press 1–4 on your keyboard for a speed boost.</p>
        </div>
      </div>
    )
  }

  const selectedLevel = getChallengeLevel(state.levelId)

  return (
    <div className="page container challenge-page">
      <AppLink to="/" className="back-link">
        <Icon name="arrow-left" size={17} /> Home
      </AppLink>

      <section className="challenge-hero">
        <div className="challenge-hero-copy">
          <p className="eyebrow eyebrow-yellow">
            <span className="eyebrow-dot" /> Challenge zone
          </p>
          <h1>
            Ready. Set. <span>Multiply!</span>
          </h1>
          <p>Beat the clock, build a streak, and chase a brand-new high score.</p>
        </div>
        <div className="challenge-hero-art" aria-hidden="true">
          <span className="hero-doodle hero-doodle-a">×</span>
          <span className="hero-doodle hero-doodle-b">?</span>
          <div className="challenge-clock">
            <Icon name="clock" size={48} />
          </div>
          <Mascot className="challenge-mascot" />
        </div>
      </section>

      <section className="section" aria-labelledby="levels-title">
        <div className="section-heading">
          <div>
            <h2 id="levels-title">Pick your challenge</h2>
            <p>Start small or go for the big finish — you choose!</p>
          </div>
        </div>

        <div className="level-grid">
          {CHALLENGE_LEVELS.map((option) => {
            const record = progress.challenge[option.id]
            const isSelected = option.id === state.levelId
            return (
              <button
                type="button"
                key={option.id}
                className={`level-card level-${option.tone}${isSelected ? ' is-selected' : ''}`}
                onClick={() => dispatch({ type: 'SELECT_LEVEL', levelId: option.id })}
                aria-pressed={isSelected}
              >
                <span className="level-card-top">
                  <span className="level-icon">
                    <Icon name={option.icon} size={28} />
                  </span>
                  {isSelected ? (
                    <span className="level-selected-tag">
                      <Icon name="check" size={15} /> Selected
                    </span>
                  ) : null}
                </span>
                <h3>{option.name}</h3>
                <p className="level-tagline">{option.tagline}</p>
                <div className="level-pills">
                  <span>{option.description}</span>
                  <span>
                    <Icon name="clock" size={14} /> {formatTime(option.seconds)}
                  </span>
                </div>
                <p className="level-feature">
                  {option.allowMissing ? '× facts + missing numbers' : '× facts only'}
                </p>
                <div className="level-best">
                  <Icon name="star" size={15} filled /> Best score: {record?.highScore ?? 0}
                </div>
              </button>
            )
          })}
        </div>

        <div className="challenge-start-row">
          <div>
            <p className="card-kicker">Ready when you are</p>
            <strong>
              {selectedLevel.name} · {selectedLevel.description} · {formatTime(selectedLevel.seconds)}
            </strong>
          </div>
          <button type="button" className="btn btn-primary btn-lg" onClick={() => startGame()}>
            <Icon name="play" size={18} /> Start challenge
          </button>
        </div>
      </section>

      <section className="section challenge-how" aria-label="How the challenge works">
        {HOW_IT_WORKS.map((item) => (
          <div className="challenge-how-item" key={item.title}>
            <span className="challenge-how-icon" aria-hidden="true">
              <Icon name={item.icon} size={22} />
            </span>
            <div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
