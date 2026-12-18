import { useEffect, useId, useState, type ChangeEvent } from 'react'
import { exportBackup, type BackupFile, type SaveFile } from '../data/backup.ts'
import {
  readBackup,
  restoreBackup,
  type BackupRefusal,
  type RestoreResult,
} from '../data/backupImport.ts'
import { recordOpenedDay } from '../data/journey.ts'
import { getSetting } from '../data/settings.ts'
import { dayKeyOf } from '../engine/days.ts'
import { downloadFile } from './downloadFile.ts'

// On-screen text is English (A-1), so the date is too, whatever the device language.
const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' })

const NOT_SAVED =
  'The backup could not be saved this time. Your data is unchanged.'

const REFUSED: Record<BackupRefusal, string> = {
  unreadable:
    'This file could not be read as a backup. It may be damaged. Nothing was changed.',
  'not-backup': 'This file is not a Gentle Day backup. Nothing was changed.',
  damaged:
    'This backup file is damaged, so it cannot be restored. Nothing was changed.',
  newer:
    'This backup comes from a newer version of Gentle Day. Update the app, then choose the file again. Nothing was changed.',
}

const NOT_RESTORED =
  'The backup could not be restored this time. Nothing was changed.'

/** Where a restore stands: nothing chosen, a checked file waiting for a yes, or an outcome to say. */
type Restore =
  | { step: 'idle' }
  | { step: 'confirm'; file: BackupFile }
  | { step: 'restoring'; file: BackupFile }
  | { step: 'message'; lines: string[] }

/** `undefined` while reading, `null` when no backup was made yet. */
type LastBackup = string | null | undefined

function lastBackupLine(lastBackupAt: string | null): string {
  if (lastBackupAt === null) return 'No backup has been made yet.'
  return `Last backup: ${DATE_FORMAT.format(new Date(lastBackupAt))}`
}

interface BackupSectionProps {
  /** How the file reaches the device; the browser download unless a test passes its own. */
  saveFile?: SaveFile
}

/**
 * Exports every piece of the owner's data to one file and says when that last happened (FR-10.a), and
 * restores such a file after a yes, saving what is here first (FR-10.b to FR-10.d).
 */
export function BackupSection({ saveFile = downloadFile }: BackupSectionProps) {
  const [lastBackupAt, setLastBackupAt] = useState<LastBackup>(undefined)
  const [saving, setSaving] = useState(false)
  const [notSaved, setNotSaved] = useState(false)
  const [restore, setRestore] = useState<Restore>({ step: 'idle' })
  const fileInputId = useId()

  useEffect(() => {
    let current = true
    void getSetting('lastBackupAt').then(
      (value) => {
        if (current) setLastBackupAt(value ?? null)
      },
      (error: unknown) => {
        console.error('Gentle Day: could not read the last backup date.', error)
        if (current) setLastBackupAt(null)
      },
    )
    return () => {
      current = false
    }
  }, [])

  async function handleExport(): Promise<void> {
    setSaving(true)
    setNotSaved(false)
    try {
      await exportBackup(new Date(), saveFile)
      setLastBackupAt((await getSetting('lastBackupAt')) ?? null)
    } catch (error) {
      console.error('Gentle Day: the backup could not be saved.', error)
      setNotSaved(true)
    } finally {
      setSaving(false)
    }
  }

  async function handleChooseFile(
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const input = event.currentTarget
    const chosen = input.files?.[0]
    // Cleared, so choosing the same file again is noticed.
    input.value = ''
    if (!chosen) return
    try {
      const result = readBackup(await chosen.text())
      setRestore(
        result.ok
          ? { step: 'confirm', file: result.file }
          : { step: 'message', lines: [REFUSED[result.refusal]] },
      )
    } catch (error) {
      console.error('Gentle Day: the chosen file could not be read.', error)
      setRestore({ step: 'message', lines: [REFUSED.unreadable] })
    }
  }

  async function handleRestore(file: BackupFile): Promise<void> {
    setRestore({ step: 'restoring', file })
    const now = new Date()
    let result: RestoreResult
    try {
      result = await restoreBackup(file, { now, saveFile })
    } catch (error) {
      console.error('Gentle Day: the backup could not be restored.', error)
      setRestore({ step: 'message', lines: [NOT_RESTORED] })
      return
    }
    const lines = ['Everything from the backup is back.']
    if (result.safetyBackupName !== null) {
      lines.push(`What was here before is saved as ${result.safetyBackupName}.`)
    }
    setRestore({ step: 'message', lines })
    try {
      setLastBackupAt((await getSetting('lastBackupAt')) ?? null)
      // The restore replaced the opened days, so today is noted again (D-23).
      await recordOpenedDay(dayKeyOf(now))
    } catch (error) {
      console.error('Gentle Day: could not settle after the restore.', error)
    }
  }

  return (
    <section aria-labelledby="backup-heading" className="backup-section">
      <h3 id="backup-heading">Backup</h3>
      <p>
        Save everything in one file you can keep somewhere else, such as on a
        computer.
      </p>
      <button
        type="button"
        className="quiet-button"
        disabled={saving}
        onClick={() => {
          void handleExport()
        }}
      >
        Export a backup
      </button>
      {lastBackupAt !== undefined && <p>{lastBackupLine(lastBackupAt)}</p>}
      {notSaved && <p role="status">{NOT_SAVED}</p>}

      <h4>Restore</h4>
      <p>
        Bring back everything from a backup file, on this device or a new one.
      </p>
      <label htmlFor={fileInputId} className="file-choice">
        Restore from a backup
      </label>
      <input
        id={fileInputId}
        type="file"
        accept=".json,application/json"
        className="file-input"
        disabled={restore.step === 'restoring'}
        onChange={(event) => {
          void handleChooseFile(event)
        }}
      />
      {(restore.step === 'confirm' || restore.step === 'restoring') && (
        <div className="restore-confirm">
          <p>
            This backup is from{' '}
            {DATE_FORMAT.format(new Date(restore.file.exportedAt))}. Restoring
            it puts its data in place of what is in Gentle Day now. Anything
            here now is saved to a file first.
          </p>
          <button
            type="button"
            className="quiet-button"
            disabled={restore.step === 'restoring'}
            onClick={() => {
              void handleRestore(restore.file)
            }}
          >
            Restore this backup
          </button>
          <button
            type="button"
            className="quiet-button"
            disabled={restore.step === 'restoring'}
            onClick={() => {
              setRestore({ step: 'idle' })
            }}
          >
            Keep things as they are
          </button>
        </div>
      )}
      {restore.step === 'message' && (
        <div role="status">
          {restore.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )}
    </section>
  )
}
