import type { DayKey } from '../data/types.ts'

// On-screen text is English (A-1), so the date is too, whatever the device language.
const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

/** A day as it is shown, such as "Friday 18 December". */
export function formatDay(day: DayKey): string {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number)
  return DATE_FORMAT.format(new Date(year, month - 1, date))
}
