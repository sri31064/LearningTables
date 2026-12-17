import { describe, expect, it } from 'vitest'
import { getChallengeLevel } from '@/data/challenges'
import type { Rng } from '@/lib/quiz'
import {
  buildOptions,
  generateChallengeQuestion,
  generatePracticeRound,
  skipCount,
} from '@/lib/quiz'

function seededRng(seed: number): Rng {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 2 ** 32
  }
}

function assertValidQuestion(question: ReturnType<typeof generatePracticeRound>[number]) {
  expect(question.options).toHaveLength(4)
  expect(new Set(question.options).size).toBe(4)
  expect(question.options).toContain(question.answer)
  expect(question.options.every((option) => option >= 1)).toBe(true)
  expect(question.a).toBeGreaterThanOrEqual(1)
  expect(question.a).toBeLessThanOrEqual(15)
  expect(question.b).toBeGreaterThanOrEqual(1)
  expect(question.b).toBeLessThanOrEqual(12)
}

describe('buildOptions', () => {
  it('always returns four unique positive options including the answer', () => {
    for (let answer = 1; answer <= 180; answer += 1) {
      const options = buildOptions(answer, [answer - 1, answer + 1, answer + 2], seededRng(answer))
      expect(options).toHaveLength(4)
      expect(new Set(options).size).toBe(4)
      expect(options).toContain(answer)
      expect(options.every((option) => option >= 1)).toBe(true)
    }
  })

  it('respects a maximum value for missing-number options', () => {
    const options = buildOptions(12, [11, 13, 14, 25], seededRng(7), 15)
    expect(options.every((option) => option >= 1 && option <= 15)).toBe(true)
  })
})

describe('generatePracticeRound', () => {
  it('generates the requested number of valid multiplication questions', () => {
    const questions = generatePracticeRound('all', 10, seededRng(42))
    expect(questions).toHaveLength(10)
    for (const question of questions) {
      assertValidQuestion(question)
      expect(question.kind).toBe('multiply')
      expect(question.answer).toBe(question.a * question.b)
    }
  })

  it('keeps every fact unique within a round', () => {
    const questions = generatePracticeRound('all', 15, seededRng(99))
    const facts = questions.map((question) => `${question.a}x${question.b}`)
    expect(new Set(facts).size).toBe(15)
  })

  it('only uses tables from the chosen focus', () => {
    const questions = generatePracticeRound('11-15', 15, seededRng(12))
    expect(questions.every((question) => question.a >= 11 && question.a <= 15)).toBe(true)

    const singleTable = generatePracticeRound('table-7', 15, seededRng(5))
    expect(singleTable.every((question) => question.a === 7)).toBe(true)
  })

  it('never repeats the exact same fact back-to-back', () => {
    const questions = generatePracticeRound('table-7', 15, seededRng(3))
    for (let index = 1; index < questions.length; index += 1) {
      expect(questions[index].b).not.toBe(questions[index - 1].b)
    }
  })
})

describe('generateChallengeQuestion', () => {
  it('does not create missing-number questions at the easy level', () => {
    const level = getChallengeLevel('sprout')
    for (let i = 0; i < 40; i += 1) {
      const question = generateChallengeQuestion(level, null, seededRng(i + 1))
      assertValidQuestion(question)
      expect(question.kind).toBe('multiply')
      expect(question.a).toBeLessThanOrEqual(5)
      expect(question.b).toBeLessThanOrEqual(10)
    }
  })

  it('adds missing-number questions at harder levels and keeps options valid', () => {
    const level = getChallengeLevel('champ')
    const kinds = new Set<string>()

    for (let i = 0; i < 80; i += 1) {
      const question = generateChallengeQuestion(level, null, seededRng(i + 200))
      assertValidQuestion(question)
      kinds.add(question.kind)
      expect(question.answer).toBe(question.kind === 'missing' ? question.b : question.a * question.b)

      if (question.kind === 'missing') {
        // The prompt should read: a x ? = (a*b). The answer is the missing factor (b).
        expect(question.a * question.b).toBeGreaterThanOrEqual(question.a)
        expect(question.answer).toBe(question.b)
        expect(question.options).toContain(question.b)
      }
    }

    expect(kinds.has('missing')).toBe(true)
    expect(kinds.has('multiply')).toBe(true)
  })

  it('avoids immediately repeating the previous fact', () => {
    const level = getChallengeLevel('star')
    const rng = seededRng(77)
    const previous = generateChallengeQuestion(level, null, rng)
    for (let i = 0; i < 25; i += 1) {
      const next = generateChallengeQuestion(level, previous, rng)
      expect(`${next.a}x${next.b}`).not.toBe(`${previous.a}x${previous.b}`)
    }
  })
})

describe('skipCount', () => {
  it('returns the first N multiples of a table', () => {
    expect(skipCount(7, 4)).toEqual([7, 14, 21, 28])
    expect(skipCount(1, 3)).toEqual([1, 2, 3])
  })
})
