/**
 * Runs `apply` the next time the app is in the background (or at once if it already is), so a
 * waiting new version reloads the page while the owner is away, never in the middle of use.
 */
export function applyWhenHidden(target: Document, apply: () => void): void {
  if (target.visibilityState === 'hidden') {
    apply()
    return
  }
  const onVisibilityChange = () => {
    if (target.visibilityState !== 'hidden') return
    target.removeEventListener('visibilitychange', onVisibilityChange)
    apply()
  }
  target.addEventListener('visibilitychange', onVisibilityChange)
}
