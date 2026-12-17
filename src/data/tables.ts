import type { FocusId } from '@/types'

export const TABLE_NUMBERS = Array.from({ length: 15 }, (_, index) => index + 1)
export const MAX_MULTIPLIER = 12

export const TABLE_TIPS: Record<number, string> = {
  1: 'Any number times 1 stays the same. It is like looking in a mirror!',
  2: 'Double the other number. For 2 × 8, double 8 to get 16.',
  3: 'Double it, then add one more group. 3 × 7 = 14 + 7 = 21.',
  4: 'Double, double! 4 × 6: double 6 to get 12, then double again to get 24.',
  5: 'Skip count by 5s. Every answer ends in 0 or 5.',
  6: 'Multiply by 3, then double it. 6 × 4: 3 × 4 = 12, and double 12 is 24.',
  7: 'Split the 7 into 5 + 2. 7 × 8 = 5 × 8 + 2 × 8 = 40 + 16 = 56.',
  8: 'Double three times! 8 × 3: 3 → 6 → 12 → 24.',
  9: 'Use the 10s trick and take one group away. 9 × 6 = 60 − 6 = 54.',
  10: 'Put a zero at the end. 10 × 7 = 70.',
  11: 'Add the 10 times answer to one more group. 11 × 6 = 60 + 6 = 66.',
  12: 'Use 10 groups plus 2 groups. 12 × 4 = 40 + 8 = 48.',
  13: 'Break 13 into 10 + 3. 13 × 4 = 40 + 12 = 52.',
  14: 'Break 14 into 10 + 4, or double the 7s. 14 × 3 = 42.',
  15: 'Break 15 into 10 + 5. 15 × 4 = 40 + 20 = 60.',
}

export interface FocusOption {
  id: FocusId
  label: string
  helper: string
}

export const MIXED_FOCUS_OPTIONS: FocusOption[] = [
  { id: 'all', label: 'All tables', helper: '1–15 mixed' },
  { id: '1-5', label: 'Tables 1–5', helper: 'Warm-up' },
  { id: '6-10', label: 'Tables 6–10', helper: 'Middle set' },
  { id: '11-15', label: 'Tables 11–15', helper: 'Big numbers' },
]

export const QUESTION_COUNTS = [5, 10, 15] as const

export function resolveFocusTables(focus: FocusId): number[] {
  if (focus === 'all') return [...TABLE_NUMBERS]
  if (focus === '1-5') return [1, 2, 3, 4, 5]
  if (focus === '6-10') return [6, 7, 8, 9, 10]
  if (focus === '11-15') return [11, 12, 13, 14, 15]

  const table = Number(focus.replace('table-', ''))
  return Number.isInteger(table) && table >= 1 && table <= 15 ? [table] : [...TABLE_NUMBERS]
}

export function focusLabel(focus: FocusId): string {
  if (focus === 'all') return 'All tables · 1 to 15'
  if (focus === '1-5') return 'Tables 1–5'
  if (focus === '6-10') return 'Tables 6–10'
  if (focus === '11-15') return 'Tables 11–15'
  return `The ${focus.replace('table-', '')} times table`
}

export function focusDescription(focus: FocusId): string {
  if (focus === 'all') return 'A little bit of everything, from 1s all the way to 15s.'
  if (focus === '1-5') return 'Friendly numbers to warm up your multiplying muscles.'
  if (focus === '6-10') return 'The classic tables — perfect for building real confidence.'
  if (focus === '11-15') return 'Big numbers, no big deal. You have got this!'
  return 'One table, all to yourself. Take your time and spot the pattern.'
}

export function parseFocus(value: string | undefined): FocusId {
  if (!value) return 'all'
  if (value === 'all' || value === '1-5' || value === '6-10' || value === '11-15') return value
  const match = /^table-(\d+)$/.exec(value)
  if (match) {
    const table = Number(match[1])
    if (table >= 1 && table <= 15) return `table-${table}`
  }
  return 'all'
}

export function practicePath(focus: FocusId): string {
  return focus === 'all' ? '/practice' : `/practice/${focus}`
}
