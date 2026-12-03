import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetDb } from '../test/resetDb.ts'
import {
  BACKUP_FORMAT_VERSION,
  backupFileName,
  createBackup,
  exportBackup,
  type BackupFile,
} from './backup.ts'
import { db } from './db.ts'
import { SCHEMA_VERSIONS } from './schema.ts'
import { getSetting } from './settings.ts'

const EXPORTED_AT = new Date('2026-12-10T09:30:00.000Z')

beforeEach(resetDb)

/** Puts at least one row in every table of schema version 1. */
async function seedEveryTable(): Promise<void> {
  await db.settings.put({ key: 'lastBackupAt', value: '2026-12-01T08:00:00Z' })
  await db.interviewAnswers.put({ questionId: 'energy', values: ['calm'] })
  await db.picks.add({
    day: '2026-12-09',
    ref: { kind: 'idea', ideaId: 'body-001' },
    status: 'done',
    carriedCount: 0,
    shrunk: false,
  })
  await db.tasks.add({
    title: 'Water the plants',
    schedule: { kind: 'routine', weekdays: [1, 4] },
    paused: false,
  })
  await db.ideaStates.put({ ideaId: 'mind-002', saved: true, hidden: false })
  await db.ideaLog.add({ ideaId: 'body-001', kind: 'tried', day: '2026-12-09' })
  await db.ideaEdits.put({ ideaId: 'home-003', minutes: 5 })
  await db.ownIdeas.put({ id: 'own-1', draft: true, title: 'Bake bread' })
  await db.reflections.put({
    day: '2026-12-09',
    questionId: 'small-joy',
    text: 'The walk',
  })
  await db.openedDays.put({ day: '2026-12-09' })
}

/** Every table name the current schema declares, from the schema list itself. */
function currentSchemaTables(): string[] {
  const names = new Set(
    SCHEMA_VERSIONS.flatMap((version) => Object.keys(version.stores)),
  )
  return [...names].sort()
}

async function exportToText(): Promise<string> {
  let saved = ''
  await exportBackup(EXPORTED_AT, (_name, text) => {
    saved = text
  })
  return saved
}

describe('backup export', () => {
  it('FR-10.a the exported file is JSON with the format version, the schema version and the export date', async () => {
    const file = JSON.parse(await exportToText()) as BackupFile

    expect(file.app).toBe('gentle-day')
    expect(file.formatVersion).toBe(BACKUP_FORMAT_VERSION)
    expect(file.schemaVersion).toBe(SCHEMA_VERSIONS.at(-1)?.version)
    expect(file.exportedAt).toBe(EXPORTED_AT.toISOString())
  })

  it('FR-10.a with every table seeded, the file holds every row of every table', async () => {
    await seedEveryTable()
    const expected = Object.fromEntries(
      await Promise.all(
        db.tables.map(async (table) => [table.name, await table.toArray()]),
      ),
    ) as Record<string, unknown[]>

    const file = JSON.parse(await exportToText()) as BackupFile

    for (const rows of Object.values(expected)) expect(rows).not.toHaveLength(0)
    expect(file.tables).toEqual(expected)
  })

  it('FR-10.a every table of the current schema is in the file, even an empty one', async () => {
    const file = JSON.parse(await exportToText()) as BackupFile

    expect(Object.keys(file.tables).sort()).toEqual(currentSchemaTables())
    for (const rows of Object.values(file.tables)) expect(rows).toEqual([])
  })

  it('FR-10.a reads every table in one read transaction', async () => {
    const transaction = vi.spyOn(db, 'transaction')

    await createBackup(EXPORTED_AT)

    expect(transaction).toHaveBeenCalledTimes(1)
    expect(transaction.mock.calls[0]?.[0]).toBe('r')
    transaction.mockRestore()
  })

  it('names the file with the day it was made, in the device time zone', () => {
    expect(backupFileName(new Date(2026, 11, 10, 23, 45))).toBe(
      'gentle-day-backup-2026-12-10.json',
    )
  })

  it('FR-10.a saves the file under that name and then records when the backup was made', async () => {
    const save = vi.fn()

    await exportBackup(EXPORTED_AT, save)

    expect(save).toHaveBeenCalledWith(
      backupFileName(EXPORTED_AT),
      expect.any(String),
    )
    expect(await getSetting('lastBackupAt')).toBe(EXPORTED_AT.toISOString())
  })

  it('records nothing when the file could not be saved', async () => {
    const save = vi.fn(() => {
      throw new Error('no space')
    })

    await expect(exportBackup(EXPORTED_AT, save)).rejects.toThrow('no space')

    expect(await getSetting('lastBackupAt')).toBeUndefined()
  })
})
