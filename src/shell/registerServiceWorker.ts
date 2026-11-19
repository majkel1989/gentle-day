import { registerSW } from 'virtual:pwa-register'
import { applyWhenHidden } from './applyWhenHidden.ts'

/**
 * Registers the service worker that keeps every app file for offline use (NFR-1.b). A new
 * version waits until the app is in the background, then takes over (NFR-1.c).
 */
export function registerServiceWorker(): void {
  const updateServiceWorker = registerSW({
    onNeedRefresh() {
      applyWhenHidden(document, () => {
        void updateServiceWorker(true)
      })
    },
    onRegisterError(error: unknown) {
      console.error('Gentle Day: offline support could not start.', error)
    },
  })
}
