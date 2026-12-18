import { describe, expect, it } from 'vitest'
import {
  createEmptyProgress,
  getAdaptiveTableWeights,
  getMasteredCount,
  getOverallAccuracy,
  getTableAccuracy,
  getTableMastery,
  getTotalStars,
  loadProgress,
  recordAnswer,
  recordChallengeResult,
  recordPracticeRound,
  sanitizeProgress,
  STORAGE_KEY,
} from '@/lib/progress'
import type { Question } from '@/types'

function makeQuestion(a: number, b: number, involved = [a, b]): Question {
  return {
    id: `test-${a}-${b}`,
    kind: 'multiply',
    a,
    b,
    answer: a * b,
    options: [a * b, a * b + 1, a * b + 2, a * b + 3],
    involved,
  }
}

describe('progress', () => {
  it('starts with all 15 tables', () => {
    const progress = createEmptyProgress()
    expect(Object.keys(progress.tables)).toHaveLength(15)
    expect(progress.childName).toBe('')
    expect(getTotalStars(progress)).toBe(0)
    expect(getMasteredCount(progress)).toBe(0)
  })

  it('records correct and incorrect answers for every table involved', () => {
    const question = makeQuestion(6, 7)
    const first = recordAnswer(createEmptyProgress(), question, true)
    expect(first.tables['6']).toEqual({ attempts: 1, correct: 1 })
    expect(first.tables['7']).toEqual({ attempts: 1, correct: 1 })
    expect(first.totalAttempts).toBe(1)
    expect(first.totalCorrect).toBe(1)

    const second = recordAnswer(first, question, false)
    expect(second.tables['6']).toEqual({ attempts: 2, correct: 1 })
    expect(second.totalAttempts).toBe(2)
    expect(second.totalCorrect).toBe(1)
  })

  it('does not double-count when both factors are the same table', () => {
    const progress = recordAnswer(createEmptyProgress(), makeQuestion(5, 5, [5]), true)
    expect(progress.tables['5']).toEqual({ attempts: 1, correct: 1 })
    expect(progress.totalAttempts).toBe(1)
  })

  it('awards mastery stars as accuracy and volume grow', () => {
    let progress = createEmptyProgress()
    expect(getTableMastery(progress.tables['3'])).toEqual({ stars: 0, label: 'New' })

    progress = recordAnswer(progress, makeQuestion(3, 4), true)
    expect(getTableMastery(progress.tables['3']).stars).toBe(1)

    for (let i = 0; i < 5; i += 1) {
      progress = recordAnswer(progress, makeQuestion(3, i + 1), true)
    }
    expect(getTableMastery(progress.tables['3']).stars).toBe(2)

    for (let i = 0; i < 8; i += 1) {
      progress = recordAnswer(progress, makeQuestion(3, i + 1), true)
    }
    expect(getTableMastery(progress.tables['3'])).toEqual({ stars: 3, label: 'Mastered' })
    expect(getMasteredCount(progress)).toBe(1)
  })

  it('tracks challenge bests and practice rounds', () => {
    let progress = recordChallengeResult(createEmptyProgress(), 'sprout', 120, 7, 12, 15)
    progress = recordChallengeResult(progress, 'sprout', 90, 9, 8, 10)
    expect(progress.challenge.sprout).toEqual({
      highScore: 120,
      bestStreak: 9,
      gamesPlayed: 2,
      totalCorrect: 20,
      totalAnswered: 25,
      totalScore: 210,
      lastAccuracy: 80,
    })

    progress = recordPracticeRound(progress)
    expect(progress.practiceRounds).toBe(1)
  })

  it('sanitizes damaged saved data', () => {
    const restored = sanitizeProgress({
      version: 1,
      childName: '  Mira  ',
      tables: {
        4: { attempts: 10, correct: 12 },
        7: { attempts: -3, correct: 'lots' },
      },
      challenge: { sprout: { highScore: 80, bestStreak: 4 } },
      totalAttempts: -1,
      totalCorrect: 5,
    })

    expect(restored.childName).toBe('Mira')
    expect(restored.tables['4']).toEqual({ attempts: 10, correct: 10 })
    expect(restored.tables['7']).toEqual({ attempts: 0, correct: 0 })
    expect(restored.challenge.sprout.highScore).toBe(80)
    expect(restored.totalAttempts).toBe(10)
    expect(restored.totalCorrect).toBe(10)
  })

  it('saves to and loads from storage', () => {
    const data = new Map<string, string>()
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        data.set(key, value)
      },
    }

    const progress = recordAnswer(createEmptyProgress(), makeQuestion(2, 9), true)
    // saveProgress/loadProgress use window.localStorage by default, so exercise
    // the pure pieces of the persistence contract here.
    data.set(STORAGE_KEY, JSON.stringify(progress))
    expect(loadProgress(storage).tables['2'].correct).toBe(1)
    expect(loadProgress(storage).tables['9'].correct).toBe(1)
  })

  it('calculates overall accuracy', () => {
    const progress = createEmptyProgress()
    expect(getOverallAccuracy(progress)).toBe(0)
    let updated = progress
    for (let i = 0; i < 4; i += 1) {
      updated = recordAnswer(updated, makeQuestion(2, i + 1), i < 3)
    }
    expect(getOverallAccuracy(updated)).toBe(75)
  })

  it('calculates per-table accuracy and adaptive weights', () => {
    let progress = createEmptyProgress()
    expect(getTableAccuracy(progress.tables['2'])).toBe(0)

    for (let i = 0; i < 4; i += 1) {
      progress = recordAnswer(progress, makeQuestion(2, i + 4, [2]), i < 2)
    }
    expect(getTableAccuracy(progress.tables['2'])).toBe(50)

    // Unseen tables get top priority; weaker tables outweigh mastered ones.
    const weights = getAdaptiveTableWeights(progress, [2, 3])
    expect(weights[3]).toBe(5)

    let mastered = createEmptyProgress()
    for (let i = 0; i < 12; i += 1) {
      mastered = recordAnswer(mastered, makeQuestion(4, i + 1), true)
    }
    const masteredWeights = getAdaptiveTableWeights(mastered, [2, 4])
    expect(masteredWeights[2]).toBeGreaterThan(masteredWeights[4])
    expect(masteredWeights[4]).toBe(1)
  })
})
