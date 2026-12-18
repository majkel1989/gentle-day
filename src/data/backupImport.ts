import Dexie from 'dexie'
import { dayKeyOf } from '../engine/days.ts'
import {
  BACKUP_FORMAT_VERSION,
  createBackup,
  type BackupFile,
  type SaveFile,
} from './backup.ts'
import { db, type GentleDayDb } from './db.ts'
import { applySchema, SCHEMA_VERSIONS, type SchemaVersion } from './schema.ts'

/**
 * Why a file was refused (FR-10.c): it could not be read as JSON, it is not a Gentle Day backup, it is
 * one but its contents do not hold together, or a newer build wrote it.
 */
export type BackupRefusal = 'unreadable' | 'not-backup' | 'damaged' | 'newer'

export type ReadBackupResult =
  { ok: true; file: BackupFile } | { ok: false; refusal: BackupRefusal }

type Row = Record<string, unknown>

function isObject(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** The primary key of each table at a schema version, from the Dexie store definitions. */
function primaryKeysAt(
  versions: readonly SchemaVersion[],
  version: number,
): Map<string, string> {
  const keys = new Map<string, string>()
  for (const entry of versions) {
    if (entry.version > version) break
    for (const [table, definition] of Object.entries(entry.stores)) {
      keys.set(table, definition.split(',')[0]?.trim() ?? '')
    }
  }
  return keys
}

/** The row's primary key when it is one the database can hold, otherwise `undefined`. */
function validKey(row: Row, primaryKey: string): unknown {
  if (primaryKey.startsWith('++')) {
    const value = row[primaryKey.slice(2)]
    return typeof value === 'number' && Number.isInteger(value) && value > 0
      ? value
      : undefined
  }
  const value = row[primaryKey]
  if (typeof value === 'string' && value !== '') return value
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

/** True when every table of the file's schema version is there, as rows with unique, valid keys. */
function tablesHoldTogether(
  tables: Row,
  primaryKeys: Map<string, string>,
): boolean {
  const names = Object.keys(tables)
  if (names.length !== primaryKeys.size) return false
  for (const name of names) {
    const primaryKey = primaryKeys.get(name)
    const rows = tables[name]
    if (primaryKey === undefined || !Array.isArray(rows)) return false
    const seen = new Set<unknown>()
    for (const row of rows) {
      if (!isObject(row)) return false
      const key = validKey(row, primaryKey)
      if (key === undefined || seen.has(key)) return false
      seen.add(key)
    }
  }
  return true
}

/**
 * Reads and checks a backup file before anything is touched (FR-10.c). Rows are checked for their
 * place in the schema (table names, keys), not field by field, as D-35 records.
 */
export function readBackup(
  text: string,
  versions: readonly SchemaVersion[] = SCHEMA_VERSIONS,
): ReadBackupResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, refusal: 'unreadable' }
  }
  if (!isObject(parsed) || parsed.app !== 'gentle-day') {
    return { ok: false, refusal: 'not-backup' }
  }
  const { formatVersion, schemaVersion, exportedAt, tables } = parsed
  if (typeof formatVersion !== 'number' || typeof schemaVersion !== 'number') {
    return { ok: false, refusal: 'damaged' }
  }
  const latest = versions.at(-1)?.version ?? 0
  if (formatVersion > BACKUP_FORMAT_VERSION || schemaVersion > latest) {
    return { ok: false, refusal: 'newer' }
  }
  if (
    formatVersion !== BACKUP_FORMAT_VERSION ||
    !versions.some((entry) => entry.version === schemaVersion) ||
    typeof exportedAt !== 'string' ||
    Number.isNaN(Date.parse(exportedAt)) ||
    !isObject(tables) ||
    !tablesHoldTogether(tables, primaryKeysAt(versions, schemaVersion))
  ) {
    return { ok: false, refusal: 'damaged' }
  }
  return {
    ok: true,
    file: {
      app: 'gentle-day',
      formatVersion,
      schemaVersion,
      exportedAt,
      // tablesHoldTogether checked that every table is a list of rows.
      tables: tables as Record<string, unknown[]>,
    },
  }
}

