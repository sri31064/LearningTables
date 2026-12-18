export type ChallengeLevelId = 'sprout' | 'star' | 'champ'

export type FocusId = 'all' | '1-5' | '6-10' | '11-15' | `table-${number}`

export type QuestionKind = 'multiply' | 'missing'

export interface Question {
  id: string
  kind: QuestionKind
  /** The times table being practised (the first factor). */
  a: number
  /** The other factor. For missing-number questions, this is the hidden answer. */
  b: number
  /** The numeric answer. */
  answer: number
  /** Four shuffled answer choices. */
  options: number[]
  /** Every table involved in the fact, used for mastery tracking. */
  involved: number[]
}

export interface AnswerEntry {
  question: Question
  selected: number
  correct: boolean
}

export interface TableStats {
  attempts: number
  correct: number
}

export interface ChallengeRecord {
  highScore: number
  bestStreak: number
  gamesPlayed: number
  totalCorrect: number
  totalAnswered: number
  totalScore: number
  lastAccuracy: number
}

export interface Progress {
  version: 1
  childName: string
  tables: Record<string, TableStats>
  challenge: Record<ChallengeLevelId, ChallengeRecord>
  totalAttempts: number
  totalCorrect: number
  practiceRounds: number
}

export interface ProfilesStore {
  version: 2
  activeChildName: string
  profiles: Record<string, Progress>
}

export interface ChallengeLevel {
  id: ChallengeLevelId
  name: string
  tagline: string
  description: string
  tables: number[]
  multiplierMax: number
  seconds: number
  allowMissing: boolean
  missingChance: number
  icon: 'sprout' | 'star' | 'trophy'
  tone: 'mint' | 'yellow' | 'coral'
}

export interface ChallengeResult {
  levelId: ChallengeLevelId
  score: number
  correct: number
  answered: number
  bestStreak: number
  accuracy: number
  stars: number
  rank: string
  grade: string
  ratingLabel: string
}
