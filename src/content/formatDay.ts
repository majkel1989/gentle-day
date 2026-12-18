import type { DayKey } from '../data/types.ts'

// Dates are written in the language of the app, whatever the device language (FR-11.c).

/** A day as it is shown, such as "Friday 18 December" in `en-GB`. */
export function formatDay(day: DayKey, locale: string): string {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number)
  const written = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(year, month - 1, date))
  // It stands on a line of its own, and Polish writes weekdays without a capital.
  return written.charAt(0).toLocaleUpperCase(locale) + written.slice(1)
}

/** A moment as its date, such as "18 December 2026" in `en-GB`. */
export function formatDate(timestamp: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(
    new Date(timestamp),
  )
}
