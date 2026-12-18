import type { Energy, InterviewAnswer } from '../data/types.ts'
import type { Preferences } from '../engine/ideas.ts'
import { en, type Messages } from '../i18n/catalogs/en.ts'
import { AREAS, type AreaId } from '../library/index.ts'

export interface Choice {
  value: string
  label: string
}

export interface Question {
  id: 'enjoy' | 'energy' | 'time' | 'explore' | 'avoid'
  text: string
  /** One answer, or as many as the owner likes. Any question can be skipped. */
  kind: 'one' | 'many'
  choices: readonly Choice[]
}

const ENERGY_VALUES: readonly Energy[] = ['low', 'medium', 'high']

const TIME_VALUES: readonly string[] = ['5', '15', '30', '60']

/** The short interview (FR-1) in a language's words. Areas are what can be avoided (A-8). */
export function questionsIn(messages: Messages): readonly Question[] {
  const text = messages.interview.questions
  const areas: Choice[] = AREAS.map(({ id }) => ({
    value: id,
    label: messages.areas[id],
  }))
  const energies = ENERGY_VALUES.map((value) => ({
    value,
    label: messages.energies[value],
  }))
  const times = TIME_VALUES.map((value) => ({
    value,
    label: messages.interview.timeChoice(Number(value)),
  }))
  return [
    { id: 'enjoy', text: text.enjoy, kind: 'many', choices: areas },
    { id: 'energy', text: text.energy, kind: 'one', choices: energies },
    { id: 'time', text: text.time, kind: 'one', choices: times },
    { id: 'explore', text: text.explore, kind: 'many', choices: areas },
    { id: 'avoid', text: text.avoid, kind: 'many', choices: areas },
  ]
}

/** In English; the ids, kinds and values are the same in every language. */
export const QUESTIONS = questionsIn(en)

const AREA_IDS: ReadonlySet<string> = new Set(AREAS.map((area) => area.id))

function isAreaId(value: string): value is AreaId {
  return AREA_IDS.has(value)
}

function isEnergy(value: string): value is Energy {
  return (ENERGY_VALUES as readonly string[]).includes(value)
}

/**
 * Turns the stored answers into what the engine leans on (D-17). Answers are read from the device,
 * so anything that is not one of the offered choices is left out.
 */
export function preferencesFromAnswers(
  answers: readonly InterviewAnswer[],
): Preferences {
  const valuesOf = (id: Question['id']): string[] =>
    answers.find((answer) => answer.questionId === id)?.values ?? []

  const avoidAreas = [...new Set(valuesOf('avoid').filter(isAreaId))]
  // Leaving an area out wins over wanting more of it (FR-1.d).
  const exploreAreas = [
    ...new Set([...valuesOf('enjoy'), ...valuesOf('explore')]),
  ].filter(
    (value): value is AreaId => isAreaId(value) && !avoidAreas.includes(value),
  )
  const preferences: Preferences = { exploreAreas, avoidAreas }

  const energy = valuesOf('energy').find(isEnergy)
  const minutes = valuesOf('time').find((value) => TIME_VALUES.includes(value))
  return {
    ...preferences,
    ...(energy !== undefined && { usualEnergy: energy }),
    ...(minutes !== undefined && { freeMinutes: Number(minutes) }),
  }
}

/** Where a half-finished interview carries on: the first question with no answer, skipped ones included (FR-1.b). */
export function nextQuestionIndex(answers: readonly InterviewAnswer[]): number {
  const answered = new Set(answers.map((answer) => answer.questionId))
  const index = QUESTIONS.findIndex((question) => !answered.has(question.id))
  return index === -1 ? QUESTIONS.length : index
}
