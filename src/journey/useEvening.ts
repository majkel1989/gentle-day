import { useEffect, useState } from 'react'

/** "From the late afternoon on" (FR-9.a), by the device's own clock. */
const EVENING_FROM_HOUR = 16
const CLOCK_CHECK_MS = 60_000

function isEvening(): boolean {
  return new Date().getHours() >= EVENING_FROM_HOUR
}

/** Whether it is late enough for the evening question, also when the app is left open into it. */
export function useEvening(): boolean {
  const [evening, setEvening] = useState(isEvening)

  useEffect(() => {
    function lookAtTheClock(): void {
      setEvening(isEvening())
    }
    document.addEventListener('visibilitychange', lookAtTheClock)
    const timer = window.setInterval(lookAtTheClock, CLOCK_CHECK_MS)
    return () => {
      document.removeEventListener('visibilitychange', lookAtTheClock)
      window.clearInterval(timer)
    }
  }, [])

  return evening
}
