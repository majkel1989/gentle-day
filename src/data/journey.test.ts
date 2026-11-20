import { beforeEach, describe, expect, it } from 'vitest'
import { resetDb } from '../test/resetDb.ts'
import {
  deleteReflection,
  getReflection,
  listOpenedDays,
  listReflections,
  recordOpenedDay,
  saveReflection,
} from './journey.ts'

beforeEach(resetDb)

describe('reflections', () => {
  it('FR-9.a has no reflection for a day that has none', async () => {
    expect(await getReflection('2026-11-20')).toBeUndefined()
  })

  it('FR-9.b lists reflections newest day first', async () => {
    await saveReflection('2026-11-18', 'small-joy', 'Tea in the sun.')
    await saveReflection('2026-11-20', 'small-joy', 'A quiet walk.')
    await saveReflection('2026-11-19', 'small-joy', 'Drew a leaf.')

    const days = (await listReflections()).map((reflection) => reflection.day)

    expect(days).toEqual(['2026-11-20', '2026-11-19', '2026-11-18'])
  })

  it('FR-9.c editing a reflection replaces its text for that day', async () => {
    await saveReflection('2026-11-20', 'small-joy', 'A quiet walk.')
    await saveReflection(
      '2026-11-20',
      'small-joy',
      'A quiet walk by the river.',
    )

    expect(await listReflections()).toEqual([
      {
        day: '2026-11-20',
        questionId: 'small-joy',
        text: 'A quiet walk by the river.',
      },
    ])
  })

  it('FR-9.c deleting a reflection removes it', async () => {
    await saveReflection('2026-11-20', 'small-joy', 'A quiet walk.')

    await deleteReflection('2026-11-20')

    expect(await getReflection('2026-11-20')).toBeUndefined()
  })

  it('FR-9.a a very long reflection is kept whole', async () => {
    const text = 'calm '.repeat(5000)

    await saveReflection('2026-11-20', 'small-joy', text)

    expect((await getReflection('2026-11-20'))?.text).toBe(text)
  })
})

describe('opened days', () => {
  it('A-6 records each day the app was opened once, however often it opens', async () => {
    await recordOpenedDay('2026-11-19')
    await recordOpenedDay('2026-11-19')
    await recordOpenedDay('2026-11-21')

    expect(await listOpenedDays()).toEqual(['2026-11-19', '2026-11-21'])
  })
})
