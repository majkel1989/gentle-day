import { useEffect, useState } from 'react'
import { exportBackup, type SaveFile } from '../data/backup.ts'
import { getSetting } from '../data/settings.ts'
import { downloadFile } from './downloadFile.ts'

// On-screen text is English (A-1), so the date is too, whatever the device language.
const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' })

const NOT_SAVED =
  'The backup could not be saved this time. Your data is unchanged.'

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

/** Exports every piece of the owner's data to one file and says when that last happened (FR-10.a). */
export function BackupSection({ saveFile = downloadFile }: BackupSectionProps) {
  const [lastBackupAt, setLastBackupAt] = useState<LastBackup>(undefined)
  const [saving, setSaving] = useState(false)
  const [notSaved, setNotSaved] = useState(false)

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
    </section>
  )
}
