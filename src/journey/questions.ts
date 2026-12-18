import type { DayKey } from '../data/types.ts'
import { daysBetween } from '../engine/days.ts'
import { en, type Messages } from '../i18n/catalogs/en.ts'

export interface ReflectionQuestion {
  /** Stored with the answer, so never reuse one for other words. */
  id: string
  text: string
}

const QUESTION_IDS = Object.keys(
  en.reflection.questions,
) as (keyof Messages['reflection']['questions'])[]

function questionsIn(messages: Messages): ReflectionQuestion[] {
  return QUESTION_IDS.map((id) => ({
    id,
    text: messages.reflection.questions[id],
  }))
}

/** In English, in the order the days go through them. */
export const REFLECTION_QUESTIONS: readonly ReflectionQuestion[] =
  questionsIn(en)

/** One question per day, the next in the list each day, so two days in a row differ (FR-9.a). */
export function questionFor(
  day: DayKey,
  messages: Messages = en,
): ReflectionQuestion {
  const size = QUESTION_IDS.length
  const index = ((daysBetween('2026-01-01', day) % size) + size) % size
  return questionsIn(messages)[index]
}

export function questionText(
  id: string,
  messages: Messages = en,
): string | undefined {
  return questionsIn(messages).find((question) => question.id === id)?.text
}
