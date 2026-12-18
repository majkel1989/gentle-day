import type { DayKey } from '../data/types.ts'
import { dayKeyOf, daysBetween } from '../engine/days.ts'

/** How long after the last backup the hint may appear (FR-10.e). */
const BACKUP_AGE_DAYS = 30
/** The hint appears at most once in this many days (FR-10.e). */
const HINT_EVERY_DAYS = 7

export interface BackupHintInput {
  now: Date
  /** The `lastBackupAt` setting, an ISO timestamp. */
  lastBackupAt?: string
  /** The `backupHintShownAt` setting, an ISO timestamp. */
  hintShownAt?: string
  /** The first day the app was opened, which stands in for a backup that was never made. */
  firstOpenedDay?: DayKey
}

/** The day of a stored timestamp, or `undefined` when it cannot be read. */
function dayOf(timestamp: string | undefined): DayKey | undefined {
  if (timestamp === undefined) return undefined
  const ms = Date.parse(timestamp)
  return Number.isNaN(ms) ? undefined : dayKeyOf(new Date(ms))
}

/**
 * True when the gentle backup hint should appear (FR-10.e, D-35): the last backup is 30 or more days
 * old (with none yet, the first open counts instead, so a new install is left in peace), and the hint
 * was not shown in the last 7 days. Days are counted in the device's own time zone.
 */
export function backupHintDue({
  now,
  lastBackupAt,
  hintShownAt,
  firstOpenedDay,
}: BackupHintInput): boolean {
  const today = dayKeyOf(now)
  const since =
    lastBackupAt === undefined ? firstOpenedDay : dayOf(lastBackupAt)
  if (since === undefined || daysBetween(since, today) < BACKUP_AGE_DAYS) {
    return false
  }
  const shown = dayOf(hintShownAt)
  return shown === undefined || daysBetween(shown, today) >= HINT_EVERY_DAYS
}
