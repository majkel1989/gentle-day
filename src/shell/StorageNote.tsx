import { useEffect, useState } from 'react'
import { getStorageStatus, type StorageStatus } from '../data/storage.ts'

const MESSAGES: Record<StorageStatus, string> = {
  persistent:
    'Your data is kept safe on this device. The browser will not clear it to free up space.',
  'best-effort':
    'Your data stays on this device. The browser may clear it if space runs low.',
  unsupported: 'This browser cannot say whether your data is kept safe.',
}

/** Says whether the browser promised to keep the owner's data (NFR-5.a). */
export function StorageNote() {
  const [status, setStatus] = useState<StorageStatus | null>(null)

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
      <h3 id="storage-heading">Storage</h3>
      <p>{MESSAGES[status]}</p>
    </section>
  )
}
