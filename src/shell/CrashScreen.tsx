import { useState } from 'react'
import { exportBackup, type SaveFile } from '../data/backup.ts'
import { useLanguage } from '../i18n/context.ts'
import type { Say } from '../i18n/languages.ts'
import { downloadFile } from './downloadFile.ts'

function reloadPage(): void {
  window.location.reload()
}

interface CrashScreenProps {
  /** How the file reaches the device; the browser download unless a test passes its own. */
  saveFile?: SaveFile
  /** A test passes its own. */
  reload?: () => void
}

/**
 * What shows in place of a page that could not be drawn (NFR-5.d): calm words, a backup of everything,
 * and a fresh start. It reads nothing until asked, so whatever broke the page cannot break it too.
 */
export function CrashScreen({
  saveFile = downloadFile,
  reload = reloadPage,
}: CrashScreenProps) {
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<Say>()
  const t = useLanguage().language.messages

  async function handleExport(): Promise<void> {
    setSaving(true)
    setMessage(undefined)
    let said: Say
    try {
      await exportBackup(new Date(), saveFile)
      said = (m) => m.crash.saved
    } catch (error) {
      console.error('Gentle Day: the backup could not be saved.', error)
      said = (m) => m.backup.notSaved
    }
    setMessage(() => said)
    setSaving(false)
  }

  return (
    <section aria-labelledby="crash-heading" className="crash-screen">
      <div role="alert">
        <h3 id="crash-heading">{t.crash.heading}</h3>
        <p>{t.crash.text}</p>
      </div>
      <div className="card-actions">
        <button
          type="button"
          className="primary-button"
          disabled={saving}
          onClick={() => {
            void handleExport()
          }}
        >
          {t.backup.export}
        </button>
        <button type="button" className="quiet-button" onClick={reload}>
          {t.crash.reload}
        </button>
      </div>
      <p role="status" className="today-message">
        {message?.(t) ?? ''}
      </p>
    </section>
  )
}
