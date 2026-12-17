import { TABLE_NUMBERS } from '@/data/tables'
import type {
  ChallengeLevelId,
  ChallengeRecord,
  Progress,
  Question,
  TableStats,
} from '@/types'

export const STORAGE_KEY = 'learning-tables-progress-v1'
const CHALLENGE_IDS: ChallengeLevelId[] = ['sprout', 'star', 'champ']

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

function defaultStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

function safeCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : 0
}

function emptyChallengeRecord(): ChallengeRecord {
  return { highScore: 0, bestStreak: 0, gamesPlayed: 0 }
}

export function createEmptyProgress(): Progress {
  const tables: Record<string, TableStats> = {}
  for (const table of TABLE_NUMBERS) {
    tables[String(table)] = { attempts: 0, correct: 0 }
  }
  return {
    version: 1,
    tables,
    challenge: {
      sprout: emptyChallengeRecord(),
      star: emptyChallengeRecord(),
      champ: emptyChallengeRecord(),
    },
    totalAttempts: 0,
    totalCorrect: 0,
    practiceRounds: 0,
  }
}

/** Rebuilds a valid progress object from unknown saved data. */
export function sanitizeProgress(raw: unknown): Progress {
  const fresh = createEmptyProgress()
  if (!raw || typeof raw !== 'object') return fresh

  const input = raw as Record<string, unknown>
  const rawTables = input.tables
  if (rawTables && typeof rawTables === 'object') {
    for (const table of TABLE_NUMBERS) {
      const entry = (rawTables as Record<string, unknown>)[String(table)]
      if (entry && typeof entry === 'object') {
        const attempts = safeCount((entry as Record<string, unknown>).attempts)
        const correct = Math.min(
          attempts,
          safeCount((entry as Record<string, unknown>).correct),
        )
        fresh.tables[String(table)] = { attempts, correct }
      }
    }
  }

  const rawChallenge = input.challenge
  if (rawChallenge && typeof rawChallenge === 'object') {
    for (const id of CHALLENGE_IDS) {
      const entry = (rawChallenge as Record<string, unknown>)[id]
      if (entry && typeof entry === 'object') {
        const record = entry as Record<string, unknown>
        fresh.challenge[id] = {
          highScore: safeCount(record.highScore),
          bestStreak: safeCount(record.bestStreak),
          gamesPlayed: safeCount(record.gamesPlayed),
        }
      }
    }
  }

  const attemptsFromTables = TABLE_NUMBERS.reduce(
    (sum, table) => sum + fresh.tables[String(table)].attempts,
    0,
  )
  const correctFromTables = TABLE_NUMBERS.reduce(
    (sum, table) => sum + fresh.tables[String(table)].correct,
    0,
  )

  // Each answer touches one or two tables, so fall back to the table totals when
  // the saved aggregate numbers are missing or nonsensical.
  const savedAttempts = safeCount(input.totalAttempts)
  const savedCorrect = safeCount(input.totalCorrect)
  fresh.totalAttempts = savedAttempts >= correctFromTables ? savedAttempts : attemptsFromTables
  fresh.totalCorrect =
    savedCorrect >= correctFromTables && savedCorrect <= fresh.totalAttempts
      ? savedCorrect
      : Math.min(correctFromTables, fresh.totalAttempts)
  fresh.practiceRounds = safeCount(input.practiceRounds)

  return fresh
}

export function loadProgress(storage: StorageLike | null = defaultStorage()): Progress {
  if (!storage) return createEmptyProgress()
  try {
    const saved = storage.getItem(STORAGE_KEY)
    if (!saved) return createEmptyProgress()
    return sanitizeProgress(JSON.parse(saved))
  } catch {
    return createEmptyProgress()
  }
}

export function saveProgress(
  progress: Progress,
  storage: StorageLike | null = defaultStorage(),
): void {
  if (!storage) return
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Storage can be full or blocked (private browsing). The app still works in memory.
  }
}

export function recordAnswer(progress: Progress, question: Question, correct: boolean): Progress {
  const tables = { ...progress.tables }
  for (const table of question.involved) {
    const key = String(table)
    const current = tables[key] ?? { attempts: 0, correct: 0 }
    tables[key] = {
      attempts: current.attempts + 1,
      correct: current.correct + (correct ? 1 : 0),
    }
  }
  return {
    ...progress,
    tables,
    totalAttempts: progress.totalAttempts + 1,
    totalCorrect: progress.totalCorrect + (correct ? 1 : 0),
  }
}

export function recordPracticeRound(progress: Progress): Progress {
  return { ...progress, practiceRounds: progress.practiceRounds + 1 }
}

export function recordChallengeResult(
  progress: Progress,
  levelId: ChallengeLevelId,
  score: number,
  bestStreak: number,
): Progress {
  const previous = progress.challenge[levelId] ?? emptyChallengeRecord()
  return {
    ...progress,
    challenge: {
      ...progress.challenge,
      [levelId]: {
        highScore: Math.max(previous.highScore, safeCount(score)),
        bestStreak: Math.max(previous.bestStreak, safeCount(bestStreak)),
        gamesPlayed: previous.gamesPlayed + 1,
      },
    },
  }
}

export interface TableMastery {
  stars: 0 | 1 | 2 | 3
  label: string
}

export function getTableMastery(stats: TableStats | undefined): TableMastery {
  if (!stats || stats.attempts === 0) return { stars: 0, label: 'New' }
  const accuracy = stats.correct / stats.attempts
  if (stats.correct >= 12 && accuracy >= 0.8) return { stars: 3, label: 'Mastered' }
  if (stats.correct >= 5 && accuracy >= 0.65) return { stars: 2, label: 'Almost there' }
  return { stars: 1, label: 'Learning' }
}

export function getTableStats(progress: Progress, table: number): TableStats {
  return progress.tables[String(table)] ?? { attempts: 0, correct: 0 }
}

export function getTotalStars(progress: Progress): number {
  return TABLE_NUMBERS.reduce(
    (sum, table) => sum + getTableMastery(progress.tables[String(table)]).stars,
    0,
  )
}

export function getMasteredCount(progress: Progress): number {
  return TABLE_NUMBERS.filter(
    (table) => getTableMastery(progress.tables[String(table)]).stars === 3,
  ).length
}

export function getOverallAccuracy(progress: Progress): number {
  if (progress.totalAttempts === 0) return 0
  return Math.round((progress.totalCorrect / progress.totalAttempts) * 100)
}
