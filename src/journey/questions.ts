import type { DayKey } from '../data/types.ts'
import { daysBetween } from '../engine/days.ts'

export interface ReflectionQuestion {
  /** Stored with the answer, so never reuse one for other words. */
  id: string
  text: string
}

export const REFLECTION_QUESTIONS: readonly ReflectionQuestion[] = [
  { id: 'small-joy', text: 'What was one small good thing today?' },
  { id: 'noticed', text: 'What did you notice today?' },
  { id: 'enjoyed', text: 'What did you enjoy, even a little?' },
  { id: 'curious', text: 'What made you curious today?' },
  { id: 'again', text: 'Is there something you would like to do again?' },
  { id: 'ease', text: 'What felt easy today?' },
  { id: 'thanks', text: 'Who or what are you glad of today?' },
  { id: 'learned', text: 'What is one thing you found out today?' },
  { id: 'kind', text: 'What is a kind word for today?' },
  { id: 'tomorrow', text: 'What would be nice tomorrow?' },
]

/** One question per day, the next in the list each day, so two days in a row differ (FR-9.a). */
export function questionFor(day: DayKey): ReflectionQuestion {
  const size = REFLECTION_QUESTIONS.length
  const index = ((daysBetween('2026-01-01', day) % size) + size) % size
  return REFLECTION_QUESTIONS[index]
}

export function questionText(id: string): string | undefined {
  return REFLECTION_QUESTIONS.find((question) => question.id === id)?.text
}
