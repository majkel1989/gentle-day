import Dexie from 'dexie'
import { GentleDayDb } from '../data/db.ts'
import { applySchema, type SchemaVersion } from '../data/schema.ts'

interface UpgradeOptions {
  /** The schema the previous release shipped. */
  from: readonly SchemaVersion[]
  /** The schema after the change: `from` plus the new version. */
  to: readonly SchemaVersion[]
  /** Writes rows the way the previous release would have. */
  seed: (previous: Dexie) => Promise<void>
  /** Reads the upgraded database and asserts that nothing was lost (NFR-5.b). */
  check: (upgraded: GentleDayDb) => Promise<void>
}

let counter = 0

/**
 * Seeds a database at an old schema version, reopens the same database at the new one, and lets
 * the test check the result. Every schema change gets a test built on this (NFR-5.b).
 */
export async function upgradeFrom(options: UpgradeOptions): Promise<void> {
  counter += 1
  const name = `gentle-day-migration-test-${String(counter)}`

  const previous = new Dexie(name)
  applySchema(previous, options.from)
  await previous.open()
  try {
    await options.seed(previous)
  } finally {
    previous.close()
  }

  const upgraded = new GentleDayDb(name, options.to)
  try {
    await upgraded.open()
    await options.check(upgraded)
  } finally {
    upgraded.close()
    await Dexie.delete(name)
  }
}
