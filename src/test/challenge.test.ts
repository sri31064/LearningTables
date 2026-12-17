import { describe, expect, it } from 'vitest'
import {
  challengeReducer,
  createInitialChallengeState,
  scoreForAnswer,
} from '@/lib/challenge'
import type { Question } from '@/types'

function makeQuestion(a: number, b: number, id: string): Question {
  return {
    id,
    kind: 'multiply',
    a,
    b,
    answer: a * b,
    options: [a * b, a * b + 1, a * b + 2, a * b + 3],
    involved: a === b ? [a] : [a, b],
  }
}

const first = makeQuestion(2, 3, 'first')
const second = makeQuestion(4, 5, 'second')

function startedState() {
  return challengeReducer(createInitialChallengeState('sprout'), {
    type: 'START',
    levelId: 'sprout',
    seconds: 60,
    firstQuestion: first,
    now: 1_000,
  })
}

describe('challengeReducer', () => {
  it('starts a timed round with the first question', () => {
    const state = startedState()
    expect(state.phase).toBe('playing')
    expect(state.question).toBe(first)
    expect(state.timeLeft).toBe(60)
    expect(state.endsAt).toBe(61_000)
  })

  it('awards an increasing streak bonus for correct answers', () => {
    expect(scoreForAnswer(0)).toBe(10)
    expect(scoreForAnswer(2)).toBe(14)
    expect(scoreForAnswer(5)).toBe(20)
    expect(scoreForAnswer(20)).toBe(20)

    let state = challengeReducer(startedState(), {
      type: 'SELECT',
      option: 6,
      nextQuestion: second,
      now: 2_000,
    })
    expect(state.score).toBe(10)
    expect(state.streak).toBe(1)
    expect(state.correct).toBe(1)
    expect(state.feedback).toEqual({ correct: true, gain: 10 })

    state = challengeReducer(state, { type: 'ADVANCE', now: 2_100 })
    expect(state.question).toBe(second)

    state = challengeReducer(state, {
      type: 'SELECT',
      option: 20,
      nextQuestion: first,
      now: 2_200,
    })
    expect(state.score).toBe(22)
    expect(state.bestStreak).toBe(2)
  })

  it('resets the streak on a wrong answer but still advances', () => {
    let state = challengeReducer(startedState(), {
      type: 'SELECT',
      option: 6,
      nextQuestion: second,
      now: 2_000,
    })
    state = challengeReducer(state, { type: 'ADVANCE', now: 2_100 })
    state = challengeReducer(state, {
      type: 'SELECT',
      option: 3,
      nextQuestion: first,
      now: 2_200,
    })

    expect(state.streak).toBe(0)
    expect(state.correct).toBe(1)
    expect(state.answered).toBe(2)
    expect(state.score).toBe(10)
    expect(state.feedback?.correct).toBe(false)
  })

  it('finishes automatically when time runs out', () => {
    const state = challengeReducer(startedState(), { type: 'TICK', now: 61_000 })
    expect(state.phase).toBe('results')
    expect(state.timeLeft).toBe(0)
    expect(state.result?.rank).toBe('Warming Up')
    expect(state.result?.stars).toBe(0)
  })

  it('does not count an answer that arrives after time is up', () => {
    const state = challengeReducer(startedState(), {
      type: 'SELECT',
      option: 6,
      nextQuestion: second,
      now: 61_500,
    })
    expect(state.phase).toBe('results')
    expect(state.answered).toBe(0)
    expect(state.score).toBe(0)
  })

  it('returns to setup when the player quits', () => {
    const state = challengeReducer(startedState(), { type: 'QUIT' })
    expect(state.phase).toBe('setup')
    expect(state.levelId).toBe('sprout')
    expect(state.question).toBeNull()
  })
})
