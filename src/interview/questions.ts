import type { Energy, InterviewAnswer } from '../data/types.ts'
import type { Preferences } from '../engine/ideas.ts'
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

const AREA_CHOICES: readonly Choice[] = AREAS.map(({ id, label }) => ({
  value: id,
  label,
}))

const ENERGY_CHOICES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
] as const satisfies readonly { value: Energy; label: string }[]

const TIME_CHOICES: readonly Choice[] = [5, 15, 30, 60].map((minutes) => ({
  value: String(minutes),
  label: `About ${String(minutes)} minutes`,
}))

/** The short interview (FR-1). Areas are what can be avoided (A-8). */
export const QUESTIONS: readonly Question[] = [
  {
    id: 'enjoy',
    text: 'What do you already enjoy?',
    kind: 'many',
    choices: AREA_CHOICES,
  },
  {
    id: 'energy',
    text: 'How is your energy on a usual day?',
    kind: 'one',
    choices: ENERGY_CHOICES,
  },
  {
    id: 'time',
    text: 'How much time is usually free for something small?',
    kind: 'one',
    choices: TIME_CHOICES,
  },
  {
    id: 'explore',
    text: 'Which areas would you like to explore?',
    kind: 'many',
    choices: AREA_CHOICES,
  },
  {
    id: 'avoid',
    text: 'Anything to leave out for now?',
    kind: 'many',
    choices: AREA_CHOICES,
  },
]

const AREA_IDS: ReadonlySet<string> = new Set(AREAS.map((area) => area.id))

function isAreaId(value: string): value is AreaId {
  return AREA_IDS.has(value)
}

function isEnergy(value: string): value is Energy {
  return ENERGY_CHOICES.some((choice) => choice.value === value)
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
  const minutes = valuesOf('time').find((value) =>
    TIME_CHOICES.some((choice) => choice.value === value),
  )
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
