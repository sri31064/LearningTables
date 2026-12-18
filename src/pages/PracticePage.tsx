import { useEffect, useRef, useState } from 'react'
import { AppLink } from '@/lib/router'
import { Confetti } from '@/components/Confetti'
import { FactVisual } from '@/components/FactVisual'
import { Icon } from '@/components/Icon'
import { Mascot } from '@/components/Mascot'
import { OptionButton } from '@/components/OptionButton'
import { StarsRow } from '@/components/StarsRow'
import { MIXED_FOCUS_OPTIONS, QUESTION_COUNTS, TABLE_NUMBERS, focusDescription, focusLabel } from '@/data/tables'
import { answerExplanation, generatePracticeRound, questionSpoken } from '@/lib/quiz'
import { resolveFocusTables } from '@/data/tables'
import { getAdaptiveTableWeights } from '@/lib/progress'
import type { AnswerEntry, FocusId, Progress, Question } from '@/types'

interface PracticePageProps {
  initialFocus: FocusId
  progress: Progress
  addAnswer: (question: Question, correct: boolean) => void
  finishPracticeRound: () => void
}

type Phase = 'setup' | 'playing' | 'results'

export function PracticePage({
  initialFocus,
  progress,
  addAnswer,
  finishPracticeRound,
}: PracticePageProps) {
  const [focus, setFocus] = useState<FocusId>(initialFocus)
  const [count, setCount] = useState<number>(10)
  const [phase, setPhase] = useState<Phase>('setup')
  const [questions, setQuestions] = useState<Question[]>([])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [answers, setAnswers] = useState<AnswerEntry[]>([])
  const [hintOpen, setHintOpen] = useState(false)

  const questionRef = useRef<HTMLHeadingElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const resultsRef = useRef<HTMLHeadingElement>(null)
  const answerLockRef = useRef(false)
  const advanceLockRef = useRef(false)

  const question = questions[index]
  const correctCount = answers.filter((answer) => answer.correct).length
  const accuracy = questions.length > 0 ? correctCount / questions.length : 0
  const resultStars = accuracy === 1 ? 3 : accuracy >= 0.7 ? 2 : 1
  const mistakes = answers.filter((answer) => !answer.correct)

  useEffect(() => {
    answerLockRef.current = false
  }, [index])

  useEffect(() => {
    advanceLockRef.current = false
  }, [index, phase])

  useEffect(() => {
    if (phase === 'playing' && selected === null) {
      questionRef.current?.focus({ preventScroll: true })
    }
  }, [phase, index, selected])

  useEffect(() => {
    if (phase === 'playing' && selected !== null) {
      nextRef.current?.focus({ preventScroll: true })
    }
  }, [phase, selected, index])

  useEffect(() => {
    if (phase === 'results') resultsRef.current?.focus({ preventScroll: true })
  }, [phase])

  const startRound = () => {
    answerLockRef.current = false
    advanceLockRef.current = false
    const weights = getAdaptiveTableWeights(progress, resolveFocusTables(focus))
    setQuestions(generatePracticeRound(focus, count, Math.random, weights))
    setIndex(0)
    setSelected(null)
    setAnswers([])
    setHintOpen(false)
    setPhase('playing')
  }

  const goToSetup = () => {
    setPhase('setup')
    setQuestions([])
    setIndex(0)
    setSelected(null)
    setAnswers([])
    setHintOpen(false)
  }

  const handleSelect = (option: number) => {
    if (answerLockRef.current || selected !== null || !question) return
    answerLockRef.current = true

    const correct = option === question.answer
    setSelected(option)
    setAnswers((current) => [...current, { question, selected: option, correct }])
    addAnswer(question, correct)
  }

  const handleNext = () => {
    if (advanceLockRef.current || selected === null) return
    advanceLockRef.current = true

    if (index + 1 >= questions.length) {
      finishPracticeRound()
      setPhase('results')
      return
    }

    setIndex((current) => current + 1)
    setSelected(null)
    setHintOpen(false)
  }

  useEffect(() => {
    if (phase !== 'playing') return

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

      if (selected === null && ['1', '2', '3', '4'].includes(event.key)) {
        event.preventDefault()
        const option = questions[index]?.options[Number(event.key) - 1]
        if (option !== undefined) handleSelect(option)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [phase, selected, index, questions])

  if (phase === 'setup') {
    return (
      <div className="page container practice-page">
        <div className="page-heading practice-heading">
          <p className="eyebrow">Practice mode</p>
          <h1>Practice makes progress</h1>
          <p>
            Pick your focus, settle in, and take your time. There is always a hint if
            you need one.
          </p>
        </div>

        <div className="setup-layout">
          <section className="card setup-card" aria-label="Practice setup">
            <div className="setup-block">
              <div className="step-title">
                <span className="step-number">1</span>
                <h2>What do you want to practise?</h2>
              </div>
              <div className="focus-grid" role="group" aria-label="Mixed table groups">
                {MIXED_FOCUS_OPTIONS.map((option) => (
                  <button
                    type="button"
                    key={option.id}
                    className={`focus-option${focus === option.id ? ' is-active' : ''}`}
                    onClick={() => setFocus(option.id)}
                    aria-pressed={focus === option.id}
                  >
                    <strong>{option.label}</strong>
                    <span>{option.helper}</span>
                  </button>
                ))}
              </div>

              <p className="field-label">Or zoom in on one table</p>
              <div className="table-picker" role="group" aria-label="Choose one times table">
                {TABLE_NUMBERS.map((table) => {
                  const tableFocus: FocusId = `table-${table}`
                  return (
                    <button
                      type="button"
                      key={table}
                      className={`table-picker-btn${focus === tableFocus ? ' is-active' : ''}`}
                      onClick={() => setFocus(tableFocus)}
                      aria-label={`The ${table} times table`}
                      aria-pressed={focus === tableFocus}
                    >
                      {table}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="setup-block">
              <div className="step-title">
                <span className="step-number">2</span>
                <h2>How many questions?</h2>
              </div>
              <div className="segmented" role="group" aria-label="Number of questions">
                {QUESTION_COUNTS.map((number) => (
                  <button
                    type="button"
                    key={number}
                    className={count === number ? 'is-active' : ''}
                    onClick={() => setCount(number)}
                    aria-pressed={count === number}
                  >
                    {number} questions
                  </button>
                ))}
              </div>
            </div>
          </section>

          <aside className="card start-card">
            <div className="start-mascot" aria-hidden="true">
              <Mascot />
            </div>
            <p className="card-kicker">Your round</p>
            <h2>{focusLabel(focus)}</h2>
            <p>{focusDescription(focus)}</p>
            <dl className="round-facts">
              <div>
                <dt>Questions</dt>
                <dd>{count}</dd>
              </div>
              <div>
                <dt>Timer</dt>
                <dd>Relaxed</dd>
              </div>
              <div>
                <dt>Hints</dt>
                <dd>Always on</dd>
              </div>
              <div>
                <dt>Question mix</dt>
                <dd>Adapts to you</dd>
              </div>
            </dl>
            <button type="button" className="btn btn-primary btn-lg btn-block" onClick={startRound}>
              Start practice <Icon name="arrow-right" size={20} />
            </button>
            <p className="start-note">On a keyboard, press 1–4 to pick an answer.</p>
          </aside>
        </div>
      </div>
    )
  }

  if (phase === 'results') {
    const resultTitle =
      accuracy === 1
        ? 'Perfect round!'
        : accuracy >= 0.7
          ? 'Great work!'
          : correctCount > 0
            ? 'Nicely done!'
            : 'Every try helps!'

    return (
      <div className="page container results-page">
        <section className="card results-card">
          <Confetti active={resultStars >= 2} />
          <div className="results-mascot" aria-hidden="true">
            <Mascot />
          </div>
          <p className="eyebrow">Practice complete</p>
          <StarsRow
            count={resultStars}
            size="large"
            label={`You earned ${resultStars} of 3 stars`}
          />
          <h1 ref={resultsRef} tabIndex={-1}>
            {resultTitle}
          </h1>
          <p className="results-subtitle">
            {focusLabel(focus)} · {questions.length} questions
          </p>
          <div className="results-score">
            <span className="score-big">
              {correctCount}
              <small>/{questions.length}</small>
            </span>
            <span>answers correct</span>
          </div>
          <div className="results-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={startRound}>
              <Icon name="refresh" size={18} /> Practice again
            </button>
            <button type="button" className="btn btn-secondary btn-lg" onClick={goToSetup}>
              Change setup
            </button>
          </div>
        </section>

        {mistakes.length > 0 ? (
          <section className="card review-card" aria-labelledby="review-title">
            <div className="review-heading">
              <span className="review-icon" aria-hidden="true">
                <Icon name="lightbulb" size={22} />
              </span>
              <div>
                <h2 id="review-title">Let’s look at these again</h2>
                <p>Every mistake is a chance to learn something new.</p>
              </div>
            </div>
            <ul className="review-list">
              {mistakes.map((entry) => (
                <li key={entry.question.id}>
                  <span className="review-fact">
                    {entry.question.a} × {entry.question.b} = {entry.question.answer}
                  </span>
                  <span className="review-note">
                    You picked {entry.selected}. {answerExplanation(entry.question)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="perfect-note">
            <Icon name="star" size={18} filled /> Spot on! You got every single one right.
          </p>
        )}
      </div>
    )
  }

  const isLast = index + 1 === questions.length
  const isCorrect = selected === question.answer

  return (
    <div className="page container play-page">
      <div className="play-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={goToSetup}>
          <Icon name="x" size={16} /> Exit
        </button>
        <span className="play-focus-chip">{focusLabel(focus)}</span>
        <span className="play-correct">
          <Icon name="check" size={17} /> {correctCount} correct
        </span>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-label="Practice progress"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={index + (selected !== null ? 1 : 0)}
      >
        <span
          style={{
            width: `${((index + (selected !== null ? 1 : 0)) / questions.length) * 100}%`,
          }}
        />
      </div>

      <section
        className={`card question-card${selected !== null ? (isCorrect ? ' is-correct' : ' is-wrong') : ''}`}
      >
        <div className="question-meta">
          <span>
            Question {index + 1} of {questions.length}
          </span>
          <span className="question-tag">
            <Icon name="pencil" size={15} /> Multiply
          </span>
        </div>

        <h1
          ref={questionRef}
          tabIndex={-1}
          className="question-prompt"
          aria-label={questionSpoken(question)}
        >
          {question.a} <span className="math-op">×</span> {question.b}{' '}
          <span className="math-op">=</span> <span className="answer-blank">?</span>
        </h1>
        <p className="question-sub">Choose the correct answer.</p>

        <div className="options-grid">
          {question.options.map((option, optionIndex) => (
            <OptionButton
              key={option}
              option={option}
              index={optionIndex}
              selected={selected}
              answer={question.answer}
              disabled={selected !== null}
              onSelect={handleSelect}
            />
          ))}
        </div>

        {selected === null ? (
          <div className="hint-area">
            <button
              type="button"
              className="hint-toggle"
              aria-expanded={hintOpen}
              onClick={() => setHintOpen((current) => !current)}
            >
              <Icon name="lightbulb" size={18} /> {hintOpen ? 'Hide hint' : 'Need a hint?'}
            </button>
            {hintOpen ? (
              <div className="hint-panel">
                <p>
                  Think of {question.a} × {question.b} as {question.b} groups of {question.a}.
                </p>
                <FactVisual table={question.a} multiplier={question.b} compact hideAnswer />
              </div>
            ) : null}
          </div>
        ) : (
          <div
            className={`feedback-panel${isCorrect ? ' is-correct' : ' is-wrong'}`}
            role="status"
          >
            <span className="feedback-mark" aria-hidden="true">
              <Icon name={isCorrect ? 'check' : 'x'} size={22} />
            </span>
            <div className="feedback-copy">
              <strong>{isCorrect ? 'That’s right!' : 'Not quite — now you know it!'}</strong>
              <p>
                <span className="feedback-fact">
                  {question.a} × {question.b} = {question.answer}
                </span>{' '}
                {answerExplanation(question)}
              </p>
            </div>
            <button ref={nextRef} type="button" className="btn btn-primary" onClick={handleNext}>
              {isLast ? 'See my results' : 'Next question'} <Icon name="arrow-right" size={18} />
            </button>
          </div>
        )}
      </section>

      <p className="keyboard-tip">
        <Icon name="bolt" size={16} /> Tip: press 1–4 on your keyboard to answer.
      </p>
      <div className="play-exit-link">
        <AppLink to="/">Back to home</AppLink>
      </div>
    </div>
  )
}
