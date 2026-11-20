/**
 * - `persistent`: the browser promised not to clear the data to free space.
 * - `best-effort`: the data stays, but the browser may clear it if space runs low.
 * - `unsupported`: this browser cannot say.
 */
export type StorageStatus = 'persistent' | 'best-effort' | 'unsupported'

export type StoragePersistence = Pick<StorageManager, 'persist' | 'persisted'>

/** Browsers without a secure context, and jsdom, have no `navigator.storage`. */
function browserStorage(): StoragePersistence | undefined {
  return 'storage' in navigator ? navigator.storage : undefined
}

/** Reads whether the data is persistent, without asking the browser for anything. */
export async function getStorageStatus(
  storage = browserStorage(),
): Promise<StorageStatus> {
  if (!storage) return 'unsupported'
  try {
    return (await storage.persisted()) ? 'persistent' : 'best-effort'
  } catch (error) {
    console.warn('Gentle Day: could not read the storage status.', error)
    return 'best-effort'
  }
}

/**
 * Asks the browser to keep the data (NFR-5.a). Installed apps are usually granted this quietly.
 * A refusal or an error is not fatal: the app works the same, and the status says so.
 */
export async function requestPersistentStorage(
  storage = browserStorage(),
): Promise<StorageStatus> {
  if (!storage) return 'unsupported'
  try {
    if (await storage.persisted()) return 'persistent'
    return (await storage.persist()) ? 'persistent' : 'best-effort'
  } catch (error) {
    console.warn('Gentle Day: could not ask for persistent storage.', error)
    return 'best-effort'
  }
}
