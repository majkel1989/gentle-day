import { describe, expect, it } from 'vitest'
import { upgradeFrom } from '../test/migrationHarness.ts'
import { SCHEMA_VERSIONS, type SchemaVersion } from './schema.ts'

// A copy of version 1 as released. Once a version has shipped it must never change: a change goes
// into a new version with an upgrade function and a test here (NFR-5.b).
const V1_AS_RELEASED: SchemaVersion = {
  version: 1,
  stores: {
    settings: 'key',
    interviewAnswers: 'questionId',
    picks: '++id, day',
    tasks: '++id',
    ideaStates: 'ideaId',
    ideaLog: '++id, ideaId, day',
    ideaEdits: 'ideaId',
    ownIdeas: 'id',
    reflections: 'day',
    openedDays: 'day',
  },
}

describe('database migrations (NFR-5.b)', () => {
  it('NFR-5.b version 1 is kept exactly as released', () => {
    expect(SCHEMA_VERSIONS[0]).toEqual(V1_AS_RELEASED)
  })

  it('NFR-5.b every version has a higher number than the one before', () => {
    const numbers = SCHEMA_VERSIONS.map((entry) => entry.version)

    expect(numbers).toEqual([...numbers].sort((a, b) => a - b))
    expect(new Set(numbers).size).toBe(numbers.length)
  })

  it('NFR-5.b data written by version 1 opens unchanged in the current schema', async () => {
    await upgradeFrom({
      from: [V1_AS_RELEASED],
      to: SCHEMA_VERSIONS,
      seed: async (previous) => {
        await previous.table('settings').put({
          key: 'lastBackupAt',
          value: '2026-11-01T08:00:00.000Z',
        })
        await previous
          .table('interviewAnswers')
          .put({ questionId: 'energy', values: ['calm'] })
        await previous.table('picks').add({
          day: '2026-11-19',
          ref: { kind: 'idea', ideaId: 'body-001' },
          status: 'open',
          carriedCount: 0,
          shrunk: false,
        })
        await previous.table('tasks').add({
          title: 'Water the plants',
          schedule: { kind: 'once', day: '2026-11-20' },
          paused: false,
        })
        await previous
          .table('ideaStates')
          .put({ ideaId: 'body-001', saved: true, hidden: false })
        await previous.table('ideaLog').add({
          ideaId: 'body-001',
          kind: 'tried',
          day: '2026-11-19',
        })
        await previous
          .table('ideaEdits')
          .put({ ideaId: 'body-001', title: 'A slower walk' })
        await previous.table('ownIdeas').put({
          id: 'own:1',
          draft: true,
          title: 'Learn to juggle',
        })
        await previous.table('reflections').put({
          day: '2026-11-19',
          questionId: 'small-joy',
          text: 'The light on the water.',
        })
        await previous.table('openedDays').put({ day: '2026-11-19' })
      },
      check: async (upgraded) => {
        expect(await upgraded.settings.get('lastBackupAt')).toEqual({
          key: 'lastBackupAt',
          value: '2026-11-01T08:00:00.000Z',
        })
        expect(await upgraded.interviewAnswers.toArray()).toEqual([
          { questionId: 'energy', values: ['calm'] },
        ])
        expect(
          await upgraded.picks.where('day').equals('2026-11-19').count(),
        ).toBe(1)
        expect(
          (await upgraded.tasks.toArray()).map((row) => row.title),
        ).toEqual(['Water the plants'])
        expect(await upgraded.ideaStates.toArray()).toEqual([
          { ideaId: 'body-001', saved: true, hidden: false },
        ])
        expect(
          await upgraded.ideaLog.where('ideaId').equals('body-001').count(),
        ).toBe(1)
        expect(
          (await upgraded.ideaEdits.toArray()).map((row) => row.title),
        ).toEqual(['A slower walk'])
        expect(
          (await upgraded.ownIdeas.toArray()).map((row) => row.id),
        ).toEqual(['own:1'])
        expect(
          (await upgraded.reflections.toArray()).map((row) => row.text),
        ).toEqual(['The light on the water.'])
        expect(
          (await upgraded.openedDays.toArray()).map((row) => row.day),
        ).toEqual(['2026-11-19'])
      },
    })
  })

  it('NFR-5.b the harness upgrades a sample migration without losing a row', async () => {
    // A throwaway version 2 that renames a field and adds an index, to prove the harness
    // runs upgrade functions over real rows. It is never shipped.
    const sampleVersion2: SchemaVersion = {
      version: 2,
      stores: { tasks: '++id, title' },
      upgrade: async (transaction) => {
        await transaction
          .table('tasks')
          .toCollection()
          .modify((row: { tinyStep?: string; firstStep?: string }) => {
            row.firstStep = row.tinyStep
            delete row.tinyStep
          })
      },
    }

    await upgradeFrom({
      from: SCHEMA_VERSIONS,
      to: [...SCHEMA_VERSIONS, sampleVersion2],
      seed: async (previous) => {
        await previous.table('tasks').bulkAdd([
          { title: 'Stretch', tinyStep: 'Stand up', paused: false },
          { title: 'Read', tinyStep: 'Open the book', paused: true },
          { title: 'No step yet', paused: false },
        ])
      },
      check: async (upgraded) => {
        const rows = await upgraded.table('tasks').orderBy('id').toArray()

        expect(rows).toEqual([
          { id: 1, title: 'Stretch', firstStep: 'Stand up', paused: false },
          { id: 2, title: 'Read', firstStep: 'Open the book', paused: true },
          { id: 3, title: 'No step yet', firstStep: undefined, paused: false },
        ])
        expect(
          await upgraded.table('tasks').where('title').equals('Read').count(),
        ).toBe(1)
      },
    })
  })
})
