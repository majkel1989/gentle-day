import { beforeEach, describe, expect, it } from 'vitest'
import { resetDb } from '../test/resetDb.ts'
import { db } from './db.ts'
import {
  clearInterview,
  getInterviewAnswers,
  saveInterviewAnswer,
} from './interview.ts'
import { getSetting, setSetting } from './settings.ts'

beforeEach(resetDb)

describe('settings', () => {
  it('returns nothing for a setting that was never saved', async () => {
    expect(await getSetting('lastBackupAt')).toBeUndefined()
  })

  it('keeps a saved setting, and a later save replaces it', async () => {
    await setSetting('lastBackupAt', '2026-11-01T08:00:00.000Z')
    await setSetting('lastBackupAt', '2026-11-08T08:00:00.000Z')

    expect(await getSetting('lastBackupAt')).toBe('2026-11-08T08:00:00.000Z')
    expect(await db.settings.count()).toBe(1)
  })

  it("keeps today's energy together with the day it was set (FR-6.c)", async () => {
    await setSetting('energyToday', { day: '2026-11-20', level: 'low' })

    expect(await getSetting('energyToday')).toEqual({
      day: '2026-11-20',
      level: 'low',
    })
  })
})

describe('interview answers', () => {
  it('FR-1.b keeps each answer as soon as it is given, across a reopened database', async () => {
    await saveInterviewAnswer('interests', ['walking', 'drawing'])
    await saveInterviewAnswer('energy', ['calm'])

    db.close()
    await db.open()

    expect(await getInterviewAnswers()).toEqual([
      { questionId: 'energy', values: ['calm'] },
      { questionId: 'interests', values: ['walking', 'drawing'] },
    ])
  })

  it('FR-1.c a changed answer replaces the old one', async () => {
    await saveInterviewAnswer('energy', ['calm'])
    await saveInterviewAnswer('energy', ['lively'])

    expect(await getInterviewAnswers()).toEqual([
      { questionId: 'energy', values: ['lively'] },
    ])
  })

  it('FR-1.a a skipped question can be saved with no values', async () => {
    await saveInterviewAnswer('avoid', [])

    expect(await getInterviewAnswers()).toEqual([
      { questionId: 'avoid', values: [] },
    ])
  })

  it('FR-1.c the interview can be cleared to start again', async () => {
    await saveInterviewAnswer('energy', ['calm'])

    await clearInterview()

    expect(await getInterviewAnswers()).toEqual([])
  })
})
