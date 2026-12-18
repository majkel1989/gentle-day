import Dexie from 'dexie'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BACKUP_FORMAT_1_SAMPLE } from '../test/backupFormat1Sample.ts'
import { resetDb } from '../test/resetDb.ts'
import { sampleRowsOf } from '../test/sampleRows.ts'
import { createBackup, exportBackup, type BackupFile } from './backup.ts'
import {
  readBackup,
  restoreBackup,
  safetyBackupFileName,
  type BackupRefusal,
} from './backupImport.ts'
import { db, GentleDayDb } from './db.ts'
import { SCHEMA_VERSIONS, type SchemaVersion } from './schema.ts'

const EXPORTED_AT = new Date('2026-12-10T09:30:00.000Z')
const RESTORED_AT = new Date('2026-12-18T18:00:00.000Z')
const CURRENT_VERSION = SCHEMA_VERSIONS.at(-1)?.version ?? 0

beforeEach(resetDb)

type Snapshot = Record<string, unknown[]>

async function snapshot(database: Dexie = db): Promise<Snapshot> {
  return Object.fromEntries(
    await Promise.all(
      database.tables.map(async (table) => [table.name, await table.toArray()]),
    ),
  ) as Snapshot
}

/** Puts at least one row in every table: today, history, library edits, picture and interview. */
async function seedEveryTable(): Promise<void> {
  await db.settings.put({ key: 'lastBackupAt', value: '2026-12-01T08:00:00Z' })
  await db.settings.put({
    key: 'energyToday',
    value: { day: '2026-12-09', level: 'low' },
  })
  await db.settings.put({ key: 'language', value: 'pl' })
  await db.interviewAnswers.put({ questionId: 'energy', values: ['calm'] })
  await db.picks.bulkAdd([
    {
      day: '2026-12-09',
      ref: { kind: 'idea', ideaId: 'body-001' },
      status: 'done',
      carriedCount: 0,
      shrunk: false,
    },
    {
      day: '2026-12-10',
      ref: { kind: 'task', taskId: 1 },
      status: 'open',
      carriedCount: 2,
      shrunk: true,
    },
  ])
  await db.tasks.add({
    title: 'Water the plants',
    tinyStep: 'Fill the can',
    schedule: { kind: 'routine', weekdays: [1, 4] },
    paused: false,
  })
  await db.ideaStates.put({ ideaId: 'mind-002', saved: true, hidden: false })
  await db.ideaLog.bulkAdd([
    { ideaId: 'body-001', kind: 'tried', day: '2026-12-09' },
    { ideaId: 'own-1', kind: 'tried', day: '2026-12-08' },
  ])
  await db.ideaEdits.put({ ideaId: 'home-003', minutes: 5 })
  await db.ownIdeas.put({
    id: 'own-1',
    draft: false,
    title: 'Bake bread',
    area: 'home',
    minutes: 30,
    energy: 'medium',
    tinyStep: 'Find the flour',
    removed: true,
  })
  await db.reflections.put({
    day: '2026-12-09',
    questionId: 'small-joy',
    text: 'The walk',
  })
  await db.openedDays.bulkPut([{ day: '2026-12-08' }, { day: '2026-12-09' }])
}

async function exportToText(): Promise<string> {
  let saved = ''
  await exportBackup(EXPORTED_AT, (_name, text) => {
    saved = text
  })
  return saved
}

function readOk(text: string, versions = SCHEMA_VERSIONS): BackupFile {
  const result = readBackup(text, versions)
  if (!result.ok) throw new Error(`refused as ${result.refusal}`)
  return result.file
}

/** The snapshot with `lastBackupAt` set as a restore leaves it. */
function withLastBackupAt(tables: Snapshot, value: string): Snapshot {
  const settings = tables.settings as { key: string }[]
  return {
    ...tables,
    settings: [
      ...settings.filter((row) => row.key !== 'lastBackupAt'),
      { key: 'lastBackupAt', value },
    ].sort((a, b) => a.key.localeCompare(b.key)),
  }
}

