import type { DayKey } from '../data/types.ts'
import { daysBetween } from '../engine/days.ts'
import { en } from '../i18n/catalogs/en.ts'

export type PartOfDay = 'morning' | 'afternoon' | 'evening'

/** The night before runs on until this hour, so an open just after midnight is not "morning". */
const MORNING_FROM_HOUR = 5
const AFTERNOON_FROM_HOUR = 12
const EVENING_FROM_HOUR = 18

/** The English lists; each language has its own in its catalog (D-34, D-36). */
export const GREETINGS: Record<PartOfDay | 'back', readonly string[]> =
  en.greetings

export function partOfDay(now: Date): PartOfDay {
  const hour = now.getHours()
  if (hour < MORNING_FROM_HOUR || hour >= EVENING_FROM_HOUR) return 'evening'
  return hour < AFTERNOON_FROM_HOUR ? 'morning' : 'afternoon'
}

/**
 * The greeting for a day: each list is taken one line further every day, so two days in a row never
 * read the same (FR-8.a). After a gap it is a plain welcome, whatever the hour (FR-8.b).
 */
export function greetingFor(
  day: DayKey,
  part: PartOfDay,
  afterGap: boolean,
  greetings: typeof GREETINGS = GREETINGS,
): string {
  const lines = greetings[afterGap ? 'back' : part]
  const size = lines.length
  const index = ((daysBetween('2026-01-01', day) % size) + size) % size
  return lines[index] ?? ''
}
