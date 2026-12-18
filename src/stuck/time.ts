const LENGTH_SECONDS = 5 * 60

/** A start this recent was tapped just now, not found again on reopening. */
const JUST_STARTED_MS = 2000

/** Whole seconds left of five minutes; never more than five, also when the clock was set back. */
export function secondsLeft(startedAt: string, now: number): number {
  const passed = Math.floor((now - Date.parse(startedAt)) / 1000)
  return Math.min(LENGTH_SECONDS, Math.max(0, LENGTH_SECONDS - passed))
}

export function isJustStarted(startedAt: string, now: number): boolean {
  return now - Date.parse(startedAt) < JUST_STARTED_MS
}

/** Minutes and seconds, such as `4:05`. */
export function timeText(seconds: number): string {
  const rest = String(seconds % 60).padStart(2, '0')
  return `${String(Math.floor(seconds / 60))}:${rest}`
}