describe('backup import: reading a file', () => {
  it('FR-10.b accepts a file just exported, with its rows as they were', async () => {
    await seedEveryTable()
    const before = await snapshot()

    const file = readOk(await exportToText())

    expect(file.schemaVersion).toBe(CURRENT_VERSION)
    expect(file.exportedAt).toBe(EXPORTED_AT.toISOString())
    expect(file.tables).toEqual(before)
  })

  const valid = (): Record<string, unknown> =>
    JSON.parse(BACKUP_FORMAT_1_SAMPLE) as Record<string, unknown>
  const tablesOf = (file: Record<string, unknown>) =>
    file.tables as Record<string, unknown>
  const withChange = (change: (file: Record<string, unknown>) => void) => {
    const file = valid()
    change(file)
    return JSON.stringify(file)
  }

  const refused: [string, string, BackupRefusal][] = [
    ['text that is not JSON', 'hello', 'unreadable'],
    [
      'a backup cut off half way',
      BACKUP_FORMAT_1_SAMPLE.slice(0, 400),
      'unreadable',
    ],
    ['an empty file', '', 'unreadable'],
    ['a JSON list', '[]', 'not-backup'],
    ['a JSON number', '42', 'not-backup'],
    ['JSON null', 'null', 'not-backup'],
    ['another JSON object', '{"hello": 1}', 'not-backup'],
    [
      'a file from another app',
      withChange((file) => {
        file.app = 'other-app'
      }),
      'not-backup',
    ],
    [
      'a newer backup format',
      withChange((file) => {
        file.formatVersion = 2
      }),
      'newer',
    ],
    [
      'a newer schema version',
      withChange((file) => {
        file.schemaVersion = CURRENT_VERSION + 1
      }),
      'newer',
    ],
    [
      'a format version that is not a number',
      withChange((file) => {
        file.formatVersion = '1'
      }),
      'damaged',
    ],
    [
      'a schema version that was never released',
      withChange((file) => {
        file.schemaVersion = 0
      }),
      'damaged',
    ],
    [
      'a schema version that is not a whole number',
      withChange((file) => {
        file.schemaVersion = 0.5
      }),
      'damaged',
    ],
    [
      'an export date that is not a date',
      withChange((file) => {
        file.exportedAt = 'yesterday'
      }),
      'damaged',
    ],
    [
      'no tables',
      withChange((file) => {
        delete file.tables
      }),
      'damaged',
    ],
    [
      'tables that are a list',
      withChange((file) => {
        file.tables = []
      }),
      'damaged',
    ],
    [
      'a table left out',
      withChange((file) => {
        delete tablesOf(file).openedDays
      }),
      'damaged',
    ],
    [
      'a table the schema does not have',
      withChange((file) => {
        tablesOf(file).strangers = []
      }),
      'damaged',
    ],
    [
      'a table that is not a list',
      withChange((file) => {
        tablesOf(file).reflections = {}
      }),
      'damaged',
    ],
    [
      'a row that is not an object',
      withChange((file) => {
        tablesOf(file).openedDays = ['2026-11-19']
      }),
      'damaged',
    ],
    [
      'a row without its key',
      withChange((file) => {
        tablesOf(file).reflections = [{ questionId: 'q', text: 'no day' }]
      }),
      'damaged',
    ],
    [
      'a row with an empty key',
      withChange((file) => {
        tablesOf(file).openedDays = [{ day: '' }]
      }),
      'damaged',
    ],
    [
      'a numbered row whose number is not a whole number above zero',
      withChange((file) => {
        tablesOf(file).picks = [{ id: -1, day: '2026-11-19' }]
      }),
      'damaged',
    ],
    [
      'two rows with the same key',
      withChange((file) => {
        tablesOf(file).openedDays = [
          { day: '2026-11-19' },
          { day: '2026-11-19' },
        ]
      }),
      'damaged',
    ],
  ]

  it.each(refused)('FR-10.c refuses %s', (_what, text, refusal) => {
    expect(readBackup(text)).toEqual({ ok: false, refusal })
  })

  it('FR-10.c a refused file leaves the data as it was', async () => {
    await seedEveryTable()
    const before = await snapshot()

    for (const [, text] of refused) readBackup(text)

    expect(await snapshot()).toEqual(before)
  })
})

