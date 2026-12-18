import { MAX_MULTIPLIER, resolveFocusTables } from '@/data/tables'
import type { ChallengeLevel, Question, QuestionKind } from '@/types'

export type Rng = () => number
export type TableWeights = Record<number, number>

let questionCounter = 0

function nextId(): string {
  questionCounter += 1
  return `q-${questionCounter}`
}

export function randInt(min: number, max: number, rng: Rng = Math.random): number {
  const low = Math.min(min, max)
  const high = Math.max(min, max)
  return low + Math.floor(rng() * (high - low + 1))
}

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function pickRandom<T>(items: readonly T[], rng: Rng = Math.random): T {
  return items[randInt(0, items.length - 1, rng)]
}

export function weightedPick<T>(
  items: readonly T[],
  weightFor: (item: T) => number,
  rng: Rng = Math.random,
): T {
  if (items.length === 0) {
    throw new Error('weightedPick requires at least one item')
  }
  const weights = items.map((item) => Math.max(0, weightFor(item)))
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  if (total <= 0) return pickRandom(items, rng)

  let roll = rng() * total
  for (let index = 0; index < items.length; index += 1) {
    roll -= weights[index]
    if (roll < 0) return items[index]
  }
  return items[items.length - 1]
}

/**
 * Produces four unique, positive options: the correct answer plus three
 * plausible-looking distractors. It never returns duplicates.
 */
export function buildOptions(
  answer: number,
  candidates: readonly number[],
  rng: Rng = Math.random,
  max = Number.POSITIVE_INFINITY,
): number[] {
  const seen = new Set<number>([answer])
  const distractors: number[] = []

  const tryAdd = (raw: number) => {
    const value = Math.round(raw)
    if (value >= 1 && value <= max && !seen.has(value)) {
      seen.add(value)
      distractors.push(value)
    }
  }

  for (const candidate of shuffle(candidates, rng)) {
    if (distractors.length === 3) break
    tryAdd(candidate)
  }

  for (let offset = 1; distractors.length < 3 && offset < 500; offset += 1) {
    tryAdd(answer - offset)
    if (distractors.length === 3) break
    tryAdd(answer + offset)
  }

  return shuffle([answer, ...distractors.slice(0, 3)], rng)
}

function multiplyDistractors(a: number, b: number): number[] {
  const product = a * b
  return [
    product - a,
    product + a,
    product - b,
    product + b,
    product - 1,
    product + 1,
    product - 2,
    product + 2,
    product - 10,
    product + 10,
    a + b,
    Math.abs(a - b),
    (a + 1) * b,
    a * (b + 1),
  ]
}

function missingFactorDistractors(a: number, b: number): number[] {
  return [b - 1, b + 1, b - 2, b + 2, b - 3, b + 3, a, Math.abs(a - b), a + b, b + a - 1]
}

function createQuestion(a: number, b: number, kind: QuestionKind, rng: Rng): Question {
  const product = a * b
  const answer = kind === 'missing' ? b : product
  const candidates =
    kind === 'missing'
      ? missingFactorDistractors(a, b).filter((value) => value !== product)
      : multiplyDistractors(a, b)
  const max = kind === 'missing' ? 20 : Number.POSITIVE_INFINITY
  const involved = a === b ? [a] : [a, b]

  return {
    id: nextId(),
    kind,
    a,
    b,
    answer,
    options: buildOptions(answer, candidates, rng, max),
    involved,
  }
}

function avoidAdjacentRepeats(tables: number[], rng: Rng): number[] {
  if (tables.length < 2) return tables
  const result = [...tables]
  for (let i = 1; i < result.length; i += 1) {
    if (result[i] === result[i - 1]) {
      for (let j = i + 1; j < result.length; j += 1) {
        if (result[j] !== result[i - 1]) {
          ;[result[i], result[j]] = [result[j], result[i]]
          break
        }
      }
    }
  }
  // If a single value still echoes at the very end, rotate it toward the front.
  if (result[result.length - 1] === result[result.length - 2]) {
    for (let j = 0; j < result.length - 2; j += 1) {
      if (result[j] !== result[result.length - 1]) {
        ;[result[result.length - 1], result[j]] = [result[j], result[result.length - 1]]
        break
      }
    }
  }
  // Final safety shuffle pass for any remaining rare conflicts.
  for (let i = 1; i < result.length; i += 1) {
    if (result[i] === result[i - 1]) {
      const swapWith = (i + 1) % result.length
      if (result[swapWith] !== result[i - 1]) {
        ;[result[i], result[swapWith]] = [result[swapWith], result[i]]
      }
    }
  }
  void rng
  return result
}

