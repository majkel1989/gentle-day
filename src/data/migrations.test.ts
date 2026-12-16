import { describe, expect, it } from 'vitest'
import { upgradeFrom } from '../test/migrationHarness.ts'
import { SAMPLE_ROWS, sampleRowsOf } from '../test/sampleRows.ts'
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

  it('NFR-5.b every released version has sample rows for each of its tables, and no others', () => {
    for (const [index, entry] of SCHEMA_VERSIONS.entries()) {
      const declared = new Set(
        SCHEMA_VERSIONS.slice(0, index + 1).flatMap((previous) =>
          Object.keys(previous.stores),
        ),
      )
      const sample = SAMPLE_ROWS[entry.version]

      expect(
        sample,
        `sample rows for version ${String(entry.version)}`,
      ).toBeDefined()
      expect(Object.keys(sample ?? {}).sort()).toEqual([...declared].sort())
      for (const [table, rows] of Object.entries(sample ?? {})) {
        expect(rows.length, `rows in ${table}`).toBeGreaterThan(0)
      }
    }
  })

  it('NFR-5.b the version 1 sample rows open in the current schema as its sample rows', async () => {
    const current = SCHEMA_VERSIONS.at(-1)?.version ?? 0

    await upgradeFrom({
      from: [V1_AS_RELEASED],
      to: SCHEMA_VERSIONS,
      seed: async (previous) => {
        for (const [table, rows] of Object.entries(sampleRowsOf(1))) {
          await previous.table(table).bulkPut([...rows])
        }
      },
      check: async (upgraded) => {
        for (const [table, rows] of Object.entries(sampleRowsOf(current))) {
          expect(await upgraded.table(table).toArray(), table).toEqual(rows)
        }
        // The indexes still find the rows.
        expect(
          await upgraded.picks.where('day').equals('2026-11-19').count(),
        ).toBe(1)
        expect(
          await upgraded.ideaLog.where('ideaId').equals('body-001').count(),
        ).toBe(1)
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
