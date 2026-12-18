import { getChallengeLevel } from '@/data/challenges'
import type { ChallengeLevelId, ChallengeResult, Question } from '@/types'

export type ChallengePhase = 'setup' | 'playing' | 'results'

export interface ChallengeFeedback {
  correct: boolean
  gain: number
}

export interface ChallengeState {
  phase: ChallengePhase
  levelId: ChallengeLevelId
  question: Question | null
  selected: number | null
  feedback: ChallengeFeedback | null
  nextQuestion: Question | null
  score: number
  streak: number
  bestStreak: number
  correct: number
  answered: number
  timeLeft: number
  endsAt: number
  result: ChallengeResult | null
}

export type ChallengeAction =
  | {
      type: 'START'
      levelId: ChallengeLevelId
      seconds: number
      firstQuestion: Question
      now: number
    }
  | { type: 'SELECT_LEVEL'; levelId: ChallengeLevelId }
  | { type: 'TICK'; now: number }
  | { type: 'SELECT'; option: number; nextQuestion: Question; now: number }
  | { type: 'ADVANCE'; now: number }
  | { type: 'QUIT' }

export function createInitialChallengeState(
  levelId: ChallengeLevelId = 'sprout',
): ChallengeState {
  return {
    phase: 'setup',
    levelId,
    question: null,
    selected: null,
    feedback: null,
    nextQuestion: null,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correct: 0,
    answered: 0,
    timeLeft: 0,
    endsAt: 0,
    result: null,
  }
}

/** Points grow with the streak that was active before this answer. */
export function scoreForAnswer(streakBefore: number): number {
  return 10 + Math.min(Math.max(streakBefore, 0), 5) * 2
}

export function challengeStars(correct: number): number {
  if (correct >= 15) return 3
  if (correct >= 8) return 2
  if (correct >= 1) return 1
  return 0
}

export function challengeRank(correct: number): string {
  if (correct >= 20) return 'Multiplication Legend'
  if (correct >= 15) return 'Math Whiz'
  if (correct >= 10) return 'Table Ninja'
  if (correct >= 5) return 'Rising Star'
  return 'Warming Up'
}

export function challengeGrade(accuracy: number, answered: number): { grade: string; ratingLabel: string } {
  if (answered === 0) return { grade: '—', ratingLabel: 'No rating yet' }
  if (accuracy >= 95) return { grade: 'A+', ratingLabel: 'Excellent' }
  if (accuracy >= 90) return { grade: 'A', ratingLabel: 'Amazing' }
  if (accuracy >= 80) return { grade: 'B', ratingLabel: 'Very good' }
  if (accuracy >= 70) return { grade: 'C', ratingLabel: 'Good progress' }
  if (accuracy >= 50) return { grade: 'D', ratingLabel: 'Keep practicing' }
  return { grade: 'E', ratingLabel: 'Needs more practice' }
}

function finishChallenge(state: ChallengeState): ChallengeState {
  const accuracy =
    state.answered > 0 ? Math.round((state.correct / state.answered) * 100) : 0
  const grade = challengeGrade(accuracy, state.answered)
  const result: ChallengeResult = {
    levelId: state.levelId,
    score: state.score,
    correct: state.correct,
    answered: state.answered,
    bestStreak: state.bestStreak,
    accuracy,
    stars: challengeStars(state.correct),
    rank: challengeRank(state.correct),
    grade: grade.grade,
    ratingLabel: grade.ratingLabel,
  }

  return {
    ...state,
    phase: 'results',
    timeLeft: 0,
    selected: null,
    feedback: null,
    nextQuestion: null,
    result,
  }
}

function tick(state: ChallengeState, now: number): ChallengeState {
  if (state.phase !== 'playing') return state
  const timeLeft = Math.max(0, Math.ceil((state.endsAt - now) / 1000))
  if (now >= state.endsAt || timeLeft <= 0) {
    return finishChallenge({ ...state, timeLeft: 0 })
  }
  if (timeLeft === state.timeLeft) return state
  return { ...state, timeLeft }
}

export function challengeReducer(state: ChallengeState, action: ChallengeAction): ChallengeState {
  switch (action.type) {
    case 'START': {
      const level = getChallengeLevel(action.levelId)
      return {
        ...createInitialChallengeState(level.id),
        phase: 'playing',
        question: action.firstQuestion,
        timeLeft: action.seconds,
        endsAt: action.now + action.seconds * 1000,
      }
    }

    case 'SELECT_LEVEL':
      return state.phase === 'setup'
        ? createInitialChallengeState(action.levelId)
        : state

    case 'TICK':
      return tick(state, action.now)

    case 'SELECT': {
      if (state.phase !== 'playing' || !state.question || state.selected !== null) {
        return state
      }

      // If the clock ran out in the tiny gap before the click landed, the round is over.
      const ticked = tick(state, action.now)
      if (ticked.phase !== 'playing') return ticked

      const isCorrect = action.option === state.question.answer
      const gain = isCorrect ? scoreForAnswer(state.streak) : 0
      const newStreak = isCorrect ? state.streak + 1 : 0

      return {
        ...ticked,
        selected: action.option,
        feedback: { correct: isCorrect, gain },
        nextQuestion: action.nextQuestion,
        score: ticked.score + gain,
        streak: newStreak,
        bestStreak: Math.max(ticked.bestStreak, newStreak),
        correct: ticked.correct + (isCorrect ? 1 : 0),
        answered: ticked.answered + 1,
      }
    }

    case 'ADVANCE': {
      if (state.phase !== 'playing' || state.selected === null || !state.nextQuestion) {
        return state
      }
      const ticked = tick(state, action.now)
      if (ticked.phase !== 'playing') return ticked

      return {
        ...ticked,
        question: ticked.nextQuestion,
        selected: null,
        feedback: null,
        nextQuestion: null,
      }
    }

    case 'QUIT':
      return createInitialChallengeState(state.levelId)

    default:
      return state
  }
}
