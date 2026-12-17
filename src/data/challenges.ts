import type { ChallengeLevel, ChallengeLevelId } from '@/types'

export const CHALLENGE_LEVELS: ChallengeLevel[] = [
  {
    id: 'sprout',
    name: 'Sprout',
    tagline: 'A gentle warm-up',
    description: 'Tables 1–5',
    tables: [1, 2, 3, 4, 5],
    multiplierMax: 10,
    seconds: 60,
    allowMissing: false,
    missingChance: 0,
    icon: 'sprout',
    tone: 'mint',
  },
  {
    id: 'star',
    name: 'Star',
    tagline: 'Step it up',
    description: 'Tables 1–10',
    tables: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    multiplierMax: 12,
    seconds: 90,
    allowMissing: true,
    missingChance: 0.3,
    icon: 'star',
    tone: 'yellow',
  },
  {
    id: 'champ',
    name: 'Champion',
    tagline: 'The big finish',
    description: 'Tables 1–15',
    tables: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    multiplierMax: 12,
    seconds: 120,
    allowMissing: true,
    missingChance: 0.4,
    icon: 'trophy',
    tone: 'coral',
  },
]

export const DEFAULT_CHALLENGE_LEVEL: ChallengeLevelId = 'sprout'

export function getChallengeLevel(id: ChallengeLevelId): ChallengeLevel {
  return CHALLENGE_LEVELS.find((level) => level.id === id) ?? CHALLENGE_LEVELS[0]
}

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}
