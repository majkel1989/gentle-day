import { useEffect, useState } from 'react'
import { getStorageStatus, type StorageStatus } from '../data/storage.ts'
import { useLanguage } from '../i18n/context.ts'

const MESSAGE = {
  persistent: 'persistent',
  'best-effort': 'bestEffort',
  unsupported: 'unsupported',
} as const satisfies Record<StorageStatus, string>

/** Says whether the browser promised to keep the owner's data (NFR-5.a). */
export function StorageNote() {
  const [status, setStatus] = useState<StorageStatus | null>(null)
  const t = useLanguage().language.messages

  useEffect(() => {
    let current = true
    void getStorageStatus().then((result) => {
      if (current) setStatus(result)
    })
    return () => {
      current = false
    }
  }, [])

  if (status === null) return null
  return (
    <section aria-labelledby="storage-heading" className="storage-note">
      <h3 id="storage-heading">{t.storage.heading}</h3>
      <p>{t.storage[MESSAGE[status]]}</p>
    </section>
  )
}
