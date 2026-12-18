import { TABLE_NUMBERS } from '@/data/tables'
import type {
  ChallengeLevelId,
  ChallengeRecord,
  ProfilesStore,
  Progress,
  Question,
  TableStats,
} from '@/types'

export const STORAGE_KEY = 'learning-tables-progress-v1'
export const PROFILES_STORAGE_KEY = 'learning-tables-profiles-v2'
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
  return {
    highScore: 0,
    bestStreak: 0,
    gamesPlayed: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    totalScore: 0,
    lastAccuracy: 0,
  }
}

export function createEmptyProgress(): Progress {
  const tables: Record<string, TableStats> = {}
  for (const table of TABLE_NUMBERS) {
    tables[String(table)] = { attempts: 0, correct: 0 }
  }
  return {
    version: 1,
    childName: '',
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
  if (typeof input.childName === 'string') {
    fresh.childName = input.childName.trim().slice(0, 40)
  }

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
          totalCorrect: safeCount(record.totalCorrect),
          totalAnswered: safeCount(record.totalAnswered),
          totalScore: safeCount(record.totalScore),
          lastAccuracy: Math.min(100, safeCount(record.lastAccuracy)),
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
  correct = 0,
  answered = 0,
): Progress {
  const previous = progress.challenge[levelId] ?? emptyChallengeRecord()
  const safeCorrect = safeCount(correct)
  const safeAnswered = Math.max(safeCorrect, safeCount(answered))
  const accuracy = safeAnswered > 0 ? Math.round((safeCorrect / safeAnswered) * 100) : 0
  return {
    ...progress,
    challenge: {
      ...progress.challenge,
      [levelId]: {
        highScore: Math.max(previous.highScore, safeCount(score)),
        bestStreak: Math.max(previous.bestStreak, safeCount(bestStreak)),
        gamesPlayed: previous.gamesPlayed + 1,
        totalCorrect: previous.totalCorrect + safeCorrect,
        totalAnswered: previous.totalAnswered + safeAnswered,
        totalScore: previous.totalScore + safeCount(score),
        lastAccuracy: accuracy,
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

export function getTableAccuracy(stats: TableStats | undefined): number {
  if (!stats || stats.attempts === 0) return 0
  return Math.round((stats.correct / stats.attempts) * 100)
}

/**
 * Tables with less practice or weaker accuracy get a heavier weight so adaptive
 * question rounds spend more time where the child needs it most, while still
 * revisiting stronger tables.
 */
export function getAdaptiveTableWeights(
  progress: Progress,
  tables: readonly number[] = TABLE_NUMBERS,
): Record<number, number> {
  const weights: Record<number, number> = {}
  for (const table of tables) {
    const stats = getTableStats(progress, table)
    if (stats.attempts === 0) {
      weights[table] = 5
      continue
    }

    const accuracy = getTableAccuracy(stats)
    const mastery = getTableMastery(stats)
    if (mastery.stars === 3) weights[table] = 1
    else if (mastery.stars === 2) weights[table] = 2
    else if (accuracy < 50) weights[table] = 5
    else weights[table] = 4
  }
  return weights
}


function normalizeChildName(name: string): string {
  return name.trim().slice(0, 40)
}

export function profileId(name: string): string {
  const normalized = normalizeChildName(name).toLowerCase().replace(/\s+/g, '-')
  return normalized || 'child'
}

export function createChildProgress(name = ''): Progress {
  const progress = createEmptyProgress()
  progress.childName = normalizeChildName(name)
  return progress
}

function sanitizeProfile(raw: unknown, fallbackName = ''): Progress {
  const progress = sanitizeProgress(raw)
  const name = normalizeChildName(progress.childName || fallbackName)
  progress.childName = name
  return progress
}

export function createEmptyProfilesStore(): ProfilesStore {
  return {
    version: 2,
    activeChildName: '',
    profiles: {},
  }
}

export function sanitizeProfilesStore(raw: unknown): ProfilesStore {
  const fresh = createEmptyProfilesStore()
  if (!raw || typeof raw !== 'object') return fresh
  const input = raw as Record<string, unknown>

  const rawProfiles = input.profiles
  if (rawProfiles && typeof rawProfiles === 'object') {
    for (const [key, value] of Object.entries(rawProfiles as Record<string, unknown>)) {
      if (!value || typeof value !== 'object') continue
      const name = normalizeChildName(
        ((value as Record<string, unknown>).childName as string) || key,
      )
      if (!name) continue
      fresh.profiles[name] = sanitizeProfile(value, name)
    }
  }

  const active = normalizeChildName(
    typeof input.activeChildName === 'string' ? input.activeChildName : '',
  )
  fresh.activeChildName = active && fresh.profiles[active] ? active : Object.keys(fresh.profiles)[0] ?? ''
  return fresh
}

export function loadProfilesStore(
  storage: StorageLike | null = defaultStorage(),
): ProfilesStore {
  if (!storage) return createEmptyProfilesStore()
  try {
    const saved = storage.getItem(PROFILES_STORAGE_KEY)
    if (saved) return sanitizeProfilesStore(JSON.parse(saved))

    // Migrate legacy single-profile progress.
    const legacy = storage.getItem(STORAGE_KEY)
    if (!legacy) return createEmptyProfilesStore()
    const migrated = sanitizeProgress(JSON.parse(legacy))
    if (!migrated.childName) {
      // Keep anonymous legacy progress available as the default unnamed profile.
      return {
        version: 2,
        activeChildName: '',
        profiles: { '': { ...migrated, childName: '' } },
      }
    }
    return {
      version: 2,
      activeChildName: migrated.childName,
      profiles: { [migrated.childName]: migrated },
    }
  } catch {
    return createEmptyProfilesStore()
  }
}

export function saveProfilesStore(
  store: ProfilesStore,
  storage: StorageLike | null = defaultStorage(),
): void {
  if (!storage) return
  try {
    storage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(store))
  } catch {
    // Storage can be full or blocked. The app still works in memory.
  }
}

export function getActiveProfile(store: ProfilesStore): Progress {
  const name = store.activeChildName
  if (name && store.profiles[name]) return store.profiles[name]
  if (store.profiles['']) return store.profiles['']
  const first = Object.values(store.profiles)[0]
  return first ?? createChildProgress('')
}

export function upsertProfile(store: ProfilesStore, profile: Progress): ProfilesStore {
  const name = normalizeChildName(profile.childName)
  const normalized = { ...profile, childName: name }
  return {
    ...store,
    activeChildName: name,
    profiles: {
      ...store.profiles,
      [name]: normalized,
    },
  }
}

export function listProfiles(store: ProfilesStore): Progress[] {
  return Object.values(store.profiles).sort((a, b) => a.childName.localeCompare(b.childName))
}

export function getChallengeTotals(progress: Progress) {
  return (Object.keys(progress.challenge) as ChallengeLevelId[]).reduce(
    (acc, id) => {
      const record = progress.challenge[id] ?? emptyChallengeRecord()
      acc.gamesPlayed += record.gamesPlayed
      acc.totalCorrect += record.totalCorrect
      acc.totalAnswered += record.totalAnswered
      acc.totalScore += record.totalScore
      return acc
    },
    { gamesPlayed: 0, totalCorrect: 0, totalAnswered: 0, totalScore: 0 },
  )
}
