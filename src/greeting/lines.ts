import type { DayKey } from '../data/types.ts'
import { daysBetween } from '../engine/days.ts'

export type PartOfDay = 'morning' | 'afternoon' | 'evening'

/** The night before runs on until this hour, so an open just after midnight is not "morning". */
const MORNING_FROM_HOUR = 5
const AFTERNOON_FROM_HOUR = 12
const EVENING_FROM_HOUR = 18

/** No two lists share a line, so a change of list can never repeat yesterday's words. */
export const GREETINGS = {
  morning: [
    'Good morning. No rush at all.',
    'Morning. Take it gently.',
    'Good morning. It is nice to see you.',
    'A soft start to you this morning.',
    'Hello, and good morning.',
  ],
  afternoon: [
    'Good afternoon. No rush at all.',
    'Hello. A gentle afternoon to you.',
    'Good afternoon. It is nice to see you.',
    'Afternoon. There is time for something small.',
    'Hello, and good afternoon.',
  ],
  evening: [
    'Good evening. Slow is just right.',
    'Hello. A quiet evening to you.',
    'Good evening. It is nice to see you.',
    'Evening. Settle in as you like.',
    'Hello, and good evening.',
  ],
  back: [
    'Welcome back. It is good to see you.',
    'Welcome back. Start wherever you like.',
    'Hello again, and welcome.',
    'It is lovely to have you here. Welcome back.',
    'Welcome back. One small thing is plenty.',
  ],
} as const satisfies Record<PartOfDay | 'back', readonly string[]>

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
): string {
  const lines: readonly string[] = GREETINGS[afterGap ? 'back' : part]
  const size = lines.length
  const index = ((daysBetween('2026-01-01', day) % size) + size) % size
  return lines[index] ?? ''
}
