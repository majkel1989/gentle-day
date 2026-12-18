import { db } from './db.ts'
import type { DayKey, Reflection } from './types.ts'

export function getReflection(day: DayKey): Promise<Reflection | undefined> {
  return db.reflections.get(day)
}

/** One reflection per day: saving again edits it (FR-9.c). */
export async function saveReflection(
  day: DayKey,
  questionId: string,
  text: string,
): Promise<void> {
  await db.reflections.put({ day, questionId, text })
}

export function deleteReflection(day: DayKey): Promise<void> {
  return db.reflections.delete(day)
}

/** Newest day first (FR-9.b). */
export function listReflections(): Promise<Reflection[]> {
  return db.reflections.orderBy('day').reverse().toArray()
}

/** Notes that the app was opened on this day. Doing it again the same day changes nothing. */
export async function recordOpenedDay(day: DayKey): Promise<void> {
  await db.openedDays.put({ day })
}

/** The latest day before the given one on which the app was opened, if there is any. */
export async function lastOpenedDayBefore(
  day: DayKey,
): Promise<DayKey | undefined> {
  return (await db.openedDays.where('day').below(day).last())?.day
}

/** The days the app was opened, oldest first. */
export async function listOpenedDays(): Promise<DayKey[]> {
  return (await db.openedDays.orderBy('day').toArray()).map((row) => row.day)
}
