// Shared with e2e/shell.spec.ts, which cannot import app code.
const BUILD_KEY = 'gentle-day:build'

type BuildStorage = Pick<Storage, 'getItem' | 'setItem'>

/**
 * Remembers which build last ran on this device and returns true once, on the first open of a
 * newer build (NFR-1.c). This marker is about the app, not the owner's data, so it lives in
 * localStorage, where it can be read synchronously before the first render.
 */
export function takeUpdateNotice(
  currentBuild: string,
  getStorage: () => BuildStorage = () => window.localStorage,
): boolean {
  try {
    const storage = getStorage()
    const previousBuild = storage.getItem(BUILD_KEY)
    storage.setItem(BUILD_KEY, currentBuild)
    return previousBuild !== null && previousBuild !== currentBuild
  } catch (error) {
    // Not knowing the previous build only means the note is not shown.
    console.warn('Gentle Day: could not read the last build marker.', error)
    return false
  }
}
