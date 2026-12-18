import { useEffect, useId, useState, type ChangeEvent } from 'react'
import { exportBackup, type BackupFile, type SaveFile } from '../data/backup.ts'
import { formatDate } from '../content/formatDay.ts'
import {
  readBackup,
  restoreBackup,
  type RestoreResult,
} from '../data/backupImport.ts'
import { recordOpenedDay } from '../data/journey.ts'
import { getSetting } from '../data/settings.ts'
import { dayKeyOf } from '../engine/days.ts'
import { useLanguage } from '../i18n/context.ts'
import type { Say } from '../i18n/languages.ts'
import { downloadFile } from './downloadFile.ts'

/** Where a restore stands: nothing chosen, a checked file waiting for a yes, or an outcome to say. */
type Restore =
  | { step: 'idle' }
  | { step: 'confirm'; file: BackupFile }
  | { step: 'restoring'; file: BackupFile }
  | { step: 'message'; lines: Say[] }

/** `undefined` while reading, `null` when no backup was made yet. */
type LastBackup = string | null | undefined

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
  const { language, reload } = useLanguage()
  const { messages: t, locale } = language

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
          : {
              step: 'message',
              lines: [(m) => m.backup.refused[result.refusal]],
            },
      )
    } catch (error) {
      console.error('Gentle Day: the chosen file could not be read.', error)
      setRestore({
        step: 'message',
        lines: [(m) => m.backup.refused.unreadable],
      })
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
      setRestore({ step: 'message', lines: [(m) => m.backup.notRestored] })
      return
    }
    const lines: Say[] = [(m) => m.backup.restored]
    const { safetyBackupName } = result
    if (safetyBackupName !== null) {
      lines.push((m) => m.backup.savedBefore(safetyBackupName))
    }
    setRestore({ step: 'message', lines })
    try {
      setLastBackupAt((await getSetting('lastBackupAt')) ?? null)
      // The restore replaced the opened days, so today is noted again (D-23).
      await recordOpenedDay(dayKeyOf(now))
      // The backup may carry another language choice.
      await reload()
    } catch (error) {
      console.error('Gentle Day: could not settle after the restore.', error)
    }
  }

  return (
    <section aria-labelledby="backup-heading" className="backup-section">
      <h3 id="backup-heading">{t.backup.heading}</h3>
      <p>{t.backup.intro}</p>
      <button
        type="button"
        className="quiet-button"
        disabled={saving}
        onClick={() => {
          void handleExport()
        }}
      >
        {t.backup.export}
      </button>
      {lastBackupAt !== undefined && (
        <p>
          {lastBackupAt === null
            ? t.backup.none
            : t.backup.last(formatDate(lastBackupAt, locale))}
        </p>
      )}
      {notSaved && <p role="status">{t.backup.notSaved}</p>}

      <h4>{t.backup.restoreHeading}</h4>
      <p>{t.backup.restoreIntro}</p>
      <label htmlFor={fileInputId} className="file-choice">
        {t.backup.choose}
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
          <p>{t.backup.confirm(formatDate(restore.file.exportedAt, locale))}</p>
          <button
            type="button"
            className="quiet-button"
            disabled={restore.step === 'restoring'}
            onClick={() => {
              void handleRestore(restore.file)
            }}
          >
            {t.backup.restore}
          </button>
          <button
            type="button"
            className="quiet-button"
            disabled={restore.step === 'restoring'}
            onClick={() => {
              setRestore({ step: 'idle' })
            }}
          >
            {t.backup.keep}
          </button>
        </div>
      )}
      {restore.step === 'message' && (
        <div role="status">
          {restore.lines.map((line, index) => (
            <p key={index}>{line(t)}</p>
          ))}
        </div>
      )}
    </section>
  )
}