describe('backup import: restoring', () => {
  it('FR-10.b a round trip on an empty database restores the same state', async () => {
    await seedEveryTable()
    const before = await snapshot()
    const text = await exportToText()
    await resetDb()
    const saveFile = vi.fn()

    const result = await restoreBackup(readOk(text), {
      now: RESTORED_AT,
      saveFile,
    })

    // The file is itself a backup of what is now on the device.
    expect(await snapshot()).toEqual(
      withLastBackupAt(before, EXPORTED_AT.toISOString()),
    )
    // Nothing was there to keep, so no safety file is made.
    expect(saveFile).not.toHaveBeenCalled()
    expect(result).toEqual({ safetyBackupName: null })
  })

  it('FR-10.b the restored rows are found through their indexes, and new rows get new numbers', async () => {
    await seedEveryTable()
    const text = await exportToText()
    await resetDb()

    await restoreBackup(readOk(text), { now: RESTORED_AT, saveFile: vi.fn() })

    expect(await db.picks.where('day').equals('2026-12-10').count()).toBe(1)
    expect(await db.ideaLog.where('ideaId').equals('own-1').count()).toBe(1)
    const newId = await db.picks.add({
      day: '2026-12-18',
      ref: { kind: 'idea', ideaId: 'mind-002' },
      status: 'open',
      carriedCount: 0,
      shrunk: false,
    })
    expect(newId).toBeGreaterThan(2)
  })

  it('FR-10.b replaces what was there, after saving it to a safety file first', async () => {
    await db.reflections.put({
      day: '2026-12-17',
      questionId: 'q',
      text: 'Kept',
    })
    await db.openedDays.put({ day: '2026-12-17' })
    const before = await snapshot()
    const saved: { name: string; text: string; oldRowThere: boolean }[] = []

    const result = await restoreBackup(readOk(BACKUP_FORMAT_1_SAMPLE), {
      now: RESTORED_AT,
      saveFile: async (name, text) => {
        const oldRowThere =
          (await db.reflections.get('2026-12-17')) !== undefined
        saved.push({ name, text, oldRowThere })
      },
    })

    expect(saved).toHaveLength(1)
    // The safety file was saved before anything was replaced, and holds the old data.
    expect(saved[0]?.oldRowThere).toBe(true)
    expect(saved[0]?.name).toBe(safetyBackupFileName(RESTORED_AT))
    expect(result).toEqual({
      safetyBackupName: safetyBackupFileName(RESTORED_AT),
    })
    const safety = readOk(saved[0]?.text ?? '')
    expect(safety.tables).toEqual(before)
    expect(safety.exportedAt).toBe(RESTORED_AT.toISOString())
    expect(await db.reflections.get('2026-12-17')).toBeUndefined()
    expect(await db.reflections.toArray()).toEqual(sampleRowsOf(1).reflections)
  })

  it('names the safety file apart from a backup, for the day in the device time zone', () => {
    expect(safetyBackupFileName(new Date(2026, 11, 18, 23, 45))).toBe(
      'gentle-day-before-restore-2026-12-18.json',
    )
  })

  it('FR-10.c changes nothing when the safety file cannot be saved', async () => {
    await seedEveryTable()
    const before = await snapshot()

    await expect(
      restoreBackup(readOk(BACKUP_FORMAT_1_SAMPLE), {
        now: RESTORED_AT,
        saveFile: () => {
          throw new Error('no space')
        },
      }),
    ).rejects.toThrow('no space')

    expect(await snapshot()).toEqual(before)
  })

  it('FR-10.c writes all or nothing: a table that fails to write leaves every table as it was', async () => {
    await seedEveryTable()
    const before = await snapshot()
    // The last table written fails, after every other table was already cleared and filled.
    const lastTable = db.tables.at(-1)
    if (!lastTable) throw new Error('no tables')
    const bulkAdd = vi
      .spyOn(lastTable, 'bulkAdd')
      .mockRejectedValue(new Error('disk full'))

    await expect(
      restoreBackup(readOk(BACKUP_FORMAT_1_SAMPLE), {
        now: RESTORED_AT,
        saveFile: vi.fn(),
      }),
    ).rejects.toThrow()

    expect(bulkAdd).toHaveBeenCalled()
    bulkAdd.mockRestore()
    expect(await snapshot()).toEqual(before)
  })

  it('FR-10.d the frozen file of the first backup format restores into the current schema', async () => {
    await restoreBackup(readOk(BACKUP_FORMAT_1_SAMPLE), {
      now: RESTORED_AT,
      saveFile: vi.fn(),
    })

    const file = JSON.parse(BACKUP_FORMAT_1_SAMPLE) as BackupFile
    expect(await snapshot()).toEqual(
      withLastBackupAt(
        sampleRowsOf(CURRENT_VERSION) as Snapshot,
        file.exportedAt,
      ),
    )
  })

  it('keeps the later of the two backup dates when the file names a newer one', async () => {
    const file = readOk(BACKUP_FORMAT_1_SAMPLE)
    const later = '2026-11-25T10:00:00.000Z'
    file.tables.settings = [{ key: 'lastBackupAt', value: later }]

    await restoreBackup(file, { now: RESTORED_AT, saveFile: vi.fn() })

    expect(await db.settings.get('lastBackupAt')).toEqual({
      key: 'lastBackupAt',
      value: later,
    })
  })
})

