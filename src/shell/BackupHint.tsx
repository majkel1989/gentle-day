import { useEffect, useState } from 'react'
import { listOpenedDays } from '../data/journey.ts'
import { getSetting, setSetting } from '../data/settings.ts'
import { useLanguage } from '../i18n/context.ts'
import { backupHintDue } from './backupHintRule.ts'
import { PLACES, hrefFor } from './places.ts'

const SETTINGS_PLACE = PLACES[3]

function realNow(): Date {
  return new Date()
}

interface BackupHintProps {
  /** The current moment; tests pass a fixed one. */
  getNow?: () => Date
}

/**
 * A gentle note on Today when no backup was made for a while, at most once a week (FR-10.e, D-35). It
 * notes when it was shown as soon as it appears, so it does not come back on the next open, and it can
 * be closed. It shows no count of days. A failed read leaves it hidden.
 */
export function BackupHint({ getNow = realNow }: BackupHintProps) {
  const [shown, setShown] = useState(false)
  const t = useLanguage().language.messages

  useEffect(() => {
    let current = true
    async function decide(): Promise<void> {
      const now = getNow()
      const [lastBackupAt, hintShownAt, openedDays] = await Promise.all([
        getSetting('lastBackupAt'),
        getSetting('backupHintShownAt'),
        listOpenedDays(),
      ])
      const due = backupHintDue({
        now,
        lastBackupAt,
        hintShownAt,
        firstOpenedDay: openedDays[0],
      })
      if (!due || !current) return
      setShown(true)
      await setSetting('backupHintShownAt', now.toISOString())
    }
    decide().catch((error: unknown) => {
      console.error('Gentle Day: could not look at the backup hint.', error)
    })
    return () => {
      current = false
    }
  }, [getNow])

  if (!shown) return null
  return (
    <section aria-labelledby="backup-hint-heading" className="backup-hint">
      <h3 id="backup-hint-heading">{t.backupHint.heading}</h3>
      <p>{t.backupHint.text}</p>
      <div className="backup-hint-actions">
        <a className="quiet-button link-button" href={hrefFor(SETTINGS_PLACE)}>
          {t.backupHint.link}
        </a>
        <button
          type="button"
          className="quiet-button"
          onClick={() => {
            setShown(false)
          }}
        >
          {t.common.closeNote}
        </button>
      </div>
    </section>
  )
}
