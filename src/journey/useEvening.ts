import { useClockValue } from '../today/useClockValue.ts'

/** "From the late afternoon on" (FR-9.a), by the device's own clock. */
const EVENING_FROM_HOUR = 16

function isEvening(): boolean {
  return new Date().getHours() >= EVENING_FROM_HOUR
}

/** Whether it is late enough for the evening question, also when the app is left open into it. */
export function useEvening(): boolean {
  return useClockValue(isEvening)
}
