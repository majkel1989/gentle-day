import { dayKeyOf } from '../engine/days.ts'
import { db, type GentleDayDb } from './db.ts'
import { setSetting } from './settings.ts'

/**
 * The shape of a backup file version 1. T-14's import reads this, so a change to it needs a new
 * `formatVersion` and an upgrade for the old shape there (FR-10.d). Rows are stored exactly as the
 * database holds them, keyed by table name, so they follow the schema version named in the file.
 */
export interface BackupFile {
  app: 'gentle-day'
  formatVersion: typeof BACKUP_FORMAT_VERSION
  /** The database schema version the rows were read from (`SCHEMA_VERSIONS`). */
  schemaVersion: number
  /** When the file was made, as an ISO timestamp. */
  exportedAt: string
  /** Every row of every table, by table name. */
  tables: Record<string, unknown[]>
}

export const BACKUP_FORMAT_VERSION = 1

/** Hands a finished file to the device, for example as a download. */
export type SaveFile = (name: string, text: string) => void | Promise<void>

/** Such as `gentle-day-backup-2026-12-10.json`, for the day in the device's own time zone. */
export function backupFileName(now: Date): string {
  return `gentle-day-backup-${dayKeyOf(now)}.json`
}

/**
 * Reads the whole database in one read transaction, so the file is one consistent moment. It walks
 * the tables the open database has, so a table added in a later schema version is included too.
 */
export async function createBackup(
  now: Date,
  database: GentleDayDb = db,
): Promise<BackupFile> {
  const tables = await database.transaction('r', database.tables, async () => {
    const entries = await Promise.all(
      database.tables.map(
        async (table) => [table.name, await table.toArray()] as const,
      ),
    )
    return Object.fromEntries(entries)
  })
  return {
    app: 'gentle-day',
    formatVersion: BACKUP_FORMAT_VERSION,
    schemaVersion: database.verno,
    exportedAt: now.toISOString(),
    tables,
  }
}

/**
 * Builds the backup file and saves it (FR-10.a). The date of the backup is recorded only once the
 * file was handed over, so a failed save never looks like a backup.
 */
export async function exportBackup(
  now: Date,
  saveFile: SaveFile,
): Promise<void> {
  const file = await createBackup(now)
  await saveFile(backupFileName(now), JSON.stringify(file, null, 2))
  await setSetting('lastBackupAt', file.exportedAt)
}