/** Such as `gentle-day-before-restore-2026-12-18.json`, apart from the backups the owner makes. */
export function safetyBackupFileName(now: Date): string {
  return `gentle-day-before-restore-${dayKeyOf(now)}.json`
}

async function readAllTables(
  database: Dexie,
): Promise<Partial<Record<string, unknown[]>>> {
  return database.transaction('r', database.tables, async () =>
    Object.fromEntries(
      await Promise.all(
        database.tables.map(
          async (table) => [table.name, await table.toArray()] as const,
        ),
      ),
    ),
  )
}

/**
 * Brings the rows of an older file up to the newest schema with the same migrations an installed app
 * runs (FR-10.d, D-16): they are written to a temporary database at the file's version, which is then
 * opened at the newest one. The temporary database is always removed.
 */
async function upgradeRows(
  file: BackupFile,
  versions: readonly SchemaVersion[],
): Promise<Partial<Record<string, unknown[]>>> {
  if (file.schemaVersion === versions.at(-1)?.version) return file.tables
  const name = `gentle-day-import-${crypto.randomUUID()}`
  try {
    const old = new Dexie(name)
    applySchema(
      old,
      versions.filter((entry) => entry.version <= file.schemaVersion),
    )
    try {
      await old.open()
      await old.transaction('rw', old.tables, async () => {
        for (const table of old.tables) {
          await table.bulkAdd(file.tables[table.name] ?? [])
        }
      })
    } finally {
      old.close()
    }
    const upgraded = new Dexie(name)
    applySchema(upgraded, versions)
    try {
      await upgraded.open()
      return await readAllTables(upgraded)
    } finally {
      upgraded.close()
    }
  } finally {
    await Dexie.delete(name)
  }
}

/** The later of two ISO timestamps; a missing or unreadable first one counts as none. */
function later(a: unknown, b: string): string {
  return typeof a === 'string' && Date.parse(a) > Date.parse(b) ? a : b
}

export interface RestoreOptions {
  now: Date
  /** Where the safety file goes, as for an export. */
  saveFile: SaveFile
  database?: GentleDayDb
  /** The schema the database was opened with; tests pass a throwaway later version. */
  versions?: readonly SchemaVersion[]
}

export interface RestoreResult {
  /** The name of the safety file, or `null` when the database held nothing to keep. */
  safetyBackupName: string | null
}

/**
 * Puts a checked backup in place of everything in the database (FR-10.b). In order: the rows are
 * upgraded to the newest schema (FR-10.d), the data already here is saved to a safety file, and then
 * every table is replaced in one write transaction, so a failure at any step changes nothing (FR-10.c).
 * Because the file is itself a backup of what is now on the device, `lastBackupAt` becomes the later
 * of the file's own value and its export date.
 */
export async function restoreBackup(
  file: BackupFile,
  { now, saveFile, database = db, versions = SCHEMA_VERSIONS }: RestoreOptions,
): Promise<RestoreResult> {
  const rows = await upgradeRows(file, versions)

  const current = await createBackup(now, database)
  const hasData = Object.values(current.tables).some(
    (table) => table.length > 0,
  )
  const safetyBackupName = hasData ? safetyBackupFileName(now) : null
  if (safetyBackupName !== null) {
    await saveFile(safetyBackupName, JSON.stringify(current, null, 2))
  }

  const backedUp = (rows.settings ?? [])
    .filter(isObject)
    .find((row) => row.key === 'lastBackupAt')
  const lastBackupAt = later(backedUp?.value, file.exportedAt)
  await database.transaction('rw', database.tables, async () => {
    for (const table of database.tables) {
      await table.clear()
      await table.bulkAdd(rows[table.name] ?? [])
    }
    await database.settings.put({ key: 'lastBackupAt', value: lastBackupAt })
  })
  return { safetyBackupName }
}