function buildBalancedTableSequence(tables: number[], count: number, rng: Rng): number[] {
  const sequence: number[] = []
  while (sequence.length < count) {
    for (const table of shuffle(tables, rng)) {
      if (sequence.length >= count) break
      sequence.push(table)
    }
  }
  return avoidAdjacentRepeats(sequence.slice(0, count), rng)
}

function buildWeightedTableSequence(
  tables: number[],
  count: number,
  weights: TableWeights,
  rng: Rng,
): number[] {
  const sequence: number[] = []
  for (let index = 0; index < count; index += 1) {
    const previous = sequence[sequence.length - 1]
    const candidates = previous === undefined ? tables : tables.filter((table) => table !== previous)
    const pool = candidates.length > 0 ? candidates : tables
    sequence.push(
      weightedPick(pool, (table) => weights[table] ?? 1, rng),
    )
  }
  return sequence
}

/**
 * Creates a practice round. By default every table in the chosen focus gets a
 * fair turn. When weights are supplied (from the child's progress), tables that
 * need more work are chosen more often.
 */
export function generatePracticeRound(
  focus: Parameters<typeof resolveFocusTables>[0],
  count: number,
  rng: Rng = Math.random,
  weights?: TableWeights,
): Question[] {
  const tables = resolveFocusTables(focus)
  const safeCount = Math.max(1, Math.min(50, Math.floor(count)))
  const sequence = weights
    ? buildWeightedTableSequence(tables, safeCount, weights, rng)
    : buildBalancedTableSequence(tables, safeCount, rng)
  const usedMultipliers = new Map<number, Set<number>>()
  const questions: Question[] = []
  let previousFact = ''

  for (const table of sequence) {
    let used = usedMultipliers.get(table)
    if (!used) {
      used = new Set<number>()
      usedMultipliers.set(table, used)
    }
    if (used.size >= MAX_MULTIPLIER) used.clear()

    const available = Array.from({ length: MAX_MULTIPLIER }, (_, i) => i + 1).filter(
      (multiplier) => !used.has(multiplier),
    )
    const previousMultiplier = previousFact.startsWith(`${table}x`)
      ? Number(previousFact.split('x')[1])
      : -1
    const withoutPrevious = available.filter((multiplier) => multiplier !== previousMultiplier)
    const pool = withoutPrevious.length > 0 ? withoutPrevious : available
    const multiplier = pickRandom(pool, rng)

    used.add(multiplier)
    previousFact = `${table}x${multiplier}`
    questions.push(createQuestion(table, multiplier, 'multiply', rng))
  }

  return questions
}

/**
 * Creates one challenge question, avoiding an immediate repeat of the previous
 * fact. Higher levels add missing-number questions for extra brain power.
 */
export function generateChallengeQuestion(
  level: ChallengeLevel,
  previous: Question | null = null,
  rng: Rng = Math.random,
  weights?: TableWeights,
): Question {
  let fallback: Question | null = null

  for (let attempt = 0; attempt < 40; attempt += 1) {
    const table = weights
      ? weightedPick(level.tables, (candidate) => weights[candidate] ?? 1, rng)
      : pickRandom(level.tables, rng)
    const other = randInt(1, level.multiplierMax, rng)
    const kind: QuestionKind =
      level.allowMissing && rng() < level.missingChance ? 'missing' : 'multiply'
    const repeats =
      previous !== null &&
      previous.kind === kind &&
      previous.a === table &&
      previous.b === other

    if (!repeats) {
      const question = createQuestion(table, other, kind, rng)
      if (!fallback) fallback = question
      // For missing-number questions, also avoid showing the same equation again.
      if (
        previous !== null &&
        previous.a === table &&
        previous.b === other
      ) {
        continue
      }
      return question
    }
  }

  return fallback ?? createQuestion(pickRandom(level.tables, rng), 1, 'multiply', rng)
}

export function questionSpoken(question: Question): string {
  if (question.kind === 'missing') {
    return `${question.a} times what number equals ${question.a * question.b}?`
  }
  return `What is ${question.a} times ${question.b}?`
}

export function answerExplanation(question: Question): string {
  if (question.kind === 'missing') {
    return `${question.a} × ${question.b} = ${question.a * question.b}, so the missing number is ${question.b}.`
  }
  const groups = question.b === 1 ? 'group' : 'groups'
  return `${question.b} ${groups} of ${question.a} make ${question.a * question.b}.`
}

export function skipCount(table: number, steps: number): number[] {
  return Array.from({ length: steps }, (_, index) => table * (index + 1))
}
