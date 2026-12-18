import type { DayKey, Task } from '../data/types.ts'
import { weekdayOf } from '../engine/days.ts'

/**
 * The own things that belong to a day: one-off tasks set for it and routines that repeat on its
 * weekday. Only that day is looked at, so nothing from earlier days piles up (FR-5.a, FR-5.b).
 * Paused ones are left out (FR-5.c).
 */
export function tasksDueOn(tasks: readonly Task[], day: DayKey): Task[] {
  const weekday = weekdayOf(day)
  return tasks.filter(
    ({ paused, schedule }) =>
      !paused &&
      (schedule.kind === 'once'
        ? schedule.day === day
        : schedule.weekdays.includes(weekday)),
  )
}
