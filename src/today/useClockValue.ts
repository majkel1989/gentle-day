import { useEffect, useState } from 'react'

const CLOCK_CHECK_MS = 60_000

/**
 * A value taken from the device's clock, read again once a minute and on each return to the front, so
 * an app left open keeps up. `read` must be the same function on every render.
 */
export function useClockValue<T>(read: () => T): T {
  const [value, setValue] = useState(read)

  useEffect(() => {
    function lookAtTheClock(): void {
      setValue(read)
    }
    document.addEventListener('visibilitychange', lookAtTheClock)
    const timer = window.setInterval(lookAtTheClock, CLOCK_CHECK_MS)
    return () => {
      document.removeEventListener('visibilitychange', lookAtTheClock)
      window.clearInterval(timer)
    }
  }, [read])

  return value
}
