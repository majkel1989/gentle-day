import { describe, expect, it } from 'vitest'
import { NO_PREFERENCES } from '../engine/ideas.ts'
import { AREAS } from '../library/index.ts'
import {
  nextQuestionIndex,
  preferencesFromAnswers,
  QUESTIONS,
} from './questions.ts'

const ALL_AREAS = AREAS.map((area) => area.id)

describe('interview questions', () => {
  it('FR-1 asks about five questions: enjoy, energy, time, explore and avoid', () => {
    expect(QUESTIONS.map((question) => question.id)).toEqual([
      'enjoy',
      'energy',
      'time',
      'explore',
      'avoid',
    ])
  })

  it('A-8 offers the nine areas as the things to avoid', () => {
    const avoid = QUESTIONS.find((question) => question.id === 'avoid')
    expect(avoid?.choices.map((choice) => choice.value)).toEqual(ALL_AREAS)
  })
})

describe('preferencesFromAnswers', () => {
  it('FR-1 every question skipped, or none answered, leans nothing', () => {
    expect(preferencesFromAnswers([])).toEqual(NO_PREFERENCES)
    expect(
      preferencesFromAnswers(
        QUESTIONS.map((question) => ({ questionId: question.id, values: [] })),
      ),
    ).toEqual(NO_PREFERENCES)
  })

  it('FR-1 enjoyed and explored areas both come up more often, once each', () => {
    const preferences = preferencesFromAnswers([
      { questionId: 'enjoy', values: ['body', 'nature'] },
      { questionId: 'explore', values: ['nature', 'career'] },
    ])

    expect(preferences.exploreAreas).toEqual(['body', 'nature', 'career'])
  })

  it('FR-1 usual energy and free time feed the engine', () => {
    const preferences = preferencesFromAnswers([
      { questionId: 'energy', values: ['low'] },
      { questionId: 'time', values: ['15'] },
    ])

    expect(preferences.usualEnergy).toBe('low')
    expect(preferences.freeMinutes).toBe(15)
  })

  it('FR-1.d an area marked avoid wins over the same area to explore', () => {
    const preferences = preferencesFromAnswers([
      { questionId: 'enjoy', values: ['body'] },
      { questionId: 'explore', values: ['mind', 'home'] },
      { questionId: 'avoid', values: ['mind'] },
    ])

    expect(preferences.avoidAreas).toEqual(['mind'])
    expect(preferences.exploreAreas).toEqual(['body', 'home'])
  })

  it('FR-1 all areas chosen to explore is kept as it is', () => {
    const preferences = preferencesFromAnswers([
      { questionId: 'explore', values: ALL_AREAS },
    ])

    expect(preferences.exploreAreas).toEqual(ALL_AREAS)
  })

  it('ignores unknown questions and values, such as answers from an early test build', () => {
    const preferences = preferencesFromAnswers([
      { questionId: 'energy', values: ['calm'] },
      { questionId: 'time', values: ['forever'] },
      { questionId: 'avoid', values: ['space', 'home'] },
      { questionId: 'mood', values: ['body'] },
    ])

    expect(preferences).toEqual({ exploreAreas: [], avoidAreas: ['home'] })
  })
})

describe('nextQuestionIndex', () => {
  it('FR-1.b resumes from the first question without an answer', () => {
    expect(nextQuestionIndex([])).toBe(0)
    expect(
      nextQuestionIndex([
        { questionId: 'enjoy', values: ['body'] },
        { questionId: 'energy', values: [] },
      ]),
    ).toBe(2)
  })

  it('FR-1.b counts a skipped question as answered', () => {
    expect(
      nextQuestionIndex([
        { questionId: 'enjoy', values: [] },
        { questionId: 'time', values: ['5'] },
      ]),
    ).toBe(1)
  })

  it('is past the last question when every question has an answer', () => {
    expect(
      nextQuestionIndex(
        QUESTIONS.map((question) => ({ questionId: question.id, values: [] })),
      ),
    ).toBe(QUESTIONS.length)
  })
})