describe('backup import: files from an older schema version (FR-10.d)', () => {
  // A throwaway version 2 that renames a field of tasks and adds a table, standing in for the first
  // real schema change. It is never shipped.
  const VERSION_2: SchemaVersion = {
    version: 2,
    stores: { tasks: '++id, title', notes: '++id' },
    upgrade: async (transaction) => {
      await transaction
        .table('tasks')
        .toCollection()
        .modify((row: { tinyStep?: string; firstStep?: string }) => {
          row.firstStep = row.tinyStep ?? 'Begin'
          delete row.tinyStep
        })
    },
  }
  const WITH_VERSION_2 = [...SCHEMA_VERSIONS, VERSION_2]
  const DB_NAME = 'gentle-day-import-version-2-test'
  let database: GentleDayDb

  beforeEach(async () => {
    database = new GentleDayDb(DB_NAME, WITH_VERSION_2)
    await database.open()
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(DB_NAME)
  })

  async function temporaryDatabases(): Promise<string[]> {
    return (await Dexie.getDatabaseNames()).filter(
      (name) => name.startsWith('gentle-day-import-') && name !== DB_NAME,
    )
  }

  it('FR-10.d upgrades the frozen first-format file through the migrations, leaving no temporary database', async () => {
    const file = readOk(BACKUP_FORMAT_1_SAMPLE, WITH_VERSION_2)

    await restoreBackup(file, {
      now: RESTORED_AT,
      saveFile: vi.fn(),
      database,
      versions: WITH_VERSION_2,
    })

    expect(await database.table('tasks').toArray()).toEqual([
      {
        id: 1,
        title: 'Water the plants',
        firstStep: 'Begin',
        schedule: { kind: 'once', day: '2026-11-20' },
        paused: false,
      },
    ])
    expect(await database.table('notes').toArray()).toEqual([])
    expect(
      await database
        .table('tasks')
        .where('title')
        .equals('Water the plants')
        .count(),
    ).toBe(1)
    expect(await database.reflections.toArray()).toEqual(
      sampleRowsOf(1).reflections,
    )
    expect(await temporaryDatabases()).toEqual([])
  })

  it('FR-10.c a file of version 2 is newer for the current build, and fine for the build that has it', () => {
    const file = JSON.parse(BACKUP_FORMAT_1_SAMPLE) as BackupFile
    const text = JSON.stringify({
      ...file,
      schemaVersion: 2,
      tables: { ...file.tables, notes: [] },
    })

    expect(readBackup(text, SCHEMA_VERSIONS)).toEqual({
      ok: false,
      refusal: 'newer',
    })
    expect(readBackup(text, WITH_VERSION_2).ok).toBe(true)
  })

  it('FR-10.c an upgrade that fails changes nothing and leaves no temporary database', async () => {
    const failing: SchemaVersion = {
      ...VERSION_2,
      upgrade: () => Promise.reject(new Error('cannot upgrade')),
    }
    await database.reflections.put({
      day: '2026-12-17',
      questionId: 'q',
      text: 'Kept',
    })
    const before = await snapshot(database)
    const saveFile = vi.fn()

    await expect(
      restoreBackup(readOk(BACKUP_FORMAT_1_SAMPLE, WITH_VERSION_2), {
        now: RESTORED_AT,
        saveFile,
        database,
        versions: [...SCHEMA_VERSIONS, failing],
      }),
    ).rejects.toThrow()

    expect(await snapshot(database)).toEqual(before)
    // The upgrade runs before the safety file, so a file that cannot be restored saves nothing.
    expect(saveFile).not.toHaveBeenCalled()
    expect(await temporaryDatabases()).toEqual([])
  })
})

describe('backup export still holds (FR-10.a)', () => {
  it('FR-10.a a restored database exports the same rows again', async () => {
    await restoreBackup(readOk(BACKUP_FORMAT_1_SAMPLE), {
      now: RESTORED_AT,
      saveFile: vi.fn(),
    })

    const again = await createBackup(RESTORED_AT)

    expect(again.tables).toEqual(await snapshot())
  })
})
