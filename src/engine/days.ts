import type { DayKey } from '../data/types.ts'

const MS_PER_DAY = 86_400_000

/** The calendar day of a moment in the device's own time zone (FR-3.a). */
export function dayKeyOf(date: Date): DayKey {
  const year = String(date.getFullYear())
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Day arithmetic runs in UTC, so a daylight-saving change can never add or lose a day.
function utcMs(day: DayKey): number {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number)
  return Date.UTC(year, month - 1, date)
}

/** The weekday of a day as `Date.getDay()` gives it: 0 is Sunday. */
export function weekdayOf(day: DayKey): number {
  return new Date(utcMs(day)).getUTCDay()
}

/** Whole days from `from` to `to`; negative when `to` comes first. */
export function daysBetween(from: DayKey, to: DayKey): number {
  return Math.round((utcMs(to) - utcMs(from)) / MS_PER_DAY)
}

export function addDays(day: DayKey, days: number): DayKey {
  const moved = new Date(utcMs(day) + days * MS_PER_DAY)
  return moved.toISOString().slice(0, 10)
}
